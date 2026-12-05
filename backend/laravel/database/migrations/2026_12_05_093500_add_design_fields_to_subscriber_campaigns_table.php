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
            $table->string('design_mode', 30)->default('visual')->after('category');
            $table->string('header_color', 20)->default('#C8102E')->after('design_mode');
            $table->string('hero_image', 500)->nullable()->after('preview_text');
            $table->string('promo_section_title', 150)->nullable()->after('cta_url');
            $table->json('promo_cards')->nullable()->after('promo_section_title');
            $table->longText('custom_html')->nullable()->after('body');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('subscriber_campaigns', function (Blueprint $table) {
            $table->dropColumn([
                'design_mode',
                'header_color',
                'hero_image',
                'promo_section_title',
                'promo_cards',
                'custom_html',
            ]);
        });
    }
};
