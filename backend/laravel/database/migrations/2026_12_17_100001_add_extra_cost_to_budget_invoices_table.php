<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('budget_invoices')) {
            Schema::table('budget_invoices', function (Blueprint $table) {
                if (!Schema::hasColumn('budget_invoices', 'extra_cost')) {
                    $table->decimal('extra_cost', 15, 2)->default(0)->after('initial_amount');
                }
                if (!Schema::hasColumn('budget_invoices', 'extra_cost_note')) {
                    $table->string('extra_cost_note', 255)->nullable()->after('extra_cost');
                }
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('budget_invoices')) {
            Schema::table('budget_invoices', function (Blueprint $table) {
                $cols = array_filter([
                    Schema::hasColumn('budget_invoices', 'extra_cost') ? 'extra_cost' : null,
                    Schema::hasColumn('budget_invoices', 'extra_cost_note') ? 'extra_cost_note' : null,
                ]);
                if ($cols) {
                    $table->dropColumn($cols);
                }
            });
        }
    }
};
