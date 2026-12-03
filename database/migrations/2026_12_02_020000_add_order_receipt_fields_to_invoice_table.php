<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table("invoice", function (Blueprint $table) {
            $table->uuid("order_reference")->nullable()->index();
            $table->decimal("tax_rate", 5, 2)->default(0);
            $table->decimal("tax_amount", 10, 2)->default(0);
        });
    }

    public function down(): void
    {
        Schema::table("invoice", function (Blueprint $table) {
            $table->dropIndex(["order_reference"]);
            $table->dropColumn(["order_reference", "tax_rate", "tax_amount"]);
        });
    }
};
