<?php

use App\Support\HrRequestPermissions;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * HR Request (Design Loker / Design ID Card)
 * Modul terpisah dari Request Konten (content_requests), namun terhubung
 * ke antrean pekerjaan Tim Produksi melalui kolom status/assigned_to/result_link.
 */
return new class extends Migration
{
    public function up(): void
    {
        // Master: Email kontak untuk materi loker
        Schema::create('hr_contact_emails', function (Blueprint $table) {
            $table->id();
            $table->string('label', 150)->nullable();       // nama / keterangan (mis. "HRD Surabaya")
            $table->string('email', 191)->unique();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // Master: Nomor telepon kontak untuk materi loker
        Schema::create('hr_contact_phones', function (Blueprint $table) {
            $table->id();
            $table->string('label', 150)->nullable();
            $table->string('phone', 30)->unique();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // Master: Template Jabatan & Kualifikasi
        Schema::create('hr_job_templates', function (Blueprint $table) {
            $table->id();
            $table->string('name', 150)->unique();
            $table->string('position_title', 191);
            $table->longText('qualifications');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        // Transaksi: HR Design Request
        Schema::create('hr_design_requests', function (Blueprint $table) {
            $table->id();
            $table->string('request_code', 30)->unique();          // HR-YYYYMM-0001
            $table->string('request_type', 30)->index();           // design_loker | design_id_card
            $table->string('division', 100)->nullable()->default('HR');

            // Design Loker (snapshot disimpan agar tidak berubah ketika master diperbarui)
            $table->foreignId('branch_id')->nullable()->constrained('branches')->nullOnDelete();
            $table->string('branch_label', 191)->nullable();
            $table->foreignId('contact_email_id')->nullable()->constrained('hr_contact_emails')->nullOnDelete();
            $table->string('contact_email', 191)->nullable();
            $table->foreignId('contact_phone_id')->nullable()->constrained('hr_contact_phones')->nullOnDelete();
            $table->string('contact_phone', 30)->nullable();
            $table->foreignId('template_id')->nullable()->constrained('hr_job_templates')->nullOnDelete();
            $table->string('position_title', 191)->nullable();
            $table->longText('qualifications')->nullable();

            // Design ID Card & field spesifik jenis lain
            $table->json('details')->nullable();

            $table->text('notes')->nullable();
            $table->date('deadline_at')->nullable();
            $table->string('priority', 20)->default('normal');

            // Workflow produksi
            $table->string('status', 20)->default('pending')->index(); // pending|in_progress|revision|completed|rejected
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete();
            $table->text('result_link')->nullable();
            $table->text('revision_note')->nullable();
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
        });

        // Riwayat pengerjaan / catatan
        Schema::create('hr_request_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('request_id')->constrained('hr_design_requests')->cascadeOnDelete();
            $table->string('action', 30)->default('status');   // status | note | assign | result
            $table->string('from_status', 20)->nullable();
            $table->string('to_status', 20)->nullable();
            $table->text('note')->nullable();
            $table->foreignId('changed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('changed_at')->useCurrent();
        });

        HrRequestPermissions::sync();
    }

    public function down(): void
    {
        Schema::dropIfExists('hr_request_logs');
        Schema::dropIfExists('hr_design_requests');
        Schema::dropIfExists('hr_job_templates');
        Schema::dropIfExists('hr_contact_phones');
        Schema::dropIfExists('hr_contact_emails');
    }
};
