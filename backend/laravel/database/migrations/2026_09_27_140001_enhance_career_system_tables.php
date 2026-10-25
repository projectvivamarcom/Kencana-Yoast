<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Add ATS and tracking columns to job_postings
        Schema::table('job_postings', function (Blueprint $table) {
            if (!Schema::hasColumn('job_postings', 'slug')) {
                $table->string('slug', 255)->nullable()->unique()->after('title');
            }
            if (!Schema::hasColumn('job_postings', 'views_count')) {
                $table->unsignedInteger('views_count')->default(0)->after('applicants_count');
            }
            if (!Schema::hasColumn('job_postings', 'benefits')) {
                $table->text('benefits')->nullable()->after('responsibilities');
            }
            if (!Schema::hasColumn('job_postings', 'education_level')) {
                $table->string('education_level', 50)->nullable()->after('type');
            }
            if (!Schema::hasColumn('job_postings', 'experience_level')) {
                $table->string('experience_level', 100)->nullable()->after('education_level');
            }
        });

        // 2. Add source tracking to career_applications
        Schema::table('career_applications', function (Blueprint $table) {
            if (!Schema::hasColumn('career_applications', 'source')) {
                $table->string('source', 50)->default('member')->after('career_profile_id');
                $table->index('source');
            }
        });

        // 3. Create career_email_logs table
        if (!Schema::hasTable('career_email_logs')) {
            Schema::create('career_email_logs', function (Blueprint $table) {
                $table->id();
                $table->foreignId('career_application_id')->nullable()->constrained('career_applications')->nullOnDelete();
                $table->string('sender_email', 150);
                $table->string('sender_name', 150)->nullable();
                $table->string('recipient_email', 150);
                $table->string('recipient_name', 150)->nullable();
                $table->string('template_type', 50)->default('custom'); // interview, assessment, offering, rejection, custom
                $table->string('subject', 255);
                $table->longText('body');
                $table->foreignId('sent_by_user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamp('sent_at')->useCurrent();
                $table->timestamps();

                $table->index(['career_application_id', 'created_at']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('career_email_logs');

        Schema::table('career_applications', function (Blueprint $table) {
            if (Schema::hasColumn('career_applications', 'source')) {
                $table->dropIndex(['source']);
                $table->dropColumn('source');
            }
        });

        Schema::table('job_postings', function (Blueprint $table) {
            $cols = ['slug', 'views_count', 'benefits', 'education_level', 'experience_level'];
            foreach ($cols as $col) {
                if (Schema::hasColumn('job_postings', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};

