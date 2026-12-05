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
        Schema::table('subscriber_campaigns', function (Blueprint $table) {
            $table->json('image_blocks')->nullable()->after('promo_cards');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('subscriber_campaigns', function (Blueprint $table) {
            $table->dropColumn('image_blocks');
        });
    }
};
