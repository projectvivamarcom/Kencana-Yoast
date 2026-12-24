<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Google Calendar & Meet API Configuration
    |--------------------------------------------------------------------------
    |
    | Isi environment variable berikut di .env untuk mengaktifkan pembuatan
    | event Google Calendar & link Google Meet secara otomatis:
    | - GOOGLE_CALENDAR_ENABLED=true
    | - GOOGLE_CLIENT_ID=...
    | - GOOGLE_CLIENT_SECRET=...
    | - GOOGLE_REFRESH_TOKEN=...
    | - GOOGLE_CALENDAR_ID=primary
    |
    */
    'calendar_enabled' => env('GOOGLE_CALENDAR_ENABLED', false),
    'client_id' => env('GOOGLE_CLIENT_ID', ''),
    'client_secret' => env('GOOGLE_CLIENT_SECRET', ''),
    'refresh_token' => env('GOOGLE_REFRESH_TOKEN', ''),
    'calendar_id' => env('GOOGLE_CALENDAR_ID', 'primary'),
];
