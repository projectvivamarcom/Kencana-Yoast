<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Master Divisi & Sub Divisi (Kategori & Subkategori)
        Schema::create('budget_categories', function (Blueprint $table) {
            $table->id();
            $table->string('category_id', 50); // e.g. ATL, BTL, OTH
            $table->string('category_name', 150); // e.g. Above The Line
            $table->string('subcategory_id', 50)->unique(); // e.g. ATL-01, BTL-01 (harus unik)
            $table->string('subcategory_name', 150); // e.g. Iklan Televisi, Event Eksternal
            $table->string('status', 20)->default('Aktif'); // Aktif / Nonaktif
            $table->timestamps();

            $table->index('category_id');
            $table->index('status');
        });

        // 2. Master Program Kerja
        Schema::create('budget_programs', function (Blueprint $table) {
            $table->id();
            $table->string('program_id', 50)->unique(); // e.g. PRG-ATL-01, PRG-2026-001
            $table->string('name', 200);
            $table->string('subcategory_id', 50); // Relasi ke budget_categories.subcategory_id
            $table->string('pic', 100)->nullable();
            $table->string('status', 20)->default('Aktif'); // Aktif / Nonaktif
            $table->text('description')->nullable();
            $table->timestamps();

            $table->foreign('subcategory_id')->references('subcategory_id')->on('budget_categories')->cascadeOnUpdate()->restrictOnDelete();
            $table->index('status');
        });

        // 3. Master Rumus Pajak
        Schema::create('budget_tax_rules', function (Blueprint $table) {
            $table->id();
            $table->string('rule_id', 50)->unique(); // e.g. RMS-PPN11-PPH23, RMS-NONPPN
            $table->string('name', 150);
            $table->boolean('is_ppn_included')->default(false); // ya = sudah termasuk PPN, tidak = belum
            $table->decimal('dpp_factor', 8, 4)->default(1.0000); // biasanya 1 atau 11/12
            $table->decimal('ppn_rate', 6, 2)->default(11.00); // persen %
            $table->decimal('pph_rate', 6, 2)->default(2.00); // persen % (PPh 23, PPh 21, dll)
            $table->string('status', 20)->default('Aktif'); // Aktif / Nonaktif
            $table->text('description')->nullable();
            $table->timestamps();

            $table->index('status');
        });

        // 4. Budget Tahunan per Program
        Schema::create('budget_annual_budgets', function (Blueprint $table) {
            $table->id();
            $table->string('budget_id', 50)->unique(); // Otomatis unik, e.g. BDG-2026-001 (bukan kode sub divisi)
            $table->integer('year'); // e.g. 2026
            $table->foreignId('program_id')->constrained('budget_programs')->cascadeOnDelete();
            $table->decimal('budget_plan', 15, 2)->default(0);
            $table->decimal('budget_approved', 15, 2)->default(0);
            $table->string('distribution_type', 20)->default('flat'); // flat (merata 12 bln) atau manual
            // Distribusi 12 Bulan (Januari - Desember)
            $table->decimal('plan_m01', 15, 2)->default(0);
            $table->decimal('plan_m02', 15, 2)->default(0);
            $table->decimal('plan_m03', 15, 2)->default(0);
            $table->decimal('plan_m04', 15, 2)->default(0);
            $table->decimal('plan_m05', 15, 2)->default(0);
            $table->decimal('plan_m06', 15, 2)->default(0);
            $table->decimal('plan_m07', 15, 2)->default(0);
            $table->decimal('plan_m08', 15, 2)->default(0);
            $table->decimal('plan_m09', 15, 2)->default(0);
            $table->decimal('plan_m10', 15, 2)->default(0);
            $table->decimal('plan_m11', 15, 2)->default(0);
            $table->decimal('plan_m12', 15, 2)->default(0);
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['year', 'program_id']); // Satu program hanya satu budget per tahun
            $table->index('year');
        });

        // 5. Pengajuan Kegiatan (Requests)
        Schema::create('budget_requests', function (Blueprint $table) {
            $table->id();
            $table->string('request_id', 50)->unique(); // e.g. REQ-2026-001
            $table->foreignId('budget_id')->constrained('budget_annual_budgets')->cascadeOnDelete();
            $table->date('submission_date');
            $table->string('activity_name', 200);
            $table->string('vendor_plan', 150)->nullable();
            $table->decimal('submission_amount', 15, 2);
            $table->decimal('approved_amount', 15, 2)->nullable();
            $table->string('status', 30)->default('Draft'); // Draft, Diajukan, Disetujui, Ditolak
            $table->date('approval_date')->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('purpose')->nullable(); // Tujuan kegiatan
            $table->text('benefit')->nullable(); // Benefit bagi perusahaan
            $table->string('target_kpi', 255)->nullable();
            $table->text('document_link')->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('status');
            $table->index('submission_date');
        });

        // 6. Invoices Vendor
        Schema::create('budget_invoices', function (Blueprint $table) {
            $table->id();
            $table->string('invoice_id', 50)->unique(); // e.g. INV-2026-001
            $table->foreignId('budget_id')->constrained('budget_annual_budgets')->cascadeOnDelete();
            $table->foreignId('request_id')->nullable()->constrained('budget_requests')->nullOnDelete();
            $table->foreignId('tax_rule_id')->nullable()->constrained('budget_tax_rules')->nullOnDelete();
            $table->string('vendor_name', 150);
            $table->string('invoice_number', 100);
            $table->date('invoice_date');
            $table->date('due_date');
            $table->decimal('initial_amount', 15, 2); // Nominal Awal
            $table->decimal('dpp', 15, 2)->default(0);
            $table->decimal('ppn', 15, 2)->default(0);
            $table->decimal('pph', 15, 2)->default(0);
            $table->decimal('bill_amount', 15, 2); // Nominal Tagihan yang Harus Dibayar (Net Payable)
            $table->decimal('paid_amount', 15, 2)->default(0); // Akumulasi Pembayaran
            $table->string('status', 30)->default('Unpaid'); // Unpaid, Partially Paid, Paid
            $table->string('document_path')->nullable(); // Dokumen invoice pendukung (PDF, gambar, doc, xls maks 8MB)
            // Field Tambahan dari Excel
            $table->string('faktur_number', 100)->nullable();
            $table->string('activity_name', 200)->nullable();
            $table->string('period', 100)->nullable();
            $table->string('branch', 100)->nullable();
            $table->string('execution_location', 200)->nullable();
            $table->text('benefit_notes')->nullable();
            $table->text('documentation_link')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('invoice_date');
            $table->index('due_date');
            $table->index('status');
        });

        // 7. Pembayaran Invoice (Payments)
        Schema::create('budget_payments', function (Blueprint $table) {
            $table->id();
            $table->string('payment_id', 50)->unique(); // e.g. PAY-2026-001
            $table->foreignId('invoice_id')->constrained('budget_invoices')->cascadeOnDelete();
            $table->date('payment_date');
            $table->string('payment_type', 50)->default('Pembayaran'); // DP, Termin, Pelunasan, Full Payment, Pembayaran
            $table->decimal('amount', 15, 2);
            $table->string('receipt_number', 100)->nullable(); // Nomor Bukti Bayar
            $table->string('proof_path')->nullable(); // Upload Bukti Bayar
            $table->string('withholding_tax_number', 100)->nullable(); // Nomor Bukti Potong PPh
            $table->string('withholding_tax_proof_path')->nullable(); // Upload Bukti Potong PPh
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('payment_date');
            $table->index('payment_type');
        });

        // 8. Audit Log Finansial
        Schema::create('budget_audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('action', 50); // create, update, delete, approve, pay
            $table->string('entity_type', 50); // category, program, budget, request, invoice, payment, tax_rule
            $table->string('entity_id', 50);
            $table->json('old_values')->nullable();
            $table->json('new_values')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->timestamps();

            $table->index(['entity_type', 'entity_id']);
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('budget_audit_logs');
        Schema::dropIfExists('budget_payments');
        Schema::dropIfExists('budget_invoices');
        Schema::dropIfExists('budget_requests');
        Schema::dropIfExists('budget_annual_budgets');
        Schema::dropIfExists('budget_tax_rules');
        Schema::dropIfExists('budget_programs');
        Schema::dropIfExists('budget_categories');
    }
};
