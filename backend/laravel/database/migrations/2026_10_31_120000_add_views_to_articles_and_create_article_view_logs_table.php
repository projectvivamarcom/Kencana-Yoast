<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Add views column to articles table if not exists
        if (Schema::hasTable('articles') && !Schema::hasColumn('articles', 'views')) {
            Schema::table('articles', function (Blueprint $table) {
                $table->unsignedBigInteger('views')->default(0)->after('readability_score');
            });
        }

        // 2. Create article_view_logs table to track 24h unique device views
        if (!Schema::hasTable('article_view_logs')) {
            Schema::create('article_view_logs', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('article_id')->index();
                $table->string('device_id', 64)->index();
                $table->string('ip_hash', 64)->nullable()->index();
                $table->timestamp('viewed_at')->useCurrent()->index();

                // Composite index for fast 24-hour lookups
                $table->index(['article_id', 'device_id', 'viewed_at']);
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('article_view_logs');

        if (Schema::hasTable('articles') && Schema::hasColumn('articles', 'views')) {
            Schema::table('articles', function (Blueprint $table) {
                $table->dropColumn('views');
            });
        }
    }
};

