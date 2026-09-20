<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Article extends Model
{
    use HasFactory;

    protected $fillable = [
        'wp_id',
        'slug',
        'title',
        'excerpt',
        'content',
        'author',
        'category',
        'image',
        'read_time',
        'date_published',
        'published_at',
        // Yoast SEO Fields
        'seo_title',
        'meta_description',
        'canonical_url',
        'focus_keyword',
        'seo_score',
        'readability_score',
        'is_cornerstone',
        'robots_index',
        'robots_follow',
        'robots_advanced',
        'schema_page_type',
        'schema_article_type',
        'og_title',
        'og_description',
        'og_image',
        'twitter_title',
        'twitter_description',
        'twitter_image',
        'status',
    ];

    protected $casts = [
        'published_at' => 'datetime',
        'seo_score' => 'integer',
        'readability_score' => 'integer',
        'is_cornerstone' => 'boolean',
    ];

    protected static function booted()
    {
        static::saving(function ($article) {
            if (empty($article->excerpt)) {
                if (!empty($article->content)) {
                    $clean = trim(preg_replace('/\s+/', ' ', strip_tags($article->content)));
                    $article->excerpt = \Illuminate\Support\Str::limit($clean, 160);
                } elseif (!empty($article->meta_description)) {
                    $article->excerpt = $article->meta_description;
                }
            }
        });
    }
}
