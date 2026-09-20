<?php

namespace Database\Seeders;

use App\Models\Article;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;

class ArticleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $jsonPath = database_path('seeders/data/wordpress_articles.json');

        if (!File::exists($jsonPath)) {
            $this->command->warn("Data file {$jsonPath} not found. Skipping ArticleSeeder.");
            return;
        }

        $items = json_decode(File::get($jsonPath), true);

        if (!is_array($items) || empty($items)) {
            $this->command->warn("No articles found in {$jsonPath}.");
            return;
        }

        $this->command->info("Seeding " . count($items) . " WordPress articles...");

        // Load authentic Yoast SEO scores if available
        $yoastPath = database_path('seeders/data/yoast_scores_from_phpmyadmin.json');
        $yoastMap = [];
        if (File::exists($yoastPath)) {
            $rawYoast = json_decode(File::get($yoastPath), true);
            $yoastList = isset($rawYoast[2]['data']) ? $rawYoast[2]['data'] : (is_array($rawYoast) ? $rawYoast : []);
            foreach ($yoastList as $y) {
                if (!empty($y['slug'])) {
                    $yoastMap[$y['slug']] = $y;
                }
                if (!empty($y['id'])) {
                    $yoastMap['id_' . $y['id']] = $y;
                }
            }
        }

        foreach ($items as $item) {
            $slug = $item['slug'] ?? '';
            $wpId = $item['id'] ?? null;
            $yoast = $yoastMap[$slug] ?? ($wpId ? ($yoastMap['id_' . $wpId] ?? null) : null);

            $focusKeyword = !empty($yoast['focus_keyword']) ? $yoast['focus_keyword'] : ($item['seo']['focus_keyword'] ?? null);
            
            $seoScore = null;
            if ($yoast && isset($yoast['seo_score']) && $yoast['seo_score'] !== null) {
                $seoScore = (int) $yoast['seo_score'];
            }

            $readabilityScore = null;
            if ($yoast && isset($yoast['readability_score']) && $yoast['readability_score'] !== null) {
                $readabilityScore = (int) $yoast['readability_score'];
            }

            Article::updateOrCreate(
                ['slug' => $slug],
                [
                    'wp_id' => $wpId,
                    'title' => $item['title'] ?? '',
                    'excerpt' => $item['excerpt'] ?? '',
                    'content' => $item['content'] ?? '',
                    'author' => $item['author'] ?? 'Redaksi Kencana',
                    'category' => !empty($item['category']) ? $item['category'] : 'Berita',
                    'image' => !empty($item['image']) ? $item['image'] : '/assets/img/berita.jpg',
                    'read_time' => $item['read_time'] ?? '3 menit',
                    'date_published' => $item['date'] ?? '',
                    'published_at' => !empty($item['raw_date']) ? date('Y-m-d H:i:s', strtotime($item['raw_date'])) : null,
                    'seo_title' => $item['seo']['title'] ?? $item['title'] ?? '',
                    'meta_description' => $item['seo']['description'] ?? $item['excerpt'] ?? '',
                    'canonical_url' => $item['seo']['canonical'] ?? '',
                    'focus_keyword' => $focusKeyword,
                    'og_image' => $item['seo']['og_image'] ?? $item['image'] ?? '',
                    'seo_score' => $seoScore,
                    'readability_score' => $readabilityScore,
                    'status' => 'published',
                ]
            );
        }

        $this->command->info("Successfully seeded " . count($items) . " articles into database.");
    }
}

