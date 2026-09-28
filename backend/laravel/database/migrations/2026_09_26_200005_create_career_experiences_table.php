<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('career_experiences', function (Blueprint $table) {
            $table->id();
            $table->foreignId('career_profile_id')->constrained('career_profiles')->cascadeOnDelete();
            $table->enum('type', ['work', 'organization'])->default('work');
            // Work
            $table->string('company_name', 200);
            $table->string('position', 150);
            $table->string('employment_type', 30)->nullable(); // full_time, part_time, contract, internship
            $table->string('industry', 100)->nullable();
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->boolean('is_current')->default(false);
            $table->text('description')->nullable();
            $table->string('leave_reason', 255)->nullable();
            $table->unsignedBigInteger('last_salary')->nullable();
            // Reference contact (JSON: name, phone, position)
            $table->json('reference')->nullable();
            $table->boolean('is_fresh_graduate')->default(false);
            $table->timestamps();

            $table->index(['career_profile_id', 'type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('career_experiences');
    }
};
