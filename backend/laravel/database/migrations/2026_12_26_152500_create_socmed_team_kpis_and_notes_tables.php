<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('socmed_team_kpis', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('employee_name');
            $table->string('job_title')->default('Desain & Edit Digital');
            $table->string('job_code', 32)->default('DED');
            $table->string('supervisor_title')->default('SPV Digital Marketing');
            $table->string('subordinates')->default('-');
            $table->string('period_month', 7); // YYYY-MM
            $table->json('objectives');
            $table->json('discipline');
            $table->decimal('total_kpi_score', 5, 2)->default(0);
            $table->string('kpi_category', 32)->default('SANGAT RENDAH');
            $table->decimal('total_discipline_score', 5, 2)->default(0);
            $table->decimal('final_score', 5, 2)->default(0);
            $table->text('evaluator_notes')->nullable();
            $table->json('validation_data')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['period_month', 'job_code']);
        });

        Schema::create('socmed_meeting_notes', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->date('meeting_date');
            $table->string('participants')->nullable();
            $table->text('summary');
            $table->json('action_items')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('meeting_date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('socmed_meeting_notes');
        Schema::dropIfExists('socmed_team_kpis');
    }
};
