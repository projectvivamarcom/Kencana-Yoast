<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('event_budget_accounts', function (Blueprint $table) {
            $table->id();
            $table->unsignedSmallInteger('fiscal_year')->index();
            $table->string('area', 64); // 'Indonesia Barat' | 'Indonesia Timur'
            $table->string('staff_code', 32)->index(); // 'staff_event_1' | 'staff_event_2'
            $table->string('staff_name', 100);
            $table->decimal('initial_balance', 15, 2)->default(0);
            $table->decimal('total_in', 15, 2)->default(0);
            $table->decimal('total_out', 15, 2)->default(0);
            $table->decimal('current_balance', 15, 2)->default(0);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->unique(['fiscal_year', 'staff_code'], 'uniq_budget_year_staff');
        });

        Schema::create('event_budget_transactions', function (Blueprint $table) {
            $table->id();
            $table->string('transaction_code', 40)->unique()->index();
            $table->foreignId('account_id')->constrained('event_budget_accounts')->cascadeOnDelete();
            $table->unsignedSmallInteger('fiscal_year')->index();
            $table->string('staff_code', 32)->index();
            $table->string('type', 16)->index(); // 'IN', 'OUT', 'REVERSAL'
            $table->foreignId('event_id')->nullable()->constrained('events')->nullOnDelete();
            $table->string('branch_name', 100)->nullable();
            $table->date('transaction_date')->index();
            $table->string('category', 100)->nullable();
            $table->text('description');
            $table->decimal('amount', 15, 2);
            $table->decimal('balance_before', 15, 2);
            $table->decimal('balance_after', 15, 2);
            $table->string('proof_path')->nullable();
            $table->string('idempotency_key', 100)->nullable()->unique();
            $table->foreignId('reversed_transaction_id')->nullable()->constrained('event_budget_transactions')->nullOnDelete();
            $table->boolean('is_reversed')->default(false);
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('created_by_name', 120);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('event_budget_transactions');
        Schema::dropIfExists('event_budget_accounts');
    }
};
