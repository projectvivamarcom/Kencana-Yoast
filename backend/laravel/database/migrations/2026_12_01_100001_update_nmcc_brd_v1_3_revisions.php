<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Master Toko Tunggal (Single ID untuk PNT & Shop Sign - BRD v1.3 Bagian 4.7)
        if (!Schema::hasTable('nmcc_stores')) {
            Schema::create('nmcc_stores', function (Blueprint $table) {
                $table->id();
                $table->string('store_code', 50)->unique(); // Satu ID unik per toko (mis. STR-2026-0001)
                $table->foreignId('branch_id')->constrained('branches')->restrictOnDelete();
                $table->foreignId('vendor_id')->nullable()->constrained('nmcc_vendors')->nullOnDelete(); // Link ke master vendor jika toko juga vendor Shop Sign
                $table->string('store_name', 300);
                $table->text('address')->nullable();
                $table->string('province', 100)->nullable();
                $table->string('city', 100)->nullable();
                $table->string('district', 100)->nullable();
                $table->string('kemendagri_code', 20)->nullable();
                $table->decimal('lat', 10, 7)->nullable();
                $table->decimal('lng', 10, 7)->nullable();
                $table->string('owner_name', 150)->nullable(); // PDP Protected (UU 27/2022)
                $table->string('owner_phone', 50)->nullable(); // PDP Protected (UU 27/2022)
                $table->boolean('is_pnt_eligible')->default(true);
                $table->string('store_status', 50)->default('aktif'); // aktif, tutup, beralih_merek
                $table->text('notes')->nullable();
                $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
                $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamps();

                $table->index('branch_id');
                $table->index('store_status');
                $table->index('is_pnt_eligible');
            });
        }

        // 2. Sales Result Import Batches (BRD v1.3 Bagian 4.12)
        if (!Schema::hasTable('nmcc_sales_import_batches')) {
            Schema::create('nmcc_sales_import_batches', function (Blueprint $table) {
                $table->id();
                $table->string('file_name', 300);
                $table->string('source_system', 150)->nullable();
                $table->date('pulled_at')->nullable();
                $table->integer('total_rows')->default(0);
                $table->integer('imported_rows')->default(0);
                $table->integer('rejected_rows')->default(0);
                $table->json('rejected_details')->nullable();
                $table->foreignId('imported_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamps();
            });
        }

        // 3. Sales Result Bulanan per Cabang (Tonase & Rp - BRD v1.3 Bagian 4.12, P0)
        if (!Schema::hasTable('nmcc_sales_results')) {
            Schema::create('nmcc_sales_results', function (Blueprint $table) {
                $table->id();
                $table->string('period', 7); // Format: YYYY-MM
                $table->integer('year');
                $table->integer('month');
                $table->foreignId('branch_id')->constrained('branches')->restrictOnDelete();
                $table->decimal('tonnage_ton', 15, 3)->default(0);
                $table->decimal('sales_amount_rp', 18, 2)->default(0);
                $table->string('source_system', 150)->nullable();
                $table->date('pulled_at')->nullable();
                $table->foreignId('pic_user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->foreignId('import_batch_id')->nullable()->constrained('nmcc_sales_import_batches')->nullOnDelete();
                $table->text('notes')->nullable();
                $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
                $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamps();

                $table->unique(['branch_id', 'period'], 'nmcc_sales_branch_period_unique');
                $table->index(['year', 'month']);
            });
        }

        // 4. Alokasi Biaya Media Multi-Cabang (BRD v1.3 Bagian 4.5)
        if (!Schema::hasTable('nmcc_media_branch_allocations')) {
            Schema::create('nmcc_media_branch_allocations', function (Blueprint $table) {
                $table->id();
                $table->string('media_type', 50); // ooh, tv, radio, portal, pnt, contract
                $table->unsignedBigInteger('media_record_id');
                $table->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
                $table->decimal('allocated_amount', 15, 2)->default(0);
                $table->decimal('weight_pct', 6, 2)->nullable();
                $table->string('allocation_method', 50)->default('equal'); // equal, proportional_area, manual
                $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamps();

                $table->index(['media_type', 'media_record_id'], 'nmcc_alloc_media_idx');
                $table->index('branch_id');
            });
        }

        // 5. Centralized Document Management Registry (BRD v1.3 Bagian 4.9)
        if (!Schema::hasTable('nmcc_media_documents')) {
            Schema::create('nmcc_media_documents', function (Blueprint $table) {
                $table->id();
                $table->string('module', 50); // ooh, pnt, tv, radio, portal, contract, budget, hijacking
                $table->unsignedBigInteger('record_id');
                $table->string('record_code', 80)->nullable();
                $table->string('doc_type', 80); // contract, po, invoice, foto_pasang, izin_reklame, agreement_toko, foto_before_after, qc_foto, bukti_bayar, log_tayang, log_siaran, screenshot, approval_eksternal, lainnya
                $table->string('file_path', 500);
                $table->string('file_name', 300);
                $table->unsignedBigInteger('file_size')->nullable();
                $table->string('mime_type', 120)->nullable();
                $table->string('verification_status', 40)->default('pending'); // pending, verified, rejected
                $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamp('verified_at')->nullable();
                $table->text('verification_notes')->nullable();
                $table->text('notes')->nullable();
                $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamps();

                $table->index(['module', 'record_id']);
                $table->index('doc_type');
                $table->index('verification_status');
            });
        }

        // 6. Enhance nmcc_coverage_areas with Kemendagri official administrative codes (Bagian 4.1)
        Schema::table('nmcc_coverage_areas', function (Blueprint $table) {
            if (!Schema::hasColumn('nmcc_coverage_areas', 'kemendagri_code')) {
                $table->string('kemendagri_code', 20)->nullable()->after('area_type');
            }
            if (!Schema::hasColumn('nmcc_coverage_areas', 'province_code')) {
                $table->string('province_code', 10)->nullable()->after('kemendagri_code');
            }
            if (!Schema::hasColumn('nmcc_coverage_areas', 'regency_code')) {
                $table->string('regency_code', 15)->nullable()->after('province_code');
            }
            if (!Schema::hasColumn('nmcc_coverage_areas', 'district_code')) {
                $table->string('district_code', 20)->nullable()->after('regency_code');
            }
        });

        // 7. Enhance nmcc_vendors & nmcc_campaigns (align with UI + Master Toko link)
        Schema::table('nmcc_vendors', function (Blueprint $table) {
            if (!Schema::hasColumn('nmcc_vendors', 'city')) {
                $table->string('city', 100)->nullable()->after('address');
            }
            if (!Schema::hasColumn('nmcc_vendors', 'bank_name')) {
                $table->string('bank_name', 150)->nullable()->after('city');
            }
            if (!Schema::hasColumn('nmcc_vendors', 'bank_account')) {
                $table->string('bank_account', 100)->nullable()->after('bank_name');
            }
            if (!Schema::hasColumn('nmcc_vendors', 'rating')) {
                $table->integer('rating')->default(5)->after('npwp');
            }
            if (!Schema::hasColumn('nmcc_vendors', 'store_id')) {
                $table->foreignId('store_id')->nullable()->after('type')->constrained('nmcc_stores')->nullOnDelete();
            }
        });

        Schema::table('nmcc_campaigns', function (Blueprint $table) {
            if (!Schema::hasColumn('nmcc_campaigns', 'objective')) {
                $table->text('objective')->nullable()->after('description');
            }
            if (!Schema::hasColumn('nmcc_campaigns', 'status')) {
                $table->string('status', 50)->default('active')->after('is_active');
            }
        });

        // 8. Enhance OOH Placements (Izin Reklame, Pajak, Rotasi, Master Toko, Workflow - Bagian 4.2 & 5.1)
        Schema::table('nmcc_ooh_placements', function (Blueprint $table) {
            if (!Schema::hasColumn('nmcc_ooh_placements', 'store_id')) {
                $table->foreignId('store_id')->nullable()->after('vendor_id')->constrained('nmcc_stores')->nullOnDelete();
            }
            if (!Schema::hasColumn('nmcc_ooh_placements', 'permit_number')) {
                $table->string('permit_number', 150)->nullable()->after('po_number');
            }
            if (!Schema::hasColumn('nmcc_ooh_placements', 'permit_expiry_date')) {
                $table->date('permit_expiry_date')->nullable()->after('permit_number');
            }
            if (!Schema::hasColumn('nmcc_ooh_placements', 'reklame_tax_status')) {
                $table->string('reklame_tax_status', 50)->default('pending')->after('permit_expiry_date'); // paid, pending, exempt
            }
            if (!Schema::hasColumn('nmcc_ooh_placements', 'reklame_tax_bearer')) {
                $table->string('reklame_tax_bearer', 50)->default('kencana')->after('reklame_tax_status'); // kencana, vendor, toko
            }
            if (!Schema::hasColumn('nmcc_ooh_placements', 'rotation_status')) {
                $table->string('rotation_status', 50)->default('none')->after('reklame_tax_bearer'); // none, renewal, rotasi, terminasi, ganti_materi
            }
            if (!Schema::hasColumn('nmcc_ooh_placements', 'is_national')) {
                $table->boolean('is_national')->default(false)->after('branch_id');
            }
            if (!Schema::hasColumn('nmcc_ooh_placements', 'allocation_method')) {
                $table->string('allocation_method', 50)->default('single_branch')->after('is_national');
            }
            $this->addWorkflowColumns($table);
        });

        // 9. Enhance PNT Items (Master Toko, Pasca-Pemasangan, Penawaran, Workflow - Bagian 4.2 & 5.1)
        Schema::table('nmcc_pnt_items', function (Blueprint $table) {
            if (!Schema::hasColumn('nmcc_pnt_items', 'store_id')) {
                $table->foreignId('store_id')->nullable()->after('branch_id')->constrained('nmcc_stores')->nullOnDelete();
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'store_status')) {
                $table->string('store_status', 50)->default('aktif')->after('is_eligible'); // aktif, tutup, beralih_merek
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'board_status')) {
                $table->string('board_status', 50)->default('terpasang')->after('store_status'); // terpasang, rusak, dibongkar
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'offer_date')) {
                $table->date('offer_date')->nullable()->after('request_date');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'last_inspection_date')) {
                $table->date('last_inspection_date')->nullable()->after('qc_date');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'inspection_notes')) {
                $table->text('inspection_notes')->nullable()->after('last_inspection_date');
            }
            $this->addWorkflowColumns($table);
        });

        // 10. Enhance TV Records (Target Audience, Rating + Sumber, Materi, Multi-cabang, Workflow)
        Schema::table('nmcc_tv_records', function (Blueprint $table) {
            if (!Schema::hasColumn('nmcc_tv_records', 'target_audience')) {
                $table->string('target_audience', 255)->nullable()->after('program_slot');
            }
            if (!Schema::hasColumn('nmcc_tv_records', 'rating_value')) {
                $table->decimal('rating_value', 8, 2)->nullable()->after('actual_spots');
            }
            if (!Schema::hasColumn('nmcc_tv_records', 'rating_source')) {
                $table->string('rating_source', 150)->nullable()->after('rating_value');
            }
            if (!Schema::hasColumn('nmcc_tv_records', 'material_notes')) {
                $table->string('material_notes', 300)->nullable()->after('contract_file');
            }
            if (!Schema::hasColumn('nmcc_tv_records', 'is_national')) {
                $table->boolean('is_national')->default(true)->after('branch_id');
            }
            if (!Schema::hasColumn('nmcc_tv_records', 'allocation_method')) {
                $table->string('allocation_method', 50)->default('national_unallocated')->after('is_national');
            }
            $this->addWorkflowColumns($table);
        });

        // 11. Enhance Radio Records (Kota, Spot/Hari, Data Pendengar, Materi, Workflow)
        Schema::table('nmcc_radio_records', function (Blueprint $table) {
            if (!Schema::hasColumn('nmcc_radio_records', 'city')) {
                $table->string('city', 120)->nullable()->after('station_coverage');
            }
            if (!Schema::hasColumn('nmcc_radio_records', 'spots_per_day')) {
                $table->integer('spots_per_day')->nullable()->after('ad_duration_seconds');
            }
            if (!Schema::hasColumn('nmcc_radio_records', 'listener_data')) {
                $table->string('listener_data', 255)->nullable()->after('actual_spots');
            }
            if (!Schema::hasColumn('nmcc_radio_records', 'material_notes')) {
                $table->string('material_notes', 300)->nullable()->after('contract_file');
            }
            if (!Schema::hasColumn('nmcc_radio_records', 'is_national')) {
                $table->boolean('is_national')->default(false)->after('branch_id');
            }
            if (!Schema::hasColumn('nmcc_radio_records', 'allocation_method')) {
                $table->string('allocation_method', 50)->default('single_branch')->after('is_national');
            }
            $this->addWorkflowColumns($table);
        });

        // 12. Enhance Portal Publications (Kategori, Wilayah Liputan, Tujuan & Atribut Backlink, Sumber+Tanggal DA/DR, Traffic, Workflow)
        Schema::table('nmcc_portal_publications', function (Blueprint $table) {
            if (!Schema::hasColumn('nmcc_portal_publications', 'category')) {
                $table->string('category', 100)->nullable()->after('portal_url');
            }
            if (!Schema::hasColumn('nmcc_portal_publications', 'coverage_area')) {
                $table->string('coverage_area', 150)->nullable()->after('category');
            }
            if (!Schema::hasColumn('nmcc_portal_publications', 'backlink_purpose')) {
                $table->string('backlink_purpose', 200)->nullable()->after('backlink_url');
            }
            if (!Schema::hasColumn('nmcc_portal_publications', 'backlink_attribute')) {
                $table->string('backlink_attribute', 50)->nullable()->after('backlink_purpose'); // dofollow, nofollow, sponsored, ugc
            }
            if (!Schema::hasColumn('nmcc_portal_publications', 'da_dr_source')) {
                $table->string('da_dr_source', 100)->nullable()->after('domain_rating');
            }
            if (!Schema::hasColumn('nmcc_portal_publications', 'da_dr_checked_at')) {
                $table->date('da_dr_checked_at')->nullable()->after('da_dr_source');
            }
            if (!Schema::hasColumn('nmcc_portal_publications', 'traffic_estimate')) {
                $table->integer('traffic_estimate')->nullable()->after('da_dr_checked_at');
            }
            if (!Schema::hasColumn('nmcc_portal_publications', 'is_national')) {
                $table->boolean('is_national')->default(true)->after('branch_id');
            }
            $this->addWorkflowColumns($table);
        });

        // 13. Enhance Contracts (Workflow exceptions, PPN & cross-period basis)
        Schema::table('nmcc_contracts', function (Blueprint $table) {
            if (!Schema::hasColumn('nmcc_contracts', 'includes_ppn')) {
                $table->boolean('includes_ppn')->default(false)->after('contract_value');
            }
            if (!Schema::hasColumn('nmcc_contracts', 'cross_period_mode')) {
                $table->string('cross_period_mode', 40)->default('lump_sum')->after('includes_ppn'); // lump_sum, monthly_prorata
            }
            $this->addWorkflowColumns($table);
        });

        // 14. Enhance Branch Business Metrics for Tonase P1 compatibility
        Schema::table('nmcc_branch_business_metrics', function (Blueprint $table) {
            if (!Schema::hasColumn('nmcc_branch_business_metrics', 'tonnage_ton')) {
                $table->decimal('tonnage_ton', 15, 3)->default(0)->after('revenue_amount');
            }
            if (!Schema::hasColumn('nmcc_branch_business_metrics', 'baseline_tonnage_ton')) {
                $table->decimal('baseline_tonnage_ton', 15, 3)->default(0)->after('baseline_revenue');
            }
            if (!Schema::hasColumn('nmcc_branch_business_metrics', 'tonnage_growth_pct')) {
                $table->decimal('tonnage_growth_pct', 8, 2)->default(0)->after('growth_rate_pct');
            }
        });
    }

    private function addWorkflowColumns(Blueprint $table): void
    {
        if (!Schema::hasColumn($table->getTable(), 'workflow_status')) {
            $table->string('workflow_status', 50)->default('planning');
        }
        if (!Schema::hasColumn($table->getTable(), 'rejection_reason')) {
            $table->text('rejection_reason')->nullable();
        }
        if (!Schema::hasColumn($table->getTable(), 'cancellation_reason')) {
            $table->text('cancellation_reason')->nullable();
        }
        if (!Schema::hasColumn($table->getTable(), 'requires_reapproval')) {
            $table->boolean('requires_reapproval')->default(false);
        }
        if (!Schema::hasColumn($table->getTable(), 'approved_by')) {
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
        }
        if (!Schema::hasColumn($table->getTable(), 'approved_at')) {
            $table->timestamp('approved_at')->nullable();
        }
        if (!Schema::hasColumn($table->getTable(), 'verified_by')) {
            $table->foreignId('verified_by')->nullable()->constrained('users')->nullOnDelete();
        }
        if (!Schema::hasColumn($table->getTable(), 'verified_at')) {
            $table->timestamp('verified_at')->nullable();
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('nmcc_media_documents');
        Schema::dropIfExists('nmcc_media_branch_allocations');
        Schema::dropIfExists('nmcc_sales_results');
        Schema::dropIfExists('nmcc_sales_import_batches');
        Schema::dropIfExists('nmcc_stores');
    }
};
