<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('career_email_logs')) {
            Schema::create('career_email_logs', function (Blueprint $table) {
                $table->id();
                $table->foreignId('career_application_id')->constrained('career_applications')->cascadeOnDelete();
                $table->string('sender_email');
                $table->string('sender_name')->nullable();
                $table->string('recipient_email');
                $table->string('recipient_name')->nullable();
                $table->string('template_type')->nullable();
                $table->string('subject');
                $table->text('body');
                $table->foreignId('sent_by_user_id')->nullable()->constrained('users')->nullOnDelete();
                $table->timestamp('sent_at')->nullable();
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('career_email_logs');
    }
};
