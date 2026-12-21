<?php

use App\Http\Middleware\AttachBearerFromQuery;
use App\Http\Middleware\CheckPermission;
use App\Http\Middleware\SwaggerAccess;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias([
            'permission'    => CheckPermission::class,
            'swagger.access' => SwaggerAccess::class,
        ]);
        // Exempt all API routes and Meta Lead Ads webhook from CSRF checks
        $middleware->validateCsrfTokens(except: [
            'api/*',
            'api/v1/*',
            'webhooks/meta-leads',
        ]);
        // Support token in query parameter for direct browser downloads
        $middleware->prependToGroup('api', AttachBearerFromQuery::class);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );
    })->create();
