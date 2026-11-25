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
        Schema::table('endorsement_plans', function (Blueprint $table) {
            $table->foreignId('account_id')->nullable()->after('kol_id')->constrained('platform_accounts')->nullOnDelete();
        });

        Schema::table('kol_profiles', function (Blueprint $table) {
            $table->foreignId('account_id')->nullable()->after('platform')->constrained('platform_accounts')->nullOnDelete();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('endorsement_plans', function (Blueprint $table) {
            $table->dropConstrainedForeignId('account_id');
        });

        Schema::table('kol_profiles', function (Blueprint $table) {
            $table->dropConstrainedForeignId('account_id');
        });
    }
};
