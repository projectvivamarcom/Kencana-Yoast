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
        Schema::table('events', function (Blueprint $table) {
            if (!Schema::hasColumn('events', 'theme_industry_fit')) {
                $table->string('theme_industry_fit', 20)->default('belum_diketahui')->after('goal');
            }
            if (!Schema::hasColumn('events', 'can_introduce_product')) {
                $table->string('can_introduce_product', 20)->default('belum_diketahui')->after('theme_industry_fit');
            }
            // Allow theme_product to be nullable
            if (Schema::hasColumn('events', 'theme_product')) {
                $table->string('theme_product')->nullable()->change();
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('events', function (Blueprint $table) {
            if (Schema::hasColumn('events', 'theme_industry_fit')) {
                $table->dropColumn('theme_industry_fit');
            }
            if (Schema::hasColumn('events', 'can_introduce_product')) {
                $table->dropColumn('can_introduce_product');
            }
        });
    }
};
