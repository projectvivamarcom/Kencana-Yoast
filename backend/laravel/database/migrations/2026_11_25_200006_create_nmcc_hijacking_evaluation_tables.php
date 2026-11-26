<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Hijacking & Tactical Media Activation Programs
        Schema::create('nmcc_hijacking_programs', function (Blueprint $table) {
            $table->id();
            $table->string('hijack_code', 50)->unique();
            $table->foreignId('pic_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('campaign_id')->nullable()->constrained('nmcc_campaigns')->nullOnDelete();
            $table->foreignId('vendor_id')->nullable()->constrained('nmcc_vendors')->nullOnDelete();

            $table->string('momentum_name', 300);
            $table->date('momentum_date')->nullable();
            $table->text('momentum_description')->nullable();

            $table->string('target_area', 500)->nullable(); // Nasional / Kota tertentu / Cabang tertentu
            $table->text('target_audience')->nullable();
            $table->text('creative_concept')->nullable();
            $table->json('channels')->nullable(); // array: ['ooh', 'tv', 'portal', 'radio']
            $table->text('objective')->nullable();

            $table->decimal('budget_estimate', 15, 2)->nullable();
            $table->decimal('budget_approved', 15, 2)->nullable();
            $table->string('proposal_file', 500)->nullable();

            // Workflow: idea → assessment → proposal → approval → execution → evaluation → closed
            $table->string('status', 50)->default('idea');
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();

            $table->date('timeline_start')->nullable();
            $table->date('timeline_end')->nullable();

            $table->text('result_notes')->nullable();
            $table->text('evaluation_notes')->nullable();

            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('status');
            $table->index('momentum_date');
            $table->index('timeline_end');
        });

        // Hijacking Documents
        Schema::create('nmcc_hijacking_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('hijacking_id')->constrained('nmcc_hijacking_programs')->cascadeOnDelete();
            $table->string('type', 50); // proposal, creative, execution_proof, evaluation, lainnya
            $table->string('file_path', 500);
            $table->string('file_name', 300);
            $table->unsignedBigInteger('file_size')->nullable();
            $table->string('mime_type', 100)->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('hijacking_id');
            $table->index('type');
        });

        // Performance KPI Targets
        Schema::create('nmcc_kpi_targets', function (Blueprint $table) {
            $table->id();
            $table->string('media_type', 50); // ooh, tv, radio, portal, pnt, pr, hijacking
            $table->integer('year');
            $table->integer('month')->nullable(); // null = tahunan
            $table->foreignId('branch_id')->nullable()->constrained('branches')->nullOnDelete();
            $table->foreignId('campaign_id')->nullable()->constrained('nmcc_campaigns')->nullOnDelete();

            $table->string('target_name', 200); // e.g. "Minimum OOH titik aktif", "Target spot TV"
            $table->decimal('target_value', 15, 4);
            $table->string('target_unit', 50)->nullable(); // titik, spot, artikel, bulan, %
            $table->text('description')->nullable();

            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['media_type', 'year', 'month']);
            $table->index('branch_id');
        });

        // Media Performance Evaluations
        Schema::create('nmcc_evaluations', function (Blueprint $table) {
            $table->id();
            $table->string('media_type', 50);
            $table->unsignedBigInteger('media_record_id')->nullable(); // ID di tabel media terkait
            $table->foreignId('evaluator_user_id')->nullable()->constrained('users')->nullOnDelete();

            $table->date('evaluation_date');
            $table->date('period_start')->nullable();
            $table->date('period_end')->nullable();

            $table->integer('compliance_score')->nullable();   // 0-100
            $table->integer('effectiveness_score')->nullable(); // 0-100

            // maintain, optimize, expand, rotate, renegotiate, stop
            $table->string('recommendation', 50)->nullable();
            $table->text('recommendation_notes')->nullable();
            $table->text('notes')->nullable();

            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['media_type', 'media_record_id']);
            $table->index('evaluation_date');
        });

        // In-App Notifications
        Schema::create('nmcc_notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->cascadeOnDelete(); // null = broadcast semua nmcc_marketing
            $table->string('type', 100); // expiry, proof_missing, underdelivery, overdue, approval_pending, overspend
            $table->string('media_type', 50)->nullable(); // ooh, tv, radio, pnt, contract, hijacking, dll
            $table->unsignedBigInteger('record_id')->nullable();
            $table->string('record_type', 100)->nullable(); // class name / table name

            $table->string('title', 300);
            $table->text('message');
            $table->string('action_url', 500)->nullable();
            $table->boolean('is_read')->default(false);

            $table->timestamps();

            $table->index('user_id');
            $table->index('is_read');
            $table->index('type');
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('nmcc_notifications');
        Schema::dropIfExists('nmcc_evaluations');
        Schema::dropIfExists('nmcc_kpi_targets');
        Schema::dropIfExists('nmcc_hijacking_documents');
        Schema::dropIfExists('nmcc_hijacking_programs');
    }
};
