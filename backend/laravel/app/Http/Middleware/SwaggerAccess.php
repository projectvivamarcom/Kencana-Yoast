<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Middleware: Batasi akses Swagger UI hanya untuk admin/super-admin.
 *
 * Di production: user harus sudah login via /api/v1/auth/login
 * dan menyertakan Bearer token di header Authorization.
 *
 * Di local (APP_ENV=local): akses bebas tanpa token.
 */
class SwaggerAccess
{
    public function handle(Request $request, Closure $next): Response
    {
        // Di local dev, bebas akses tanpa auth
        if (app()->environment('local', 'development')) {
            return $next($request);
        }

        // Di staging/production: wajib Bearer token Sanctum
        $user = $request->user('sanctum');

        if (! $user) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Akses Swagger UI memerlukan autentikasi admin. Silakan login terlebih dahulu di /api/v1/auth/login dan sertakan Bearer token di header Authorization.',
            ], 401);
        }

        // Hanya role admin ke atas yang boleh
        $allowedRoles = ['super_admin', 'admin', 'dev'];
        if (! in_array($user->role, $allowedRoles, true)) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Akses Swagger UI hanya untuk administrator.',
            ], 403);
        }

        return $next($request);
    }
}
