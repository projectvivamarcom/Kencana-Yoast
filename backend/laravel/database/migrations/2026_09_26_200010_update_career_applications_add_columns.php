<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('career_applications', function (Blueprint $table) {
            // Link to job posting
            $table->foreignId('job_posting_id')->nullable()->constrained('job_postings')->nullOnDelete()->after('user_id');
            // Link to career profile snapshot
            $table->foreignId('career_profile_id')->nullable()->constrained('career_profiles')->nullOnDelete()->after('job_posting_id');
            // Interview info
            $table->dateTime('interview_at')->nullable()->after('status');
            $table->string('interview_location', 255)->nullable()->after('interview_at');
            $table->string('interview_type', 20)->default('offline')->after('interview_location'); // offline, online
            // HR notes (internal)
            $table->text('hr_notes')->nullable()->after('interview_type');
            // Rejection reason
            $table->string('rejection_reason', 255)->nullable()->after('hr_notes');
            // Stage label refinement
            // status: pending, reviewed, interview, offering, accepted, rejected
        });
    }

    public function down(): void
    {
        Schema::table('career_applications', function (Blueprint $table) {
            $table->dropForeign(['job_posting_id']);
            $table->dropForeign(['career_profile_id']);
            $table->dropColumn(['job_posting_id', 'career_profile_id', 'interview_at', 'interview_location', 'interview_type', 'hr_notes', 'rejection_reason']);
        });
    }
};
