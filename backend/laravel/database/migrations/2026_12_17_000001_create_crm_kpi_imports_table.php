<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('crm_kpi_imports', function (Blueprint $table) {
            $table->id();
            $table->unsignedSmallInteger('year')->default(2026);
            $table->unsignedTinyInteger('month');
            $table->string('month_label', 50);
            $table->string('pic_name', 120);
            $table->decimal('sales_realization', 18, 2)->default(0);
            $table->decimal('ar_sales', 8, 2)->default(0);
            $table->unsignedInteger('call_realization')->default(0);
            $table->decimal('ar_call', 8, 2)->default(0);
            $table->decimal('poin', 8, 2)->default(0);
            $table->decimal('incentive_amount', 18, 2)->default(0);
            $table->unsignedBigInteger('imported_by')->nullable();
            $table->timestamps();

            $table->unique(['year', 'month', 'pic_name'], 'crm_kpi_imports_year_month_pic_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('crm_kpi_imports');
    }
};
