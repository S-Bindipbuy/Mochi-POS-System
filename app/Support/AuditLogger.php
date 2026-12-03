<?php

namespace App\Support;

use App\Models\AuditLog;
use App\Models\Category;
use App\Models\Product;
use App\Models\Role;
use App\Models\Themes;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;
use Throwable;

class AuditLogger
{
    /**
     * Values that must never be written to the audit trail.
     *
     * @var array<int, string>
     */
    private const SENSITIVE_KEYS = [
        "_token",
        "current_password",
        "password",
        "password_confirmation",
        "remember_token",
        "token",
    ];

    public static function logRequest(Request $request, int $statusCode): void
    {
        $path = trim($request->path(), "/");
        [$targetType, $targetId, $targetLabel] = self::target($request, $path);

        self::record(
            $request,
            self::action($request, $path),
            $targetType,
            $targetId,
            $targetLabel,
            $statusCode,
        );
    }

    public static function record(
        Request $request,
        string $action,
        ?string $targetType = null,
        ?int $targetId = null,
        ?string $targetLabel = null,
        ?int $statusCode = null,
    ): void {
        try {
            $user = $request->user();
            $user?->loadMissing("role");

            AuditLog::create([
                "user_id" => $user?->id,
                "user_name" => $user?->name,
                "user_email" => $user?->email,
                "role" => $user?->role?->name,
                "action" => $action,
                "method" => $request->method(),
                "path" => trim($request->path(), "/"),
                "route" => $request->route()?->getName(),
                "target_type" => $targetType,
                "target_id" => $targetId,
                "target_label" => $targetLabel,
                "changes" => self::payload($request),
                "status_code" => $statusCode,
                "ip_address" => $request->ip(),
                "user_agent" => Str::limit((string) $request->userAgent(), 1000),
            ]);
        } catch (Throwable $exception) {
            report($exception);
        }
    }

    private static function action(Request $request, string $path): string
    {
        return match ($path) {
            "Login" => $request->user() ? "Signed in" : "Failed sign-in",
            "profile" => "Updated own profile",
            "settings" => $request->filled("password")
                ? "Changed own password and theme"
                : "Updated theme settings",
            "insert/cat" => "Created category",
            "update/cat" => "Updated category",
            "delete/cat" => "Deleted category",
            "insert/product" => "Created product",
            "update/product" => "Updated product",
            "delete/product" => "Deleted product",
            "stock/update" => "Updated stock levels",
            "insert/user" => "Created team member",
            "update/user" => "Updated team member",
            "user_delete" => "Deleted team member",
            "checkout" => "Completed a sale",
            default => Str::headline(
                $request->method() . " " . str_replace(["/", "-"], " ", $path),
            ),
        };
    }

    /**
     * @return array{0: ?string, 1: ?int, 2: ?string}
     */
    private static function target(Request $request, string $path): array
    {
        $id = $request->integer("id") ?: null;
        $user = $request->user();

        if (in_array($path, ["profile", "settings", "Login"], true)) {
            return $user
                ? ["User", $user->id, $user->name]
                : [null, null, null];
        }

        if (in_array($path, ["insert/user", "update/user", "user_delete"], true)) {
            $target = $id ? User::withTrashed()->find($id) : null;

            return [
                "User",
                $target?->id ?? $id,
                $target?->name ?? $request->input("name"),
            ];
        }

        if (in_array($path, ["insert/product", "update/product", "delete/product"], true)) {
            $target = $id ? Product::withTrashed()->find($id) : null;

            return [
                "Product",
                $target?->id ?? $id,
                $target?->name ?? $request->input("name"),
            ];
        }

        if (in_array($path, ["insert/cat", "update/cat", "delete/cat"], true)) {
            $target = $id ? Category::withTrashed()->find($id) : null;

            return [
                "Category",
                $target?->id ?? $id,
                $target?->name ?? $request->input("name"),
            ];
        }

        if ($path === "checkout") {
            $items = $request->input("addtocart", []);

            return [
                "Sale",
                null,
                is_array($items) ? count($items) . " line(s)" : null,
            ];
        }

        if ($path === "stock/update") {
            $changed = collect($request->input("products", []))
                ->filter(fn($item) => is_array($item) && (array_key_exists("qty", $item) || array_key_exists("available", $item)));

            $count = $changed->count();
            return [
                "Stock",
                null,
                $count . " " . Str::plural("product", $count),
            ];
        }

        return [null, null, null];
    }

    /**
     * Keep useful audit details while stripping secrets and file objects.
     *
     * @return array<string, mixed>
     */
    private static function payload(Request $request): array
    {
        $data = Arr::except($request->all(), self::SENSITIVE_KEYS);
        $data = Arr::except($data, array_filter(
            array_keys($data),
            fn($key) => $key === "id" || str_ends_with($key, "_id"),
        ));
        $path = trim($request->path(), "/");

        if ($path === "stock/update") {
            $products = collect($request->input("products", []))
                ->filter(fn($item) => is_array($item) && (array_key_exists("qty", $item) || array_key_exists("available", $item)))
                ->map(function (array $item) {
                    $product = isset($item["id"])
                        ? Product::withTrashed()->find($item["id"])
                        : null;
                    $details = [];

                    if (array_key_exists("qty", $item)) {
                        $details[] = isset($item["expected_qty"])
                            ? "Quantity " . $item["expected_qty"] . " → " . $item["qty"]
                            : "Quantity set to " . $item["qty"];
                    }
                    if (array_key_exists("available", $item)) {
                        $from = ($item["expected_available"] ?? false) ? "Available" : "Sold out";
                        $to = $item["available"] ? "Available" : "Sold out";
                        $details[] = "Availability " . $from . " → " . $to;
                    }

                    return [
                        "name" => $product?->name ?? "Product",
                        "changes" => $details,
                    ];
                })
                ->values()
                ->all();

            return ["products" => $products];
        }

        if ($request->filled("themes_id")) {
            $data["theme"] = Themes::find($request->input("themes_id"))?->name;
        }

        if ($request->filled("role_id")) {
            $data["role"] = Role::find($request->input("role_id"))?->name;
        }

        if (
            $request->filled("password") &&
            in_array($path, ["settings", "insert/user", "update/user"], true)
        ) {
            $data["password_changed"] = true;
        }

        foreach ($request->allFiles() as $key => $file) {
            if (is_array($file)) {
                $data[$key] = collect($file)
                    ->map(fn($item) => $item?->getClientOriginalName())
                    ->filter()
                    ->values()
                    ->all();

                continue;
            }

            $data[$key] = $file?->getClientOriginalName();
        }

        return $data;
    }
}
