<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() === 'sqlite') {
            Schema::table('job_postings', function (Blueprint $table) {
                $table->string('type', 50)->default('Full Time')->change();
            });
            return;
        }

        DB::statement("ALTER TABLE job_postings MODIFY COLUMN type VARCHAR(50) NOT NULL DEFAULT 'Full Time'");
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'sqlite') {
            return;
        }

        DB::statement("ALTER TABLE job_postings MODIFY COLUMN type ENUM('full_time', 'part_time', 'contract', 'internship') NOT NULL DEFAULT 'full_time'");
    }
};
