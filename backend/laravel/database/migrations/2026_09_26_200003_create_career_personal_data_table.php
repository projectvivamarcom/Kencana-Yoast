<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('career_personal_data', function (Blueprint $table) {
            $table->id();
            $table->foreignId('career_profile_id')->constrained('career_profiles')->cascadeOnDelete();
            // Identity
            $table->string('full_name', 150);
            $table->string('nik', 16)->nullable();
            $table->date('birth_date')->nullable();
            $table->string('birth_place', 100)->nullable();
            $table->enum('gender', ['male', 'female'])->nullable();
            $table->string('religion', 30)->nullable();
            $table->string('marital_status', 30)->nullable();
            $table->string('blood_type', 5)->nullable();
            $table->string('nationality', 30)->default('WNI');
            // Physical
            $table->unsignedSmallInteger('height_cm')->nullable();
            $table->unsignedSmallInteger('weight_kg')->nullable();
            // Address
            $table->text('address')->nullable();
            $table->string('village', 100)->nullable();
            $table->string('district', 100)->nullable();
            $table->string('city', 100)->nullable();
            $table->string('province', 100)->nullable();
            $table->string('postal_code', 10)->nullable();
            $table->string('phone', 30)->nullable();
            // Vehicles & SIM
            $table->json('vehicles')->nullable();  // ["motor", "mobil"]
            $table->json('sim_types')->nullable(); // ["A", "C"]
            // Professional
            $table->text('description')->nullable(); // about me, max 500 chars
            $table->string('linkedin_url', 255)->nullable();
            $table->timestamps();

            $table->unique('career_profile_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('career_personal_data');
    }
};
