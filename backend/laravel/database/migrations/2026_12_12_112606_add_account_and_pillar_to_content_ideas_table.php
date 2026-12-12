<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('content_ideas', function (Blueprint $table) {
            $table->foreignId('account_id')->nullable()->after('target_product')->constrained('platform_accounts')->nullOnDelete();
            $table->foreignId('pillar_id')->nullable()->after('account_id')->constrained('content_pillars')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('content_ideas', function (Blueprint $table) {
            $table->dropConstrainedForeignId('pillar_id');
            $table->dropConstrainedForeignId('account_id');
        });
    }
};
