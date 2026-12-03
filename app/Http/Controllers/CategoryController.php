<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Category;

class CategoryController extends Controller
{
    public function Insert() {
        $category = request()->validate([
            "name" => ["required", "string", "max:255"],
        ]);
        Category::create($category);
        return redirect("category")->with("success", "Category added successfully.");
    }

    public function Delete() {
        $validated = request()->validate([
            "id" => ["required", "integer", "exists:categories,id"],
        ]);
        Category::findOrFail($validated["id"])->delete();
        return redirect("category")->with("success", "Category deleted successfully.");
    }

    public function Update() {
        $validated = request()->validate([
            "id" => ["required", "integer", "exists:categories,id"],
            "name" => ["required", "string", "max:255"],
        ]);
        Category::findOrFail($validated["id"])->update([
            "name" => $validated["name"],
        ]);
        return redirect("category")->with("success", "Category updated successfully.");
    }
}
