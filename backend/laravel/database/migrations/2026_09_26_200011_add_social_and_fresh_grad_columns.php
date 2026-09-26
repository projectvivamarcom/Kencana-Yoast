<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('career_profiles', function (Blueprint $table) {
            if (!Schema::hasColumn('career_profiles', 'is_fresh_graduate')) {
                $table->boolean('is_fresh_graduate')->default(false)->after('is_open_to_work');
            }
        });

        Schema::table('career_personal_data', function (Blueprint $table) {
            if (!Schema::hasColumn('career_personal_data', 'social_media')) {
                $table->json('social_media')->nullable()->after('linkedin_url');
            }
        });
    }

    public function down(): void
    {
        Schema::table('career_profiles', function (Blueprint $table) {
            if (Schema::hasColumn('career_profiles', 'is_fresh_graduate')) {
                $table->dropColumn('is_fresh_graduate');
            }
        });

        Schema::table('career_personal_data', function (Blueprint $table) {
            if (Schema::hasColumn('career_personal_data', 'social_media')) {
                $table->dropColumn('social_media');
            }
        });
    }
};
