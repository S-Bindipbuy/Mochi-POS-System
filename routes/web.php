<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuditLogController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\InvoiceController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\ProductController;
use App\Http\Middleware\Dashboard;
use App\Http\Middleware\Admin;
use App\Http\Middleware\User;
// Route for Admin

Route::get("/", function () {
    return redirect("login");
});

Route::middleware(Dashboard::class)->group(function () {
    Route::get("/profile", [UserController::class, "Profile"]);
    Route::post("/profile", [UserController::class, "UpdateProfile"]);
    Route::get("/settings", [UserController::class, "Settings"]);
    Route::post("/settings", [UserController::class, "UpdateSettings"]);
    Route::get("/search/products", [ProductController::class, "Search"]);
    Route::get("/stock/events", [ProductController::class, "StockEvents"]);

    Route::middleware(User::class) -> group(function () {
        Route::post("/cart/reserve", [ProductController::class, "ReserveCart"]);
        Route::post('/checkout', [InvoiceController::class, 'Checkout']);
        Route::get("/my-orders", [InvoiceController::class, "MyOrders"]);
        Route::get("/pos", [ProductController::class, "Order"]);
    });

    Route::middleware(Admin::class) -> group(function() {
        Route::get("/dashboard", [DashboardController::class, "Index"]);
        Route::get("/audit", [AuditLogController::class, "Index"]);
        Route::get("/user", [UserController::class, "All"]);
        Route::post("/insert/cat", [CategoryController::class, "Insert"]);
        Route::post("/update/cat", [CategoryController::class, "Update"]);
        Route::post("/delete/cat", [CategoryController::class, "Delete"]);
        Route::post("/user_delete", [UserController::class, "Delete"]);
        //Route for invoice

        // Route for Product
        Route::get("/invoice", [InvoiceController::class, "Invoice"]);
        Route::get("/product", [ProductController::class, "Show"]);
        Route::get("/stock", [ProductController::class, "Stock"]);
        Route::post("/stock/update", [ProductController::class, "UpdateStock"]);
        Route::post('/update/product', [ProductController::class, 'Update']);
        Route::post('/product/availability', [ProductController::class, 'UpdateAvailability']);
        Route::post("/insert/product", [ProductController::class, "Insert"]);
        Route::post("/delete/product", [ProductController::class, "Delete"]);
        Route::post("/insert/user", [UserController::class, "InsertUser"]);
        Route::post("/update/user", [UserController::class, "UpdateUser"]);

        //Route for category
        Route::get("/category", [ProductController::class, "category"]);
    });
});

// Route for User
/* Route::post("/ChangeTheme", [AdminController::class, "Theme"]); */

Route::post("/user/logout", [UserController::class, "Logout"]);

//Route for Login
Route::get("/login", function () {
    return inertia()->render("Login");
});

Route::post("Login", [UserController::class, "Login"])->middleware("throttle:5,1");
