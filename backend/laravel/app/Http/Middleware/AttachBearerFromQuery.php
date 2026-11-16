<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AttachBearerFromQuery
{
    /**
     * Handle an incoming request.
     * If Authorization header is missing, check if ?token= or ?bearer= is present in query parameters.
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (!$request->headers->has('Authorization')) {
            $token = $request->query('token') ?: $request->query('bearer');
            if ($token && is_string($token)) {
                $request->headers->set('Authorization', 'Bearer ' . $token);
            }
        }

        return $next($request);
    }
}
