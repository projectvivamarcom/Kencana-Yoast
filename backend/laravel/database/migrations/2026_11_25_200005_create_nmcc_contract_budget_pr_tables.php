<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // NMCC Contracts (Media contracts: OOH, TV, Radio, PNT, dll)
        Schema::create('nmcc_contracts', function (Blueprint $table) {
            $table->id();
            $table->string('contract_code', 50)->unique();

            // Polimorfik ke media record (ooh_placement, tv_record, radio_record, pnt_item, portal_publication)
            $table->string('media_type', 50); // ooh, tv, radio, portal, pnt, hijacking
            $table->unsignedBigInteger('media_record_id')->nullable();

            $table->foreignId('branch_id')->nullable()->constrained('branches')->nullOnDelete();
            $table->foreignId('vendor_id')->nullable()->constrained('nmcc_vendors')->nullOnDelete();
            $table->foreignId('campaign_id')->nullable()->constrained('nmcc_campaigns')->nullOnDelete();
            $table->foreignId('pic_user_id')->nullable()->constrained('users')->nullOnDelete();

            $table->string('contract_title', 300)->nullable();
            $table->date('contract_start')->nullable();
            $table->date('contract_end')->nullable();
            $table->decimal('contract_value', 15, 2)->nullable();

            $table->string('po_number', 100)->nullable();
            $table->date('po_date')->nullable();
            $table->string('po_file', 500)->nullable();

            $table->string('status', 50)->default('active'); // draft, active, expired, terminated
            $table->boolean('expiry_reminder_sent')->default(false);
            $table->integer('reminder_days_before')->default(30); // hari sebelum expiry untuk reminder

            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['media_type', 'media_record_id']);
            $table->index('branch_id');
            $table->index('status');
            $table->index('contract_end');
        });

        // Contract Documents
        Schema::create('nmcc_contract_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('contract_id')->constrained('nmcc_contracts')->cascadeOnDelete();
            $table->string('type', 50); // contract, po, invoice, addendum, lainnya
            $table->string('file_path', 500);
            $table->string('file_name', 300);
            $table->unsignedBigInteger('file_size')->nullable();
            $table->string('mime_type', 100)->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('contract_id');
            $table->index('type');
        });

        // NMCC Budget Overview per Media Type / Campaign / Branch
        Schema::create('nmcc_budget_plans', function (Blueprint $table) {
            $table->id();
            $table->integer('year');
            $table->string('media_type', 50); // ooh, tv, radio, portal, pnt, pr, hijacking
            $table->foreignId('branch_id')->nullable()->constrained('branches')->nullOnDelete(); // null = nasional
            $table->foreignId('campaign_id')->nullable()->constrained('nmcc_campaigns')->nullOnDelete();

            $table->decimal('budget_approved', 15, 2)->default(0);
            $table->decimal('budget_committed', 15, 2)->default(0); // Kontrak yang sudah ditandatangani
            // actual spending = SUM dari payments/invoices yang linked ke media records
            // remaining = budget_approved - budget_committed

            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('year');
            $table->index('media_type');
            $table->index('branch_id');
            $table->unique(['year', 'media_type', 'branch_id', 'campaign_id'], 'nmcc_budget_unique');
        });

        // PR Management: Media Contacts
        Schema::create('nmcc_media_contacts', function (Blueprint $table) {
            $table->id();
            $table->string('media_name', 200);
            $table->string('media_type', 100)->nullable(); // cetak, online, tv, radio
            $table->string('coverage', 50)->default('nasional'); // nasional, regional, lokal
            $table->string('province', 100)->nullable();
            $table->string('city', 100)->nullable();
            $table->string('contact_name', 150)->nullable();
            $table->string('contact_email', 150)->nullable();
            $table->string('contact_phone', 50)->nullable();
            $table->string('contact_position', 150)->nullable();
            $table->integer('da_score')->nullable();
            $table->integer('dr_score')->nullable();
            $table->boolean('is_active')->default(true);
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('media_type');
            $table->index('coverage');
            $table->index('is_active');
        });

        // PR Pitches & Komunikasi
        Schema::create('nmcc_pr_pitches', function (Blueprint $table) {
            $table->id();
            $table->foreignId('media_contact_id')->nullable()->constrained('nmcc_media_contacts')->nullOnDelete();
            $table->foreignId('campaign_id')->nullable()->constrained('nmcc_campaigns')->nullOnDelete();
            $table->foreignId('pic_user_id')->nullable()->constrained('users')->nullOnDelete();

            $table->date('pitch_date')->nullable();
            $table->string('pitch_subject', 500)->nullable();
            $table->text('pitch_notes')->nullable();
            $table->string('status', 50)->default('draft'); // draft, sent, follow_up, published, rejected

            // Jika berhasil dipublikasikan
            $table->foreignId('publication_id')->nullable()->constrained('nmcc_portal_publications')->nullOnDelete();

            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('status');
            $table->index('pitch_date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('nmcc_pr_pitches');
        Schema::dropIfExists('nmcc_media_contacts');
        Schema::dropIfExists('nmcc_budget_plans');
        Schema::dropIfExists('nmcc_contract_documents');
        Schema::dropIfExists('nmcc_contracts');
    }
};
