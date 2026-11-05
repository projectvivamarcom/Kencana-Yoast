<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('website_visit_logs')) {
            Schema::create('website_visit_logs', function (Blueprint $table) {
                $table->id();
                $table->string('path', 255)->default('/')->index();
                $table->string('title', 255)->nullable();
                $table->string('device_id', 64)->index();
                $table->string('device_category', 20)->default('mobile')->index(); // mobile, desktop, tablet
                $table->string('browser', 50)->nullable();
                $table->string('os', 50)->nullable();
                $table->string('channel', 50)->default('Direct')->index(); // Organic Search, Direct, Social, Referral
                $table->text('referrer')->nullable();
                $table->string('ip_hash', 64)->nullable()->index();
                $table->timestamp('visited_at')->useCurrent()->index();

                // Composite index for fast aggregation queries
                $table->index(['visited_at', 'device_category']);
                $table->index(['path', 'visited_at']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('website_visit_logs');
    }
};

