<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('content_pillars')) {
            Schema::table('content_pillars', function (Blueprint $table) {
                if (!Schema::hasColumn('content_pillars', 'account_id')) {
                    $table->foreignId('account_id')
                        ->nullable()
                        ->after('id')
                        ->constrained('platform_accounts')
                        ->nullOnDelete();
                }

                // Drop old global unique index on code so different accounts can reuse codes like EDU / PROMO
                try {
                    $table->dropUnique('content_pillars_code_unique');
                } catch (\Throwable $e) {
                    // Index may already be dropped or named differently
                }

                $table->unique(['account_id', 'code'], 'content_pillars_account_code_unique');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('content_pillars')) {
            Schema::table('content_pillars', function (Blueprint $table) {
                try {
                    $table->dropUnique('content_pillars_account_code_unique');
                } catch (\Throwable $e) {
                }

                if (Schema::hasColumn('content_pillars', 'account_id')) {
                    $table->dropConstrainedForeignId('account_id');
                }

                try {
                    $table->unique('code', 'content_pillars_code_unique');
                } catch (\Throwable $e) {
                }
            });
        }
    }
};
