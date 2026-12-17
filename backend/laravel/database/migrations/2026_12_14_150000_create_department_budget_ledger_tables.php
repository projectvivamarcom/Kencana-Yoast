<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('department_budget_accounts', function (Blueprint $table) {
            $table->id();
            $table->string('department', 50); // digital_marketing | media_nmcc
            $table->integer('fiscal_year');
            $table->string('sub_pos_code', 50);
            $table->string('sub_pos_name', 120);
            $table->decimal('initial_balance', 18, 2)->default(0);
            $table->decimal('total_in', 18, 2)->default(0);
            $table->decimal('total_out', 18, 2)->default(0);
            $table->decimal('current_balance', 18, 2)->default(0);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['department', 'fiscal_year', 'sub_pos_code'], 'dept_budget_acc_unique');
            $table->index(['department', 'fiscal_year']);
        });

        Schema::create('department_budget_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('account_id')->constrained('department_budget_accounts')->cascadeOnDelete();
            $table->string('department', 50);
            $table->integer('fiscal_year');
            $table->string('sub_pos_code', 50);
            $table->string('transaction_code', 60)->unique();
            $table->enum('type', ['IN', 'OUT']);
            $table->string('category', 50); // TOPUP_INITIAL, TOPUP_ADD, EXPENSE, REVERSAL
            $table->decimal('amount', 18, 2);
            $table->decimal('balance_before', 18, 2);
            $table->decimal('balance_after', 18, 2);
            $table->string('description', 500);
            $table->string('reference_no', 100)->nullable();
            $table->date('transaction_date');
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->boolean('is_reversed')->default(false);
            $table->foreignId('reversed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('reversed_at')->nullable();
            $table->string('reversal_reason', 500)->nullable();
            $table->timestamps();

            $table->index(['department', 'fiscal_year', 'sub_pos_code'], 'dept_budget_trx_idx');
            $table->index(['transaction_date', 'type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('department_budget_transactions');
        Schema::dropIfExists('department_budget_accounts');
    }
};
