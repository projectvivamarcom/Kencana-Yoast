<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('product_categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('template_type')->default('general-page');
            // Template options: structural-spec | roofing-visual | insulation-tech | decorative-door | general-page
            $table->text('description')->nullable();
            $table->string('icon')->nullable();       // icon name (lucide-vue) or emoji
            $table->string('cover_image')->nullable(); // uploaded image path
            $table->integer('sort_order')->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_categories');
    }
};
