<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('crm_sources', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->string('category')->default('DATABASE');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('crm_prospect_types', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->foreignId('source_id')->constrained('crm_sources')->cascadeOnDelete();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('crm_events', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->date('event_date')->nullable();
            $table->string('location')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::create('crm_leads', function (Blueprint $table) {
            $table->id();
            $table->string('lead_code')->unique();
            $table->string('phone_raw')->nullable();
            $table->string('phone_normalized')->nullable()->unique();
            $table->string('name');
            $table->string('location')->nullable();
            $table->string('need')->nullable();
            $table->foreignId('source_id')->nullable()->constrained('crm_sources')->nullOnDelete();
            $table->foreignId('prospect_type_id')->nullable()->constrained('crm_prospect_types')->nullOnDelete();
            $table->foreignId('event_id')->nullable()->constrained('crm_events')->nullOnDelete();
            $table->unsignedBigInteger('pic_id')->nullable()->index();
            $table->string('status')->default('Follow Up');
            $table->timestamp('entry_date')->useCurrent();
            $table->timestamp('last_follow_up_at')->nullable();
            $table->timestamp('next_follow_up_at')->nullable()->index();
            $table->integer('order_count')->default(0);
            $table->boolean('is_finished')->default(false);
            $table->boolean('is_invalid')->default(false);
            $table->boolean('needs_completion')->default(false);
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        Schema::create('crm_contact_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lead_id')->constrained('crm_leads')->cascadeOnDelete();
            $table->timestamp('call_date');
            $table->unsignedBigInteger('pic_id')->index();
            $table->string('result');
            $table->text('note')->nullable();
            $table->timestamps();
        });

        Schema::create('crm_orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('lead_id')->constrained('crm_leads')->cascadeOnDelete();
            $table->timestamp('order_date');
            $table->string('sp_number')->unique();
            $table->string('customer_id_text')->nullable();
            $table->decimal('amount', 18, 2);
            $table->string('need')->nullable();
            $table->text('note')->nullable();
            $table->unsignedBigInteger('pic_id')->index();
            $table->foreignId('source_id')->nullable()->constrained('crm_sources')->nullOnDelete();
            $table->foreignId('event_id')->nullable()->constrained('crm_events')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('crm_daily_call_activities', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('pic_id');
            $table->date('date');
            $table->integer('call_count')->default(0);
            $table->boolean('is_holiday')->default(false);
            $table->text('note')->nullable();
            $table->timestamps();
            $table->unique(['pic_id', 'date']);
        });

        Schema::create('crm_settings', function (Blueprint $table) {
            $table->string('key')->primary();
            $table->string('value');
            $table->timestamps();
        });

        Schema::create('crm_audit_logs', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('user_id')->nullable()->index();
            $table->string('action');
            $table->string('entity')->nullable();
            $table->string('entity_id')->nullable();
            $table->json('detail')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('crm_audit_logs');
        Schema::dropIfExists('crm_settings');
        Schema::dropIfExists('crm_daily_call_activities');
        Schema::dropIfExists('crm_orders');
        Schema::dropIfExists('crm_contact_logs');
        Schema::dropIfExists('crm_leads');
        Schema::dropIfExists('crm_events');
        Schema::dropIfExists('crm_prospect_types');
        Schema::dropIfExists('crm_sources');
    }
};
