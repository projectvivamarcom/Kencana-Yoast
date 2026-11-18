<?php

require __DIR__ . '/../backend/laravel/vendor/autoload.php';
$app = require_once __DIR__ . '/../backend/laravel/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$articles = \App\Models\Article::all();
$mismatches = [];

foreach ($articles as $a) {
    $canon = trim($a->canonical_url ?? '');
    if (!empty($canon)) {
        $canonSlug = basename($canon);
        if ($canonSlug !== $a->slug) {
            $mismatches[] = [
                'id' => $a->id,
                'title' => $a->title,
                'slug' => $a->slug,
                'canonical' => $canon,
                'canon_slug' => $canonSlug
            ];
        }
    }
}

echo "Total articles: " . $articles->count() . PHP_EOL;
echo "Mismatched canonical URLs: " . count($mismatches) . PHP_EOL;
foreach ($mismatches as $m) {
    echo "ID {$m['id']}: '{$m['slug']}' vs canonical: '{$m['canonical']}'" . PHP_EOL;
}
