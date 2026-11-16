<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Schedule automatic background check for scheduled newsletter campaigns
Schedule::command('subscribers:process-campaigns')
    ->everyMinute()
    ->withoutOverlapping(10)
    ->runInBackground();

// Schedule 7x24h automated social media post insights tracking & final snapshot locking
Schedule::command('socmed:track-insights')
    ->everyFifteenMinutes()
    ->withoutOverlapping(10)
    ->runInBackground();

