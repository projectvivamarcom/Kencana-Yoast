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

// Schedule daily automated event evaluation reminders (H+1 to H+7 for reports, H+85 to H+90 for sales updates)
Schedule::command('events:send-reminders')
    ->dailyAt('08:00')
    ->withoutOverlapping(10)
    ->runInBackground();

// Schedule automated social media reminders (approaching posting deadlines, production deadlines, and KOL meetings)
Schedule::command('socmed:send-reminders')
    ->everyTwoHours()
    ->withoutOverlapping(10)
    ->runInBackground();



