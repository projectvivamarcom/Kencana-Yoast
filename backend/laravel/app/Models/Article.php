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

    public function getImageAttribute($value)
    {
        if (empty($value)) {
            return '/assets/img/logokmb.png';
        }
        if (str_contains($value, 'wp-content/uploads')) {
            $filename = basename(parse_url($value, PHP_URL_PATH));
            if ($filename === 'logo-kencana-1.jpg' || empty($filename)) {
                return '/assets/img/logokmb.png';
            }
            return '/images/articles/' . $filename;
        }
        if (str_contains($value, 'Logo-Kencana-Ahlinya-Baja-Ringan.webp')) {
            return '/assets/img/logokmb.png';
        }
        return $value;
    }

    public function getOgImageAttribute($value)
    {
        return $this->getImageAttribute($value ?? $this->attributes['image'] ?? null);
    }

    public function getTwitterImageAttribute($value)
    {
        return $this->getImageAttribute($value ?? $this->attributes['image'] ?? null);
    }
}
