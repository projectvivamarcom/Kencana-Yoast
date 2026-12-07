<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('cookie_consent_logs') && !Schema::hasColumn('cookie_consent_logs', 'preferences')) {
            Schema::table('cookie_consent_logs', function (Blueprint $table) {
                $table->json('preferences')->nullable()->after('status');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('cookie_consent_logs') && Schema::hasColumn('cookie_consent_logs', 'preferences')) {
            Schema::table('cookie_consent_logs', function (Blueprint $table) {
                $table->dropColumn('preferences');
            });
        }
    }
};
