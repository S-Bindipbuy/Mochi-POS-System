<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use App\Models\Product;
use App\Models\Invoice;
use App\Models\ShopSetting;
use Throwable;

class InvoiceController extends Controller
{
    //

    public function Invoice()
    {

        return inertia()->render("Invoicepage",[
            "Invoice"=> Invoice::with(["user", "product"])->latest()->get()
        ]);
    }
    public function Checkout(Request $request)
    {
        $validated = $request->validate([
            "addtocart" => ["required", "array", "min:1"],
            "addtocart.*.id" => ["required", "integer", "distinct", "exists:product,id"],
            "addtocart.*.order" => ["required", "integer", "min:1"],
            "addtocart.*.price" => ["required", "numeric", "min:0"],
            "tax_percent" => ["required", "numeric", "min:0", "max:100"],
        ]);

        $invoiceId = null;

        try {
            DB::transaction(function () use ($request, $validated, &$invoiceId) {
                $taxRate = (float) (ShopSetting::query()
                    ->whereKey("tax_percent")
                    ->value("value") ?? config("shop.tax_percent", 0));
                if (abs($taxRate - (float) $validated["tax_percent"]) >= 0.005) {
                    throw new \DomainException(
                        "The tax rate changed. Please review the order total again.",
                    );
                }
                $reference = (string) Str::uuid();
                $lines = [];
                $subtotalCents = 0;

                foreach ($validated["addtocart"] as $item) {
                    $product = Product::query()
                        ->lockForUpdate()
                        ->find($item["id"]);

                    if (!$product) {
                        throw new \DomainException(
                            "An item is no longer available. Refresh the catalog and update your cart.",
                        );
                    }

                    if (!$product->available) {
                        throw new \DomainException(
                            "{$product->name} is marked sold out. Please remove it from your cart.",
                        );
                    }

                    $requestedQty = (int) $item["order"];
                    $heldQty = DB::table("cart_reservations")
                        ->where("session_id", $request->session()->getId())
                        ->where("product_id", $product->id)
                        ->where("expires_at", ">", now())
                        ->lockForUpdate()
                        ->value("qty");
                    if ((int) $heldQty !== $requestedQty) {
                        throw new \DomainException(
                            "Your cart stock hold expired or changed. Review the latest available quantity before confirming payment.",
                        );
                    }

                    $stockReserved = Product::query()
                        ->whereKey($product->id)
                        ->where("lock_version", $product->lock_version)
                        ->where("available", true)
                        ->where("qty", ">=", $requestedQty)
                        ->decrement("qty", $requestedQty, [
                            "lock_version" => DB::raw("lock_version + 1"),
                        ]);

                    if ($stockReserved !== 1) {
                        $currentProduct = Product::query()
                            ->whereKey($product->id)
                            ->first(["qty", "available"]);
                        if (!$currentProduct || !$currentProduct->available) {
                            throw new \DomainException(
                                "{$product->name} was just marked sold out. Please update your cart.",
                            );
                        }
                        $remaining = (int) $currentProduct->qty;
                        if ($remaining >= $requestedQty) {
                            throw new \DomainException(
                                "{$product->name} changed while this order was open. Refresh the catalog and try again.",
                            );
                        }
                        throw new \DomainException(
                            $remaining < 1
                                ? "{$product->name} is sold out. Please remove it from your cart."
                                : "Only {$remaining} serving(s) of {$product->name} remain. Please update your cart.",
                        );
                    }

                    $unitPriceCents = (int) round((float) $product->price * 100);
                    if (
                        $unitPriceCents !==
                        (int) round((float) $item["price"] * 100)
                    ) {
                        throw new \DomainException(
                            "The price for {$product->name} changed. Please review the order again.",
                        );
                    }
                    $lineCents = $unitPriceCents * (int) $item["order"];
                    $subtotalCents += $lineCents;
                    $lines[] = [
                        "product_id" => $product->id,
                        "qty" => $requestedQty,
                        "price_cents" => $unitPriceCents,
                        "line_cents" => $lineCents,
                    ];
                }

                $allocatedTax = 0;
                $allocatedSubtotal = 0;
                $now = now();

                foreach ($lines as $line) {
                    $allocatedSubtotal += $line["line_cents"];
                    $lineTax = (int) round($allocatedSubtotal * $taxRate / 100)
                        - $allocatedTax;
                    $allocatedTax += $lineTax;

                    $invoice = Invoice::create([
                        "user_id" => $request->user()->id,
                        "product_id" => $line["product_id"],
                        "qty" => $line["qty"],
                        "price" => $line["price_cents"] / 100,
                        "total" => $line["line_cents"] / 100,
                        "order_reference" => $reference,
                        "tax_rate" => $taxRate,
                        "tax_amount" => $lineTax / 100,
                        "created_at" => $now,
                        "updated_at" => $now,
                    ]);

                    $invoiceId = $invoiceId === null
                        ? $invoice->id
                        : min($invoiceId, $invoice->id);
                }

                DB::table("cart_reservations")
                    ->where("session_id", $request->session()->getId())
                    ->delete();
            });
        } catch (Throwable $exception) {
            if (
                str_contains(strtolower($exception->getMessage()), "database is locked") ||
                str_contains(strtolower($exception->getMessage()), "database table is locked")
            ) {
                return redirect()->back()->with(
                    "error",
                    "Another checkout just updated stock. Please review your cart and try again.",
                );
            }

            if ($exception instanceof \DomainException) {
                return redirect()->back()->with("error", $exception->getMessage());
            }

            throw $exception;
        }

        return redirect()->back()
            ->with("success", "Payment confirmed. Order saved.")
            ->with("invoice_id", $invoiceId);
    }

    public function MyOrders(Request $request)
    {
        return inertia()->render("MyOrders", [
            "orders" => Invoice::with("product:id,name")
                ->whereBelongsTo($request->user(), "user")
                ->orderByDesc("created_at")
                ->orderByDesc("id")
                ->limit(500)
                ->get(["id", "user_id", "product_id", "qty", "price", "total", "order_reference", "tax_rate", "tax_amount", "created_at"]),
        ]);
    }

}
