<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('penawaran_leads')) {
            Schema::create('penawaran_leads', function (Blueprint $table) {
                $table->id();
                $table->string('name', 150);
                $table->string('phone', 40);
                $table->string('email', 150);
                $table->string('city', 120)->nullable();
                $table->string('product', 120)->nullable();
                $table->string('custom_product', 180)->nullable();
                $table->string('status', 32)->default('Baru');
                $table->string('pic_name', 120)->nullable();
                $table->text('notes')->nullable();
                $table->date('last_follow_up_at')->nullable();
                $table->date('next_follow_up_at')->nullable();
                $table->string('source_path', 120)->nullable();
                $table->string('utm_source', 120)->nullable();
                $table->string('utm_medium', 120)->nullable();
                $table->string('utm_campaign', 120)->nullable();
                $table->string('ip_address', 45)->nullable();
                $table->text('user_agent')->nullable();
                $table->timestamps();

                $table->index('status');
                $table->index('created_at');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('penawaran_leads');
    }
};
