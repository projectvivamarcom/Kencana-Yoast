<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations for BRD v1.2 enhancements.
     */
    public function up(): void
    {
        // 1. Tambah budget_actual & status rekonsiliasi ke nmcc_budget_plans
        Schema::table('nmcc_budget_plans', function (Blueprint $table) {
            if (!Schema::hasColumn('nmcc_budget_plans', 'budget_actual')) {
                $table->decimal('budget_actual', 15, 2)->default(0)->after('budget_committed');
            }
            if (!Schema::hasColumn('nmcc_budget_plans', 'is_reconciled')) {
                $table->boolean('is_reconciled')->default(false)->after('budget_actual');
            }
            if (!Schema::hasColumn('nmcc_budget_plans', 'reconciled_at')) {
                $table->timestamp('reconciled_at')->nullable()->after('is_reconciled');
            }
        });

        // 2. Buat tabel nmcc_period_locks (Penguncian Periode Bulanan setelah rekonsiliasi Finance - Bagian 4.10)
        if (!Schema::hasTable('nmcc_period_locks')) {
            Schema::create('nmcc_period_locks', function (Blueprint $table) {
                $table->id();
                $table->string('period', 7)->unique(); // Format: YYYY-MM
                $table->integer('year');
                $table->integer('month');
                $table->boolean('is_locked')->default(true);
                $table->timestamp('locked_at')->nullable();
                $table->foreignId('locked_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamp('unlocked_at')->nullable();
                $table->foreignId('unlocked_by')->nullable()->constrained('users')->nullOnDelete();
                $table->text('unlock_reason')->nullable();
                $table->timestamps();

                $table->index('year');
                $table->index('is_locked');
            });
        }

        // 3. Tambah field khusus Shop Sign & sub-type ke nmcc_ooh_placements (Bagian 4.2)
        Schema::table('nmcc_ooh_placements', function (Blueprint $table) {
            if (!Schema::hasColumn('nmcc_ooh_placements', 'ooh_sub_type')) {
                $table->string('ooh_sub_type', 50)->default('billboard')->after('ooh_type'); // billboard, shop_sign
            }
            if (!Schema::hasColumn('nmcc_ooh_placements', 'shop_sign_rental_cost')) {
                $table->decimal('shop_sign_rental_cost', 15, 2)->nullable()->after('ooh_sub_type');
            }
            if (!Schema::hasColumn('nmcc_ooh_placements', 'shop_sign_start_date')) {
                $table->date('shop_sign_start_date')->nullable()->after('shop_sign_rental_cost');
            }
            if (!Schema::hasColumn('nmcc_ooh_placements', 'shop_sign_end_date')) {
                $table->date('shop_sign_end_date')->nullable()->after('shop_sign_start_date');
            }
            if (!Schema::hasColumn('nmcc_ooh_placements', 'tax_borne_by_store')) {
                $table->boolean('tax_borne_by_store')->default(true)->after('shop_sign_end_date'); // Pajak tahunan ditanggung toko
            }
            if (!Schema::hasColumn('nmcc_ooh_placements', 'initiative_by')) {
                $table->string('initiative_by', 50)->default('kencana')->after('tax_borne_by_store'); // kencana (PNT) vs toko (Shop Sign)
            }
        });

        // 4. Tambah inisiatif & klausul pajak toko ke nmcc_pnt_items (Bagian 4.2)
        Schema::table('nmcc_pnt_items', function (Blueprint $table) {
            if (!Schema::hasColumn('nmcc_pnt_items', 'tax_borne_by_store')) {
                $table->boolean('tax_borne_by_store')->default(true)->after('pnt_type'); // Pajak tahunan ditanggung toko
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'is_eligible')) {
                $table->boolean('is_eligible')->default(true)->after('tax_borne_by_store'); // Toko eligible
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'initiative_by')) {
                $table->string('initiative_by', 50)->default('kencana')->after('is_eligible');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'store_owner_agreement_proof')) {
                $table->string('store_owner_agreement_proof', 500)->nullable()->after('initiative_by');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'agreement_date')) {
                $table->date('agreement_date')->nullable()->after('store_owner_agreement_proof');
            }
        });

        // 5. Tambah pembeda berbayar vs earned ke nmcc_portal_publications & nmcc_pr_pitches (Bagian 4.3)
        Schema::table('nmcc_portal_publications', function (Blueprint $table) {
            if (!Schema::hasColumn('nmcc_portal_publications', 'is_paid')) {
                $table->boolean('is_paid')->default(true)->after('type'); // Portal Online = berbayar
            }
        });

        Schema::table('nmcc_pr_pitches', function (Blueprint $table) {
            if (!Schema::hasColumn('nmcc_pr_pitches', 'is_paid')) {
                $table->boolean('is_paid')->default(false)->after('status'); // PR = non-berbayar (earned)
            }
        });

        // 6. Buat tabel nmcc_branch_business_metrics (Branch Growth & Program Impact - Bagian 4.11)
        if (!Schema::hasTable('nmcc_branch_business_metrics')) {
            Schema::create('nmcc_branch_business_metrics', function (Blueprint $table) {
                $table->id();
                $table->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
                $table->string('period', 7); // Format: YYYY-MM
                $table->integer('year');
                $table->integer('month');
                $table->decimal('revenue_amount', 15, 2)->default(0); // Penjualan / omset
                $table->integer('transaction_count')->default(0);     // Jumlah transaksi
                $table->integer('new_customers_count')->default(0);   // Pelanggan baru
                $table->decimal('baseline_revenue', 15, 2)->default(0); // Baseline periode tahun lalu
                $table->decimal('growth_rate_pct', 8, 2)->default(0);  // % Growth vs baseline
                $table->foreignId('benchmark_branch_id')->nullable()->constrained('branches')->nullOnDelete(); // Cabang pembanding
                $table->decimal('program_uplift_pct', 8, 2)->default(0); // % Program Uplift vs cabang pembanding
                $table->decimal('media_investment_amount', 15, 2)->default(0); // Total investasi media cabang periode ini
                $table->string('quadrant_recommendation', 50)->nullable(); // Expand, Maintain, Optimize, Rotate, Renegotiate, Stop
                $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamps();

                $table->unique(['branch_id', 'period'], 'nmcc_branch_period_unique');
                $table->index('period');
                $table->index('year');
            });
        }

        // 7. Buat tabel nmcc_audit_logs (Traceability, Approval Luar Sistem, & Buka-Kunci Periode - Bagian 5.2)
        if (!Schema::hasTable('nmcc_audit_logs')) {
            Schema::create('nmcc_audit_logs', function (Blueprint $table) {
                $table->id();
                $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->string('user_name', 150)->nullable();
                $table->string('action', 100); // create, update, delete, approve, lock_period, unlock_period, external_approval_upload
                $table->string('module', 50);  // budget, ooh, tv, radio, portal, pnt, pr, hijacking, evaluation
                $table->unsignedBigInteger('record_id')->nullable();
                $table->text('description')->nullable();
                $table->json('old_values')->nullable();
                $table->json('new_values')->nullable();
                $table->string('ip_address', 45)->nullable();
                $table->string('user_agent', 300)->nullable();
                $table->timestamps();

                $table->index('module');
                $table->index('action');
                $table->index('created_at');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('nmcc_audit_logs');
        Schema::dropIfExists('nmcc_branch_business_metrics');
        Schema::dropIfExists('nmcc_period_locks');

        Schema::table('nmcc_budget_plans', function (Blueprint $table) {
            $table->dropColumn(['budget_actual', 'is_reconciled', 'reconciled_at']);
        });

        Schema::table('nmcc_ooh_placements', function (Blueprint $table) {
            $table->dropColumn(['ooh_sub_type', 'shop_sign_rental_cost', 'shop_sign_start_date', 'shop_sign_end_date', 'tax_borne_by_store', 'initiative_by']);
        });

        Schema::table('nmcc_pnt_items', function (Blueprint $table) {
            $table->dropColumn(['tax_borne_by_store', 'is_eligible', 'initiative_by', 'store_owner_agreement_proof', 'agreement_date']);
        });

        Schema::table('nmcc_portal_publications', function (Blueprint $table) {
            $table->dropColumn('is_paid');
        });

        Schema::table('nmcc_pr_pitches', function (Blueprint $table) {
            $table->dropColumn('is_paid');
        });
    }
};
