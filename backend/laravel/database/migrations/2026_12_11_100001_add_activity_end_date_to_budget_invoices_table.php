<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('budget_invoices') && !Schema::hasColumn('budget_invoices', 'activity_end_date')) {
            Schema::table('budget_invoices', function (Blueprint $table) {
                $table->date('activity_end_date')->nullable()->after('invoice_date');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('budget_invoices') && Schema::hasColumn('budget_invoices', 'activity_end_date')) {
            Schema::table('budget_invoices', function (Blueprint $table) {
                $table->dropColumn('activity_end_date');
            });
        }
    }
};
