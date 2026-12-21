<?php

use App\Http\Controllers\MetaLeadWebhookController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/webhooks/meta-leads', [MetaLeadWebhookController::class, 'verify']);
Route::post('/webhooks/meta-leads', [MetaLeadWebhookController::class, 'handle']);

// Fallback direct storage file server for cross-device portability (Windows/Linux/Mac)
Route::get('/storage/{path}', function ($path) {
    $cleaned = str_replace('..', '', $path);
    $filePath = storage_path('app/public/' . $cleaned);
    if (!file_exists($filePath)) {
        abort(404);
    }
    $mimeType = mime_content_type($filePath) ?: 'application/octet-stream';
    return response()->file($filePath, [
        'Content-Type' => $mimeType,
        'Access-Control-Allow-Origin' => '*',
        'Access-Control-Allow-Methods' => 'GET, HEAD, OPTIONS',
    ]);
})->where('path', '.*');
