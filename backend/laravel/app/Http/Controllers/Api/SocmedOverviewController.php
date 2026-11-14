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

        // 1. Total Content Requests by Status
        $totalRequests = ContentRequest::count();
        $inProgress = ContentRequest::whereIn('status', ['request_baru', 'proses'])->count();
        $inReview = ContentRequest::whereIn('status', ['selesai', 'revisi'])->count();
        $readyToPost = ContentRequest::where('status', 'ready_to_post')->count();
        $published = ContentRequest::whereIn('status', ['sudah_diposting', 'tracking_selesai'])->count();
        $overdueCount = ContentRequest::whereNotIn('status', ['ready_to_post', 'sudah_diposting', 'tracking_selesai', 'dibatalkan'])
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
        $pillars = ContentPillar::where('is_active', true)->get()->map(function ($pillar) use ($currentMonth) {
            $count = ContentRequest::where('pillar_id', $pillar->id)
                ->whereRaw("strftime('%Y-%m', created_at) = ?", [$currentMonth])
                ->count();
            return [
                'id' => $pillar->id,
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

        return response()->json([
            'status' => 'success',
            'data' => [
                'overview' => [
                    'total_requests' => $totalRequests,
                    'in_progress' => $inProgress,
                    'in_review' => $inReview,
                    'ready_to_post' => $readyToPost,
                    'published' => $published,
                    'overdue_count' => $overdueCount,
                    'active_trackings' => $activeTrackings,
                    'avg_engagement_rate' => $avgER,
                    'total_views' => $totalViews,
                    'endorsement_budget' => $totalEndorseBudget,
                    'net_to_kol' => $netToKol,
                    'active_kols' => $activeKols,
                ],
                'pillars_quota' => $pillars,
                'recent_logs' => $recentLogs,
                'upcoming_deadlines' => $upcomingDeadlines,
            ],
        ]);
    }
}
