<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // TV Records
        Schema::create('nmcc_tv_records', function (Blueprint $table) {
            $table->id();
            $table->string('tv_code', 50)->unique();
            $table->foreignId('branch_id')->nullable()->constrained('branches')->nullOnDelete(); // null = nasional
            $table->foreignId('vendor_id')->nullable()->constrained('nmcc_vendors')->nullOnDelete();
            $table->foreignId('campaign_id')->nullable()->constrained('nmcc_campaigns')->nullOnDelete();
            $table->foreignId('pic_user_id')->nullable()->constrained('users')->nullOnDelete();

            $table->string('station_name', 200);
            $table->string('station_coverage', 50)->default('nasional'); // nasional, regional, lokal
            $table->string('program_name', 300)->nullable();
            $table->string('program_slot', 100)->nullable(); // pagi, siang, prime_time, late_night
            $table->string('ad_duration_seconds', 20)->nullable(); // 15s, 30s, 60s

            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->integer('target_spots')->default(0);
            $table->integer('actual_spots')->default(0);
            $table->decimal('contract_cost', 15, 2)->nullable();

            $table->string('status', 50)->default('active'); // active, completed, cancelled, on_hold
            $table->string('contract_file', 500)->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('branch_id');
            $table->index('status');
            $table->index('end_date');
        });

        // TV Air Proofs (Bukti Tayang)
        Schema::create('nmcc_tv_air_proofs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tv_record_id')->constrained('nmcc_tv_records')->cascadeOnDelete();
            $table->date('air_date');
            $table->string('air_time', 20)->nullable(); // e.g. 19:30
            $table->integer('duration_seconds')->nullable();
            $table->string('proof_file', 500)->nullable(); // screenshot / video clip
            $table->text('notes')->nullable();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('tv_record_id');
            $table->index('air_date');
        });

        // Radio Records
        Schema::create('nmcc_radio_records', function (Blueprint $table) {
            $table->id();
            $table->string('radio_code', 50)->unique();
            $table->foreignId('branch_id')->nullable()->constrained('branches')->nullOnDelete();
            $table->foreignId('vendor_id')->nullable()->constrained('nmcc_vendors')->nullOnDelete();
            $table->foreignId('campaign_id')->nullable()->constrained('nmcc_campaigns')->nullOnDelete();
            $table->foreignId('pic_user_id')->nullable()->constrained('users')->nullOnDelete();

            $table->string('station_name', 200);
            $table->string('station_coverage', 50)->default('lokal'); // nasional, regional, lokal
            $table->string('frequency', 20)->nullable(); // e.g. 97.5 FM
            $table->string('program_name', 300)->nullable();
            $table->string('program_slot', 100)->nullable();
            $table->string('ad_duration_seconds', 20)->nullable();

            $table->date('start_date')->nullable();
            $table->date('end_date')->nullable();
            $table->integer('target_spots')->default(0);
            $table->integer('actual_spots')->default(0);
            $table->decimal('contract_cost', 15, 2)->nullable();

            $table->string('status', 50)->default('active');
            $table->string('contract_file', 500)->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('updated_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('branch_id');
            $table->index('status');
            $table->index('end_date');
        });

        // Radio Air Proofs (Bukti Siaran)
        Schema::create('nmcc_radio_air_proofs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('radio_record_id')->constrained('nmcc_radio_records')->cascadeOnDelete();
            $table->date('air_date');
            $table->string('air_time', 20)->nullable();
            $table->integer('duration_seconds')->nullable();
            $table->string('proof_file', 500)->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index('radio_record_id');
            $table->index('air_date');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('nmcc_radio_air_proofs');
        Schema::dropIfExists('nmcc_radio_records');
        Schema::dropIfExists('nmcc_tv_air_proofs');
        Schema::dropIfExists('nmcc_tv_records');
    }
};
