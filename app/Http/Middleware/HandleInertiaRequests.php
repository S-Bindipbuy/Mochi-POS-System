<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;
use App\Models\Themes;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = "app";

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        if ($user) {
            $user->loadMissing(["role", "themes"]);
        }

        return [
            ...parent::share($request),
            "auth" => [
                "user" => $user
                    ? $user->only([
                        "id",
                        "name",
                        "email",
                        "image",
                        "themes_id",
                        "role_id",
                        "themes",
                        "role",
                    ])
                    : [],
            ],
            "theme" => Themes::all(),
            "flash" => [
                "success" => fn() => $request->session()->get("success"),
                "error" => fn() => $request->session()->get("error"),
                "invoice_id" => fn() => $request->session()->get("invoice_id"),
            ],
        ];
    }
}
