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
        Schema::table('mican_chat_sessions', function (Blueprint $table) {
            $table->string('city', 100)->nullable()->after('ip_address');
            $table->string('region', 100)->nullable()->after('city');
            $table->string('country', 100)->nullable()->after('region');
            $table->string('country_code', 10)->nullable()->after('country');

            $table->index('city');
            $table->index('country_code');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('mican_chat_sessions', function (Blueprint $table) {
            $table->dropIndex(['city']);
            $table->dropIndex(['country_code']);
            $table->dropColumn(['city', 'region', 'country', 'country_code']);
        });
    }
};
