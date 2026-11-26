<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Master Vendor Media
        Schema::create('nmcc_vendors', function (Blueprint $table) {
            $table->id();
            $table->string('code', 50)->unique();
            $table->string('name', 200);
            $table->string('type', 100)->nullable(); // OOH, TV, Radio, Portal, PNT, PR, Umum
            $table->string('pic_name', 150)->nullable();
            $table->string('pic_phone', 50)->nullable();
            $table->string('pic_email', 150)->nullable();
            $table->string('address', 500)->nullable();
            $table->string('npwp', 50)->nullable();
            $table->boolean('is_active')->default(true);
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('type');
            $table->index('is_active');
        });

        // 2. Master Campaign
        Schema::create('nmcc_campaigns', function (Blueprint $table) {
            $table->id();
            $table->string('code', 50)->unique();
            $table->string('name', 200);
            $table->string('type', 100)->nullable(); // Brand Awareness, Product Launch, Tactical, dll
            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->decimal('total_budget', 15, 2)->default(0);
            $table->boolean('is_active')->default(true);
            $table->text('description')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('is_active');
        });

        // 3. Coverage Area per Cabang (many-to-many)
        Schema::create('nmcc_coverage_areas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('branch_id')->constrained('branches')->cascadeOnDelete();
            $table->string('area_name', 200); // Kota/Kabupaten/Kecamatan
            $table->string('area_type', 50)->default('kota'); // kota, kabupaten, kecamatan
            $table->string('province', 100)->nullable();
            $table->decimal('lat', 10, 7)->nullable();
            $table->decimal('lng', 10, 7)->nullable();
            $table->text('polygon_coords')->nullable(); // JSON polygon array jika tersedia
            $table->boolean('is_primary')->default(false); // area utama cabang
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('branch_id');
            $table->index('province');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('nmcc_coverage_areas');
        Schema::dropIfExists('nmcc_campaigns');
        Schema::dropIfExists('nmcc_vendors');
    }
};
