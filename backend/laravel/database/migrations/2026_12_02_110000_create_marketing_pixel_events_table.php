<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('marketing_pixel_events')) {
            Schema::create('marketing_pixel_events', function (Blueprint $table) {
                $table->id();
                $table->string('device_id', 64)->index();
                $table->unsignedBigInteger('user_id')->nullable()->index();
                $table->string('event_name', 50)->index(); // PageView, ViewContent, Lead, Contact
                $table->string('content_name', 255)->nullable();
                $table->string('content_category', 100)->nullable()->index();
                $table->string('content_id', 120)->nullable();
                $table->string('path', 255)->default('/')->index();
                $table->text('referrer')->nullable();
                $table->string('channel', 50)->default('Direct')->index();
                $table->string('utm_source', 100)->nullable()->index();
                $table->string('utm_medium', 100)->nullable();
                $table->string('utm_campaign', 150)->nullable();
                $table->string('device_category', 20)->default('desktop')->index();
                $table->string('browser', 50)->nullable();
                $table->string('os', 50)->nullable();
                $table->string('consent_status', 20)->default('accepted')->index();
                $table->timestamp('occurred_at')->useCurrent()->index();

                $table->index(['occurred_at', 'event_name']);
                $table->index(['device_id', 'occurred_at']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('marketing_pixel_events');
    }
};
