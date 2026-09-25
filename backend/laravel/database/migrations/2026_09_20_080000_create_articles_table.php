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
        if (!Schema::hasTable('articles')) {
            Schema::create('articles', function (Blueprint $table) {
                $table->id();
                $table->unsignedBigInteger('wp_id')->nullable()->index();
                $table->string('slug')->unique();
                $table->string('title');
                $table->text('excerpt')->nullable();
                $table->longText('content')->nullable();
                $table->string('author')->default('Redaksi Kencana');
                $table->string('category')->default('Berita')->index();
                $table->string('image')->nullable();
                $table->string('read_time')->default('3 menit');
                $table->string('date_published')->nullable();
                $table->dateTime('published_at')->nullable();
                
                // Yoast SEO Fields
                $table->string('seo_title')->nullable();
                $table->text('meta_description')->nullable();
                $table->string('canonical_url')->nullable();
                $table->string('focus_keyword')->nullable();
                $table->string('og_image')->nullable();
                $table->integer('seo_score')->nullable()->default(null);
                $table->integer('readability_score')->nullable()->default(null);
                $table->string('status')->default('published')->index();

                $table->timestamps();
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('articles');
    }
};

