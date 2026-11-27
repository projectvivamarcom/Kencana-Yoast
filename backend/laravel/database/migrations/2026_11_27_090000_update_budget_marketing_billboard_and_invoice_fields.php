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
                $table->string('invoice_number', 100)->nullable()->change();
                if (!Schema::hasColumn('budget_invoices', 'account_name')) {
                    $table->string('account_name', 150)->nullable()->after('documentation_link');
                }
                if (!Schema::hasColumn('budget_invoices', 'account_number')) {
                    $table->string('account_number', 50)->nullable()->after('account_name');
                }
                if (!Schema::hasColumn('budget_invoices', 'bank_name')) {
                    $table->string('bank_name', 100)->nullable()->after('account_number');
                }
                if (!Schema::hasColumn('budget_invoices', 'handover_date')) {
                    $table->date('handover_date')->nullable()->after('bank_name');
                }
                if (!Schema::hasColumn('budget_invoices', 'quarter')) {
                    $table->string('quarter', 20)->nullable()->after('handover_date');
                }
            });
        }

        if (Schema::hasTable('budget_payments')) {
            Schema::table('budget_payments', function (Blueprint $table) {
                if (!Schema::hasColumn('budget_payments', 'faktur_number')) {
                    $table->string('faktur_number', 100)->nullable()->after('withholding_tax_proof_path');
                }
                if (!Schema::hasColumn('budget_payments', 'proof_link')) {
                    $table->text('proof_link')->nullable()->after('proof_path');
                }
                if (!Schema::hasColumn('budget_payments', 'withholding_tax_proof_link')) {
                    $table->text('withholding_tax_proof_link')->nullable()->after('withholding_tax_proof_path');
                }
            });
        }

        if (!Schema::hasTable('budget_billboards')) {
            Schema::create('budget_billboards', function (Blueprint $table) {
                $table->id();
                $table->string('billboard_id', 50)->unique();
                $table->string('name', 200);
                $table->string('city', 120);
                $table->string('type', 100)->nullable();
                $table->string('size', 100)->nullable();
                $table->string('vendor', 150)->nullable();
                $table->string('contract_no', 100)->nullable();
                $table->date('start_date');
                $table->date('end_date');
                $table->decimal('annual_value', 15, 2)->default(0);
                $table->string('renewal_status', 50)->default('Belum diproses');
                $table->foreignId('program_id')->nullable()->constrained('budget_programs')->nullOnDelete();
                $table->string('contract_file_path', 500)->nullable();
                $table->text('contract_link')->nullable();
                $table->text('notes')->nullable();
                $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamps();

                $table->index('end_date');
                $table->index('renewal_status');
                $table->index('city');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('budget_billboards');

        if (Schema::hasTable('budget_payments')) {
            Schema::table('budget_payments', function (Blueprint $table) {
                $cols = array_filter([
                    Schema::hasColumn('budget_payments', 'faktur_number') ? 'faktur_number' : null,
                    Schema::hasColumn('budget_payments', 'proof_link') ? 'proof_link' : null,
                    Schema::hasColumn('budget_payments', 'withholding_tax_proof_link') ? 'withholding_tax_proof_link' : null,
                ]);
                if ($cols) {
                    $table->dropColumn($cols);
                }
            });
        }

        if (Schema::hasTable('budget_invoices')) {
            Schema::table('budget_invoices', function (Blueprint $table) {
                $cols = array_filter([
                    Schema::hasColumn('budget_invoices', 'account_name') ? 'account_name' : null,
                    Schema::hasColumn('budget_invoices', 'account_number') ? 'account_number' : null,
                    Schema::hasColumn('budget_invoices', 'bank_name') ? 'bank_name' : null,
                    Schema::hasColumn('budget_invoices', 'handover_date') ? 'handover_date' : null,
                    Schema::hasColumn('budget_invoices', 'quarter') ? 'quarter' : null,
                ]);
                if ($cols) {
                    $table->dropColumn($cols);
                }
            });
        }
    }
};
