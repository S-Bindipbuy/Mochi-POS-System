<?php

namespace App\Http\Middleware;

use App\Support\AuditLogger;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AuditActions
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        if (
            in_array(
                $request->method(),
                ["POST", "PUT", "PATCH", "DELETE"],
                true,
            )
            && trim($request->path(), "/") !== "user/logout"
        ) {
            AuditLogger::logRequest($request, $response->getStatusCode());
        }

        return $response;
    }
}
