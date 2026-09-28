<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('job_postings', function (Blueprint $table) {
            $table->id();
            $table->string('title', 200);
            $table->string('department', 100)->nullable();
            $table->string('location', 100)->nullable();
            $table->enum('type', ['full_time', 'part_time', 'contract', 'internship'])->default('full_time');
            $table->text('description')->nullable();
            $table->text('requirements')->nullable();
            $table->text('responsibilities')->nullable();
            $table->string('salary_range', 100)->nullable(); // e.g. "5-8 juta"
            $table->enum('status', ['open', 'draft', 'closed'])->default('draft');
            $table->date('deadline')->nullable();
            $table->unsignedInteger('applicants_count')->default(0);
            $table->timestamps();

            $table->index(['status', 'deadline']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('job_postings');
    }
};
