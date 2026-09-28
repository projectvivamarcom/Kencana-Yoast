<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('career_educations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('career_profile_id')->constrained('career_profiles')->cascadeOnDelete();
            $table->string('level', 20); // SD, SMP, SMA, D3, S1, S2, S3, etc
            $table->string('institution_name', 200);
            $table->string('major', 150)->nullable();
            $table->year('start_year')->nullable();
            $table->year('end_year')->nullable();
            $table->boolean('is_current')->default(false);
            $table->decimal('gpa', 4, 2)->nullable();     // e.g. 3.52
            $table->decimal('gpa_max', 4, 2)->nullable(); // e.g. 4.00
            $table->string('achievement', 255)->nullable();
            $table->timestamps();

            $table->index('career_profile_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('career_educations');
    }
};
