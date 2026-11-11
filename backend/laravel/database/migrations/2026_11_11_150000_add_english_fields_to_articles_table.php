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
            $table->string('title_en')->nullable()->after('title');
            $table->text('excerpt_en')->nullable()->after('excerpt');
            $table->longText('content_en')->nullable()->after('content');
            $table->string('seo_title_en')->nullable()->after('seo_title');
            $table->text('meta_description_en')->nullable()->after('meta_description');
            $table->string('focus_keyword_en')->nullable()->after('focus_keyword');
            $table->string('og_title_en')->nullable()->after('og_title');
            $table->text('og_description_en')->nullable()->after('og_description');
            $table->string('twitter_title_en')->nullable()->after('twitter_title');
            $table->text('twitter_description_en')->nullable()->after('twitter_description');
            $table->dateTime('translated_at')->nullable()->after('status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('articles', function (Blueprint $table) {
            $table->dropColumn([
                'title_en',
                'excerpt_en',
                'content_en',
                'seo_title_en',
                'meta_description_en',
                'focus_keyword_en',
                'og_title_en',
                'og_description_en',
                'twitter_title_en',
                'twitter_description_en',
                'translated_at',
            ]);
        });
    }
};
