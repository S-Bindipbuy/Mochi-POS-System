<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Throwable;

class ProductSeeder extends Seeder
{
    private const API_URL = "https://www.themealdb.com/api/json/v1/1/search.php?s=";

    /**
     * A local fallback keeps seeding useful when the demo API is offline.
     *
     * @var array<int, array{name: string, category: string, price: float, qty: int, description: string, image: string}>
     */
    private const FALLBACK_PRODUCTS = [
        [
            "name" => "Margherita Pizza",
            "category" => "food",
            "price" => 12.5,
            "qty" => 24,
            "description" => "Tomato, mozzarella and basil on a crisp crust.",
            "image" => "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80",
        ],
        [
            "name" => "Classic Cheeseburger",
            "category" => "food",
            "price" => 10.0,
            "qty" => 18,
            "description" => "Beef patty, melted cheese, pickles and house sauce.",
            "image" => "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80",
        ],
        [
            "name" => "Chicken Ramen",
            "category" => "food",
            "price" => 13.75,
            "qty" => 15,
            "description" => "Springy noodles in a warm, savoury broth.",
            "image" => "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=80",
        ],
        [
            "name" => "Caesar Salad",
            "category" => "food",
            "price" => 8.5,
            "qty" => 20,
            "description" => "Crisp greens, parmesan and a creamy dressing.",
            "image" => "https://images.unsplash.com/photo-1546793665-c74683f339c1?auto=format&fit=crop&w=900&q=80",
        ],
        [
            "name" => "Salmon Sushi",
            "category" => "food",
            "price" => 15.0,
            "qty" => 12,
            "description" => "Fresh salmon rolls with rice and nori.",
            "image" => "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=80",
        ],
        [
            "name" => "Berry Pancakes",
            "category" => "food",
            "price" => 9.25,
            "qty" => 16,
            "description" => "Fluffy pancakes with berries and maple syrup.",
            "image" => "https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=900&q=80",
        ],
        [
            "name" => "Iced Matcha Latte",
            "category" => "drink",
            "price" => 5.5,
            "qty" => 30,
            "description" => "Stone-ground matcha shaken with cold milk.",
            "image" => "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=900&q=80",
        ],
        [
            "name" => "Strawberry Milkshake",
            "category" => "drink",
            "price" => 6.0,
            "qty" => 22,
            "description" => "Creamy vanilla ice cream blended with strawberries.",
            "image" => "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=900&q=80",
        ],
        [
            "name" => "Iced Coffee",
            "category" => "drink",
            "price" => 4.25,
            "qty" => 40,
            "description" => "Slow-brewed coffee over ice with a splash of milk.",
            "image" => "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80",
        ],
    ];

    public function run(): void
    {
        $categories = [
            "food" => Category::firstOrCreate(["name" => "food"]),
            "drink" => Category::firstOrCreate(["name" => "drink"]),
        ];

        $products = collect($this->mealApiProducts())
            ->merge($this->fallbackProductsByCategory("drink"))
            ->unique("name")
            ->values();

        foreach ($products as $product) {
            Product::updateOrCreate(
                ["name" => $product["name"]],
                [
                    "qty" => $product["qty"],
                    "price" => $product["price"],
                    "image" => $product["image"],
                    "description" => $product["description"],
                    "category_id" => $categories[$product["category"]]->id,
                ],
            );
        }

        $this->replaceLegacyImage();
    }

    /**
     * Pull demo food data from TheMealDB and turn it into shop products.
     *
     * @return array<int, array{name: string, category: string, price: float, qty: int, description: string, image: string}>
     */
    private function mealApiProducts(): array
    {
        try {
            $meals = Http::timeout(10)
                ->acceptJson()
                ->get(self::API_URL)
                ->throw()
                ->json("meals");
        } catch (Throwable) {
            $meals = null;
        }

        if (!is_array($meals) || $meals === []) {
            return $this->fallbackProductsByCategory("food");
        }

        return collect($meals)
            ->filter(
                fn($meal) => is_array($meal)
                    && !empty($meal["strMeal"])
                    && !empty($meal["strMealThumb"]),
            )
            ->take(10)
            ->values()
            ->map(function (array $meal, int $index): array {
                $description = trim(
                    preg_replace("/\s+/", " ", strip_tags($meal["strInstructions"] ?? "")),
                );

                return [
                    "name" => Str::limit(Str::title($meal["strMeal"]), 80, ""),
                    "category" => "food",
                    "price" => round(7.5 + ($index * 1.25), 2),
                    "qty" => 10 + ($index * 2),
                    "description" => Str::limit(
                        $description !== "" ? $description : "Fresh from the kitchen.",
                        180,
                    ),
                    "image" => $meal["strMealThumb"],
                ];
            })
            ->all();
    }

    /**
     * @return array<int, array{name: string, category: string, price: float, qty: int, description: string, image: string}>
     */
    private function fallbackProductsByCategory(string $category): array
    {
        return array_values(array_filter(
            self::FALLBACK_PRODUCTS,
            fn(array $product) => $product["category"] === $category,
        ));
    }

    /**
     * The original seeder used a local image that no longer exists.
     */
    private function replaceLegacyImage(): void
    {
        Product::where("image", "images/pizza.png")->update([
            "image" => "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80",
            "price" => 12.5,
            "qty" => 24,
            "description" => "Tomato, mozzarella and basil on a crisp crust.",
        ]);
    }
}
