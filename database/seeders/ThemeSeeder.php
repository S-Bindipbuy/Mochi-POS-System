<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Themes;

class ThemeSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void {
        foreach (["light", "cupcake", "caramellatte", "tokyonight"] as $name) {
            Themes::firstOrCreate(["name" => $name]);
        }
    }
}
