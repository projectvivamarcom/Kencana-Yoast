<?php
require 'vendor/autoload.php';
$app = require_once 'bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Article;
use Illuminate\Support\Facades\File;

$jsonArticlesPath = database_path('seeders/data/wordpress_articles.json');
$yoastPath = database_path('seeders/data/yoast_scores_from_phpmyadmin.json');

if (!File::exists($jsonArticlesPath) || !File::exists($yoastPath)) {
    die("Files not found!\n");
}

$articlesData = json_decode(File::get($jsonArticlesPath), true);
$rawYoast = json_decode(File::get($yoastPath), true);
$yoastList = isset($rawYoast[2]['data']) ? $rawYoast[2]['data'] : [];

echo "Articles in JSON: " . count($articlesData) . "\n";
echo "Yoast in JSON: " . count($yoastList) . "\n";

// Build Yoast map by slug and by id
$yoastBySlug = [];
$yoastById = [];
foreach ($yoastList as $y) {
    if (!empty($y['slug'])) {
        $yoastBySlug[$y['slug']] = $y;
    }
    if (!empty($y['id'])) {
        $yoastById[$y['id']] = $y;
    }
}

$updatedCount = 0;
foreach ($articlesData as $item) {
    $slug = $item['slug'] ?? '';
    $wpId = $item['id'] ?? null;
    $yoast = $yoastBySlug[$slug] ?? ($wpId ? ($yoastById[$wpId] ?? null) : null);

    $focusKeyword = null;
    if ($yoast && !empty($yoast['focus_keyword'])) {
        $focusKeyword = $yoast['focus_keyword'];
    } elseif (!empty($item['seo']['focus_keyword'])) {
        $focusKeyword = $item['seo']['focus_keyword'];
    }

    $seoScore = null;
    if ($yoast && isset($yoast['seo_score']) && $yoast['seo_score'] !== null && $yoast['seo_score'] !== '') {
        $seoScore = (int) $yoast['seo_score'];
    }

    $readabilityScore = null;
    if ($yoast && isset($yoast['readability_score']) && $yoast['readability_score'] !== null && $yoast['readability_score'] !== '') {
        $readabilityScore = (int) $yoast['readability_score'];
    }

    $dbArticle = Article::where('slug', $slug)->first();
    if ($dbArticle) {
        $dbArticle->update([
            'focus_keyword' => $focusKeyword,
            'seo_score' => $seoScore,
            'readability_score' => $readabilityScore,
            'seo_title' => $item['seo']['title'] ?? $dbArticle->title,
            'meta_description' => $item['seo']['description'] ?? $dbArticle->excerpt,
            'canonical_url' => $item['seo']['canonical'] ?? $dbArticle->canonical_url,
        ]);
        $updatedCount++;
    }
}

echo "Updated $updatedCount authentic articles from database.\n";

// Handle article 284 or any non-authentic test posts
$testArticles = Article::whereNull('wp_id')->orWhere('wp_id', 0)->orWhere('title', 'like', '%tess%')->get();
foreach ($testArticles as $testArt) {
    // If empty or test post, reset bogus scores to null
    $plainContent = trim(strip_tags($testArt->content ?? ''));
    if (empty($plainContent) || empty($testArt->focus_keyword)) {
        echo "Resetting test article #{$testArt->id} ('{$testArt->title}') to null scores.\n";
        $testArt->update([
            'seo_score' => null,
            'readability_score' => null,
            'focus_keyword' => null,
        ]);
    }
}

echo "Database synchronization complete!\n";

