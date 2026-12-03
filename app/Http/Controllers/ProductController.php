<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use App\Models\ShopSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\StreamedEvent;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ProductController extends Controller
{
    public function Show() : Response
    {
        $search = trim((string) request("search", ""));

        return inertia()->render("Product", [
            "Products" => $this->filteredProducts($search),
            "categories" => Category::all(),
            "filters" => ["search" => $search],
        ]);
    }

    public function Stock() : Response
    {
        return inertia()->render("Stock", [
            "products" => Product::with("category:id,name")
                ->orderBy("name")
                ->get(["id", "name", "category_id", "qty", "available", "image", "lock_version"]),
        ]);
    }

    public function UpdateStock() : RedirectResponse
    {
        $validated = request()->validate([
            "products" => ["required", "array", "min:1"],
            "products.*.id" => ["required", "integer", "exists:product,id"],
            "products.*.lock_version" => ["required", "integer", "min:0"],
            "products.*.qty" => ["sometimes", "required", "integer", "min:0"],
            "products.*.expected_qty" => ["sometimes", "required", "integer", "min:0"],
            "products.*.available" => ["sometimes", "required", "boolean"],
            "products.*.expected_available" => ["sometimes", "required", "boolean"],
        ]);

        try {
            DB::transaction(function () use ($validated) {
                $changes = collect($validated["products"])->sortBy("id");
                foreach ($changes as $change) {
                    $updates = collect($change)->only(["qty", "available"])->all();
                    if ($updates === []) {
                        continue;
                    }

                    $current = Product::query()->lockForUpdate()->find($change["id"]);
                    if (!$current || (int) $current->lock_version !== (int) $change["lock_version"]) {
                        throw new \DomainException(
                            "Stock changed while you were editing. Refresh the page and review the latest quantities.",
                        );
                    }
                    if (array_key_exists("qty", $updates)) {
                        $heldQty = (int) DB::table("cart_reservations")
                            ->where("product_id", $current->id)
                            ->where("expires_at", ">", now())
                            ->sum("qty");
                        if ((int) $updates["qty"] < $heldQty) {
                            throw new \DomainException(
                                "Cannot set {$current->name} below {$heldQty}; that quantity is reserved in open carts.",
                            );
                        }
                    }

                    $query = Product::whereKey($change["id"])
                        ->where("lock_version", $change["lock_version"]);
                    if (array_key_exists("expected_qty", $change)) {
                        $query->where("qty", $change["expected_qty"]);
                    }
                    if (array_key_exists("expected_available", $change)) {
                        $query->where("available", $change["expected_available"]);
                    }

                    $updates["lock_version"] = DB::raw("lock_version + 1");
                    if ($query->update($updates) !== 1) {
                        throw new \DomainException(
                            "Stock changed while you were editing. Refresh the page and review the latest quantities.",
                        );
                    }
                }
            });
        } catch (\DomainException $exception) {
            return redirect()->back()->with("error", $exception->getMessage());
        }

        return redirect()->back()->with("success", "Stock changes saved.");
    }

    public function Order() : Response
    {
        $search = trim((string) request("search", ""));

        return inertia()->render("Pos", [
            "Products" => $this->filteredProducts($search),
            "Categories" => Category::all(),
            "taxPercent" => (float) (ShopSetting::query()
                ->whereKey("tax_percent")
                ->value("value") ?? config("shop.tax_percent", 0)),
            "filters" => ["search" => $search],
        ]);
    }

    public function ReserveCart() : JsonResponse
    {
        $validated = request()->validate([
            "products" => ["present", "array"],
            "products.*.id" => ["required", "integer", "distinct", "exists:product,id"],
            "products.*.qty" => ["required", "integer", "min:1"],
        ]);
        $sessionId = request()->session()->getId();
        $cart = collect($validated["products"])->keyBy(fn($item) => (int) $item["id"]);
        $expiresAt = now()->addMinutes(10);

        try {
            DB::transaction(function () use ($cart, $sessionId, $expiresAt) {
                DB::table("cart_reservations")
                    ->where("expires_at", "<=", now())
                    ->delete();

                foreach ($cart->sortKeys() as $productId => $item) {
                    $product = Product::query()->lockForUpdate()->find($productId);
                    if (!$product || !$product->available) {
                        throw new \DomainException("This product is no longer available.");
                    }

                    $reservedByOthers = (int) DB::table("cart_reservations")
                        ->where("product_id", $productId)
                        ->where("session_id", "!=", $sessionId)
                        ->where("expires_at", ">", now())
                        ->sum("qty");
                    $availableToThisCart = max(0, (int) $product->qty - $reservedByOthers);

                    if ((int) $item["qty"] > $availableToThisCart) {
                        throw new \DomainException(
                            $availableToThisCart < 1
                                ? "{$product->name} was just reserved by another cashier. It is sold out for this order."
                                : "Only {$availableToThisCart} serving(s) of {$product->name} are available now.",
                        );
                    }
                }

                $productIds = $cart->keys()->all();
                $ownReservations = DB::table("cart_reservations")
                    ->where("session_id", $sessionId);
                if ($productIds === []) {
                    $ownReservations->delete();
                } else {
                    $ownReservations->whereNotIn("product_id", $productIds)->delete();
                }

                foreach ($cart as $productId => $item) {
                    DB::table("cart_reservations")->updateOrInsert(
                        ["session_id" => $sessionId, "product_id" => $productId],
                        [
                            "qty" => (int) $item["qty"],
                            "expires_at" => $expiresAt,
                            "updated_at" => now(),
                            "created_at" => now(),
                        ],
                    );
                }
            });
        } catch (\DomainException $exception) {
            return response()->json([
                "message" => $exception->getMessage(),
                "products" => $this->stockSnapshot($sessionId),
            ], 409);
        } catch (\Throwable $exception) {
            if (
                str_contains(strtolower($exception->getMessage()), "database is locked") ||
                str_contains(strtolower($exception->getMessage()), "database table is locked")
            ) {
                return response()->json([
                    "message" => "Another cashier just updated this stock. Please review the latest quantity.",
                    "products" => $this->stockSnapshot($sessionId),
                ], 409);
            }

            throw $exception;
        }

        return response()->json([
            "products" => $this->stockSnapshot($sessionId),
            "expires_at" => $expiresAt->toIso8601String(),
        ]);
    }

    public function StockEvents() : StreamedResponse
    {
        $sessionId = request()->session()->getId();

        return response()->eventStream(function () use ($sessionId) {
            $lastSnapshot = null;
            $lastHeartbeat = time();
            $streamUntil = microtime(true) + 25;

            while (microtime(true) < $streamUntil) {
                if (connection_aborted()) {
                    break;
                }

                $products = $this->stockSnapshot($sessionId);

                $snapshot = json_encode($products);
                if ($snapshot !== $lastSnapshot) {
                    yield new StreamedEvent("stock", $products);
                    $lastSnapshot = $snapshot;
                    $lastHeartbeat = time();
                } elseif (time() - $lastHeartbeat >= 10) {
                    yield new StreamedEvent("heartbeat", ["at" => now()->toIso8601String()]);
                    $lastHeartbeat = time();
                }

                sleep(2);
            }
        }, ["Cache-Control" => "no-cache, no-transform", "Connection" => "keep-alive"]);
    }

    private function stockSnapshot(string $sessionId): array
    {
        $reservedByOthers = DB::table("cart_reservations")
            ->select("product_id")
            ->selectRaw("SUM(qty) as reserved_qty")
            ->where("session_id", "!=", $sessionId)
            ->where("expires_at", ">", now())
            ->groupBy("product_id")
            ->pluck("reserved_qty", "product_id");

        return Product::with("category:id,name")
            ->orderBy("id")
            ->get(["id", "name", "category_id", "price", "image", "description", "qty", "available", "lock_version"])
            ->map(fn(Product $product) => [
                "id" => $product->id,
                "name" => $product->name,
                "category_id" => $product->category_id,
                "category" => $product->category
                    ? ["id" => $product->category->id, "name" => $product->category->name]
                    : null,
                "price" => $product->price,
                "image" => $product->image,
                "description" => $product->description,
                "qty" => max(0, (int) $product->qty - (int) ($reservedByOthers[$product->id] ?? 0)),
                "available" => $product->available,
                "lock_version" => $product->lock_version,
            ])
            ->values()
            ->all();
    }

    public function Search() : JsonResponse
    {
        $search = trim((string) request("q", ""));

        if (mb_strlen($search) < 2) {
            return response()->json([]);
        }

        $products = $this->filteredProducts($search)
            ->take(8)
            ->map(fn(Product $product) => [
                "id" => $product->id,
                "name" => $product->name,
                "price" => $product->price,
                "image" => $product->image,
                "category" => $product->category?->name,
            ])
            ->values();

        return response()->json($products);
    }

    private function filteredProducts(string $search)
    {
        return Product::with("category")
            ->when($search !== "", function ($query) use ($search) {
                $query->where(function ($subQuery) use ($search) {
                    $subQuery
                        ->where("name", "like", "%{$search}%")
                        ->orWhere("description", "like", "%{$search}%")
                        ->orWhereHas("category", function ($categoryQuery) use ($search) {
                            $categoryQuery->where("name", "like", "%{$search}%");
                        });
                });
            })
            ->get();
    }
    public function Insert() : RedirectResponse
    {
        $validatedData = request()->validate([
            "name" => "required|string|max:255",
            "price" => "required|numeric|min:0",
            "category_id" => "required|exists:categories,id",
            "qty" => "required|integer|min:0",
            "description" => "nullable|string|max:1000",
            "image" => "required|image|mimes:jpeg,png,jpg,gif,webp|max:2048",
        ]);

        if (request()->hasFile("image")) {
            $image = request()->file("image");
            $imageName = $image->hashName();
            $image->storeAs('images', $imageName, 'public');
            $validatedData['image'] = $imageName;
        }
        if (Product::create($validatedData)) {
            return redirect()
                ->back()
                ->with("success", "Product added successfully.");
        }
        return redirect()->back(["error" => "Failed to create user"]);
    }

    public function Delete() : RedirectResponse
    {
        $validated = request()->validate(["id" => ["required", "integer", "exists:product,id"]]);
        try {
            $deleted = DB::transaction(function () use ($validated) {
                $product = Product::query()->lockForUpdate()->find($validated["id"]);
                if (!$product) return false;

                $heldQty = (int) DB::table("cart_reservations")
                    ->where("product_id", $product->id)
                    ->where("expires_at", ">", now())
                    ->sum("qty");
                if ($heldQty > 0) {
                    throw new \DomainException(
                        "Cannot delete {$product->name}; {$heldQty} serving(s) are reserved in open carts.",
                    );
                }

                return $product->delete();
            });
        } catch (\DomainException $exception) {
            return redirect()->back()->with("error", $exception->getMessage());
        }
        if (!$deleted) {
            return redirect()->back()->with("error", "Product could not be deleted.");
        }

        return redirect("product");
    }

    public function UpdateAvailability() : RedirectResponse
    {
        $validated = request()->validate([
            "id" => "required|exists:product,id",
            "available" => "required|boolean",
            "lock_version" => "required|integer|min:0",
        ]);

        $updated = Product::whereKey($validated["id"])
            ->where("lock_version", $validated["lock_version"])
            ->update([
                "available" => $validated["available"],
                "lock_version" => DB::raw("lock_version + 1"),
            ]);

        if ($updated !== 1) {
            return redirect()->back()->with("error", "This product changed. Refresh and try again.");
        }

        return redirect()->back()->with("success", $validated["available"]
            ? "Product marked available."
            : "Product marked sold out.");
    }

    public function category() : Response
    {
        return inertia()->render("Category", [
            "Categories" => Category::all(),
        ]);
    }

    public function Update() : RedirectResponse
    {
        $validated = request()->validate([
            "id" => ["required", "integer", "exists:product,id"],
            "lock_version" => ["required", "integer", "min:0"],
            "name" => ["required", "string", "max:255"],
            "price" => ["required", "numeric", "min:0"],
            "category_id" => ["required", "exists:categories,id"],
            "qty" => ["required", "integer", "min:0"],
            "description" => ["nullable", "string", "max:1000"],
            "image" => ["nullable", "image", "mimes:jpeg,png,jpg,gif,webp", "max:2048"],
        ]);

        $product = collect($validated)->except(["id", "lock_version", "image"])->all();
        if (request()->hasFile("image")) {
            $image = request()->file("image");
            $imageName = $image->hashName();
            $image->storeAs('images', $imageName, 'public');
            $product["image"] = $imageName;
        }

        $product["lock_version"] = DB::raw("lock_version + 1");
        try {
            $updated = DB::transaction(function () use ($validated, $product) {
                $current = Product::query()->lockForUpdate()->find($validated["id"]);
                if (!$current || (int) $current->lock_version !== (int) $validated["lock_version"]) {
                    return 0;
                }

                $heldQty = (int) DB::table("cart_reservations")
                    ->where("product_id", $current->id)
                    ->where("expires_at", ">", now())
                    ->sum("qty");
                if ((int) $validated["qty"] < $heldQty) {
                    throw new \DomainException(
                        "Cannot set {$current->name} below {$heldQty}; that quantity is reserved in open carts.",
                    );
                }

                return Product::whereKey($validated["id"])
                    ->where("lock_version", $validated["lock_version"])
                    ->update($product);
            });
        } catch (\DomainException $exception) {
            return redirect()->back()->with("error", $exception->getMessage());
        }

        if ($updated !== 1) {
            return redirect()->back()->with(
                "error",
                "This product changed while you were editing. Close the form, reopen it, and review the latest stock and category.",
            );
        }

        return redirect()->back()->with("success", "Product updated successfully.");
    }
}
