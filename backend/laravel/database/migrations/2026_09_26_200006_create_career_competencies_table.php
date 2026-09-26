<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('career_competencies', function (Blueprint $table) {
            $table->id();
            $table->foreignId('career_profile_id')->constrained('career_profiles')->cascadeOnDelete();
            $table->enum('type', ['skill', 'language', 'software', 'certification'])->default('skill');
            $table->string('name', 150);
            // For skill / software: star level 1-5
            $table->unsignedTinyInteger('level')->nullable(); // 1-5
            // For language: speaking & writing proficiency
            $table->string('speaking_level', 20)->nullable(); // passive, active, very_active
            $table->string('writing_level', 20)->nullable();
            // For certification
            $table->string('issuer', 150)->nullable();
            $table->date('issued_date')->nullable();
            $table->date('expiry_date')->nullable();
            $table->boolean('no_expiry')->default(false);
            $table->string('certificate_no', 100)->nullable();
            $table->timestamps();

            $table->index(['career_profile_id', 'type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('career_competencies');
    }
};
