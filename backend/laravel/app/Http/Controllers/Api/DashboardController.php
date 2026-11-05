<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Article;
use App\Models\Branch;
use App\Models\CareerApplication;
use App\Models\EstimationHistory;
use App\Models\JobPosting;
use App\Models\Media;
use App\Models\Product;
use App\Models\User;
use App\Services\GoogleAnalyticsService;
use App\Services\VisitorTrackerService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class DashboardController extends Controller
{
    /**
     * Get role-tailored dashboard stats and widget data with real live database metrics.
     */
    public function stats(Request $request): JsonResponse
    {
        $user = $request->user();
        $role = $user->getRoleName();

        // 1. Live Global System Counts
        $totalProducts = Product::count();
        $totalArticles = Article::count();
        $publishedArticles = Article::whereIn('status', ['published', 'Published'])->count();
        $draftArticles = Article::whereIn('status', ['draft', 'Draft'])->count();

        $totalJobs = JobPosting::count();
        $activeJobs = JobPosting::where('status', 'open')->count();
        $totalApplications = CareerApplication::count();
        $recentApplications = CareerApplication::where('created_at', '>=', now()->subDays(30))->count();
        $inProcessApplications = CareerApplication::whereIn('status', ['pending', 'reviewed', 'interview', 'offering'])->count();
        $acceptedApplications = CareerApplication::where('status', 'accepted')->count();
        $pendingApplications = CareerApplication::where('status', 'pending')->count();
        $interviewApplications = CareerApplication::where('status', 'interview')->count();

        $totalBranches = Branch::count();
        $totalEstimations = EstimationHistory::count();
        $totalUsers = User::count();
        $totalMedia = Media::count();

        // Telemarketing & Estimation Specific Metrics
        $pendingEstimations = EstimationHistory::where(function ($q) {
            $q->where('contact_status', 'pending')->orWhereNull('contact_status');
        })->count();
        $inboundCsEstimations = EstimationHistory::where('contact_status', 'inbound_cs')->count();
        $followUpEstimations = EstimationHistory::where('contact_status', 'follow_up')->count();
        $escalatedEstimations = EstimationHistory::where('contact_status', 'escalated')->count();
        $completedEstimations = EstimationHistory::where('contact_status', 'completed')->count();
        $orderEstimations = EstimationHistory::where('contact_status', 'order')->count();
        $recentEstimationsCount = EstimationHistory::where('created_at', '>=', now()->subDays(30))->count();
        $todayEstimationsCount = EstimationHistory::whereDate('created_at', now()->toDateString())->count();

        // Breakdown by Calculation Type
        $rangkaAtapCount = EstimationHistory::where('calculation_type', 'rangkaAtap')->count();
        $kebutuhanAtapCount = EstimationHistory::where('calculation_type', 'kebutuhanAtap')->count();
        $paraParaCount = EstimationHistory::where('calculation_type', 'paraPara')->count();
        $furingCount = EstimationHistory::where('calculation_type', 'furing')->count();

        // SEO Real Statistics
        $seoAvg = (int) round(Article::whereNotNull('seo_score')->avg('seo_score') ?: 85);
        $seoGood = Article::where('seo_score', '>=', 76)->count();
        $seoImprovement = Article::whereBetween('seo_score', [50, 75])->count();
        $seoPoor = Article::where('seo_score', '<', 50)->count();

        $data = [
            'user' => [
                'name' => $user->name,
                'email' => $user->email,
                'role' => $role,
                'role_label' => $user->getRoleLabel(),
            ],
            'server_time' => now()->toISOString(),
            'counts' => [
                'products' => $totalProducts,
                'articles' => $totalArticles,
                'articles_published' => $publishedArticles,
                'articles_draft' => $draftArticles,
                'jobs' => $totalJobs,
                'jobs_active' => $activeJobs,
                'applications' => $totalApplications,
                'applications_recent' => $recentApplications,
                'applications_in_process' => $inProcessApplications,
                'applications_accepted' => $acceptedApplications,
                'applications_pending' => $pendingApplications,
                'applications_interview' => $interviewApplications,
                'branches' => $totalBranches,
                'estimations' => $totalEstimations,
                'estimations_pending' => $pendingEstimations,
                'estimations_inbound_cs' => $inboundCsEstimations,
                'estimations_follow_up' => $followUpEstimations,
                'estimations_escalated' => $escalatedEstimations,
                'estimations_completed' => $completedEstimations,
                'estimations_order' => $orderEstimations,
                'estimations_recent' => $recentEstimationsCount,
                'estimations_today' => $todayEstimationsCount,
                'estimations_types' => [
                    'rangkaAtap' => $rangkaAtapCount,
                    'kebutuhanAtap' => $kebutuhanAtapCount,
                    'paraPara' => $paraParaCount,
                    'furing' => $furingCount,
                ],
                'users' => $totalUsers,
                'media' => $totalMedia,
                'seo_avg' => $seoAvg,
                'seo_good' => $seoGood,
                'seo_improvement' => $seoImprovement,
                'seo_poor' => $seoPoor,
            ],
            'recent_articles' => Article::latest()->take(6)->get(['id', 'title', 'slug', 'category', 'status', 'seo_score', 'created_at']),
            'recent_products' => Product::with('category:id,name')->latest()->take(6)->get(['id', 'name', 'slug', 'product_category_id', 'fields', 'status', 'created_at']),
            'recent_jobs' => JobPosting::latest()->take(5)->get(['id', 'title', 'slug', 'department', 'location', 'status', 'applicants_count', 'created_at']),
            'recent_applications' => CareerApplication::latest()->take(6)->get(['id', 'full_name', 'job_title', 'status', 'email', 'phone', 'created_at']),
            'recent_estimations' => EstimationHistory::with([
                'user:id,name,username,email,phone,avatar',
                'contactedByUser:id,name,username'
            ])->latest()->take(8)->get(),
        ];

        return response()->json($data);
    }

    /**
     * Save a quick draft article directly to database.
     */
    public function quickDraft(Request $request): JsonResponse
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'content' => 'nullable|string',
        ]);

        $user = $request->user();
        $baseSlug = Str::slug($request->title);
        $slug = $baseSlug;
        $counter = 1;
        while (Article::where('slug', $slug)->exists()) {
            $slug = $baseSlug . '-' . (++$counter);
        }

        $cleanContent = $request->content ?? '';
        $excerpt = Str::limit(strip_tags($cleanContent), 160);

        $article = Article::create([
            'title' => $request->title,
            'slug' => $slug,
            'content' => $cleanContent,
            'excerpt' => $excerpt,
            'author' => $user->name ?? 'Admin Kencana',
            'category' => 'Edukasi',
            'status' => 'draft',
            'seo_score' => 65,
            'readability_score' => 70,
            'published_at' => null,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Draft artikel berhasil disimpan ke database!',
            'data' => $article,
        ]);
    }

    /**
     * Get website traffic analytics report (Internal Tracker or GA4).
     */
    public function analytics(
        Request $request, 
        GoogleAnalyticsService $gaService,
        VisitorTrackerService $trackerService
    ): JsonResponse {
        $period = $request->query('period', '30d');
        if (!in_array($period, ['7d', '14d', '30d'])) {
            $period = '30d';
        }

        // If explicitly requested GA and GA is configured, use GA; otherwise use Internal Tracker
        if ($request->query('source') === 'ga' && $gaService->isConfigured()) {
            $report = $gaService->getAnalyticsReport($period);
        } else {
            $report = $trackerService->getAnalyticsReport($period);
            $report['ga_available'] = $gaService->isConfigured();
            $report['ga_id'] = \App\Models\SeoSetting::getValue('google_analytics_id');
        }

        return response()->json([
            'status' => 'success',
            'data' => $report,
        ]);
    }
}
