<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('contracts', function (Blueprint $table) {
            $table->foreignId('endorsement_id')->nullable()->change();
            if (!Schema::hasColumn('contracts', 'kol_id')) {
                $table->foreignId('kol_id')->nullable()->after('endorsement_id')->constrained('kols')->nullOnDelete();
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('contracts', function (Blueprint $table) {
            $table->foreignId('endorsement_id')->nullable(false)->change();
        });
    }
};
