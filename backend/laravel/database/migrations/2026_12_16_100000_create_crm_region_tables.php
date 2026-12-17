<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Lembar Region: daftar customer lama per cabang/region yang di-call ulang oleh telemarketing.
 * Terpisah dari crm_leads (lead baru).
 */
return new class extends Migration {
    public function up(): void
    {
        Schema::create('crm_regions', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('crm_region_customers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('region_id')->constrained('crm_regions')->cascadeOnDelete();
            $table->unsignedInteger('row_no')->default(0);
            $table->string('customer_code', 100)->nullable();
            $table->string('name');
            $table->string('phone', 100)->nullable();
            $table->string('call_status', 50)->nullable();
            $table->text('note')->nullable(); // kolom "Keterangan"
            $table->timestamp('last_called_at')->nullable();
            $table->unsignedBigInteger('last_called_by')->nullable();
            $table->timestamps();

            $table->index(['region_id', 'row_no']);
            // Tidak unik: di file sumber ada Customer ID yang muncul lebih dari sekali dalam satu region.
            $table->index(['region_id', 'customer_code']);
        });

        Schema::create('crm_region_pics', function (Blueprint $table) {
            $table->id();
            $table->foreignId('region_id')->constrained('crm_regions')->cascadeOnDelete();
            $table->unsignedBigInteger('user_id')->index();
            $table->timestamps();

            $table->unique(['region_id', 'user_id']);
        });

        Schema::create('crm_region_customer_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('customer_id')->constrained('crm_region_customers')->cascadeOnDelete();
            $table->unsignedBigInteger('user_id')->nullable()->index();
            $table->string('call_status', 50)->nullable();
            $table->text('note')->nullable();
            $table->timestamp('called_at')->useCurrent();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('crm_region_customer_logs');
        Schema::dropIfExists('crm_region_pics');
        Schema::dropIfExists('crm_region_customers');
        Schema::dropIfExists('crm_regions');
    }
};
