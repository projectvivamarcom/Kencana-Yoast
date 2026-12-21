<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('meta_lead_integration_logs', function (Blueprint $table) {
            $table->id();
            $table->string('integration_source', 50)->index(); // Meta Webhook | Google Sheets
            $table->string('event_type', 64)->default('leadgen');
            $table->string('external_lead_id', 100)->nullable()->index();
            $table->string('external_hash', 64)->nullable()->index();
            $table->string('page_id', 64)->nullable();
            $table->string('form_id', 64)->nullable()->index();
            $table->string('ad_id', 64)->nullable();
            $table->string('processing_status', 32)->index(); // Received, Processing, Success, Duplicate, Pending Retry, Failed, Requires Review
            $table->unsignedSmallInteger('http_response_code')->nullable();
            $table->text('error_message')->nullable();
            $table->unsignedSmallInteger('retry_count')->default(0);
            $table->json('payload_summary')->nullable();
            $table->timestamp('received_at')->useCurrent()->index();
            $table->timestamp('processed_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('meta_lead_integration_logs');
    }
};
