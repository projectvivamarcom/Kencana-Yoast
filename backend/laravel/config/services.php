<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'figma' => [
        'token' => env('FIGMA_ACCESS_TOKEN'),
    ],

    'meta_leads' => [
        'webhook_enabled' => (bool) env('META_WEBHOOK_ENABLED', false),
        'app_id' => env('META_APP_ID', '1139240732149247'),
        'app_secret' => env('META_APP_SECRET'),
        'business_id' => env('META_BUSINESS_ID', '142514360718780'),
        'page_id' => env('META_PAGE_ID', '101008674974838'),
        'page_access_token' => env('META_PAGE_ACCESS_TOKEN'),
        'verify_token' => env('META_WEBHOOK_VERIFY_TOKEN'),
        'graph_api_version' => env('META_GRAPH_API_VERSION', 'v21.0'),
        'graph_api_timeout' => (int) env('META_GRAPH_API_TIMEOUT', 15),
    ],

    'leads_sheet_import' => [
        'enabled' => (bool) env('LEADS_SHEET_IMPORT_ENABLED', false),
        'api_key' => env('LEADS_SHEET_IMPORT_API_KEY'),
    ],

];
