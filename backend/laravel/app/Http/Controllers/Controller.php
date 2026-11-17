<?php

namespace App\Http\Controllers;

use OpenApi\Attributes as OA;

#[OA\Info(
    version: "1.0.0",
    title: "Kencana API Ecosystem Documentation",
    description: "Dokumentasi resmi API Kencana Website & Admin Ecosystem (Laravel 11 & Sanctum)",
    contact: new OA\Contact(
        name: "Kencana Dev Team",
        email: "admin@kencanaindonesia.co.id"
    )
)]
#[OA\Server(
    url: "/api",
    description: "API Base URL (/api)"
)]
#[OA\SecurityScheme(
    securityScheme: "bearerAuth",
    type: "http",
    scheme: "bearer",
    bearerFormat: "Sanctum",
    description: "Masukkan Sanctum token dari login: Bearer {token}"
)]
#[OA\Tag(name: "Authentication", description: "Endpoint autentikasi admin & staff")]
#[OA\Tag(name: "Dashboard", description: "Endpoint statistik & analitik dashboard admin")]
#[OA\Tag(name: "Articles", description: "Endpoint manajemen artikel & berita Kencana")]
abstract class Controller
{
    //
}



