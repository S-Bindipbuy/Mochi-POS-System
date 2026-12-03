<?php

namespace Database\Seeders;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Seeder;
use App\Models\User;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $password = config("shop.seed_admin_password");
        if (app()->environment("production") && (!is_string($password) || strlen($password) < 16)) {
            throw new \RuntimeException(
                "Set ADMIN_SEED_PASSWORD to a unique password of at least 16 characters before seeding in production.",
            );
        }

        User::updateOrCreate(
            ["email" => "admin@example.com"],
            [
                "name" => "admin",
                "password" => Hash::make($password ?: "admin123"),
                "image" => "",
                "themes_id" => "1",
                "role_id" => "1",
            ],
        );
    }
}
