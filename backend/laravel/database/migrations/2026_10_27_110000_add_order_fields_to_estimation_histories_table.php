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
        Schema::table('estimation_histories', function (Blueprint $table) {
            $table->string('sp_number', 100)->nullable()->after('admin_notes');
            $table->string('order_amount', 100)->nullable()->after('sp_number');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('estimation_histories', function (Blueprint $table) {
            $table->dropColumn(['sp_number', 'order_amount']);
        });
    }
};
