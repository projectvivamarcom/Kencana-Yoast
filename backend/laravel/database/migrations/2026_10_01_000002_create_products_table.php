<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_category_id')->constrained('product_categories')->onDelete('cascade');

            // Core identity
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('tagline')->nullable();       // Short marketing line
            $table->text('description')->nullable();     // Long description / about

            // Media
            $table->string('hero_image')->nullable();    // Main hero banner image path
            $table->string('thumbnail')->nullable();     // Card thumbnail for listing

            // Dynamic content — stored as JSON per template
            // structural-spec:  { specs: [{label,value}], advantages: [str], dimensions: [{label,value}] }
            // roofing-visual:   { profiles: [{name, image, wave_height, coverage}], colors: [{name, hex, image}] }
            // insulation-tech:  { layers: [{name, desc, image}], performance: [{label, value, unit}] }
            // decorative-door:  { variants: [{name, image, size}], finishes: [{name, image}], swing_types: [str] }
            // general-page:     { sections: [{title, body, image}] }
            $table->json('fields')->nullable();

            // Downloadable assets
            $table->string('brochure_pdf')->nullable();
            $table->string('spec_sheet_pdf')->nullable();

            // SEO
            $table->string('seo_title')->nullable();
            $table->text('meta_description')->nullable();
            $table->string('og_image')->nullable();

            // Contact / CTA
            $table->string('whatsapp_number')->nullable();
            $table->string('whatsapp_message')->nullable();

            // Status
            $table->enum('status', ['active', 'coming_soon', 'discontinued'])->default('active');
            $table->integer('sort_order')->default(0);

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
