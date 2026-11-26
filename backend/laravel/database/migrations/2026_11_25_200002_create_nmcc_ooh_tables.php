<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // OOH Placements
        Schema::create('nmcc_ooh_placements', function (Blueprint $table) {
            $table->id();
            $table->string('ooh_code', 50)->unique();
            $table->foreignId('branch_id')->constrained('branches')->restrictOnDelete();
            $table->foreignId('vendor_id')->nullable()->constrained('nmcc_vendors')->nullOnDelete();
            $table->foreignId('campaign_id')->nullable()->constrained('nmcc_campaigns')->nullOnDelete();
            $table->foreignId('pic_user_id')->nullable()->constrained('users')->nullOnDelete();

            // Lokasi
            $table->string('location_name', 300);
            $table->text('address')->nullable();
            $table->decimal('lat', 10, 7)->nullable();
            $table->decimal('lng', 10, 7)->nullable();

            // Spesifikasi
            $table->string('ooh_type', 100)->default('Billboard'); // Billboard, Baliho, Megatron, Spanduk, Neon Box, dll
            $table->decimal('width_m', 8, 2)->nullable();
            $table->decimal('height_m', 8, 2)->nullable();
            $table->integer('side_count')->default(1); // 1 muka / 2 muka
            $table->string('orientation', 50)->nullable(); // Portrait / Landscape

            // Kontrak & Biaya
            $table->date('contract_start')->nullable();
            $table->date('contract_end')->nullable();
            $table->decimal('monthly_cost', 15, 2)->nullable();
            $table->decimal('total_cost', 15, 2)->nullable();
            $table->string('po_number', 100)->nullable();

            // Status & Pemasangan
            $table->string('status', 50)->default('pending'); // pending, active, expired, removed, on_hold
            $table->date('installation_date')->nullable();
            $table->string('installation_photo', 500)->nullable();

            // Inspeksi
            $table->date('last_inspection_date')->nullable();
            $table->text('inspection_notes')->nullable();

            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('branch_id');
            $table->index('status');
            $table->index('contract_end');
            $table->index('ooh_type');
        });

        // OOH Documents
        Schema::create('nmcc_ooh_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('ooh_placement_id')->constrained('nmcc_ooh_placements')->cascadeOnDelete();
            $table->string('type', 50); // contract, foto_pasang, inspeksi, po, invoice, lainnya
            $table->string('file_path', 500);
            $table->string('file_name', 300);
            $table->unsignedBigInteger('file_size')->nullable(); // bytes
            $table->string('mime_type', 100)->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('ooh_placement_id');
            $table->index('type');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('nmcc_ooh_documents');
        Schema::dropIfExists('nmcc_ooh_placements');
    }
};
