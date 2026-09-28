<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('career_additional_info', function (Blueprint $table) {
            $table->id();
            $table->foreignId('career_profile_id')->constrained('career_profiles')->cascadeOnDelete();

            // Documents
            $table->string('cv_path')->nullable();
            $table->string('cv_filename')->nullable();
            $table->string('ijazah_path')->nullable();
            $table->string('ijazah_filename')->nullable();

            // Work preferences
            $table->boolean('willing_shift')->default(false);
            $table->boolean('willing_relocate')->default(false);
            $table->boolean('willing_overtime')->default(false);
            $table->string('available_in', 30)->nullable(); // 2_weeks, 1_month, 2_months, 3_months
            $table->unsignedBigInteger('expected_salary')->nullable();
            $table->json('job_interests')->nullable(); // max 3 interests

            // KMB History
            $table->boolean('worked_at_kmb_before')->default(false);
            $table->string('kmb_history_detail', 255)->nullable();
            $table->boolean('recommended_by_employee')->default(false);
            $table->string('recommender_name', 150)->nullable();
            $table->string('info_source', 50)->nullable(); // website, instagram, linkedin, referral, jobstreet, other

            $table->timestamps();
            $table->unique('career_profile_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('career_additional_info');
    }
};
