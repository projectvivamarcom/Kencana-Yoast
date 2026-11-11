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
        'title_en',
        'excerpt',
        'excerpt_en',
        'content',
        'content_en',
        'author',
        'category',
        'image',
        'read_time',
        'date_published',
        'published_at',
        // Yoast SEO Fields
        'seo_title',
        'seo_title_en',
        'meta_description',
        'meta_description_en',
        'canonical_url',
        'focus_keyword',
        'focus_keyword_en',
        'seo_score',
        'readability_score',
        'is_cornerstone',
        'robots_index',
        'robots_follow',
        'robots_advanced',
        'schema_page_type',
        'schema_article_type',
        'og_title',
        'og_title_en',
        'og_description',
        'og_description_en',
        'og_image',
        'twitter_title',
        'twitter_title_en',
        'twitter_description',
        'twitter_description_en',
        'status',
        'translated_at',
        'views',
    ];

    protected $casts = [
        'published_at' => 'datetime',
        'translated_at' => 'datetime',
        'seo_score' => 'integer',
        'readability_score' => 'integer',
        'is_cornerstone' => 'boolean',
        'views' => 'integer',
    ];

    public function viewLogs()
    {
        return $this->hasMany(ArticleViewLog::class);
    }

    protected static function booted()
    {
        static::saving(function ($article) {
            // 1. Sanitasi Cloaked / Hidden Elements (Taktik tersembunyi injeksi backlink judol)
            if (!empty($article->content)) {
                $article->content = preg_replace(
                    '/<([a-z0-9]+)\b[^>]*style=["\'][^"\']*(?:display\s*:\s*none|position\s*:\s*absolute\s*;\s*left\s*:\s*-\d+|visibility\s*:\s*hidden|font-size\s*:\s*0|opacity\s*:\s*0)[^"\']*["\'][^>]*>(?:(?!<\/\1>)[\s\S])*?<\/\1>/i',
                    '',
                    $article->content
                );
            }

            // 2. Proteksi Parasite SEO / Kata Kunci Judol Terlarang
            $blacklistedPatterns = [
                '/\bslot\s*gacor\b/i',
                '/\bslot\s*online\b/i',
                '/\bsitus\s*slot\b/i',
                '/\bjudi\s*online\b/i',
                '/\bjudol\b/i',
                '/\bmaxwin\b/i',
                '/\bzeus\s*slot\b/i',
                '/\bpragmatic\s*play\b/i',
                '/\bpg\s*soft\b/i',
                '/\btogel\s*online\b/i',
                '/\bbandar\s*togel\b/i',
                '/\blive\s*casino\b/i',
                '/\bpoker\s*online\b/i',
                '/\bsbobet\b/i',
                '/\bbola88\b/i',
                '/\blink\s*alternatif\s*slot\b/i',
                '/\brtp\s*slot\b/i',
                '/\bdepo\s*pulsa\b/i',
                '/\bgacor\s*777?\b/i',
                '/\bbonus\s*new\s*member\s*100\b/i',
                '/\bbocoran\s*slot\b/i',
            ];

            $textToCheck = ($article->title ?? '') . ' ' .
                           ($article->slug ?? '') . ' ' .
                           ($article->seo_title ?? '') . ' ' .
                           ($article->meta_description ?? '') . ' ' .
                           strip_tags($article->content ?? '');

            foreach ($blacklistedPatterns as $pattern) {
                if (preg_match($pattern, $textToCheck, $matches)) {
                    throw \Illuminate\Validation\ValidationException::withMessages([
                        'content' => ["Penyimpanan dibatalkan: Konten terdeteksi mengandung kata kunci terlarang (spam/judi online): [{$matches[0]}]."]
                    ]);
                }
            }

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

    public function getContentAttribute($value)
    {
        if (empty($value)) return $value;

        // Auto-fix broken WordPress shortcode [caption ...]<img ... /> caption[/caption] to visual HTML
        if (stripos($value, '[caption') !== false) {
            $value = preg_replace_callback('/\[caption[^\]]*\]([\s\S]*?)\[\/caption\]/i', function ($matches) {
                $inner = $matches[1];
                if (preg_match('/(<a[^>]*>)?\s*(<img[^>]+>)\s*(<\/a>)?/i', $inner, $imgMatch)) {
                    $fullImgHtml = $imgMatch[0];
                    $capText = trim(str_replace($fullImgHtml, '', $inner));
                    
                    $fullImgHtml = preg_replace('/Praktik-Baja-Ringan-1024x576\.webp/i', 'Praktik-Baja-Ringan-1024x576.jpg', $fullImgHtml);
                    $fullImgHtml = preg_replace('/Simbolis-cendera-mata-1024x576\.webp/i', 'Simbolis-cendera-mata-1024x576.jpg', $fullImgHtml);
                    
                    if (!str_contains($fullImgHtml, 'margin')) {
                        $fullImgHtml = preg_replace('/<img\s+/i', '<img style="margin: 0 auto; display: block; border-radius: 8px;" ', $fullImgHtml);
                    }

                    $capHtml = !empty($capText) 
                        ? "<p class=\"wp-caption-text text-sm text-slate-500 mt-2 italic text-center font-medium\">{$capText}</p>" 
                        : "";
                    return "<div class=\"wp-caption aligncenter my-4 text-center\">{$fullImgHtml}{$capHtml}</div>";
                }
                return $inner;
            }, $value);
        }

        // Auto-fix known broken extensions
        $value = preg_replace('/Praktik-Baja-Ringan-1024x576\.webp/i', 'Praktik-Baja-Ringan-1024x576.jpg', $value);
        $value = preg_replace('/Simbolis-cendera-mata-1024x576\.webp/i', 'Simbolis-cendera-mata-1024x576.jpg', $value);

        return $value;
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
