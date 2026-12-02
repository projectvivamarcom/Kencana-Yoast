<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('cookie_consent_logs')) {
            Schema::create('cookie_consent_logs', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('user_id')->nullable()->index();
                $table->string('visitor_name', 120)->nullable();
                $table->string('visitor_email', 160)->nullable();
                $table->string('device_id', 64)->index();
                $table->string('status', 20)->index(); // accepted | declined
                $table->string('locale', 10)->default('id');
                $table->string('path', 255)->default('/');
                $table->string('device_category', 20)->default('desktop')->index(); // mobile, desktop, tablet
                $table->string('browser', 50)->nullable();
                $table->string('os', 50)->nullable();
                $table->string('ip_address', 45)->nullable();
                $table->string('ip_hash', 64)->nullable()->index();
                $table->timestamp('consented_at')->useCurrent()->index();

                $table->index(['consented_at', 'status']);
                $table->index(['device_id', 'consented_at']);
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('cookie_consent_logs');
    }
};
