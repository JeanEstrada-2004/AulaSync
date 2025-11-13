<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SyncTokenMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $expected = env('SYNC_TOKEN');
        if (!$expected) {
            // Si no hay token configurado, permitir (modo dev)
            return $next($request);
        }
        $auth = $request->headers->get('Authorization', '');
        if (!preg_match('/^Bearer\s+(.+)$/i', $auth, $m)) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }
        $token = $m[1] ?? '';
        if (!hash_equals($expected, $token)) {
            return response()->json(['message' => 'Forbidden'], 403);
        }
        return $next($request);
    }
}

