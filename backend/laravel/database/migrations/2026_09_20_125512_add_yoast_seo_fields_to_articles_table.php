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
        Schema::table('articles', function (Blueprint $table) {
            $table->boolean('is_cornerstone')->default(false)->after('readability_score');
            $table->string('robots_index')->default('index')->after('is_cornerstone');
            $table->string('robots_follow')->default('follow')->after('robots_index');
            $table->string('robots_advanced')->nullable()->after('robots_follow');
            $table->string('schema_page_type')->default('WebPage')->after('robots_advanced');
            $table->string('schema_article_type')->default('Article')->after('schema_page_type');
            $table->string('og_title')->nullable()->after('og_image');
            $table->text('og_description')->nullable()->after('og_title');
            $table->string('twitter_title')->nullable()->after('og_description');
            $table->text('twitter_description')->nullable()->after('twitter_title');
            $table->string('twitter_image')->nullable()->after('twitter_description');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('articles', function (Blueprint $table) {
            $table->dropColumn([
                'is_cornerstone',
                'robots_index',
                'robots_follow',
                'robots_advanced',
                'schema_page_type',
                'schema_article_type',
                'og_title',
                'og_description',
                'twitter_title',
                'twitter_description',
                'twitter_image',
            ]);
        });
    }
};
