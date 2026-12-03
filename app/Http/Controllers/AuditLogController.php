<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use Inertia\Response;

class AuditLogController extends Controller
{
    public function Index(): Response
    {
        return inertia()->render("AuditLogs", [
            "logs" => AuditLog::latest()->limit(300)->get(),
        ]);
    }
}
