<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('career_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('photo_path')->nullable();
            $table->unsignedTinyInteger('completion_pct')->default(0); // 0-100
            $table->boolean('is_open_to_work')->default(false);
            // Section completion flags (bitmask alternative: individual booleans for clarity)
            $table->boolean('personal_done')->default(false);
            $table->boolean('education_done')->default(false);
            $table->boolean('experience_done')->default(false);
            $table->boolean('competency_done')->default(false);
            $table->boolean('family_done')->default(false);
            $table->boolean('health_done')->default(false);
            $table->boolean('additional_done')->default(false);
            $table->timestamps();

            $table->unique('user_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('career_profiles');
    }
};
