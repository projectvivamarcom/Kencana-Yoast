<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Extend nmcc_stores with structured address, operational status, sales, store dimensions, turnover
        Schema::table('nmcc_stores', function (Blueprint $table) {
            if (!Schema::hasColumn('nmcc_stores', 'customer_id')) {
                $table->string('customer_id', 100)->nullable()->after('store_code');
            }
            if (!Schema::hasColumn('nmcc_stores', 'store_type')) {
                $table->string('store_type', 50)->nullable()->after('store_name'); // TB Reguler, Toko Pareto, Supermarket Bangunan, Kontraktor
            }
            if (!Schema::hasColumn('nmcc_stores', 'owner_email')) {
                $table->string('owner_email', 150)->nullable()->after('owner_phone');
            }
            if (!Schema::hasColumn('nmcc_stores', 'sales_name')) {
                $table->string('sales_name', 150)->nullable()->after('owner_email');
            }
            if (!Schema::hasColumn('nmcc_stores', 'store_width_m')) {
                $table->decimal('store_width_m', 8, 2)->nullable()->after('sales_name');
            }
            if (!Schema::hasColumn('nmcc_stores', 'store_length_m')) {
                $table->decimal('store_length_m', 8, 2)->nullable()->after('store_width_m');
            }
            if (!Schema::hasColumn('nmcc_stores', 'province_id')) {
                $table->string('province_id', 20)->nullable()->after('province');
            }
            if (!Schema::hasColumn('nmcc_stores', 'regency_id')) {
                $table->string('regency_id', 20)->nullable()->after('city');
            }
            if (!Schema::hasColumn('nmcc_stores', 'district_id')) {
                $table->string('district_id', 20)->nullable()->after('district');
            }
            if (!Schema::hasColumn('nmcc_stores', 'village')) {
                $table->string('village', 120)->nullable()->after('district_id');
            }
            if (!Schema::hasColumn('nmcc_stores', 'village_id')) {
                $table->string('village_id', 20)->nullable()->after('village');
            }
            if (!Schema::hasColumn('nmcc_stores', 'postal_code')) {
                $table->string('postal_code', 15)->nullable()->after('village_id');
            }
            if (!Schema::hasColumn('nmcc_stores', 'location_url')) {
                $table->text('location_url')->nullable()->after('lng');
            }
            if (!Schema::hasColumn('nmcc_stores', 'operational_status')) {
                $table->string('operational_status', 40)->default('aktif')->after('store_status');
            }
        });

        // 2. Extend nmcc_pnt_items for PNT Baru & Revisualisasi, 3x1 default, turnover, structured address, sales, product, etc.
        Schema::table('nmcc_pnt_items', function (Blueprint $table) {
            if (!Schema::hasColumn('nmcc_pnt_items', 'submission_type')) {
                $table->string('submission_type', 30)->default('pnt_baru')->after('pnt_code'); // pnt_baru | revisualisasi
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'sales_name')) {
                $table->string('sales_name', 150)->nullable()->after('pic_user_id');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'product_name')) {
                $table->string('product_name', 150)->nullable()->after('sales_name');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'customer_id')) {
                $table->string('customer_id', 100)->nullable()->after('store_name');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'store_type')) {
                $table->string('store_type', 50)->nullable()->after('customer_id');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'store_email')) {
                $table->string('store_email', 150)->nullable()->after('store_pic_phone');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'store_width_m')) {
                $table->decimal('store_width_m', 8, 2)->nullable()->after('store_email');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'store_length_m')) {
                $table->decimal('store_length_m', 8, 2)->nullable()->after('store_width_m');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'store_province')) {
                $table->string('store_province', 120)->nullable()->after('store_address');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'store_province_id')) {
                $table->string('store_province_id', 20)->nullable()->after('store_province');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'store_regency_id')) {
                $table->string('store_regency_id', 20)->nullable()->after('store_city');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'store_district')) {
                $table->string('store_district', 120)->nullable()->after('store_regency_id');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'store_district_id')) {
                $table->string('store_district_id', 20)->nullable()->after('store_district');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'store_village')) {
                $table->string('store_village', 120)->nullable()->after('store_district_id');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'store_village_id')) {
                $table->string('store_village_id', 20)->nullable()->after('store_village');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'store_postal_code')) {
                $table->string('store_postal_code', 15)->nullable()->after('store_village_id');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'location_url')) {
                $table->text('location_url')->nullable()->after('store_lng');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'store_operational_status')) {
                $table->string('store_operational_status', 40)->default('aktif')->after('store_status');
            }
            // Omzet 2 tahun terakhir
            if (!Schema::hasColumn('nmcc_pnt_items', 'turnover_year_1')) {
                $table->integer('turnover_year_1')->nullable()->after('is_eligible');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'turnover_amount_1')) {
                $table->decimal('turnover_amount_1', 16, 2)->nullable()->after('turnover_year_1');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'turnover_year_2')) {
                $table->integer('turnover_year_2')->nullable()->after('turnover_amount_1');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'turnover_amount_2')) {
                $table->decimal('turnover_amount_2', 16, 2)->nullable()->after('turnover_year_2');
            }
            // Revisualisasi fields
            if (!Schema::hasColumn('nmcc_pnt_items', 'existing_board_info')) {
                $table->text('existing_board_info')->nullable()->after('notes');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'damage_condition')) {
                $table->string('damage_condition', 150)->nullable()->after('existing_board_info');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'revisualization_reason')) {
                $table->text('revisualization_reason')->nullable()->after('damage_condition');
            }
            if (!Schema::hasColumn('nmcc_pnt_items', 'revision_notes')) {
                $table->text('revision_notes')->nullable()->after('rejection_reason');
            }
        });

        // 3. Store Complaints table (pencatatan komplain toko)
        if (!Schema::hasTable('nmcc_store_complaints')) {
            Schema::create('nmcc_store_complaints', function (Blueprint $table) {
                $table->id();
                $table->foreignId('store_id')->nullable()->constrained('nmcc_stores')->nullOnDelete();
                $table->foreignId('pnt_item_id')->nullable()->constrained('nmcc_pnt_items')->nullOnDelete();
                $table->foreignId('branch_id')->nullable()->constrained('branches')->nullOnDelete();
                $table->date('complaint_date');
                $table->string('category', 80)->default('umum'); // kerusakan, pemasangan, pelayanan, umum
                $table->text('description');
                $table->string('status', 40)->default('open'); // open, in_progress, resolved, closed
                $table->text('resolution_notes')->nullable();
                $table->foreignId('reported_by')->nullable()->constrained('users')->nullOnDelete();
                $table->foreignId('resolved_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamp('resolved_at')->nullable();
                $table->timestamps();
            });
        }

        // 4. Branch Event Submissions table (Pengajuan Event PIC Cabang)
        if (!Schema::hasTable('nmcc_event_submissions')) {
            Schema::create('nmcc_event_submissions', function (Blueprint $table) {
                $table->id();
                $table->string('event_code', 50)->unique();
                $table->string('event_name', 200);
                $table->string('event_type', 80); // Gathering Customer, Exhibition, Sponsorship, CSR, Event Media, Lainnya
                $table->string('event_type_other', 150)->nullable();
                $table->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
                $table->foreignId('pic_user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->string('location', 255);
                $table->date('start_date');
                $table->date('end_date');
                $table->decimal('proposal_cost', 16, 2)->default(0);
                $table->text('benefits');
                $table->text('description_purpose');
                $table->string('proposal_document_path', 500)->nullable();
                $table->string('proposal_document_name', 255)->nullable();
                $table->string('status', 40)->default('draft'); // draft, submitted, revision, approved, rejected, completed
                $table->text('revision_notes')->nullable();
                $table->text('rejection_reason')->nullable();
                $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamp('approved_at')->nullable();
                $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
                $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('nmcc_event_submissions');
        Schema::dropIfExists('nmcc_store_complaints');
    }
};
