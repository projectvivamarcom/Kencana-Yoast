<?php

use App\Http\Controllers\Api\ArticleReviewCommentController;
use App\Http\Controllers\Api\ArticleSurveyController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CookieConsentController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\MarketingHubController;
use App\Http\Controllers\Api\VerificationController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes - Kencana Website Ecosystem
|--------------------------------------------------------------------------
*/

Route::prefix('v1')->group(function () {

    // 1. Authentication Routes (Public with Rate Limiting)
    Route::prefix('auth')->group(function () {
        Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1')->name('login');
        Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:3,1')->name('auth.forgot-password');
        Route::post('/reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:5,1')->name('auth.reset-password');

        // Authenticated Auth Routes
        Route::middleware('auth:sanctum')->group(function () {
            Route::get('/me', [AuthController::class, 'me']);
            Route::post('/logout', [AuthController::class, 'logout']);
        });
    });

    // Public Content Endpoints (Nuxt Public Website)
    Route::get('/public/articles', function () {
        // Auto-publish scheduled articles whose time has arrived
        \App\Models\Article::where('status', 'scheduled')
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now())
            ->update(['status' => 'published']);

        $articles = \App\Models\Article::whereIn('status', ['published', 'Published'])
            ->select([
                'id', 'slug', 'title', 'title_en', 'excerpt', 'excerpt_en', 'category', 'author',
                'image', 'read_time', 'published_at', 'created_at',
                'updated_at', 'robots_index', 'robots_follow',
                'seo_title', 'seo_title_en', 'meta_description', 'meta_description_en', 'og_image'
            ])
            ->where(function ($q) {
                $q->whereNull('published_at')
                  ->orWhere('published_at', '<=', now());
            })
            ->orderByRaw('COALESCE(published_at, created_at) DESC')
            ->orderBy('id', 'DESC')
            ->get();
        return response()->json([
            'status' => 'success',
            'total' => $articles->count(),
            'data' => $articles
        ]);
    });
    Route::get('/public/articles/{slug}', function ($slug) {
        $aliases = [
            'sni-bmt-tct' => 'cara-mengukur-ketebalan-baja-ringan-yang-benar',
        ];
        $targetSlug = $aliases[$slug] ?? $slug;
        // Hanya cocokkan slug secara persis. Pencarian LIKE bisa menampilkan artikel lain
        // untuk slug yang salah, dan itu membuat Google melihat halaman duplikat.
        $article = \App\Models\Article::where('slug', $targetSlug)
            ->orWhere('slug', $slug)
            ->orWhere('canonical_url', $slug)
            ->orWhere('canonical_url', '/' . $slug)
            ->orWhere('canonical_url', '/' . $slug . '/')
            ->orWhere('canonical_url', '/articles/' . $slug)
            ->orWhere('canonical_url', '/articles/' . $slug . '/')
            ->orWhere('canonical_url', '/berita/' . $slug)
            ->orWhere('canonical_url', '/berita/' . $slug . '/')
            ->firstOrFail();
        $article->makeHidden(['views']);
        $article->content = \App\Models\Article::stripReviewMarkers($article->content);
        $article->content_en = \App\Models\Article::stripReviewMarkers($article->content_en);
        return response()->json([
            'status' => 'success',
            'data' => $article
        ]);
    });

    // Public Visitor Tracker Endpoint (Nuxt Website Traffic Logger)
    Route::post('/public/track-visit', function (Request $request, \App\Services\VisitorTrackerService $tracker) {
        $result = $tracker->recordVisit($request);
        return response()->json([
            'status' => 'success',
            'data'   => $result
        ]);
    });

    // Public Cookie Consent Logger (Accept All / Reject All clicks)
    Route::post('/public/cookie-consent', [CookieConsentController::class, 'store']);

    // Public Pixel Event Mirror (PageView, ViewContent, Lead, Contact)
    Route::post('/public/pixel-event', [MarketingHubController::class, 'storePixelEvent'])
        ->middleware('throttle:120,1');

    // Public Landing Page Penawaran Lead Submission
    Route::post('/public/penawaran', [\App\Http\Controllers\Api\PenawaranLeadController::class, 'storePublic'])
        ->middleware('throttle:30,1');

    Route::post('/public/articles/{slug}/view', function (Request $request, $slug) {
        // 1. Bot & Crawler detection
        $userAgent = strtolower($request->header('User-Agent', ''));
        $botKeywords = [
            'bot', 'crawl', 'spider', 'slurp', 'facebookexternalhit', 'whatsapp',
            'telegram', 'twitterbot', 'pinterest', 'google-structured-data-testing-tool',
            'bingpreview', 'slackbot', 'bytespider', 'ahrefs', 'semrush'
        ];
        foreach ($botKeywords as $bot) {
            if (str_contains($userAgent, $bot)) {
                return response()->json([
                    'status' => 'ignored',
                    'reason' => 'bot_detected'
                ]);
            }
        }

        // 2. Strict Admin / Internal Staff Exclusion (Token Authentication)
        $token = $request->bearerToken() ?: $request->header('X-Admin-Token');
        if (!empty($token)) {
            try {
                $personalAccessToken = \Laravel\Sanctum\PersonalAccessToken::findToken($token);
                if ($personalAccessToken && $personalAccessToken->tokenable) {
                    return response()->json([
                        'status' => 'ignored',
                        'reason' => 'internal_staff'
                    ]);
                }
            } catch (\Throwable $e) {
                // Silently continue
            }
        }

        // 3. Validate / normalize device_id
        $deviceId = trim($request->input('device_id', ''));
        if (empty($deviceId) || strlen($deviceId) < 8 || strlen($deviceId) > 64) {
            $deviceId = 'kcn_ip_' . substr(hash('sha256', $request->ip() . 'salt'), 0, 16);
        }

        // 4. Find article by slug or ID
        $article = \App\Models\Article::where('slug', $slug)
            ->orWhere('id', is_numeric($slug) ? (int)$slug : 0)
            ->first();

        if (!$article) {
            return response()->json([
                'status' => 'error',
                'message' => 'Article not found'
            ], 404);
        }

        // 5. Anti-spam refresh debounce: batasi spam refresh bertubi-tubi dalam 30 detik dari perangkat yang sama
        $cooldown = now()->subSeconds(30);
        $alreadyViewed = \App\Models\ArticleViewLog::where('article_id', $article->id)
            ->where('device_id', $deviceId)
            ->where('viewed_at', '>=', $cooldown)
            ->exists();

        if ($alreadyViewed) {
            return response()->json([
                'status' => 'success',
                'counted' => false,
                'message' => 'Debounced within 30s',
                'views' => (int) $article->views
            ]);
        }

        // 6. Catat log dan langsung increment views secara realtime
        $ipHash = hash('sha256', ($request->ip() ?: '') . config('app.key', 'kencana-salt'));
        \App\Models\ArticleViewLog::create([
            'article_id' => $article->id,
            'device_id' => $deviceId,
            'ip_hash' => $ipHash,
            'viewed_at' => now(),
        ]);

        $article->increment('views');

        // 7. Light auto-pruning lottery: 1 in 100 requests prune logs older than 48 hours (menjaga log 24 jam tetap utuh)
        if (mt_rand(1, 100) === 1) {
            try {
                \App\Models\ArticleViewLog::where('viewed_at', '<', now()->subHours(48))->delete();
            } catch (\Throwable $e) {
                // Silently continue
            }
        }

        return response()->json([
            'status' => 'success',
            'counted' => true,
            'views' => (int) $article->fresh()->views
        ]);
    });
    Route::post('/public/articles/{slug}/survey', [ArticleSurveyController::class, 'store'])
        ->middleware('throttle:30,1');
    Route::post('/public/mican-chat/sync', [\App\Http\Controllers\Api\MicanChatController::class, 'publicSync'])
        ->middleware('throttle:60,1');
    Route::get('/public/seo-settings', function () {
        $settings = \App\Models\SeoSetting::whereNotIn('key', [
            'ga_service_account_json',
            'meta_access_token',
            'ga_property_id',
            'meta_ad_account_id',
            'gsc_site_url',
        ])->pluck('value', 'key');
        return response()->json([
            'status' => 'success',
            'data' => $settings
        ]);
    });

    // Career Profile Photo Proxy (CORS Enabled for canvas cropper)
    Route::get('/career-profile/photo-proxy', function (Request $request) {
        $path = $request->query('path');
        if (!$path || str_contains($path, '..')) {
            return response()->json(['error' => 'Invalid path parameter'], 400);
        }
        $cleaned = str_replace('/storage/', '', $path);
        $disk = \Illuminate\Support\Facades\Storage::disk('public');
        if (!$disk->exists($cleaned)) {
            return response()->json(['error' => 'Photo not found'], 404);
        }
        $file = $disk->get($cleaned);
        $mime = $disk->mimeType($cleaned) ?: 'image/jpeg';

        return response($file, 200, [
            'Content-Type' => $mime,
            'Cache-Control' => 'no-cache, private',
            'Access-Control-Allow-Origin' => '*',
            'Access-Control-Allow-Methods' => 'GET, OPTIONS',
            'Access-Control-Allow-Headers' => '*',
        ]);
    });

    // 2. Protected Routes with RBAC Middleware (HTTP 403 enforcement)
    Route::middleware('auth:sanctum')->group(function () {

        // Legacy / standard Sanctum user endpoint
        Route::get('/user', [AuthController::class, 'me']);

        // Dashboard (requires dashboard.view)
        Route::get('/dashboard/stats', [DashboardController::class, 'stats'])
            ->middleware('permission:dashboard.view');
        Route::get('/dashboard/analytics', [DashboardController::class, 'analytics'])
            ->middleware('permission:dashboard.view');
        Route::get('/dashboard/cookie-consents', [CookieConsentController::class, 'index'])
            ->middleware('permission:dashboard.view');
        Route::post('/dashboard/quick-draft', [DashboardController::class, 'quickDraft'])
            ->middleware('permission:articles.create');

        // Marketing & Analytics Hub (GA4, Search Console, Meta Pixel & Ads, Cookie Audience)
        Route::get('/marketing-hub/overview', [MarketingHubController::class, 'overview'])
            ->middleware('permission:dashboard.view');
        Route::get('/marketing-hub/settings', [MarketingHubController::class, 'getSettings'])
            ->middleware('permission:dashboard.view');
        Route::put('/marketing-hub/settings', [MarketingHubController::class, 'updateSettings'])
            ->middleware('permission:settings.view');

        // Products Endpoints
        Route::get('/products', [VerificationController::class, 'getProducts'])
            ->middleware('permission:products.view');
        Route::post('/products', [VerificationController::class, 'createProduct'])
            ->middleware('permission:products.create');

        // Articles Endpoints (Protected with RBAC)
        Route::get('/articles', function (Request $request) {
            // Auto-publish scheduled articles whose time has arrived
            \App\Models\Article::where('status', 'scheduled')
                ->whereNotNull('published_at')
                ->where('published_at', '<=', now())
                ->update(['status' => 'published']);

            $query = \App\Models\Article::query();

            if ($request->has('status') && $request->status !== 'all') {
                $query->where('status', strtolower($request->status));
            }

            if ($request->has('category') && $request->category !== 'all') {
                $query->where('category', $request->category);
            }

            if ($request->has('search') && !empty($request->search)) {
                $q = $request->search;
                $query->where(function ($sq) use ($q) {
                    $sq->where('title', 'like', "%{$q}%")
                       ->orWhere('author', 'like', "%{$q}%")
                       ->orWhere('slug', 'like', "%{$q}%");
                });
            }

            if ($request->input('sort_by') === 'views') {
                $direction = strtolower($request->input('sort_order', 'desc')) === 'asc' ? 'asc' : 'desc';
                $query->orderBy('views', $direction);
            } else {
                $query->latest('published_at');
            }

            $articles = $query->withCount('surveyResponses')->get();

            return response()->json([
                'status' => 'success',
                'total' => $articles->count(),
                'data' => $articles
            ]);
        })->middleware('permission:articles.view');

        Route::get('/articles-survey-stats', [ArticleSurveyController::class, 'index'])
            ->middleware('permission:articles.view');

        Route::get('/articles/{id}/surveys', [ArticleSurveyController::class, 'showByArticle'])
            ->whereNumber('id')
            ->middleware('permission:articles.view');

        Route::get('/articles/{id}/review-comments', [ArticleReviewCommentController::class, 'index'])
            ->whereNumber('id')
            ->middleware('permission:articles.view');
        Route::post('/articles/{id}/review-comments', [ArticleReviewCommentController::class, 'store'])
            ->whereNumber('id')
            ->middleware('permission:articles.view');
        Route::put('/articles/{id}/review-comments/{commentId}', [ArticleReviewCommentController::class, 'update'])
            ->whereNumber('id')
            ->whereNumber('commentId')
            ->middleware('permission:articles.view');
        Route::delete('/articles/{id}/review-comments/{commentId}', [ArticleReviewCommentController::class, 'destroy'])
            ->whereNumber('id')
            ->whereNumber('commentId')
            ->middleware('permission:articles.view');

        Route::get('/articles/{id}', function ($id) {
            $article = \App\Models\Article::findOrFail($id);
            return response()->json([
                'status' => 'success',
                'data' => $article
            ]);
        })->middleware('permission:articles.view');

        Route::post('/articles/translate-en', function (Request $request, \App\Services\ArticleTranslationService $translator) {
            $title = trim($request->input('title', ''));
            if (empty($title)) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Judul artikel wajib diisi terlebih dahulu sebelum melakukan generate ke Bahasa Inggris.'
                ], 422);
            }

            $payload = [
                'title' => $title,
                'content' => \App\Models\Article::stripReviewMarkers($request->input('content', '')),
                'excerpt' => $request->input('excerpt', ''),
                'focus_keyword' => $request->input('focus_keyword', ''),
                'seo_title' => $request->input('seo_title', ''),
                'meta_description' => $request->input('meta_description', ''),
                'og_title' => $request->input('og_title', ''),
                'og_description' => $request->input('og_description', ''),
                'twitter_title' => $request->input('twitter_title', ''),
                'twitter_description' => $request->input('twitter_description', ''),
            ];

            $translated = $translator->translateToEnglish($payload);

            return response()->json([
                'status' => 'success',
                'message' => 'Berhasil men-generate versi Bahasa Inggris menggunakan AI Kencana!',
                'data' => $translated
            ]);
        })->middleware('permission:articles.create');

        Route::post('/articles', [VerificationController::class, 'createArticle'])
            ->middleware('permission:articles.create');

        // Idempotent publish endpoint — selalu memperbarui artikel yang ADA (tidak pernah membuat duplikat)
        Route::post('/articles/{id}/publish', function ($id) {
            $article = \App\Models\Article::findOrFail($id);
            $now = now();

            $article->status = 'published';
            $article->published_at = $now;
            $article->date_published = $now->translatedFormat('d F Y');
            $article->robots_index = 'index';
            $article->robots_follow = 'follow';
            $article->save();

            return response()->json([
                'status' => 'success',
                'message' => 'Artikel berhasil diterbitkan',
                'data' => $article->fresh()
            ]);
        })->middleware('permission:articles.update');

        Route::put('/articles/{id}', function (Request $request, $id) {
            $article = \App\Models\Article::findOrFail($id);
            $data = $request->all();

            // Normalisasi status agar konsisten dengan nilai di database
            if (isset($data['status'])) {
                $data['status'] = strtolower((string) $data['status']);
            }

            // Jaga keunikan slug saat update — mencegah QueryException (500)
            // yang selama ini membuat frontend membuat artikel duplikat sebagai fallback.
            if (array_key_exists('slug', $data)) {
                $baseSlug = \Illuminate\Support\Str::slug((string) $data['slug']);
                if ($baseSlug === '') {
                    $baseSlug = \Illuminate\Support\Str::slug($data['title'] ?? $article->title) ?: 'artikel-' . $article->id;
                }
                $slug = $baseSlug;
                $suffix = 1;
                while (
                    \App\Models\Article::where('slug', $slug)
                        ->where('id', '!=', $article->id)
                        ->exists()
                ) {
                    $slug = "{$baseSlug}-{$suffix}";
                    $suffix++;
                }
                $data['slug'] = $slug;
            }

            $finalStatus = $data['status'] ?? $article->status;

            if (in_array($finalStatus, ['published', 'scheduled'], true)) {
                // Pastikan tanggal terbit selalu terisi
                if (empty($data['published_at'])) {
                    $existing = $article->published_at;
                    if ($finalStatus === 'scheduled') {
                        if (!$existing || $existing->isPast()) {
                            $data['published_at'] = now()->addDay();
                        }
                    } elseif (!$existing || $existing->isFuture()) {
                        $data['published_at'] = now();
                    }
                }

                if (empty($data['date_published'])) {
                    $publishAt = !empty($data['published_at'])
                        ? \Carbon\Carbon::parse($data['published_at'])
                        : ($article->published_at ?: now());
                    $data['date_published'] = $publishAt->translatedFormat('d F Y');
                }
            }

            $article->update($data);

            return response()->json([
                'status' => 'success',
                'message' => 'Artikel berhasil diperbarui',
                'data' => $article->fresh()
            ]);
        })->middleware('permission:articles.update');

        Route::delete('/articles/{id}', function ($id) {
            $article = \App\Models\Article::findOrFail($id);
            $article->delete();
            return response()->json([
                'status' => 'success',
                'message' => 'Artikel berhasil dihapus'
            ]);
        })->middleware('permission:articles.delete');

        // Media Library API Endpoints (Protected with RBAC)
        Route::get('/media', [\App\Http\Controllers\Api\MediaController::class, 'index'])
            ->middleware('permission:media.view');
        Route::get('/media/{id}', [\App\Http\Controllers\Api\MediaController::class, 'show'])
            ->middleware('permission:media.view');
        Route::post('/media', [\App\Http\Controllers\Api\MediaController::class, 'store'])
            ->middleware('permission:media.create');
        Route::put('/media/{id}', [\App\Http\Controllers\Api\MediaController::class, 'update'])
            ->middleware('permission:media.update');
        Route::post('/media/{id}/edit', [\App\Http\Controllers\Api\MediaController::class, 'editImage'])
            ->middleware('permission:media.update');
        Route::delete('/media/{id}', [\App\Http\Controllers\Api\MediaController::class, 'destroy'])
            ->middleware('permission:media.delete');
        Route::post('/media/bulk-delete', [\App\Http\Controllers\Api\MediaController::class, 'bulkDestroy'])
            ->middleware('permission:media.delete');

        // Careers Endpoints (Forbidden for Admin and Content Writer)
        Route::get('/careers', [VerificationController::class, 'getCareers'])
            ->middleware('permission:careers.view');
        Route::post('/careers', [VerificationController::class, 'createCareer'])
            ->middleware('permission:careers.create');

        // Settings Endpoints
        Route::get('/settings', [VerificationController::class, 'getSettings'])
            ->middleware('permission:settings.view');

        // SEO Global Settings
        Route::get('/seo-settings', function () {
            $settings = \App\Models\SeoSetting::whereNotIn('key', [
                'ga_service_account_json',
                'meta_access_token',
            ])->get()->map(function ($s) {
                return [
                    'key'         => $s->key,
                    'value'       => $s->value,
                    'type'        => $s->type,
                    'group'       => $s->group,
                    'label'       => $s->label,
                    'description' => $s->description,
                ];
            });
            return response()->json(['status' => 'success', 'data' => $settings]);
        });

        Route::put('/seo-settings', function (Request $request) {
            $updates = $request->input('settings', []);
            foreach ($updates as $key => $value) {
                \App\Models\SeoSetting::updateOrCreate(
                    ['key' => $key],
                    [
                        'value' => is_bool($value) ? ($value ? '1' : '0') : (string) ($value ?? ''),
                        'group' => match (true) {
                            in_array($key, ['site_name', 'site_tagline', 'admin_email', 'title_separator', 'default_og_image', 'robots_global']) => 'general',
                            in_array($key, ['twitter_card_default', 'og_locale', 'facebook_app_id']) => 'social',
                            in_array($key, ['schema_org_type', 'schema_org_name', 'schema_org_url', 'schema_org_logo', 'schema_org_description', 'schema_org_phone', 'schema_org_address']) => 'schema',
                            in_array($key, ['google_analytics_id', 'google_tag_manager_id', 'google_site_verification', 'google_ads_id']) => 'google',
                            default => 'advanced'
                        }
                    ]
                );
            }
            return response()->json([
                'status'  => 'success',
                'message' => 'Pengaturan website berhasil disimpan.',
                'data'    => \App\Models\SeoSetting::getAllAsMap(),
            ]);
        });

        // SEO Statistics for Dashboard
        Route::get('/seo-stats', function () {
            $articles = \App\Models\Article::select([
                'id', 'title', 'slug', 'status', 'seo_score', 'readability_score',
                'focus_keyword', 'og_image', 'robots_index', 'published_at', 'category'
            ])->get();

            $total      = $articles->count();
            $published  = $articles->where('status', 'published')->count();
            $draft      = $articles->where('status', 'draft')->count();
            $archived   = $articles->where('status', 'archived')->count();

            $withScore  = $articles->whereNotNull('seo_score');
            $avgScore   = $withScore->count() > 0 ? round($withScore->avg('seo_score')) : 0;

            $scoreGood  = $articles->where('seo_score', '>=', 76)->count();
            $scoreWarn  = $articles->where('seo_score', '<', 76)->whereNotNull('seo_score')->count();
            $scoreNone  = $articles->whereNull('seo_score')->count();

            $noKeyword  = $articles->filter(fn($a) => empty($a->focus_keyword))->count();
            $noImage    = $articles->filter(fn($a) => empty($a->og_image))->count();
            $noindex    = $articles->where('robots_index', 'noindex')->count();

            // Distribution buckets
            $dist = [
                '0-25'   => $articles->filter(fn($a) => $a->seo_score !== null && $a->seo_score <= 25)->count(),
                '26-50'  => $articles->filter(fn($a) => $a->seo_score !== null && $a->seo_score > 25 && $a->seo_score <= 50)->count(),
                '51-70'  => $articles->filter(fn($a) => $a->seo_score !== null && $a->seo_score > 50 && $a->seo_score <= 70)->count(),
                '71-85'  => $articles->filter(fn($a) => $a->seo_score !== null && $a->seo_score > 70 && $a->seo_score <= 85)->count(),
                '86-100' => $articles->filter(fn($a) => $a->seo_score !== null && $a->seo_score > 85)->count(),
            ];

            // Lowest score articles (needs attention)
            $needsWork = $articles
                ->where('status', 'published')
                ->whereNotNull('seo_score')
                ->sortBy('seo_score')
                ->take(5)
                ->values()
                ->map(fn($a) => [
                    'id'               => $a->id,
                    'title'            => $a->title,
                    'slug'             => $a->slug,
                    'seo_score'        => $a->seo_score,
                    'readability_score'=> $a->readability_score,
                    'focus_keyword'    => $a->focus_keyword,
                    'og_image'         => $a->og_image,
                ]);

            return response()->json([
                'status' => 'success',
                'data'   => [
                    'total'        => $total,
                    'published'    => $published,
                    'draft'        => $draft,
                    'archived'     => $archived,
                    'avg_score'    => $avgScore,
                    'score_good'   => $scoreGood,
                    'score_warn'   => $scoreWarn,
                    'score_none'   => $scoreNone,
                    'no_keyword'   => $noKeyword,
                    'no_image'     => $noImage,
                    'noindex'      => $noindex,
                    'distribution' => $dist,
                    'needs_work'   => $needsWork,
                ],
            ]);
        });

        // Admin Estimations / Leads Endpoints
        Route::get('/admin/estimations', [\App\Http\Controllers\Api\AdminEstimationController::class, 'index']);
        Route::get('/admin/estimations/{id}', [\App\Http\Controllers\Api\AdminEstimationController::class, 'show']);
        Route::delete('/admin/estimations/{id}', [\App\Http\Controllers\Api\AdminEstimationController::class, 'destroy']);
        Route::patch('/admin/estimations/{id}/contact-status', [\App\Http\Controllers\Api\AdminEstimationController::class, 'updateContactStatus']);
        Route::post('/admin/estimations/{id}/claim', [\App\Http\Controllers\Api\AdminEstimationController::class, 'claim']);
        Route::post('/admin/estimations/{id}/send-email', [\App\Http\Controllers\Api\AdminEstimationController::class, 'sendQuotationEmail']);
        Route::post('/admin/estimations/bulk-delete', [\App\Http\Controllers\Api\AdminEstimationController::class, 'bulkDelete']);
        Route::post('/admin/estimations/bulk-contact-status', [\App\Http\Controllers\Api\AdminEstimationController::class, 'bulkContactStatus']);

        // Admin Penawaran Website Leads
        Route::get('/admin/penawaran-leads', [\App\Http\Controllers\Api\PenawaranLeadController::class, 'index']);
        Route::patch('/admin/penawaran-leads/{id}', [\App\Http\Controllers\Api\PenawaranLeadController::class, 'update']);
        Route::delete('/admin/penawaran-leads/{id}', [\App\Http\Controllers\Api\PenawaranLeadController::class, 'destroy']);

        // CRM Telemarketing, Digital Marketing & Event
        Route::get('/admin/crm/telemarketing/queue', [\App\Http\Controllers\CrmController::class, 'queue']);
        // CRM Lembar Region (customer lama per cabang)
        Route::get('/admin/crm/regions', [\App\Http\Controllers\CrmRegionController::class, 'regions']);
        Route::post('/admin/crm/regions', [\App\Http\Controllers\CrmRegionController::class, 'storeRegion']);
        Route::post('/admin/crm/regions/import', [\App\Http\Controllers\CrmRegionController::class, 'importExcel']);
        Route::get('/admin/crm/regions/{regionId}/customers', [\App\Http\Controllers\CrmRegionController::class, 'customers']);
        Route::get('/admin/crm/regions/{regionId}/export', [\App\Http\Controllers\CrmRegionController::class, 'export']);
        Route::post('/admin/crm/regions/{regionId}/pics', [\App\Http\Controllers\CrmRegionController::class, 'addPic']);
        Route::delete('/admin/crm/regions/{regionId}/pics', [\App\Http\Controllers\CrmRegionController::class, 'removePic']);
        Route::patch('/admin/crm/region-customers/{id}', [\App\Http\Controllers\CrmRegionController::class, 'updateCustomer']);
        Route::get('/admin/crm/region-customers/{id}/history', [\App\Http\Controllers\CrmRegionController::class, 'customerHistory']);

        Route::get('/admin/crm/leads', [\App\Http\Controllers\CrmController::class, 'leads']);
        Route::get('/admin/crm/export', [\App\Http\Controllers\CrmController::class, 'exportLeads']);
        Route::post('/admin/crm/leads', [\App\Http\Controllers\CrmController::class, 'storeLead']);
        Route::put('/admin/crm/leads/{id}', [\App\Http\Controllers\CrmController::class, 'updateLead']);
        Route::delete('/admin/crm/leads/{id}', [\App\Http\Controllers\CrmController::class, 'deleteLead']);
        Route::get('/admin/crm/leads/{id}', [\App\Http\Controllers\CrmController::class, 'leadDetail']);
        Route::patch('/admin/crm/leads/{id}/status', [\App\Http\Controllers\CrmController::class, 'updateLeadStatus']);
        Route::patch('/admin/crm/leads/{id}/pic', [\App\Http\Controllers\CrmController::class, 'updateLeadPic']);
        Route::post('/admin/crm/leads/{id}/claim', [\App\Http\Controllers\CrmController::class, 'claimLead']);
        Route::post('/admin/crm/leads/{id}/call', [\App\Http\Controllers\CrmController::class, 'recordCall']);
        Route::post('/admin/crm/leads/{id}/order', [\App\Http\Controllers\CrmController::class, 'recordOrder']);
        Route::get('/admin/crm/dashboards/digital', [\App\Http\Controllers\CrmController::class, 'digitalDashboard']);
        Route::get('/admin/crm/dashboards/event', [\App\Http\Controllers\CrmController::class, 'eventDashboard']);
        Route::get('/admin/crm/kpi', [\App\Http\Controllers\CrmController::class, 'kpi']);
        Route::post('/admin/crm/kpi/import', [\App\Http\Controllers\CrmController::class, 'importKpi']);
        Route::get('/admin/crm/settings', [\App\Http\Controllers\CrmController::class, 'getSettings']);
        Route::put('/admin/crm/settings', [\App\Http\Controllers\CrmController::class, 'updateSettings']);
        Route::post('/admin/crm/import/preview', [\App\Http\Controllers\CrmController::class, 'importPreview']);
        Route::post('/admin/crm/import/commit', [\App\Http\Controllers\CrmController::class, 'importCommit']);
        Route::get('/admin/crm/audit-logs', [\App\Http\Controllers\CrmController::class, 'auditLogs']);
        Route::get('/admin/crm/integrations/meta-leads', [\App\Http\Controllers\MetaLeadIntegrationController::class, 'summary']);
        Route::post('/admin/crm/integrations/meta-leads/retry/{logId}', [\App\Http\Controllers\MetaLeadIntegrationController::class, 'retry']);
    });

    // Member Area API Endpoints
    Route::prefix('member')->group(function () {
        // Public member routes (Rate-limited against brute force and bot spam)
        Route::post('/register', [\App\Http\Controllers\Api\MemberAuthController::class, 'register'])->middleware('throttle:10,1');
        Route::post('/login', [\App\Http\Controllers\Api\MemberAuthController::class, 'login'])->middleware('throttle:5,1');
        Route::post('/forgot-password', [\App\Http\Controllers\Api\MemberAuthController::class, 'forgotPassword'])->middleware('throttle:3,1');
        Route::post('/reset-password', [\App\Http\Controllers\Api\MemberAuthController::class, 'resetPassword'])->middleware('throttle:5,1');

        // Authenticated member routes
        Route::middleware('auth:sanctum')->group(function () {
            Route::get('/me', [\App\Http\Controllers\Api\MemberAuthController::class, 'me']);
            Route::put('/profile', [\App\Http\Controllers\Api\MemberAuthController::class, 'updateProfile']);
            Route::post('/logout', [\App\Http\Controllers\Api\MemberAuthController::class, 'logout']);

            // Estimations
            Route::get('/estimations', [\App\Http\Controllers\Api\MemberEstimationController::class, 'index']);
            Route::post('/estimations', [\App\Http\Controllers\Api\MemberEstimationController::class, 'store']);
            Route::get('/estimations/{id}', [\App\Http\Controllers\Api\MemberEstimationController::class, 'show']);
            Route::delete('/estimations/{id}', [\App\Http\Controllers\Api\MemberEstimationController::class, 'destroy']);
            Route::patch('/estimations/{id}/mark-completed', [\App\Http\Controllers\Api\MemberEstimationController::class, 'markCompleted']);

            // Career Applications (Riwayat Lamaran)
            Route::get('/applications', [\App\Http\Controllers\Api\MemberCareerController::class, 'index']);
            Route::post('/applications', [\App\Http\Controllers\Api\MemberCareerController::class, 'store']);
            Route::get('/applications/{id}', [\App\Http\Controllers\Api\MemberCareerController::class, 'show']);

            // Career Profile — Root
            Route::get('/career-profile', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'show']);
            Route::post('/career-profile/toggle-open-to-work', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'toggleOpenToWork']);
            Route::post('/career-profile/toggle-fresh-graduate', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'toggleFreshGraduate']);
            Route::post('/career-profile/photo', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'uploadPhoto']);
            Route::delete('/career-profile/photo', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'deletePhoto']);

            // Section 1: Data Diri
            Route::post('/career-profile/personal', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'savePersonalData']);

            // Section 2: Pendidikan
            Route::get('/career-profile/educations', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'listEducations']);
            Route::post('/career-profile/educations', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'storeEducation']);
            Route::put('/career-profile/educations/{id}', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'updateEducation']);
            Route::delete('/career-profile/educations/{id}', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'destroyEducation']);

            // Section 3: Pengalaman
            Route::get('/career-profile/experiences', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'listExperiences']);
            Route::post('/career-profile/experiences', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'storeExperience']);
            Route::put('/career-profile/experiences/{id}', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'updateExperience']);
            Route::delete('/career-profile/experiences/{id}', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'destroyExperience']);

            // Section 4: Kompetensi
            Route::get('/career-profile/competencies', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'listCompetencies']);
            Route::post('/career-profile/competencies', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'storeCompetency']);
            Route::put('/career-profile/competencies/{id}', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'updateCompetency']);
            Route::delete('/career-profile/competencies/{id}', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'destroyCompetency']);

            // Section 5: Keluarga
            Route::get('/career-profile/families', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'listFamilies']);
            Route::post('/career-profile/families', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'storeFamily']);
            Route::put('/career-profile/families/{id}', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'updateFamily']);
            Route::delete('/career-profile/families/{id}', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'destroyFamily']);

            // Section 6: Screening Kesehatan
            Route::post('/career-profile/health', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'saveHealthScreening']);

            // Section 7: Info Tambahan & Upload CV
            Route::post('/career-profile/additional', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'saveAdditionalInfo']);

            // CV Auto-Fill & Parsing
            Route::post('/career-profile/parse-cv', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'parseCv']);
            Route::post('/career-profile/apply-parsed-cv', [\App\Http\Controllers\Api\MemberCareerProfileController::class, 'applyParsedCv']);

            // MiCan AI Chat
            Route::get('/mican-chat', [\App\Http\Controllers\Api\MicanChatController::class, 'mySessions']);
            Route::post('/mican-chat/sync', [\App\Http\Controllers\Api\MicanChatController::class, 'sync']);
        });
    });

    // Admin Career Endpoints
    Route::middleware('auth:sanctum')->prefix('admin/careers')->group(function () {
        Route::get('/stats', [\App\Http\Controllers\Api\AdminCareerController::class, 'dashboardStats']);

        // Job Postings CRUD
        Route::get('/jobs', [\App\Http\Controllers\Api\AdminCareerController::class, 'indexJobs']);
        Route::post('/jobs', [\App\Http\Controllers\Api\AdminCareerController::class, 'storeJob']);
        Route::get('/jobs/{id}', [\App\Http\Controllers\Api\AdminCareerController::class, 'showJob']);
        Route::put('/jobs/{id}', [\App\Http\Controllers\Api\AdminCareerController::class, 'updateJob']);
        Route::delete('/jobs/{id}', [\App\Http\Controllers\Api\AdminCareerController::class, 'destroyJob']);
        Route::post('/jobs/{id}/close', [\App\Http\Controllers\Api\AdminCareerController::class, 'closeJobAndRejectRest']);
        Route::post('/jobs/{id}/extend', [\App\Http\Controllers\Api\AdminCareerController::class, 'extendDeadline']);

        // Specifications (Master locations, departments, types)
        Route::get('/specifications', [\App\Http\Controllers\Api\AdminCareerController::class, 'getSpecifications']);

        // Applications Management
        Route::get('/applications', [\App\Http\Controllers\Api\AdminCareerController::class, 'indexApplications']);
        Route::get('/applications/{id}', [\App\Http\Controllers\Api\AdminCareerController::class, 'showApplication']);
        Route::patch('/applications/{id}/status', [\App\Http\Controllers\Api\AdminCareerController::class, 'updateStatus']);
        Route::patch('/applications/{id}', [\App\Http\Controllers\Api\AdminCareerController::class, 'updateStatus']);
        Route::put('/applications/{id}', [\App\Http\Controllers\Api\AdminCareerController::class, 'updateStatus']);
        Route::post('/applications/{id}/schedule-interview', [\App\Http\Controllers\Api\AdminCareerController::class, 'scheduleInterview']);
        Route::post('/applications/bulk-status', [\App\Http\Controllers\Api\AdminCareerController::class, 'bulkUpdateStatus']);
        Route::post('/applications/{id}/send-email', [\App\Http\Controllers\Api\AdminCareerController::class, 'sendEmail']);
        Route::get('/applications/{id}/email-logs', [\App\Http\Controllers\Api\AdminCareerController::class, 'getEmailLogs']);
        Route::delete('/applications/{id}', [\App\Http\Controllers\Api\AdminCareerController::class, 'destroyApplication']);
        Route::post('/applications/bulk-delete', [\App\Http\Controllers\Api\AdminCareerController::class, 'bulkDestroyApplications']);
    });

    // Public job listings (no auth — Nuxt frontend /karir page)
    Route::get('/public/jobs', [\App\Http\Controllers\Api\AdminCareerController::class, 'publicIndex']);
    Route::get('/public/jobs/{slugOrId}', [\App\Http\Controllers\Api\AdminCareerController::class, 'publicShow']);
    Route::post('/public/jobs/{slugOrId}/view', [\App\Http\Controllers\Api\AdminCareerController::class, 'publicIncrementView']);
    Route::get('/public/job-specifications', [\App\Http\Controllers\Api\AdminCareerController::class, 'getSpecifications']);

    // Admin Branch Network Endpoints
    Route::middleware('auth:sanctum')->get('/branches', [\App\Http\Controllers\Api\AdminBranchController::class, 'index']);

    Route::middleware('auth:sanctum')->prefix('admin/branches')->group(function () {
        Route::get('/stats', [\App\Http\Controllers\Api\AdminBranchController::class, 'stats']);
        Route::get('/', [\App\Http\Controllers\Api\AdminBranchController::class, 'index']);
        Route::post('/', [\App\Http\Controllers\Api\AdminBranchController::class, 'store']);
        Route::post('/resolve-maps-url', [\App\Http\Controllers\Api\AdminBranchController::class, 'resolveMapsUrl']);
        Route::post('/seed-default', [\App\Http\Controllers\Api\AdminBranchController::class, 'seedDefault']);
        Route::get('/{id}', [\App\Http\Controllers\Api\AdminBranchController::class, 'show']);
        Route::put('/{id}', [\App\Http\Controllers\Api\AdminBranchController::class, 'update']);
        Route::delete('/{id}', [\App\Http\Controllers\Api\AdminBranchController::class, 'destroy']);
        Route::patch('/{id}/toggle-status', [\App\Http\Controllers\Api\AdminBranchController::class, 'toggleStatus']);
    });

    // Public Branches Endpoint (Nuxt website /cabang & map view)
    Route::get('/public/branches', [\App\Http\Controllers\Api\AdminBranchController::class, 'publicIndex']);
    Route::get('/public/branches/{id}', [\App\Http\Controllers\Api\AdminBranchController::class, 'publicShow']);

    // Admin Product Categories Endpoints
    Route::middleware('auth:sanctum')->prefix('admin/product-categories')->group(function () {
        Route::get('/', [\App\Http\Controllers\Api\AdminProductController::class, 'indexCategories']);
        Route::post('/', [\App\Http\Controllers\Api\AdminProductController::class, 'storeCategory']);
        Route::get('/{id}', [\App\Http\Controllers\Api\AdminProductController::class, 'showCategory']);
        Route::put('/{id}', [\App\Http\Controllers\Api\AdminProductController::class, 'updateCategory']);
        Route::delete('/{id}', [\App\Http\Controllers\Api\AdminProductController::class, 'destroyCategory']);
    });

    // Admin Products Endpoints
    Route::middleware('auth:sanctum')->prefix('admin/products')->group(function () {
        Route::get('/', [\App\Http\Controllers\Api\AdminProductController::class, 'index']);
        Route::post('/', [\App\Http\Controllers\Api\AdminProductController::class, 'store']);
        Route::get('/{id}', [\App\Http\Controllers\Api\AdminProductController::class, 'show']);
        Route::put('/{id}', [\App\Http\Controllers\Api\AdminProductController::class, 'update']);
        Route::delete('/{id}', [\App\Http\Controllers\Api\AdminProductController::class, 'destroy']);
        Route::patch('/{id}/toggle-status', [\App\Http\Controllers\Api\AdminProductController::class, 'toggleStatus']);
    });

    // Admin User & Role Management Endpoints
    Route::middleware('auth:sanctum')->prefix('admin/users')->group(function () {
        Route::get('/stats', [\App\Http\Controllers\Api\AdminUserController::class, 'stats']);
        Route::get('/permissions', [\App\Http\Controllers\Api\AdminUserController::class, 'permissions']);
        Route::get('/roles', [\App\Http\Controllers\Api\AdminUserController::class, 'roles']);
        Route::post('/roles', [\App\Http\Controllers\Api\AdminUserController::class, 'storeRole']);
        Route::put('/roles/{id}', [\App\Http\Controllers\Api\AdminUserController::class, 'updateRole']);
        Route::delete('/roles/{id}', [\App\Http\Controllers\Api\AdminUserController::class, 'destroyRole']);
        // PIC management (must be before wildcard /{id})
        Route::get('/pic', [\App\Http\Controllers\Api\AdminUserController::class, 'listPic']);
        Route::post('/pic/bulk-import', [\App\Http\Controllers\Api\AdminUserController::class, 'bulkImportPic']);
        Route::delete('/pic/{id}', [\App\Http\Controllers\Api\AdminUserController::class, 'deletePic']);
        Route::get('/', [\App\Http\Controllers\Api\AdminUserController::class, 'index']);
        Route::post('/', [\App\Http\Controllers\Api\AdminUserController::class, 'store']);
        Route::get('/{id}', [\App\Http\Controllers\Api\AdminUserController::class, 'show']);
        Route::put('/{id}', [\App\Http\Controllers\Api\AdminUserController::class, 'update']);
        Route::delete('/{id}', [\App\Http\Controllers\Api\AdminUserController::class, 'destroy']);
    });

    // Admin MiCan Chat Tracking Endpoints
    Route::middleware('auth:sanctum')->prefix('admin/mican-chats')->group(function () {
        Route::get('/', [\App\Http\Controllers\Api\MicanChatController::class, 'adminIndex']);
        Route::get('/{id}', [\App\Http\Controllers\Api\MicanChatController::class, 'adminShow']);
        Route::delete('/{id}', [\App\Http\Controllers\Api\MicanChatController::class, 'adminDestroy']);
    });

    // Admin Newsletter Subscribers Endpoints
    Route::middleware('auth:sanctum')->prefix('admin/subscribers')->group(function () {
        Route::get('/export', [\App\Http\Controllers\Api\SubscriberController::class, 'export']);
        Route::get('/', [\App\Http\Controllers\Api\SubscriberController::class, 'index']);
        Route::delete('/{id}', [\App\Http\Controllers\Api\SubscriberController::class, 'destroy']);
        Route::post('/bulk-delete', [\App\Http\Controllers\Api\SubscriberController::class, 'bulkDestroy']);
        Route::patch('/{id}/toggle-status', [\App\Http\Controllers\Api\SubscriberController::class, 'toggleStatus']);

        // Newsletter Broadcast Campaigns & Scheduling Endpoints
        Route::get('/campaigns', [\App\Http\Controllers\Api\SubscriberCampaignController::class, 'index']);
        Route::post('/campaigns', [\App\Http\Controllers\Api\SubscriberCampaignController::class, 'store']);
        Route::post('/campaigns/upload-image', [\App\Http\Controllers\Api\SubscriberCampaignController::class, 'uploadImage']);
        Route::post('/campaigns/import-figma', [\App\Http\Controllers\Api\SubscriberCampaignController::class, 'importFigma']);
        Route::post('/campaigns/test-send', [\App\Http\Controllers\Api\SubscriberCampaignController::class, 'sendTest']);
        Route::get('/campaigns/{id}', [\App\Http\Controllers\Api\SubscriberCampaignController::class, 'show']);
        Route::post('/campaigns/{id}/send-now', [\App\Http\Controllers\Api\SubscriberCampaignController::class, 'sendNow']);
        Route::post('/campaigns/{id}/cancel', [\App\Http\Controllers\Api\SubscriberCampaignController::class, 'cancel']);
        Route::delete('/campaigns/{id}', [\App\Http\Controllers\Api\SubscriberCampaignController::class, 'destroy']);
    });

    // Public Newsletter Subscription Endpoint (Rate limited: 10 per min)
    Route::post('/public/newsletter/subscribe', [\App\Http\Controllers\Api\SubscriberController::class, 'subscribe'])
        ->middleware('throttle:10,1');
    Route::get('/public/newsletter/unsubscribe', [\App\Http\Controllers\Api\SubscriberCampaignController::class, 'publicUnsubscribe']);

    // Public Product Endpoints (Nuxt website)
    Route::get('/public/product-categories', [\App\Http\Controllers\Api\AdminProductController::class, 'publicCategories']);
    Route::get('/public/products', [\App\Http\Controllers\Api\AdminProductController::class, 'publicIndex']);
    Route::get('/public/products/{slug}', [\App\Http\Controllers\Api\AdminProductController::class, 'publicShow']);

    // Event Marketing Management & Evaluation
    Route::middleware('auth:sanctum')->prefix('admin/events')->group(function () {
        // Dashboard
        Route::get('/dashboard', [\App\Http\Controllers\Api\EventDashboardController::class, 'index']);

        // Budget Control — Sistem Saldo Anggaran (Bank/ATM Ledger)
        Route::prefix('budget-ledger')->group(function () {
            Route::get('/dashboard', [\App\Http\Controllers\Api\EventBudgetLedgerController::class, 'dashboard']);
            Route::post('/topup', [\App\Http\Controllers\Api\EventBudgetLedgerController::class, 'topUp']);
            Route::post('/adjust-balance', [\App\Http\Controllers\Api\EventBudgetLedgerController::class, 'adjustBalance']);
            Route::post('/expense', [\App\Http\Controllers\Api\EventBudgetLedgerController::class, 'expense']);
            Route::post('/transactions/{id}/reverse', [\App\Http\Controllers\Api\EventBudgetLedgerController::class, 'reverse']);
            Route::put('/transactions/{id}', [\App\Http\Controllers\Api\EventBudgetLedgerController::class, 'updateTransaction']);
            Route::get('/transactions', [\App\Http\Controllers\Api\EventBudgetLedgerController::class, 'transactions']);
            Route::get('/transactions/export', [\App\Http\Controllers\Api\EventBudgetLedgerController::class, 'export']);
        });

        // Master Events
        Route::get('/branches', [\App\Http\Controllers\Api\EventController::class, 'branches']);
        Route::get('/calendar', [\App\Http\Controllers\Api\EventController::class, 'calendar']);
        Route::get('/check-slug', [\App\Http\Controllers\Api\EventController::class, 'checkSlug']);
        Route::get('/export', [\App\Http\Controllers\Api\EventController::class, 'export']);
        Route::get('/', [\App\Http\Controllers\Api\EventController::class, 'index']);
        Route::post('/', [\App\Http\Controllers\Api\EventController::class, 'store']);
        Route::get('/{id}', [\App\Http\Controllers\Api\EventController::class, 'show'])->whereNumber('id');
        Route::post('/{id}', [\App\Http\Controllers\Api\EventController::class, 'update'])->whereNumber('id');
        Route::put('/{id}/checklist', [\App\Http\Controllers\Api\EventController::class, 'updateChecklist'])->whereNumber('id');
        Route::delete('/{id}', [\App\Http\Controllers\Api\EventController::class, 'destroy'])->whereNumber('id');

        // Stage 2: Post-event Report
        Route::post('/{id}/report', [\App\Http\Controllers\Api\EventReportController::class, 'storeOrUpdate']);

        // Stage 3: H+90 Sales Update
        Route::post('/{id}/sales', [\App\Http\Controllers\Api\EventSalesUpdateController::class, 'storeOrUpdate']);
        Route::patch('/{id}/approved-budget', [\App\Http\Controllers\Api\EventController::class, 'updateApprovedBudget']);

        // Attendance / Participants
        Route::get('/{id}/participants', [\App\Http\Controllers\Api\EventParticipantController::class, 'index'])->whereNumber('id');
        Route::post('/{id}/participants', [\App\Http\Controllers\Api\EventParticipantController::class, 'store'])->whereNumber('id');
        Route::post('/{id}/participants/bulk', [\App\Http\Controllers\Api\EventParticipantController::class, 'bulkStore'])->whereNumber('id');
        Route::post('/{id}/check-in', [\App\Http\Controllers\Api\EventParticipantController::class, 'checkIn'])->whereNumber('id');
        Route::post('/{id}/participants/{participantId}/undo-check-in', [\App\Http\Controllers\Api\EventParticipantController::class, 'undoCheckIn'])->whereNumber(['id', 'participantId']);
        Route::delete('/{id}/participants/{participantId}', [\App\Http\Controllers\Api\EventParticipantController::class, 'destroy'])->whereNumber(['id', 'participantId']);
        Route::get('/{id}/participants/export', [\App\Http\Controllers\Api\EventParticipantController::class, 'export'])->whereNumber('id');

        // Marketing Verification
        Route::post('/{id}/verify', [\App\Http\Controllers\Api\EventVerificationController::class, 'verify']);

        // Director Decision
        Route::post('/{id}/decision', [\App\Http\Controllers\Api\EventDirectorDecisionController::class, 'decision']);

        // Marketing Links & Survey Responses Export
        Route::get('/marketing/links', [\App\Http\Controllers\Api\EventMarketingLinkController::class, 'index']);
        Route::get('/marketing/{id}/responses', [\App\Http\Controllers\Api\EventMarketingLinkController::class, 'getSurveyResponses']);
        Route::get('/marketing/{id}/responses/export', [\App\Http\Controllers\Api\EventMarketingLinkController::class, 'exportSurveyResponses']);

        // Auto-Reminders (H+1 s/d H+7 Laporan & H+85 s/d H+90 Sales Update)
        Route::get('/reminders/pending', function (\App\Services\EventReminderService $service) {
            return response()->json([
                'status' => 'success',
                'data' => $service->getPendingReminders(),
            ]);
        });
        Route::post('/reminders/send', function (\App\Services\EventReminderService $service) {
            return response()->json($service->checkAndSendReminders(false));
        });

        // Event In-App Notifications (Separated from Socmed)
        Route::get('/notifications', function (Request $request) {
            $user = $request->user();
            $notifications = \App\Models\EventNotification::where('user_id', $user->id)
                ->latest('id')
                ->take(20)
                ->get();
            $unreadCount = \App\Models\EventNotification::where('user_id', $user->id)
                ->where('is_read', false)
                ->count();

            return response()->json([
                'status' => 'success',
                'data' => [
                    'unread_count' => $unreadCount,
                    'notifications' => $notifications,
                ],
            ]);
        });
        Route::post('/notifications/{id}/read', function ($id) {
            $notif = \App\Models\EventNotification::findOrFail($id);
            $notif->update(['is_read' => true]);
            return response()->json(['status' => 'success']);
        });
        Route::post('/notifications/read-all', function (Request $request) {
            \App\Models\EventNotification::where('user_id', $request->user()->id)->update(['is_read' => true]);
            return response()->json(['status' => 'success']);
        });
    });

    // Public Survey Endpoints (Website Nuxt / QR Code)
    Route::prefix('public/events/survei')->group(function () {
        Route::get('/{token}', [\App\Http\Controllers\Api\PublicEventSurveyController::class, 'show']);
        Route::post('/{token}', [\App\Http\Controllers\Api\PublicEventSurveyController::class, 'store'])->middleware('throttle:30,1');
    });

    Route::prefix('public/events/absen')->group(function () {
        Route::get('/{identifier}', [\App\Http\Controllers\Api\EventParticipantController::class, 'publicShow']);
        Route::post('/{identifier}', [\App\Http\Controllers\Api\EventParticipantController::class, 'publicCheckIn'])->middleware('throttle:30,1');
    });

    // Social Media Marketing & Analytics
    Route::middleware('auth:sanctum')->prefix('admin/socmed')->group(function () {
        // Overview & Quota
        Route::get('/overview', [\App\Http\Controllers\Api\SocmedOverviewController::class, 'stats']);

        // Kelola Tim (KPI & Notulen)
        Route::get('/team/kpi-metrics', [\App\Http\Controllers\Api\SocmedTeamController::class, 'teamMetrics']);
        Route::get('/team/kpis', [\App\Http\Controllers\Api\SocmedTeamController::class, 'indexKpis']);
        Route::post('/team/kpis', [\App\Http\Controllers\Api\SocmedTeamController::class, 'storeKpi']);
        Route::put('/team/kpis/{id}', [\App\Http\Controllers\Api\SocmedTeamController::class, 'updateKpi']);
        Route::delete('/team/kpis/{id}', [\App\Http\Controllers\Api\SocmedTeamController::class, 'destroyKpi']);

        Route::get('/team/notes', [\App\Http\Controllers\Api\SocmedTeamController::class, 'indexNotes']);
        Route::post('/team/notes', [\App\Http\Controllers\Api\SocmedTeamController::class, 'storeNote']);
        Route::put('/team/notes/{id}', [\App\Http\Controllers\Api\SocmedTeamController::class, 'updateNote']);
        Route::delete('/team/notes/{id}', [\App\Http\Controllers\Api\SocmedTeamController::class, 'destroyNote']);

        // Content Requests (Planning & Workflow)
        Route::get('/production-team', [\App\Http\Controllers\Api\ContentRequestController::class, 'listProductionTeam']);
        Route::post('/production-team', [\App\Http\Controllers\Api\ContentRequestController::class, 'storeProductionTeam']);
        Route::delete('/production-team/{id}', [\App\Http\Controllers\Api\ContentRequestController::class, 'deleteProductionTeam']);
        Route::get('/requests', [\App\Http\Controllers\Api\ContentRequestController::class, 'index']);
        Route::post('/requests', [\App\Http\Controllers\Api\ContentRequestController::class, 'store']);
        Route::get('/requests/{id}', [\App\Http\Controllers\Api\ContentRequestController::class, 'show']);
        Route::put('/requests/{id}', [\App\Http\Controllers\Api\ContentRequestController::class, 'update']);
        Route::post('/requests/{id}/assign', [\App\Http\Controllers\Api\ContentRequestController::class, 'assignPic']);
        Route::post('/requests/{id}/delegate', [\App\Http\Controllers\Api\ContentRequestController::class, 'delegatePic']);
        Route::post('/requests/{id}/status', [\App\Http\Controllers\Api\ContentRequestController::class, 'updateStatus']);
        Route::post('/requests/{id}/upload-result', [\App\Http\Controllers\Api\ContentRequestController::class, 'uploadResult']);
        Route::get('/requests/{id}/download-result', [\App\Http\Controllers\Api\ContentRequestController::class, 'downloadResult']);
        Route::post('/requests/{id}/duplicate', [\App\Http\Controllers\Api\ContentRequestController::class, 'duplicate']);
        Route::delete('/requests/{id}', [\App\Http\Controllers\Api\ContentRequestController::class, 'destroy']);

        // Content Posts & 7-Day Tracking
        Route::get('/posts', [\App\Http\Controllers\Api\ContentPostController::class, 'index']);
        Route::post('/posts/{requestId}/mark-as-posted', [\App\Http\Controllers\Api\ContentPostController::class, 'markAsPosted']);
        Route::put('/posts/{id}', [\App\Http\Controllers\Api\ContentPostController::class, 'updatePost']);
        Route::get('/posts/{id}/insight', [\App\Http\Controllers\Api\ContentPostController::class, 'getInsight']);
        Route::post('/posts/{id}/snapshot', [\App\Http\Controllers\Api\ContentPostController::class, 'triggerSnapshot']);

        // Account Analytics
        Route::get('/analytics/account', [\App\Http\Controllers\Api\SocmedAccountAnalyticsController::class, 'index']);
        Route::post('/analytics/evaluation', [\App\Http\Controllers\Api\SocmedAccountAnalyticsController::class, 'saveEvaluation']);
        Route::post('/instagram/sync', [\App\Http\Controllers\Api\SocmedAccountAnalyticsController::class, 'syncInstagram']);

        // Endorsement & KOL (Modul Paid)
        Route::get('/kols', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'listKols']);
        Route::post('/kols', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'storeKol']);
        Route::get('/kols/{id}', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'showKol']);
        Route::put('/kols/{id}', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'updateKol']);
        Route::delete('/kols/{id}', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'deleteKol']);

        Route::get('/endorsements', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'listPlans']);
        Route::post('/endorsements', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'storePlan']);
        Route::get('/endorsements/{id}', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'showPlan']);
        Route::put('/endorsements/{id}', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'updatePlan']);
        Route::post('/endorsements/{id}/status', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'updatePlanStatus']);
        Route::post('/endorsements/{id}/screen', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'screenKol']);
        Route::post('/endorsements/{id}/contract', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'generateContract']);
        Route::get('/contracts', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'listContracts']);
        Route::post('/contracts', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'storeCustomContract']);
        Route::get('/contracts/{id}', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'showContract']);
        Route::put('/contracts/{id}', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'updateContract']);
        Route::delete('/contracts/{id}', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'deleteContract']);
        Route::post('/contracts/{contractId}/signed', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'uploadSignedContract']);

        // KOL Meeting Scheduler
        Route::get('/kol-meetings', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'listMeetings']);
        Route::post('/kol-meetings', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'storeMeeting']);
        Route::get('/kol-meetings/{id}', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'showMeeting']);
        Route::put('/kol-meetings/{id}', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'updateMeeting']);
        Route::delete('/kol-meetings/{id}', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'deleteMeeting']);

        Route::post('/endorsements/{id}/payment', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'recordPayment']);
        Route::post('/endorsements/{id}/post-insight', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'storePostInsight']);
        Route::post('/endorsements/{id}/impact-evaluation', [\App\Http\Controllers\Api\SocmedEndorsementController::class, 'storeImpactEvaluation']);

        // Support Features
        Route::get('/ideas', [\App\Http\Controllers\Api\SocmedSupportController::class, 'listIdeas']);
        Route::post('/ideas', [\App\Http\Controllers\Api\SocmedSupportController::class, 'storeIdea']);
        Route::put('/ideas/{id}', [\App\Http\Controllers\Api\SocmedSupportController::class, 'updateIdea']);
        Route::post('/ideas/{id}/convert-to-request', [\App\Http\Controllers\Api\SocmedSupportController::class, 'convertIdeaToRequest']);
        Route::delete('/ideas/{id}', [\App\Http\Controllers\Api\SocmedSupportController::class, 'destroyIdea']);

        Route::get('/monthly-notes', [\App\Http\Controllers\Api\SocmedSupportController::class, 'listMonthlyNotes']);
        Route::post('/monthly-notes', [\App\Http\Controllers\Api\SocmedSupportController::class, 'storeMonthlyNote']);
        Route::patch('/monthly-notes/{id}/toggle', [\App\Http\Controllers\Api\SocmedSupportController::class, 'toggleNoteDone']);
        Route::delete('/monthly-notes/{id}', [\App\Http\Controllers\Api\SocmedSupportController::class, 'destroyMonthlyNote']);

        Route::get('/pillars', [\App\Http\Controllers\Api\SocmedSupportController::class, 'listPillars']);
        Route::post('/pillars', [\App\Http\Controllers\Api\SocmedSupportController::class, 'storePillar']);
        Route::put('/pillars/{id}', [\App\Http\Controllers\Api\SocmedSupportController::class, 'updatePillar']);
        Route::delete('/pillars/{id}', [\App\Http\Controllers\Api\SocmedSupportController::class, 'deletePillar']);

        Route::get('/formats', [\App\Http\Controllers\Api\SocmedSupportController::class, 'listFormats']);
        Route::post('/formats', [\App\Http\Controllers\Api\SocmedSupportController::class, 'storeFormat']);

        Route::get('/accounts', [\App\Http\Controllers\Api\SocmedSupportController::class, 'listAccounts']);
        Route::post('/accounts', [\App\Http\Controllers\Api\SocmedSupportController::class, 'storeAccount']);
        Route::put('/accounts/{id}', [\App\Http\Controllers\Api\SocmedSupportController::class, 'updateAccount']);
        Route::delete('/accounts/{id}', [\App\Http\Controllers\Api\SocmedSupportController::class, 'destroyAccount']);
        Route::post('/accounts/{id}/test-connection', [\App\Http\Controllers\Api\SocmedSupportController::class, 'testAccountConnection']);
        Route::get('/calendar', [\App\Http\Controllers\Api\SocmedSupportController::class, 'getCalendarEvents']);

        // Notifications
        Route::get('/notifications', [\App\Http\Controllers\Api\SocmedSupportController::class, 'listNotifications']);
        Route::post('/notifications/{id}/read', [\App\Http\Controllers\Api\SocmedSupportController::class, 'markNotificationRead']);
        Route::post('/notifications/read-all', [\App\Http\Controllers\Api\SocmedSupportController::class, 'markAllNotificationsRead']);

        // Auto-Reminders (Approaching Post Deadlines, Production Deadlines & KOL Meetings)
        Route::get('/reminders/pending', function (\App\Services\SocmedReminderService $service) {
            return response()->json([
                'status' => 'success',
                'data' => $service->getPendingReminders(),
            ]);
        });
        Route::post('/reminders/send', function (\App\Services\SocmedReminderService $service) {
            return response()->json($service->checkAndSendReminders(false));
        });
    });

    // HR REQUEST (Design Loker / Design ID Card) & ANTREAN PRODUKSI
    // Permission dicek di controller (hr_request.* / production.manage)
    Route::middleware('auth:sanctum')->prefix('admin/hr-requests')->group(function () {
        $c = \App\Http\Controllers\Api\HrRequestController::class;
        Route::get('/options/branches', [$c, 'branchOptions']);

        Route::get('/emails', [$c, 'listEmails']);
        Route::post('/emails', [$c, 'storeEmail']);
        Route::put('/emails/{id}', [$c, 'updateEmail']);
        Route::delete('/emails/{id}', [$c, 'deleteEmail']);

        Route::get('/phones', [$c, 'listPhones']);
        Route::post('/phones', [$c, 'storePhone']);
        Route::put('/phones/{id}', [$c, 'updatePhone']);
        Route::delete('/phones/{id}', [$c, 'deletePhone']);

        Route::get('/templates', [$c, 'listTemplates']);
        Route::post('/templates', [$c, 'storeTemplate']);
        Route::put('/templates/{id}', [$c, 'updateTemplate']);
        Route::delete('/templates/{id}', [$c, 'deleteTemplate']);

        Route::get('/', [$c, 'index']);
        Route::post('/', [$c, 'store']);
        Route::get('/{id}', [$c, 'show'])->whereNumber('id');
        Route::put('/{id}', [$c, 'update'])->whereNumber('id');
        Route::delete('/{id}', [$c, 'destroy'])->whereNumber('id');
        Route::post('/{id}/take', [$c, 'take'])->whereNumber('id');
        Route::post('/{id}/status', [$c, 'updateStatus'])->whereNumber('id');
        Route::post('/{id}/notes', [$c, 'addNote'])->whereNumber('id');
        Route::post('/{id}/result', [$c, 'saveResult'])->whereNumber('id');
    });

    Route::middleware('auth:sanctum')->get('/admin/production/queue', [\App\Http\Controllers\Api\ProductionQueueController::class, 'index']);

    Route::middleware('auth:sanctum')->prefix('admin/purchase-requests')->group(function () {
        $p = \App\Http\Controllers\Api\PurchaseRequestController::class;
        Route::get('/', [$p, 'index']);
        Route::post('/', [$p, 'store']);
        Route::get('/{id}', [$p, 'show'])->whereNumber('id');
        Route::put('/{id}', [$p, 'update'])->whereNumber('id');
        Route::delete('/{id}', [$p, 'destroy'])->whereNumber('id');
        Route::post('/{id}/take', [$p, 'take'])->whereNumber('id');
        Route::post('/{id}/status', [$p, 'updateStatus'])->whereNumber('id');
        Route::post('/{id}/notes', [$p, 'addNote'])->whereNumber('id');
    });

    // BUDGET MARKETING MANAGEMENT ROUTES
    // 1. Dashboard Monitoring (Public Executive Aggregate & Admin View)
    Route::get('/admin/budget/dashboard', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'dashboard']);
    Route::get('/public/budget/dashboard', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'dashboard']);
    Route::get('/public/budget/programs/{programId}/detail', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'programDetail']);
    Route::get('/admin/budget/programs/{programId}/detail', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'programDetail']);

    // Department Budget Ledger (Digital Marketing & Media NMCC)
    Route::prefix('admin/department-budget/{department}')->middleware(['auth:sanctum'])->group(function () {
        Route::get('/dashboard', [\App\Http\Controllers\Api\DepartmentBudgetLedgerController::class, 'dashboard']);
        Route::post('/sub-posts', [\App\Http\Controllers\Api\DepartmentBudgetLedgerController::class, 'storeSubPost']);
        Route::post('/topup', [\App\Http\Controllers\Api\DepartmentBudgetLedgerController::class, 'topUp']);
        Route::post('/expense', [\App\Http\Controllers\Api\DepartmentBudgetLedgerController::class, 'expense']);
        Route::post('/transactions/{id}/reverse', [\App\Http\Controllers\Api\DepartmentBudgetLedgerController::class, 'reverse']);
        Route::put('/transactions/{id}', [\App\Http\Controllers\Api\DepartmentBudgetLedgerController::class, 'updateTransaction']);
        Route::get('/transactions', [\App\Http\Controllers\Api\DepartmentBudgetLedgerController::class, 'transactions']);
        Route::get('/transactions/export', [\App\Http\Controllers\Api\DepartmentBudgetLedgerController::class, 'export']);
    });

    Route::prefix('admin/budget')->middleware(['auth:sanctum'])->group(function () {
        // 2. Master Categories (Divisi & Sub Divisi)
        Route::get('/categories', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'listCategories']);
        Route::post('/categories', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'storeCategory']);
        Route::put('/categories/{id}', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'updateCategory']);
        Route::delete('/categories/{id}', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'deleteCategory']);
        Route::patch('/categories/{id}/toggle', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'toggleCategoryStatus']);

        // 3. Master Programs
        Route::get('/programs', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'listPrograms']);
        Route::post('/programs', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'storeProgram']);
        Route::put('/programs/{id}', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'updateProgram']);
        Route::delete('/programs/{id}', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'deleteProgram']);
        Route::patch('/programs/{id}/toggle', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'toggleProgramStatus']);

        // 4. Tax Rules
        Route::get('/tax-rules', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'listTaxRules']);
        Route::post('/tax-rules', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'storeTaxRule']);
        Route::put('/tax-rules/{id}', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'updateTaxRule']);
        Route::delete('/tax-rules/{id}', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'deleteTaxRule']);
        Route::patch('/tax-rules/{id}/toggle', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'toggleTaxRuleStatus']);
        Route::post('/tax-rules/simulate', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'simulateTax']);

        // 5. Annual Budgets
        Route::get('/annual-budgets', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'listAnnualBudgets']);
        Route::post('/annual-budgets', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'storeAnnualBudget']);
        Route::get('/annual-budgets/{id}', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'showAnnualBudget']);
        Route::put('/annual-budgets/{id}', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'updateAnnualBudget']);
        Route::delete('/annual-budgets/{id}', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'deleteAnnualBudget']);

        // 6. Requests (Pengajuan Kegiatan)
        Route::get('/requests', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'listRequests']);
        Route::post('/requests', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'storeRequest']);
        Route::get('/requests/{id}', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'showRequest']);
        Route::put('/requests/{id}', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'updateRequest']);
        Route::delete('/requests/{id}', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'deleteRequest']);
        Route::post('/requests/{id}/status', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'updateRequestStatus']);

        // 7. Invoices
        Route::get('/invoices/outstanding', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'listOutstandingInvoices']);
        Route::get('/invoices', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'listInvoices']);
        Route::post('/invoices', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'storeInvoice']);
        Route::post('/invoices/import', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'importInvoices']);
        Route::get('/invoices/{id}', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'showInvoice']);
        Route::put('/invoices/{id}', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'updateInvoice']);
        Route::delete('/invoices/{id}', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'deleteInvoice']);

        // 8. Payments
        Route::get('/payments', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'listPayments']);
        Route::post('/payments', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'storePayment']);
        Route::get('/payments/{id}', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'showPayment']);
        Route::put('/payments/{id}', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'updatePayment']);
        Route::delete('/payments/{id}', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'deletePayment']);

        // 9. Reports & Summary
        Route::get('/reports/summary', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'getReportSummary']);

        // 10. Billboards & Perpanjangan
        Route::get('/billboards', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'listBillboards']);
        Route::post('/billboards', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'storeBillboard']);
        Route::put('/billboards/{id}', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'updateBillboard']);
        Route::patch('/billboards/{id}/status', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'updateBillboardStatus']);
        Route::delete('/billboards/{id}', [\App\Http\Controllers\Api\BudgetMarketingController::class, 'deleteBillboard']);
    });

    // Kencana National Media Control Center (NMCC) API Routes
    Route::prefix('nmcc')->middleware('auth:sanctum')->group(function () {
        // Master Jaringan Cabang (Tersinkronisasi Realtime)
        Route::get('/branches', [\App\Http\Controllers\Api\AdminBranchController::class, 'index']);

        // 1. Executive Dashboard & Audit Trail
        Route::get('/dashboard', [\App\Http\Controllers\Api\Nmcc\NmccDashboardController::class, 'index']);
        Route::get('/audit-logs', [\App\Http\Controllers\Api\Nmcc\NmccDashboardController::class, 'auditLogs']);

        // 2. National Area Mapping & Coverage
        Route::get('/mapping', [\App\Http\Controllers\Api\Nmcc\NmccAreaMappingController::class, 'index']);
        Route::post('/mapping/coverage-areas', [\App\Http\Controllers\Api\Nmcc\NmccAreaMappingController::class, 'storeCoverageArea']);
        Route::delete('/mapping/coverage-areas/{id}', [\App\Http\Controllers\Api\Nmcc\NmccAreaMappingController::class, 'deleteCoverageArea']);

        // 3. OOH Monitoring
        Route::get('/ooh', [\App\Http\Controllers\Api\Nmcc\NmccOohController::class, 'index']);
        Route::post('/ooh', [\App\Http\Controllers\Api\Nmcc\NmccOohController::class, 'store']);
        Route::get('/ooh/{id}', [\App\Http\Controllers\Api\Nmcc\NmccOohController::class, 'show']);
        Route::put('/ooh/{id}', [\App\Http\Controllers\Api\Nmcc\NmccOohController::class, 'update']);
        Route::delete('/ooh/{id}', [\App\Http\Controllers\Api\Nmcc\NmccOohController::class, 'destroy']);
        Route::post('/ooh/{id}/documents', [\App\Http\Controllers\Api\Nmcc\NmccOohController::class, 'uploadDocument']);
        Route::post('/ooh/{id}/inspection', [\App\Http\Controllers\Api\Nmcc\NmccOohController::class, 'recordInspection']);

        // 4. TV Monitoring
        Route::get('/tv', [\App\Http\Controllers\Api\Nmcc\NmccTvRadioController::class, 'tvIndex']);
        Route::post('/tv', [\App\Http\Controllers\Api\Nmcc\NmccTvRadioController::class, 'tvStore']);
        Route::get('/tv/{id}', [\App\Http\Controllers\Api\Nmcc\NmccTvRadioController::class, 'tvShow']);
        Route::put('/tv/{id}', [\App\Http\Controllers\Api\Nmcc\NmccTvRadioController::class, 'tvUpdate']);
        Route::delete('/tv/{id}', [\App\Http\Controllers\Api\Nmcc\NmccTvRadioController::class, 'tvDestroy']);
        Route::post('/tv/{id}/proofs', [\App\Http\Controllers\Api\Nmcc\NmccTvRadioController::class, 'tvUploadProof']);

        // 5. Radio Monitoring
        Route::get('/radio', [\App\Http\Controllers\Api\Nmcc\NmccTvRadioController::class, 'radioIndex']);
        Route::post('/radio', [\App\Http\Controllers\Api\Nmcc\NmccTvRadioController::class, 'radioStore']);
        Route::get('/radio/{id}', [\App\Http\Controllers\Api\Nmcc\NmccTvRadioController::class, 'radioShow']);
        Route::put('/radio/{id}', [\App\Http\Controllers\Api\Nmcc\NmccTvRadioController::class, 'radioUpdate']);
        Route::delete('/radio/{id}', [\App\Http\Controllers\Api\Nmcc\NmccTvRadioController::class, 'radioDestroy']);
        Route::post('/radio/{id}/proofs', [\App\Http\Controllers\Api\Nmcc\NmccTvRadioController::class, 'radioUploadProof']);

        // 6. Portal / PR Online
        Route::get('/portal', [\App\Http\Controllers\Api\Nmcc\NmccPortalPntController::class, 'portalIndex']);
        Route::post('/portal', [\App\Http\Controllers\Api\Nmcc\NmccPortalPntController::class, 'portalStore']);
        Route::get('/portal/{id}', [\App\Http\Controllers\Api\Nmcc\NmccPortalPntController::class, 'portalShow']);
        Route::put('/portal/{id}', [\App\Http\Controllers\Api\Nmcc\NmccPortalPntController::class, 'portalUpdate']);
        Route::delete('/portal/{id}', [\App\Http\Controllers\Api\Nmcc\NmccPortalPntController::class, 'portalDestroy']);
        Route::post('/portal/{id}/proof', [\App\Http\Controllers\Api\Nmcc\NmccPortalPntController::class, 'portalUploadProof']);

        // 7. PNT (Papan Nama Toko)
        Route::get('/pnt', [\App\Http\Controllers\Api\Nmcc\NmccPortalPntController::class, 'pntIndex']);
        Route::get('/pnt/export-digital-stores', [\App\Http\Controllers\Api\Nmcc\NmccPortalPntController::class, 'exportDigitalStores']);
        Route::post('/pnt', [\App\Http\Controllers\Api\Nmcc\NmccPortalPntController::class, 'pntStore']);
        Route::get('/pnt/{id}', [\App\Http\Controllers\Api\Nmcc\NmccPortalPntController::class, 'pntShow']);
        Route::put('/pnt/{id}', [\App\Http\Controllers\Api\Nmcc\NmccPortalPntController::class, 'pntUpdate']);
        Route::delete('/pnt/{id}', [\App\Http\Controllers\Api\Nmcc\NmccPortalPntController::class, 'pntDestroy']);
        Route::post('/pnt/{id}/approve', [\App\Http\Controllers\Api\Nmcc\NmccPortalPntController::class, 'pntApprove']);
        Route::post('/pnt/{id}/documents', [\App\Http\Controllers\Api\Nmcc\NmccPortalPntController::class, 'pntUploadDocument']);

        // Wilayah Indonesia (Dependent Dropdown)
        Route::get('/wilayah/provinces', [\App\Http\Controllers\Api\Nmcc\NmccWilayahController::class, 'provinces']);
        Route::get('/wilayah/regencies/{provinceId}', [\App\Http\Controllers\Api\Nmcc\NmccWilayahController::class, 'regencies']);
        Route::get('/wilayah/districts/{regencyId}', [\App\Http\Controllers\Api\Nmcc\NmccWilayahController::class, 'districts']);
        Route::get('/wilayah/villages/{districtId}', [\App\Http\Controllers\Api\Nmcc\NmccWilayahController::class, 'villages']);

        // Store Complaints (Pencatatan Komplain Toko)
        Route::get('/pnt-complaints', [\App\Http\Controllers\Api\Nmcc\NmccPortalPntController::class, 'pntComplaintsIndex']);
        Route::post('/pnt-complaints', [\App\Http\Controllers\Api\Nmcc\NmccPortalPntController::class, 'pntComplaintsStore']);
        Route::put('/pnt-complaints/{id}', [\App\Http\Controllers\Api\Nmcc\NmccPortalPntController::class, 'pntComplaintsUpdate']);

        // Branch Event Submissions (Pengajuan Event PIC Cabang)
        Route::get('/event-submissions', [\App\Http\Controllers\Api\Nmcc\NmccEventSubmissionController::class, 'index']);
        Route::post('/event-submissions', [\App\Http\Controllers\Api\Nmcc\NmccEventSubmissionController::class, 'store']);
        Route::get('/event-submissions/{id}', [\App\Http\Controllers\Api\Nmcc\NmccEventSubmissionController::class, 'show']);
        Route::put('/event-submissions/{id}', [\App\Http\Controllers\Api\Nmcc\NmccEventSubmissionController::class, 'update']);
        Route::post('/event-submissions/{id}/status', [\App\Http\Controllers\Api\Nmcc\NmccEventSubmissionController::class, 'changeStatus']);
        Route::post('/event-submissions/{id}/evaluate', [\App\Http\Controllers\Api\Nmcc\NmccEventSubmissionController::class, 'evaluate']);
        Route::delete('/event-submissions/{id}', [\App\Http\Controllers\Api\Nmcc\NmccEventSubmissionController::class, 'destroy']);

        // 8. Budget & Contracts
        Route::get('/budget/overview', [\App\Http\Controllers\Api\Nmcc\NmccBudgetContractController::class, 'budgetOverview']);
        Route::post('/budget/plans', [\App\Http\Controllers\Api\Nmcc\NmccBudgetContractController::class, 'storeBudgetPlan']);
        Route::get('/budget/period-locks', [\App\Http\Controllers\Api\Nmcc\NmccBudgetContractController::class, 'getPeriodLocks']);
        Route::post('/budget/period-locks/lock', [\App\Http\Controllers\Api\Nmcc\NmccBudgetContractController::class, 'lockPeriod']);
        Route::post('/budget/period-locks/unlock', [\App\Http\Controllers\Api\Nmcc\NmccBudgetContractController::class, 'unlockPeriod']);
        Route::get('/contracts', [\App\Http\Controllers\Api\Nmcc\NmccBudgetContractController::class, 'contractIndex']);
        Route::post('/contracts', [\App\Http\Controllers\Api\Nmcc\NmccBudgetContractController::class, 'contractStore']);
        Route::get('/contracts/{id}', [\App\Http\Controllers\Api\Nmcc\NmccBudgetContractController::class, 'contractShow']);
        Route::put('/contracts/{id}', [\App\Http\Controllers\Api\Nmcc\NmccBudgetContractController::class, 'contractUpdate']);
        Route::delete('/contracts/{id}', [\App\Http\Controllers\Api\Nmcc\NmccBudgetContractController::class, 'contractDestroy']);
        Route::post('/contracts/{id}/workflow', [\App\Http\Controllers\Api\Nmcc\NmccBudgetContractController::class, 'contractWorkflow']);
        Route::post('/contracts/{id}/documents', [\App\Http\Controllers\Api\Nmcc\NmccBudgetContractController::class, 'contractUploadDocument']);

        // 8B. Sales Result (Tonase & Rp - BRD v1.3 Bagian 4.12, P0)
        Route::get('/sales-results', [\App\Http\Controllers\Api\Nmcc\NmccSalesResultController::class, 'index']);
        Route::post('/sales-results/import', [\App\Http\Controllers\Api\Nmcc\NmccSalesResultController::class, 'import']);

        // 8C. Document Management & Matriks Bukti Wajib (BRD v1.3 Bagian 4.9, P0)
        Route::get('/documents', [\App\Http\Controllers\Api\Nmcc\NmccDocumentController::class, 'index']);
        Route::post('/documents', [\App\Http\Controllers\Api\Nmcc\NmccDocumentController::class, 'store']);
        Route::post('/documents/{id}/verify', [\App\Http\Controllers\Api\Nmcc\NmccDocumentController::class, 'verify']);

        // 8D. Multi-Branch Media Cost Allocation (BRD v1.3 Bagian 4.5, P0)
        Route::get('/allocations', [\App\Http\Controllers\Api\Nmcc\NmccMasterController::class, 'getAllocations']);
        Route::post('/allocations', [\App\Http\Controllers\Api\Nmcc\NmccMasterController::class, 'saveAllocations']);

        // 9. PR Management
        Route::get('/pr/contacts', [\App\Http\Controllers\Api\Nmcc\NmccPrHijackingController::class, 'contactsIndex']);
        Route::post('/pr/contacts', [\App\Http\Controllers\Api\Nmcc\NmccPrHijackingController::class, 'contactsStore']);
        Route::put('/pr/contacts/{id}', [\App\Http\Controllers\Api\Nmcc\NmccPrHijackingController::class, 'contactsUpdate']);
        Route::delete('/pr/contacts/{id}', [\App\Http\Controllers\Api\Nmcc\NmccPrHijackingController::class, 'contactsDestroy']);
        Route::get('/pr/pitches', [\App\Http\Controllers\Api\Nmcc\NmccPrHijackingController::class, 'pitchesIndex']);
        Route::post('/pr/pitches', [\App\Http\Controllers\Api\Nmcc\NmccPrHijackingController::class, 'pitchesStore']);
        Route::put('/pr/pitches/{id}', [\App\Http\Controllers\Api\Nmcc\NmccPrHijackingController::class, 'pitchesUpdate']);
        Route::delete('/pr/pitches/{id}', [\App\Http\Controllers\Api\Nmcc\NmccPrHijackingController::class, 'pitchesDestroy']);

        // 10. Hijacking Program
        Route::get('/hijacking', [\App\Http\Controllers\Api\Nmcc\NmccPrHijackingController::class, 'hijackIndex']);
        Route::post('/hijacking', [\App\Http\Controllers\Api\Nmcc\NmccPrHijackingController::class, 'hijackStore']);
        Route::get('/hijacking/{id}', [\App\Http\Controllers\Api\Nmcc\NmccPrHijackingController::class, 'hijackShow']);
        Route::put('/hijacking/{id}', [\App\Http\Controllers\Api\Nmcc\NmccPrHijackingController::class, 'hijackUpdate']);
        Route::delete('/hijacking/{id}', [\App\Http\Controllers\Api\Nmcc\NmccPrHijackingController::class, 'hijackDestroy']);
        Route::post('/hijacking/{id}/status', [\App\Http\Controllers\Api\Nmcc\NmccPrHijackingController::class, 'hijackUpdateStatus']);
        Route::post('/hijacking/{id}/documents', [\App\Http\Controllers\Api\Nmcc\NmccPrHijackingController::class, 'hijackUploadDocument']);

        // 11. KPI & Evaluation (Including P1 Growth Matrix)
        Route::get('/evaluation/kpis', [\App\Http\Controllers\Api\Nmcc\NmccEvaluationReportController::class, 'kpiIndex']);
        Route::post('/evaluation/kpis', [\App\Http\Controllers\Api\Nmcc\NmccEvaluationReportController::class, 'kpiStore']);
        Route::delete('/evaluation/kpis/{id}', [\App\Http\Controllers\Api\Nmcc\NmccEvaluationReportController::class, 'kpiDestroy']);
        Route::get('/evaluation/reviews', [\App\Http\Controllers\Api\Nmcc\NmccEvaluationReportController::class, 'evaluationIndex']);
        Route::post('/evaluation/reviews', [\App\Http\Controllers\Api\Nmcc\NmccEvaluationReportController::class, 'evaluationStore']);
        Route::get('/evaluation/growth-matrix', [\App\Http\Controllers\Api\Nmcc\NmccEvaluationReportController::class, 'getBranchGrowthMatrix']);
        Route::post('/evaluation/branch-metrics', [\App\Http\Controllers\Api\Nmcc\NmccEvaluationReportController::class, 'storeBranchMetrics']);

        // 12. Master Data (Cabang, Toko Tunggal, Vendors, Campaigns, Status & Media Reference)
        Route::get('/master/options', [\App\Http\Controllers\Api\Nmcc\NmccMasterController::class, 'masterOptions']);
        Route::get('/master/stores', [\App\Http\Controllers\Api\Nmcc\NmccMasterController::class, 'storesIndex']);
        Route::post('/master/stores', [\App\Http\Controllers\Api\Nmcc\NmccMasterController::class, 'storesStore']);
        Route::put('/master/stores/{id}', [\App\Http\Controllers\Api\Nmcc\NmccMasterController::class, 'storesUpdate']);
        Route::delete('/master/stores/{id}', [\App\Http\Controllers\Api\Nmcc\NmccMasterController::class, 'storesDestroy']);
        Route::get('/master/vendors', [\App\Http\Controllers\Api\Nmcc\NmccEvaluationReportController::class, 'vendorsIndex']);
        Route::post('/master/vendors', [\App\Http\Controllers\Api\Nmcc\NmccEvaluationReportController::class, 'vendorsStore']);
        Route::put('/master/vendors/{id}', [\App\Http\Controllers\Api\Nmcc\NmccEvaluationReportController::class, 'vendorsUpdate']);
        Route::delete('/master/vendors/{id}', [\App\Http\Controllers\Api\Nmcc\NmccEvaluationReportController::class, 'vendorsDestroy']);
        Route::get('/master/campaigns', [\App\Http\Controllers\Api\Nmcc\NmccEvaluationReportController::class, 'campaignsIndex']);
        Route::post('/master/campaigns', [\App\Http\Controllers\Api\Nmcc\NmccEvaluationReportController::class, 'campaignsStore']);
        Route::put('/master/campaigns/{id}', [\App\Http\Controllers\Api\Nmcc\NmccEvaluationReportController::class, 'campaignsUpdate']);
        Route::delete('/master/campaigns/{id}', [\App\Http\Controllers\Api\Nmcc\NmccEvaluationReportController::class, 'campaignsDestroy']);

        // 13. Reports (12 BRD Output Reports)
        Route::get('/reports/{type}', [\App\Http\Controllers\Api\Nmcc\NmccEvaluationReportController::class, 'getReport']);

        // 14. Notifications
        Route::get('/notifications', [\App\Http\Controllers\Api\Nmcc\NmccNotificationController::class, 'index']);
        Route::post('/notifications/{id}/read', [\App\Http\Controllers\Api\Nmcc\NmccNotificationController::class, 'markAsRead']);
        Route::post('/notifications/read-all', [\App\Http\Controllers\Api\Nmcc\NmccNotificationController::class, 'markAllAsRead']);
    });
});



// Google Sheets Fallback Lead Import (Bearer Token protected)
Route::post('/leads/import-sheet', [\App\Http\Controllers\GoogleSheetsLeadImportController::class, 'import'])
    ->middleware('throttle:60,1');
Route::post('/v1/leads/import-sheet', [\App\Http\Controllers\GoogleSheetsLeadImportController::class, 'import'])
    ->middleware('throttle:60,1');

// Meta Lead Ads Webhook (exposed under /api/v1 for hosts that only proxy /api/v1/* to Laravel)
Route::get('/webhooks/meta-leads', [\App\Http\Controllers\MetaLeadWebhookController::class, 'verify']);
Route::post('/webhooks/meta-leads', [\App\Http\Controllers\MetaLeadWebhookController::class, 'handle']);
Route::get('/v1/webhooks/meta-leads', [\App\Http\Controllers\MetaLeadWebhookController::class, 'verify']);
Route::post('/v1/webhooks/meta-leads', [\App\Http\Controllers\MetaLeadWebhookController::class, 'handle']);
