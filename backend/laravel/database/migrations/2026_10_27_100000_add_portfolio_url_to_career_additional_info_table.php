<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('career_additional_info')) {
            Schema::table('career_additional_info', function (Blueprint $table) {
                if (!Schema::hasColumn('career_additional_info', 'portfolio_url')) {
                    $table->string('portfolio_url', 500)->nullable()->after('ijazah_filename');
                }
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('career_additional_info')) {
            Schema::table('career_additional_info', function (Blueprint $table) {
                if (Schema::hasColumn('career_additional_info', 'portfolio_url')) {
                    $table->dropColumn('portfolio_url');
                }
            });
        }
    }
};

