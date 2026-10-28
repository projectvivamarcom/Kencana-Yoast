<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('career_health_screenings') && !Schema::hasColumn('career_health_screenings', 'has_chronic_illness')) {
            Schema::table('career_health_screenings', function (Blueprint $table) {
                $table->boolean('has_chronic_illness')->default(false)->after('career_profile_id');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('career_health_screenings') && Schema::hasColumn('career_health_screenings', 'has_chronic_illness')) {
            Schema::table('career_health_screenings', function (Blueprint $table) {
                $table->dropColumn('has_chronic_illness');
            });
        }
    }
};

