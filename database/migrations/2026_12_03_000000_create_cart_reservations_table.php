<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('cart_reservations', function (Blueprint $table) {
            $table->id();
            $table->string('session_id');
            $table->foreignId('product_id')->constrained('product')->cascadeOnDelete();
            $table->unsignedInteger('qty');
            $table->timestamp('expires_at')->index();
            $table->timestamps();
            $table->unique(['session_id', 'product_id']);
            $table->index(['product_id', 'expires_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cart_reservations');
    }
};
