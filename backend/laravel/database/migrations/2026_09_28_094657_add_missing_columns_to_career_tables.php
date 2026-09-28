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
        if (Schema::hasTable('job_postings')) {
            Schema::table('job_postings', function (Blueprint $table) {
                if (!Schema::hasColumn('job_postings', 'slug')) {
                    $table->string('slug', 255)->nullable()->unique()->after('title');
                }
                if (!Schema::hasColumn('job_postings', 'views_count')) {
                    $table->unsignedInteger('views_count')->default(0)->after('applicants_count');
                }
            });
        }

        if (Schema::hasTable('career_applications')) {
            Schema::table('career_applications', function (Blueprint $table) {
                if (!Schema::hasColumn('career_applications', 'source')) {
                    $table->string('source', 30)->default('member')->after('career_profile_id');
                }
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasTable('job_postings')) {
            Schema::table('job_postings', function (Blueprint $table) {
                if (Schema::hasColumn('job_postings', 'slug')) {
                    $table->dropColumn('slug');
                }
                if (Schema::hasColumn('job_postings', 'views_count')) {
                    $table->dropColumn('views_count');
                }
            });
        }

        if (Schema::hasTable('career_applications')) {
            Schema::table('career_applications', function (Blueprint $table) {
                if (Schema::hasColumn('career_applications', 'source')) {
                    $table->dropColumn('source');
                }
            });
        }
    }
};
