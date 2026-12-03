<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use App\Models\User;
use App\Models\Themes;
use App\Models\Role;
use App\Models\ShopSetting;
use App\Support\AuditLogger;
use Inertia\Response;

class UserController extends Controller
{
    public function All(): Response
    {
        return inertia("User", [
            "users" => User::with(["themes:id,name", "role"])->get([
                "id",
                "name",
                "email",
                "image",
                "themes_id",
                "role_id",
            ]),
            "roles" => Role::all()
        ]);
    }

    public function Login(): RedirectResponse
    {
        $user = request()->validate([
            "email" => "required|email",
            "password" => "required|string|min:8",
        ]);
        if (!Auth::attempt($user)) {
            return redirect("login");
        }
        request()->session()->regenerate();
        if (Auth::user() -> isUser()) {
            return redirect("pos");
        }
        if (Auth::user() -> isAdmin()) {
            return redirect("dashboard");
        }
        return redirect("pos");
    }
    public function Logout(Request $request): RedirectResponse
    {
        $user = $request->user();
        DB::table("cart_reservations")
            ->where("session_id", $request->session()->getId())
            ->delete();

        AuditLogger::record(
            $request,
            "Signed out",
            "User",
            $user?->id,
            $user?->name,
            302,
        );

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect("login");
    }

    public function Profile(): Response
    {
        return inertia("Profile");
    }

    public function UpdateProfile(Request $request): RedirectResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            "name" => ["required", "string", "max:255"],
            "email" => [
                "required",
                "email",
                "max:255",
                Rule::unique("users", "email")->ignore($user->id),
            ],
            "image" => ["nullable", "image", "mimes:jpeg,png,jpg,webp", "max:2048"],
        ]);

        if ($request->hasFile("image")) {
            $image = $request->file("image");
            $imageName = $image->hashName();
            $image->storeAs("users", $imageName, "public");
            $validated["image"] = $imageName;
        }

        $user->update($validated);
        $user->refresh()->loadMissing(["role", "themes"]);

        return redirect("/profile")->with(
            "success",
            "Profile updated successfully.",
        );
    }

    public function Settings(): Response
    {
        return inertia("Settings", [
            "taxPercent" => (float) (ShopSetting::query()
                ->whereKey("tax_percent")
                ->value("value") ?? config("shop.tax_percent", 0)),
        ]);
    }

    public function UpdateSettings(Request $request): RedirectResponse
    {
        $rules = [
            "themes_id" => ["required", "exists:themes,id"],
            "current_password" => [
                "nullable",
                Rule::requiredIf(
                    fn() => filled($request->input("password")),
                ),
                "current_password",
            ],
            "password" => ["nullable", "string", "min:12", "confirmed"],
        ];

        $isAdmin = $request->user()->isAdmin();
        if ($isAdmin) {
            $rules["tax_percent"] = ["required", "numeric", "min:0", "max:100"];
        }

        $validated = $request->validate($rules);

        $updates = ["themes_id" => $validated["themes_id"]];
        $passwordChanged = filled($validated["password"] ?? null);

        if ($passwordChanged) {
            $updates["password"] = $validated["password"];
        }

        $request->user()->update($updates);
        if ($isAdmin) {
            ShopSetting::updateOrCreate(
                ["key" => "tax_percent"],
                ["value" => (string) $validated["tax_percent"]],
            );
        }
        $request->user()->refresh()->loadMissing(["role", "themes"]);

        return redirect("/settings")->with(
            "success",
            $passwordChanged
                ? "Password and settings updated successfully."
                : ($isAdmin
                    ? "Shop settings updated successfully."
                    : "Theme updated successfully."),
        );
    }

    public function Theme(): RedirectResponse
    {
        $themes = request()->validate([
            "themes" => "required|string",
        ]);
        $auth = Auth::user();
        $auth->update([
            "themes_id" => Themes::find(request()->themes)
                ? request()->themes
                : $auth->themes_id,
        ]);
        return redirect()->back();
    }

    public function Delete(): RedirectResponse
    {
        $user = request()->validate([
            "id" => "required",
        ]);
        User::find($user["id"])->delete();
        return redirect()->back();
    }

    public function InsertUser()
    {
        $user = request()->validate([
            "name" => ["required", "string", "max:255"],
            "email" => ["required", "email", "max:255", Rule::unique("users", "email")],
            "image" => ["nullable", "image", "mimes:jpeg,png,jpg,webp", "max:2048"],
            "password" => ["required", "string", "min:8"],
            "themes_id" => ["required", "exists:themes,id"],
            "role_id" => ["required", "exists:roles,id"],
        ]);

        if (request()->hasFile("image")) {
            $imagePath = request()->file("image");
            $imageName = $imagePath->hashName();
            $imagePath -> storeAs('users', $imageName, 'public');
            $user["image"] = $imageName;
        } else {
            // The current users table requires an image value; an empty value
            // lets team members be created without uploading a profile photo.
            $user["image"] = "";
        }

        $newuser = User::create($user);
        return redirect() -> back();
    }
    public function UpdateUser(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            "id" => ["required", "integer", "exists:users,id"],
            "name" => ["required", "string", "max:255"],
            "email" => [
                "required",
                "email",
                "max:255",
                Rule::unique("users", "email")->ignore($request->integer("id")),
            ],
            "role_id" => ["required", "exists:roles,id"],
            "themes_id" => ["required", "exists:themes,id"],
            "password" => ["nullable", "string", "min:8"],
            "image" => ["nullable", "image", "mimes:jpeg,png,jpg,webp", "max:2048"],
        ]);

        $user = User::findOrFail($validated["id"]);
        $updates = collect($validated)->only(["name", "email", "role_id", "themes_id"])->all();

        if (filled($validated["password"] ?? null)) {
            $updates["password"] = $validated["password"];
        }

        if ($request->hasFile("image")) {
            $image = $request->file("image");
            $imageName = $image->hashName();
            $image->storeAs("users", $imageName, "public");
            $updates["image"] = $imageName;
        }

        $user->update($updates);
        return redirect()->back()->with("success", "Team member updated successfully.");
    }
}
