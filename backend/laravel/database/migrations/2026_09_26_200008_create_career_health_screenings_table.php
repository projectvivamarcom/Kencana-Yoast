<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('career_health_screenings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('career_profile_id')->constrained('career_profiles')->cascadeOnDelete();

            // Group A - Chronic diseases (boolean each)
            $table->boolean('blood_pressure')->default(false);
            $table->boolean('heart_disease')->default(false);
            $table->boolean('lung_disease')->default(false); // TBC, Asthma, Bronchitis
            $table->boolean('diabetes')->default(false);
            $table->boolean('kidney_disease')->default(false);
            $table->boolean('bone_disorder')->default(false); // Tulang, Sendi, Otot
            $table->boolean('mental_disorder')->default(false);
            $table->boolean('skin_disease')->default(false);
            $table->boolean('substance_abuse')->default(false); // Narkotika, Alkohol
            $table->boolean('digestive_disorder')->default(false);

            // Group B - Physical condition
            $table->string('vision_left', 30)->default('normal');  // normal, minus, plus, astigmatism
            $table->string('vision_right', 30)->default('normal');
            $table->string('hearing_left', 30)->default('normal'); // normal, mild, moderate, severe
            $table->string('hearing_right', 30)->default('normal');
            $table->boolean('uses_glasses')->default(false);
            $table->boolean('color_blind')->default(false);
            $table->boolean('physical_disability')->default(false);
            $table->string('disability_detail', 255)->nullable();

            // Group C - History
            $table->boolean('surgery_history')->default(false);
            $table->string('surgery_detail', 500)->nullable();
            $table->boolean('allergy')->default(false);
            $table->string('allergy_detail', 255)->nullable();
            $table->text('additional_notes')->nullable();
            $table->text('treatment_notes')->nullable(); // Penjelasan pengobatan yang dilakukan

            $table->timestamps();
            $table->unique('career_profile_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('career_health_screenings');
    }
};
