<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Portal / PR Online Publications
        Schema::create('nmcc_portal_publications', function (Blueprint $table) {
            $table->id();
            $table->string('portal_code', 50)->unique();
            $table->foreignId('branch_id')->nullable()->constrained('branches')->nullOnDelete(); // null = nasional
            $table->foreignId('vendor_id')->nullable()->constrained('nmcc_vendors')->nullOnDelete();
            $table->foreignId('campaign_id')->nullable()->constrained('nmcc_campaigns')->nullOnDelete();
            $table->foreignId('pic_user_id')->nullable()->constrained('users')->nullOnDelete();

            $table->string('portal_name', 200);
            $table->string('portal_url', 500)->nullable();
            $table->integer('domain_authority')->nullable(); // 0-100
            $table->integer('domain_rating')->nullable();   // 0-100

            $table->string('article_title', 500)->nullable();
            $table->text('article_url')->nullable();
            $table->date('published_at')->nullable();
            $table->string('type', 100)->default('press_release'); // press_release, advertorial, review, feature, berita

            $table->boolean('backlink_exists')->default(false);
            $table->text('backlink_url')->nullable();

            $table->string('status', 50)->default('published'); // pending, published, rejected, removed, draft
            $table->string('proof_screenshot', 500)->nullable();
            $table->decimal('cost', 15, 2)->nullable();

            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('branch_id');
            $table->index('status');
            $table->index('published_at');
            $table->index('type');
        });

        // PNT (Papan Nama Toko) Items
        Schema::create('nmcc_pnt_items', function (Blueprint $table) {
            $table->id();
            $table->string('pnt_code', 50)->unique();
            $table->foreignId('branch_id')->constrained('branches')->restrictOnDelete();
            $table->foreignId('vendor_id')->nullable()->constrained('nmcc_vendors')->nullOnDelete();
            $table->foreignId('campaign_id')->nullable()->constrained('nmcc_campaigns')->nullOnDelete();
            $table->foreignId('pic_user_id')->nullable()->constrained('users')->nullOnDelete();

            // Data Toko
            $table->string('store_name', 300);
            $table->text('store_address')->nullable();
            $table->string('store_city', 100)->nullable();
            $table->decimal('store_lat', 10, 7)->nullable();
            $table->decimal('store_lng', 10, 7)->nullable();
            $table->string('store_pic_name', 150)->nullable(); // PIC toko (hanya referensi)
            $table->string('store_pic_phone', 50)->nullable();

            // Spesifikasi PNT
            $table->string('pnt_type', 100)->default('Papan Nama Toko'); // Papan Nama Toko, Branding Fasad, Spanduk, dll
            $table->decimal('width_m', 8, 2)->nullable();
            $table->decimal('height_m', 8, 2)->nullable();
            $table->integer('qty')->default(1);

            // Proses & Biaya
            $table->date('request_date')->nullable();
            $table->decimal('production_cost', 15, 2)->nullable();
            $table->decimal('installation_cost', 15, 2)->nullable();
            $table->decimal('total_cost', 15, 2)->nullable();

            // Workflow Status
            // draft → design_review → approved → in_production → installed → qc_check → qc_passed → active / warranty / defect
            $table->string('status', 50)->default('draft');
            $table->date('design_approved_at')->nullable();
            $table->date('installation_date')->nullable();
            $table->date('qc_date')->nullable();
            $table->text('qc_notes')->nullable();

            // Garansi & Defect
            $table->integer('warranty_months')->default(0);
            $table->date('warranty_end')->nullable();
            $table->text('defect_notes')->nullable();
            $table->date('defect_reported_at')->nullable();

            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('branch_id');
            $table->index('status');
            $table->index('installation_date');
        });

        // PNT Documents
        Schema::create('nmcc_pnt_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pnt_item_id')->constrained('nmcc_pnt_items')->cascadeOnDelete();
            $table->string('type', 50); // desain, foto_instalasi, qc_foto, invoice, lainnya
            $table->string('file_path', 500);
            $table->string('file_name', 300);
            $table->unsignedBigInteger('file_size')->nullable();
            $table->string('mime_type', 100)->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('pnt_item_id');
            $table->index('type');
        });

        // PNT Approval Log
        Schema::create('nmcc_pnt_approvals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pnt_item_id')->constrained('nmcc_pnt_items')->cascadeOnDelete();
            $table->string('action', 50); // design_approve, production_approve, qc_approve, reject
            $table->string('from_status', 50)->nullable();
            $table->string('to_status', 50)->nullable();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index('pnt_item_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('nmcc_pnt_approvals');
        Schema::dropIfExists('nmcc_pnt_documents');
        Schema::dropIfExists('nmcc_pnt_items');
        Schema::dropIfExists('nmcc_portal_publications');
    }
};
