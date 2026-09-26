<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\VerificationController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes - Kencana Website Ecosystem
|--------------------------------------------------------------------------
*/

Route::prefix('v1')->group(function () {

    // 1. Authentication Routes (Public)
    Route::prefix('auth')->group(function () {
        Route::post('/login', [AuthController::class, 'login'])->name('login');

        // Authenticated Auth Routes
        Route::middleware('auth:sanctum')->group(function () {
            Route::get('/me', [AuthController::class, 'me']);
            Route::post('/logout', [AuthController::class, 'logout']);
        });
    });

    // Public Content Endpoints (Nuxt Public Website)
    Route::get('/public/articles', function () {
        $articles = \App\Models\Article::whereIn('status', ['published', 'Published'])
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
        $article = \App\Models\Article::where('slug', $slug)->firstOrFail();
        return response()->json([
            'status' => 'success',
            'data' => $article
        ]);
    });
    Route::get('/public/seo-settings', function () {
        $settings = \App\Models\SeoSetting::all()->pluck('value', 'key');
        return response()->json([
            'status' => 'success',
            'data' => $settings
        ]);
    });

    // Media Library API Endpoints
    Route::get('/media', [\App\Http\Controllers\Api\MediaController::class, 'index']);
    Route::get('/media/{id}', [\App\Http\Controllers\Api\MediaController::class, 'show']);
    Route::post('/media', [\App\Http\Controllers\Api\MediaController::class, 'store']);
    Route::put('/media/{id}', [\App\Http\Controllers\Api\MediaController::class, 'update']);
    Route::post('/media/{id}/edit', [\App\Http\Controllers\Api\MediaController::class, 'editImage']);
    Route::delete('/media/{id}', [\App\Http\Controllers\Api\MediaController::class, 'destroy']);
    Route::post('/media/bulk-delete', [\App\Http\Controllers\Api\MediaController::class, 'bulkDestroy']);

    // Admin & CMS Articles API
    Route::get('/articles', function (Request $request) {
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

        $articles = $query->latest('published_at')->get();

        return response()->json([
            'status' => 'success',
            'total' => $articles->count(),
            'data' => $articles
        ]);
    });

    Route::get('/articles/{id}', function ($id) {
        $article = \App\Models\Article::findOrFail($id);
        return response()->json([
            'status' => 'success',
            'data' => $article
        ]);
    });

    Route::put('/articles/{id}', function (Request $request, $id) {
        $article = \App\Models\Article::findOrFail($id);
        $article->update($request->all());
        return response()->json([
            'status' => 'success',
            'message' => 'Artikel berhasil diperbarui',
            'data' => $article
        ]);
    });

    // 2. Protected Routes with RBAC Middleware (HTTP 403 enforcement)
    Route::middleware('auth:sanctum')->group(function () {

        // Legacy / standard Sanctum user endpoint
        Route::get('/user', [AuthController::class, 'me']);

        // Dashboard (requires dashboard.view)
        Route::get('/dashboard/stats', [DashboardController::class, 'stats'])
            ->middleware('permission:dashboard.view');

        // Products Endpoints
        Route::get('/products', [VerificationController::class, 'getProducts'])
            ->middleware('permission:products.view');
        Route::post('/products', [VerificationController::class, 'createProduct'])
            ->middleware('permission:products.create');

        // Articles Endpoints
        Route::post('/articles', [VerificationController::class, 'createArticle'])
            ->middleware('permission:articles.create');
        Route::put('/articles/{id}', function (Request $request, $id) {
            $article = \App\Models\Article::findOrFail($id);
            $article->update($request->all());
            return response()->json([
                'status' => 'success',
                'message' => 'Artikel berhasil diperbarui',
                'data' => $article
            ]);
        });
        Route::delete('/articles/{id}', function ($id) {
            $article = \App\Models\Article::findOrFail($id);
            $article->delete();
            return response()->json([
                'status' => 'success',
                'message' => 'Artikel berhasil dihapus'
            ]);
        });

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
            $settings = \App\Models\SeoSetting::all()->map(function ($s) {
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
                \App\Models\SeoSetting::where('key', $key)->update(['value' => $value]);
            }
            return response()->json([
                'status'  => 'success',
                'message' => 'SEO settings berhasil disimpan',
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
        Route::post('/admin/estimations/bulk-delete', [\App\Http\Controllers\Api\AdminEstimationController::class, 'bulkDelete']);
        Route::post('/admin/estimations/bulk-contact-status', [\App\Http\Controllers\Api\AdminEstimationController::class, 'bulkContactStatus']);
    });

    // ==========================================
    // Member Area API Endpoints
    // ==========================================
    Route::prefix('member')->group(function () {
        // Public member routes
        Route::post('/register', [\App\Http\Controllers\Api\MemberAuthController::class, 'register']);
        Route::post('/login', [\App\Http\Controllers\Api\MemberAuthController::class, 'login']);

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

            // Career Applications
            Route::get('/applications', [\App\Http\Controllers\Api\MemberCareerController::class, 'index']);
            Route::post('/applications', [\App\Http\Controllers\Api\MemberCareerController::class, 'store']);
        });
    });
});

