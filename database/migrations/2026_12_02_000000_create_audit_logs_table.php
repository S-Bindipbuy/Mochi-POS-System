<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create("audit_logs", function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger("user_id")->nullable()->index();
            $table->string("user_name")->nullable();
            $table->string("user_email")->nullable();
            $table->string("role", 50)->nullable();
            $table->string("action", 120);
            $table->string("method", 10);
            $table->string("path");
            $table->string("route")->nullable();
            $table->string("target_type", 80)->nullable();
            $table->unsignedBigInteger("target_id")->nullable();
            $table->string("target_label")->nullable();
            $table->json("changes")->nullable();
            $table->unsignedSmallInteger("status_code")->nullable();
            $table->string("ip_address", 45)->nullable();
            $table->text("user_agent")->nullable();
            $table->timestamps();

            $table->index("created_at");
        });
    }

    public function down(): void
    {
        Schema::dropIfExists("audit_logs");
    }
};
