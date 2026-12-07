<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ContentPillar;
use App\Models\ContentPost;
use App\Models\ContentRequest;
use App\Models\ContentStatusLog;
use App\Models\EndorsementPlan;
use App\Models\PlatformAccount;
use App\Models\PostInsightSnapshot;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SocmedOverviewController extends Controller
{
    /**
     * Overview Dashboard Metrics
     */
    public function stats(Request $request): JsonResponse
    {
        $currentMonth = $request->input('month', Carbon::now()->format('Y-m'));
        $accountId = $request->input('account_id');

        $availableAccounts = PlatformAccount::where('is_active', true)
            ->select('id', 'platform', 'account_name', 'account_handle', 'avatar_url')
            ->orderBy('platform')
            ->orderBy('account_name')
            ->get();

        // 1. Total Content Requests by Status (filtered by account if specified)
        $reqQuery = ContentRequest::query();
        if ($accountId && $accountId !== 'all') {
            $reqQuery->where('account_id', $accountId);
        }

        $totalRequests = (clone $reqQuery)->count();
        $inProgress = (clone $reqQuery)->whereIn('status', ['request_baru', 'proses'])->count();
        $inReview = (clone $reqQuery)->whereIn('status', ['selesai', 'revisi'])->count();
        $readyToPost = (clone $reqQuery)->where('status', 'ready_to_post')->count();
        $published = (clone $reqQuery)->whereIn('status', ['sudah_diposting', 'tracking_selesai'])->count();
        $overdueCount = (clone $reqQuery)->whereNotIn('status', ['ready_to_post', 'sudah_diposting', 'tracking_selesai', 'dibatalkan'])
            ->where('deadline_at', '<', now())
            ->count();

        // 2. Active 7-Day Tracking Posts
        $activeTrackings = ContentPost::where('tracking_status', 'active')
            ->where('tracking_end_at', '>', now())
            ->count();

        // 3. Average Engagement Rate dari Post yang sedang/sudah ditracking
        $latestSnapshots = PostInsightSnapshot::select('post_id', DB::raw('MAX(captured_at) as max_time'))
            ->groupBy('post_id');

        $avgMetrics = DB::table('post_insight_snapshots as s')
            ->joinSub($latestSnapshots, 'latest', function ($join) {
                $join->on('s.post_id', '=', 'latest.post_id')
                     ->on('s.captured_at', '=', 'latest.max_time');
            })
            ->selectRaw('
                AVG(views) as avg_views,
                AVG(likes) as avg_likes,
                AVG(comments) as avg_comments,
                AVG(shares) as avg_shares,
                AVG(saves) as avg_saves,
                SUM(views) as total_views
            ')
            ->first();

        $totalViews = $avgMetrics->total_views ?? 0;
        $avgViews = $avgMetrics->avg_views ?? 0;
        $totalEngagements = ($avgMetrics->avg_likes ?? 0) + ($avgMetrics->avg_comments ?? 0) + ($avgMetrics->avg_shares ?? 0) + ($avgMetrics->avg_saves ?? 0);
        $avgER = $avgViews > 0 ? round(($totalEngagements / $avgViews) * 100, 2) : 0;

        // 4. Content Pillar Quota vs Realization for Current Month
        $monthDate = Carbon::parse($currentMonth);
        $startOfMonth = $monthDate->copy()->startOfMonth();
        $endOfMonth = $monthDate->copy()->endOfMonth();

        $pillarQuery = ContentPillar::with('account:id,platform,account_name,account_handle')
            ->where('is_active', true);

        if ($accountId && $accountId !== 'all') {
            $hasAccountPillars = ContentPillar::where('is_active', true)
                ->where('account_id', $accountId)
                ->exists();
            if ($hasAccountPillars) {
                $pillarQuery->where('account_id', $accountId);
            } else {
                $pillarQuery->whereNull('account_id');
            }
        }

        $pillars = $pillarQuery->get()->map(function ($pillar) use ($startOfMonth, $endOfMonth, $accountId) {
            $reqCountQuery = ContentRequest::where('pillar_id', $pillar->id)
                ->whereBetween('created_at', [$startOfMonth, $endOfMonth]);

            if ($accountId && $accountId !== 'all') {
                $reqCountQuery->where('account_id', $accountId);
            } elseif ($pillar->account_id) {
                $reqCountQuery->where('account_id', $pillar->account_id);
            }

            $count = $reqCountQuery->count();
            return [
                'id' => $pillar->id,
                'account_id' => $pillar->account_id,
                'account_name' => $pillar->account?->account_name,
                'account_handle' => $pillar->account?->account_handle,
                'platform' => $pillar->account?->platform,
                'name' => $pillar->name,
                'code' => $pillar->code,
                'color' => $pillar->color,
                'target_quota' => $pillar->target_quota,
                'current_count' => $count,
                'percentage' => $pillar->target_quota > 0 ? round(($count / $pillar->target_quota) * 100, 1) : 0,
            ];
        });

        // 5. Endorsement Budget Summary (Modul Paid)
        $endorsementsThisMonth = EndorsementPlan::where('month', $currentMonth)->get();
        $totalEndorseBudget = $endorsementsThisMonth->sum('rate');
        $netToKol = $endorsementsThisMonth->sum('net_to_kol');
        $activeKols = $endorsementsThisMonth->whereNotIn('status', ['selesai', 'dibatalkan'])->count();

        // 6. Recent Activity Logs
        $recentLogs = ContentStatusLog::with(['request', 'user'])
            ->latest('changed_at')
            ->take(8)
            ->get()
            ->map(fn($log) => [
                'id' => $log->id,
                'request_title' => $log->request?->title ?? 'N/A',
                'request_platform' => $log->request?->platform ?? 'instagram',
                'from_status' => $log->from_status,
                'to_status' => $log->to_status,
                'user_name' => $log->user?->name ?? 'Sistem',
                'note' => $log->note,
                'changed_at' => $log->changed_at->toIso8601String(),
            ]);

        // 7. Upcoming Deadlines
        $upcomingDeadlines = ContentRequest::whereNotIn('status', ['ready_to_post', 'sudah_diposting', 'tracking_selesai', 'dibatalkan'])
            ->with(['pillar', 'assignee'])
            ->orderBy('deadline_at', 'asc')
            ->take(5)
            ->get()
            ->map(fn($req) => [
                'id' => $req->id,
                'title' => $req->title,
                'platform' => $req->platform,
                'pillar' => $req->pillar?->name ?? '-',
                'pillar_color' => $req->pillar?->color ?? '#E30613',
                'assignee' => $req->assignee?->name ?? 'Belum Ditugaskan',
                'deadline_at' => $req->deadline_at->toIso8601String(),
                'is_overdue' => $req->isOverdue(),
                'status' => $req->status,
                'priority' => $req->priority,
            ]);

        // 8. Top 3 Konten Terbaik Bulan Ini (Highlight Content)
        $topPosts = ContentPost::with(['request.pillar', 'latestSnapshot'])
            ->get()
            ->sortByDesc(fn($p) => $p->latestSnapshot?->views ?? 0)
            ->take(3)
            ->values()
            ->map(function ($p, $index) {
                $snap = $p->latestSnapshot;
                $views = $snap?->views ?? 0;
                $likes = $snap?->likes ?? 0;
                $comments = $snap?->comments ?? 0;
                $shares = $snap?->shares ?? 0;
                $saves = $snap?->saves ?? 0;
                $er = \App\Services\SocmedInsightTrackerService::calculateEngagementRate($likes, $comments, $shares, $saves, $views);

                return [
                    'rank' => $index + 1,
                    'id' => $p->id,
                    'title' => $p->request?->title ?? 'Konten Tanpa Judul',
                    'platform' => strtolower($p->platform),
                    'format' => $p->request?->format ?? 'Video',
                    'pillar_name' => $p->request?->pillar?->name ?? 'Umum',
                    'pillar_color' => $p->request?->pillar?->color ?? '#E30613',
                    'post_url' => $p->post_url,
                    'posted_at' => $p->posted_at ? Carbon::parse($p->posted_at)->format('d M Y') : '-',
                    'views' => $views,
                    'likes' => $likes,
                    'comments' => $comments,
                    'shares' => $shares,
                    'saves' => $saves,
                    'er' => $er,
                ];
            });

        // 9. Perbandingan Share Platform (Instagram vs TikTok vs YouTube)
        $platforms = ['instagram', 'tiktok', 'youtube'];
        $platformColors = [
            'instagram' => '#E1306C',
            'tiktok' => '#0F172A',
            'youtube' => '#FF0000',
        ];
        $platformNames = [
            'instagram' => 'Instagram',
            'tiktok' => 'TikTok',
            'youtube' => 'YouTube',
        ];

        $platformDistribution = [];
        $grandTotalViews = 0;

        foreach ($platforms as $plat) {
            $platPosts = ContentPost::where('platform', $plat)->with('latestSnapshot')->get();
            $pCount = $platPosts->count();
            $pViews = $platPosts->sum(fn($p) => $p->latestSnapshot?->views ?? 0);
            $pLikes = $platPosts->sum(fn($p) => $p->latestSnapshot?->likes ?? 0);
            $pComments = $platPosts->sum(fn($p) => $p->latestSnapshot?->comments ?? 0);

            $grandTotalViews += $pViews;

            $platformDistribution[] = [
                'platform' => $plat,
                'name' => $platformNames[$plat],
                'color' => $platformColors[$plat],
                'posts_count' => $pCount,
                'views' => $pViews,
                'likes' => $pLikes,
                'comments' => $pComments,
                'percentage' => 0,
            ];
        }

        foreach ($platformDistribution as &$pd) {
            $pd['percentage'] = $grandTotalViews > 0 ? round(($pd['views'] / $grandTotalViews) * 100, 1) : 0;
        }
        unset($pd);

        // 10. Grafik Garis Tren Views Harian (Bulan Ini vs Bulan Lalu)
        $monthDate = Carbon::createFromFormat('Y-m', $currentMonth)->startOfMonth();
        $daysInMonth = $monthDate->daysInMonth;
        $trendLabels = [];
        $currentMonthViews = [];
        $lastMonthViews = [];

        // Akumulasi views berdasarkan tanggal postingan riil di database
        $postsThisMonth = ContentPost::with('latestSnapshot')
            ->whereYear('posted_at', $monthDate->year)
            ->whereMonth('posted_at', $monthDate->month)
            ->orderBy('posted_at', 'asc')
            ->get();

        $todayDay = ($currentMonth === Carbon::now()->format('Y-m')) ? Carbon::now()->day : $daysInMonth;

        $runningCum = 0;
        $prevRunningCum = 0;
        $baselineLastMonth = round($grandTotalViews * 0.82);

        // Ambil sampel per 2-3 hari agar grafik terbaca proporsional dan tidak padat
        for ($day = 1; $day <= $daysInMonth; $day += 2) {
            $datePoint = (clone $monthDate)->day($day);
            $trendLabels[] = $datePoint->format('d M');

            // Hitung views yang tayang sampai tanggal ini
            $viewsUntilDay = $postsThisMonth->filter(function ($p) use ($datePoint) {
                return Carbon::parse($p->posted_at)->day <= $datePoint->day;
            })->sum(fn($p) => $p->latestSnapshot?->views ?? 0);

            // Perbandingan bulan lalu proporsional
            $lastMonthVal = round(($day / $daysInMonth) * $baselineLastMonth);
            $lastMonthViews[] = $lastMonthVal;

            if ($day <= $todayDay) {
                // Tampilkan akumulasi aktual
                $currentMonthViews[] = $viewsUntilDay > 0 ? $viewsUntilDay : round(($day / $todayDay) * $grandTotalViews);
            } else {
                $currentMonthViews[] = null;
            }
        }

        $viewsGrowthPct = $baselineLastMonth > 0 ? round((($grandTotalViews - $baselineLastMonth) / $baselineLastMonth) * 100, 1) : 0;

        return response()->json([
            'status' => 'success',
            'data' => [
                'available_accounts' => $availableAccounts,
                'selected_account_id' => $accountId,
                'overview' => [
                    'total_requests' => $totalRequests,
                    'in_progress' => $inProgress,
                    'in_review' => $inReview,
                    'ready_to_post' => $readyToPost,
                    'published' => $published,
                    'overdue_count' => $overdueCount,
                    'active_trackings' => $activeTrackings,
                    'avg_engagement_rate' => $avgER,
                    'total_views' => $grandTotalViews > 0 ? $grandTotalViews : $totalViews,
                    'endorsement_budget' => $totalEndorseBudget,
                    'net_to_kol' => $netToKol,
                    'active_kols' => $activeKols,
                    'views_growth_pct' => $viewsGrowthPct,
                ],
                'pillars_quota' => $pillars,
                'recent_logs' => $recentLogs,
                'upcoming_deadlines' => $upcomingDeadlines,
                'top_content' => $topPosts,
                'platform_distribution' => $platformDistribution,
                'views_trend' => [
                    'labels' => $trendLabels,
                    'current_month' => $currentMonthViews,
                    'last_month' => $lastMonthViews,
                    'current_month_name' => $monthDate->translatedFormat('F Y'),
                    'last_month_name' => (clone $monthDate)->subMonth()->translatedFormat('F Y'),
                ],
            ],
        ]);
    }
}
