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
        Schema::create('subscriber_campaigns', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('category', 50)->default('promo'); // promo, event, product, announcement
            $table->string('preview_text')->nullable();
            $table->longText('body');
            $table->string('cta_text', 100)->nullable();
            $table->string('cta_url', 500)->nullable();
            $table->string('sender_name', 100)->default('PT Kencana Maju Bersama');
            $table->string('sender_email', 100)->default('promo@kencanaindonesia.co.id');
            $table->string('target_type', 50)->default('all_active'); // all_active, selected
            $table->json('target_ids')->nullable();
            $table->unsignedInteger('total_recipients')->default(0);
            $table->unsignedInteger('total_sent')->default(0);
            $table->unsignedInteger('total_failed')->default(0);
            $table->string('status', 30)->default('scheduled'); // scheduled, sending, sent, failed, cancelled
            $table->timestamp('scheduled_at')->nullable();
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->foreignId('created_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('error_log')->nullable();
            $table->timestamps();

            $table->index('status');
            $table->index('scheduled_at');
            $table->index('category');
        });

        Schema::create('subscriber_campaign_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('campaign_id')->constrained('subscriber_campaigns')->cascadeOnDelete();
            $table->foreignId('subscriber_id')->nullable()->constrained('subscribers')->nullOnDelete();
            $table->string('email');
            $table->string('status', 20)->default('sent'); // sent, failed
            $table->text('error_message')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamps();

            $table->index(['campaign_id', 'status']);
            $table->index('email');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('subscriber_campaign_logs');
        Schema::dropIfExists('subscriber_campaigns');
    }
};

