<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\Category;
use App\Models\Invoice;
use App\Models\Product;
use App\Models\User;
use Inertia\Response;

class DashboardController extends Controller
{
    public function Index(): Response
    {
        $revenue = (float) Invoice::sum("total");
        $itemsSold = (int) Invoice::sum("qty");
        $lowStockProducts = Product::query()
            ->where("available", true)
            ->where("qty", "<=", 5)
            ->orderBy("qty")
            ->orderBy("name")
            ->get(["id", "name", "qty"]);

        $topProducts = Invoice::query()
            ->selectRaw("product_id, SUM(qty) as sold, SUM(total) as revenue")
            ->with("product:id,name")
            ->groupBy("product_id")
            ->orderByDesc("sold")
            ->limit(5)
            ->get();

        return inertia()->render("Dashboard", [
            "stats" => [
                "revenue" => $revenue,
                "items_sold" => $itemsSold,
                "products" => Product::count(),
                "low_stock" => $lowStockProducts->count(),
                "categories" => Category::count(),
                "team" => User::count(),
            ],
            "recentInvoices" => Invoice::with(["user", "product"])
                ->latest()
                ->limit(6)
                ->get(),
            "topProducts" => $topProducts,
            "lowStockProducts" => $lowStockProducts,
            "recentActivity" => AuditLog::latest()->limit(6)->get(),
        ]);
    }
}
