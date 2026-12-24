<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ContentPost;
use App\Models\ContentRequest;
use App\Models\ContentStatusLog;
use App\Models\PostInsightSnapshot;
use App\Services\SocmedInsightTrackerService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ContentPostController extends Controller
{
    protected SocmedInsightTrackerService $trackerService;

    public function __construct(SocmedInsightTrackerService $trackerService)
    {
        $this->trackerService = $trackerService;
    }

    /**
     * List all published posts with tracking status & latest metrics
     */
    public function index(Request $request): JsonResponse
    {
        $query = ContentPost::with(['request.pillar', 'account', 'latestSnapshot']);

        if ($request->filled('platform') && $request->platform !== 'all') {
            $query->where('platform', strtolower($request->platform));
        }

        if ($request->filled('tracking_status') && $request->tracking_status !== 'all') {
            $query->where('tracking_status', $request->tracking_status);
        }

        if ($request->filled('account_id') && $request->account_id !== 'all') {
            $query->where('account_id', $request->account_id);
        }

        if ($request->filled('search')) {
            $s = trim($request->search);
            $query->where(function ($sub) use ($s) {
                $sub->whereHas('request', function ($q) use ($s) {
                    $q->where('title', 'like', "%{$s}%");
                })->orWhere('post_url', 'like', "%{$s}%");
            });
        }

        $query->orderBy('posted_at', 'desc');

        $perPage = min((int)$request->input('per_page', 15), 100);
        $posts = $query->paginate($perPage);

        // Append remaining time & calculated ER
        $posts->getCollection()->transform(function ($post) {
            $now = Carbon::now();
            $end = Carbon::parse($post->tracking_end_at);
            $remainingHours = max(0, $now->diffInHours($end, false));

            $snap = $post->latestSnapshot;
            $er = $snap ? SocmedInsightTrackerService::calculateEngagementRate(
                $snap->likes,
                $snap->comments,
                $snap->shares,
                $snap->saves,
                $snap->views
            ) : 0.0;

            return [
                'id' => $post->id,
                'request_id' => $post->request_id,
                'account_id' => $post->account_id,
                'title' => $post->request?->title ?? '-',
                'platform' => $post->platform,
                'format' => $post->request?->format ?? '-',
                'pillar' => $post->request?->pillar?->name ?? '-',
                'pillar_color' => $post->request?->pillar?->color ?? '#E30613',
                'account_name' => $post->account?->account_name ?? 'Akun Resmi',
                'account_handle' => $post->account?->account_handle ?? '@kencana.id',
                'post_url' => $post->post_url,
                'posted_at' => $post->posted_at->toIso8601String(),
                'tracking_start_at' => $post->tracking_start_at->toIso8601String(),
                'tracking_end_at' => $post->tracking_end_at->toIso8601String(),
                'tracking_status' => $post->tracking_status,
                'is_locked' => $post->is_locked,
                'remaining_hours' => $remainingHours,
                'is_active_tracking' => $now < $end && $post->tracking_status === 'active',
                'views' => $snap?->views ?? 0,
                'reach' => $snap?->reach ?? 0,
                'likes' => $snap?->likes ?? 0,
                'comments' => $snap?->comments ?? 0,
                'shares' => $snap?->shares ?? 0,
                'saves' => $snap?->saves ?? 0,
                'engagement_rate' => $er,
            ];
        });

        $accounts = \App\Models\PlatformAccount::where('is_active', true)
            ->get(['id', 'platform', 'account_name', 'account_handle']);

        return response()->json([
            'status' => 'success',
            'data' => $posts,
            'available_accounts' => $accounts,
        ]);
    }

    /**
     * Tandai Konten Sudah Diposting (Analyst Only)
     * Hanya konten berstatus Ready to Post yang dapat diposting.
     */
    public function markAsPosted(Request $request, $requestId): JsonResponse
    {
        $contentRequest = ContentRequest::findOrFail($requestId);

        if (!in_array($contentRequest->status, ['ready_to_post', 'sudah_diposting'])) {
            return response()->json([
                'status' => 'error',
                'message' => 'Hanya konten berstatus "Ready to Post" atau "Sudah Diposting" yang dapat diisi link postingannya.',
            ], 422);
        }

        $validated = $request->validate([
            'account_id' => ['required', 'exists:platform_accounts,id'],
            'post_url' => ['required', 'url'],
            'external_post_id' => ['nullable', 'string', 'max:255'],
            'posted_at' => ['required', 'date'],
        ]);

        $postedAtUtc = Carbon::parse($validated['posted_at'])->utc();
        $trackingEndUtc = (clone $postedAtUtc)->addDays(7);

        DB::beginTransaction();
        try {
            // Update request status
            $contentRequest->update([
                'status' => 'sudah_diposting',
                'planned_post_at' => $postedAtUtc,
            ]);

            // Create or update post record
            $post = ContentPost::updateOrCreate(
                ['request_id' => $contentRequest->id],
                [
                    'account_id' => $validated['account_id'],
                    'platform' => $contentRequest->platform,
                    'post_url' => $validated['post_url'],
                    'external_post_id' => $validated['external_post_id'] ?? null,
                    'posted_at' => $postedAtUtc,
                    'tracking_start_at' => $postedAtUtc,
                    'tracking_end_at' => $trackingEndUtc,
                    'tracking_status' => 'active',
                    'is_locked' => false,
                ]
            );

            // Log status transition
            ContentStatusLog::create([
                'request_id' => $contentRequest->id,
                'from_status' => 'ready_to_post',
                'to_status' => 'sudah_diposting',
                'changed_by' => $request->user()?->id,
                'note' => "Konten telah diposting ke {$validated['post_url']}. Pelacakan insight 7 hari aktif hingga " . $trackingEndUtc->setTimezone('Asia/Jakarta')->format('d M Y H:i') . " WIB.",
                'changed_at' => now(),
            ]);

            // Ambil snapshot awal
            $this->trackerService->captureSnapshot($post, false);

            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => 'Konten berhasil ditandai sudah diposting dan tracking insight 7 hari dimulai!',
                'data' => [
                    'post_id' => $post->id,
                    'tracking_start_wib' => $postedAtUtc->setTimezone('Asia/Jakarta')->format('d M Y H:i'),
                    'tracking_end_wib' => $trackingEndUtc->setTimezone('Asia/Jakarta')->format('d M Y H:i'),
                    'tracking_status' => 'active',
                ],
            ]);
        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json([
                'status' => 'error',
                'message' => 'Gagal menandai posting: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Update tanggal posting (posted_at) dan/atau post_url pada ContentPost
     * Menghitung ulang jendela tracking 7 hari berdasarkan posted_at yang baru.
     */
    public function updatePost(Request $request, $id): JsonResponse
    {
        $post = ContentPost::with('request')->findOrFail($id);

        $validated = $request->validate([
            'posted_at' => ['required', 'date'],
            'post_url' => ['sometimes', 'required', 'url'],
        ]);

        $postedAtUtc = Carbon::parse($validated['posted_at'])->utc();
        $trackingEndUtc = (clone $postedAtUtc)->addDays(7);
        $now = Carbon::now('UTC');

        $isStillActive = $now->lt($trackingEndUtc);

        DB::beginTransaction();
        try {
            $updateData = [
                'posted_at' => $postedAtUtc,
                'tracking_start_at' => $postedAtUtc,
                'tracking_end_at' => $trackingEndUtc,
                'tracking_status' => $isStillActive ? 'active' : 'completed',
                'is_locked' => !$isStillActive,
            ];

            if (isset($validated['post_url'])) {
                $updateData['post_url'] = $validated['post_url'];
            }

            $post->update($updateData);

            if ($post->request) {
                $post->request->update([
                    'planned_post_at' => $postedAtUtc,
                    'status' => $isStillActive ? 'sudah_diposting' : 'tracking_selesai',
                ]);

                ContentStatusLog::create([
                    'request_id' => $post->request->id,
                    'from_status' => $post->request->status,
                    'to_status' => $isStillActive ? 'sudah_diposting' : 'tracking_selesai',
                    'changed_by' => $request->user()?->id,
                    'note' => "Tanggal posting diperbarui ke " . $postedAtUtc->setTimezone('Asia/Jakarta')->format('d M Y H:i') . " WIB. Tracking 7 hari hingga " . $trackingEndUtc->setTimezone('Asia/Jakarta')->format('d M Y H:i') . " WIB.",
                    'changed_at' => now(),
                ]);
            }

            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => 'Tanggal posting berhasil diperbarui dan jendela tracking 7 hari telah disesuaikan.',
                'data' => [
                    'post_id' => $post->id,
                    'posted_at' => $post->posted_at->toIso8601String(),
                    'tracking_start_at' => $post->tracking_start_at->toIso8601String(),
                    'tracking_end_at' => $post->tracking_end_at->toIso8601String(),
                    'tracking_status' => $post->tracking_status,
                    'is_locked' => $post->is_locked,
                ],
            ]);
        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json([
                'status' => 'error',
                'message' => 'Gagal memperbarui tanggal posting: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Detail Dashboard Insight Per Post
     * Termasuk: Kartu ringkasan, Grafik pertumbuhan, Benchmark pillar/format, Status tracking
     */
    public function getInsight($id): JsonResponse
    {
        $post = ContentPost::with(['request.pillar', 'account', 'snapshots'])->findOrFail($id);

        $snapshots = $post->snapshots->map(function ($snap) {
            $er = SocmedInsightTrackerService::calculateEngagementRate(
                $snap->likes,
                $snap->comments,
                $snap->shares,
                $snap->saves,
                $snap->views
            );

            return [
                'id' => $snap->id,
                'captured_at' => $snap->captured_at->toIso8601String(),
                'captured_at_wib' => $snap->captured_at->setTimezone('Asia/Jakarta')->format('d M H:i'),
                'views' => $snap->views,
                'reach' => $snap->reach,
                'likes' => $snap->likes,
                'comments' => $snap->comments,
                'shares' => $snap->shares,
                'saves' => $snap->saves,
                'watch_time' => $snap->watch_time,
                'engagement_rate' => $er,
                'extra' => $snap->extra_json,
                'is_final' => $snap->is_final,
            ];
        });

        $latestSnap = $snapshots->last();
        $firstSnap = $snapshots->first();

        // Hitung Benchmark Rata-rata Konten Sejenis (Pillar & Platform yang sama)
        $pillarId = $post->request?->pillar_id;
        $platform = $post->platform;

        $similarPosts = ContentPost::where('platform', $platform)
            ->where('id', '!=', $post->id)
            ->whereHas('request', fn($q) => $q->where('pillar_id', $pillarId))
            ->with('latestSnapshot')
            ->get();

        $similarAvgViews = $similarPosts->avg(fn($p) => $p->latestSnapshot?->views ?? 0) ?: 1;
        $similarAvgLikes = $similarPosts->avg(fn($p) => $p->latestSnapshot?->likes ?? 0) ?: 0;
        $similarAvgComments = $similarPosts->avg(fn($p) => $p->latestSnapshot?->comments ?? 0) ?: 0;
        $similarAvgShares = $similarPosts->avg(fn($p) => $p->latestSnapshot?->shares ?? 0) ?: 0;
        $similarAvgSaves = $similarPosts->avg(fn($p) => $p->latestSnapshot?->saves ?? 0) ?: 0;
        $similarAvgER = SocmedInsightTrackerService::calculateEngagementRate(
            (int)$similarAvgLikes,
            (int)$similarAvgComments,
            (int)$similarAvgShares,
            (int)$similarAvgSaves,
            (int)$similarAvgViews
        );

        $now = Carbon::now();
        $trackingEnd = Carbon::parse($post->tracking_end_at);
        $remainingSeconds = max(0, $now->diffInSeconds($trackingEnd, false));
        $remainingHours = round($remainingSeconds / 3600, 1);

        $currentViews = $latestSnap ? $latestSnap['views'] : 0;
        $currentER = $latestSnap ? $latestSnap['engagement_rate'] : 0.0;

        $viewsComparisonPct = $similarAvgViews > 0 ? round((($currentViews - $similarAvgViews) / $similarAvgViews) * 100, 1) : 0;
        $erComparisonDiff = round($currentER - $similarAvgER, 2);

        return response()->json([
            'status' => 'success',
            'data' => [
                'post' => [
                    'id' => $post->id,
                    'request_id' => $post->request_id,
                    'account_id' => $post->account_id,
                    'account_name' => $post->account?->account_name ?? 'Akun Resmi',
                    'account_handle' => $post->account?->account_handle ?? '@kencana.id',
                    'title' => $post->request?->title,
                    'platform' => $post->platform,
                    'format' => $post->request?->format,
                    'pillar' => $post->request?->pillar?->name,
                    'pillar_color' => $post->request?->pillar?->color,
                    'post_url' => $post->post_url,
                    'posted_at_wib' => $post->posted_at->setTimezone('Asia/Jakarta')->format('d M Y H:i') . ' WIB',
                    'tracking_start_wib' => $post->tracking_start_at->setTimezone('Asia/Jakarta')->format('d M Y H:i') . ' WIB',
                    'tracking_end_wib' => $post->tracking_end_at->setTimezone('Asia/Jakarta')->format('d M Y H:i') . ' WIB',
                    'tracking_status' => $post->tracking_status,
                    'is_locked' => $post->is_locked,
                    'remaining_hours' => $remainingHours,
                    'is_active' => $now < $trackingEnd && $post->tracking_status === 'active',
                ],
                'summary' => [
                    'views' => $currentViews,
                    'reach' => $latestSnap ? $latestSnap['reach'] : 0,
                    'likes' => $latestSnap ? $latestSnap['likes'] : 0,
                    'comments' => $latestSnap ? $latestSnap['comments'] : 0,
                    'shares' => $latestSnap ? $latestSnap['shares'] : 0,
                    'saves' => $latestSnap ? $latestSnap['saves'] : 0,
                    'engagement_rate' => $currentER,
                    'watch_time' => $latestSnap ? $latestSnap['watch_time'] : 0,
                    'formula_note' => 'ER = (Likes + Komentar + Share + Save) / Views * 100%',
                ],
                'benchmark' => [
                    'similar_avg_views' => round($similarAvgViews),
                    'similar_avg_er' => $similarAvgER,
                    'views_comparison_pct' => $viewsComparisonPct,
                    'er_comparison_diff' => $erComparisonDiff,
                    'is_top_performer' => $viewsComparisonPct > 15 && $erComparisonDiff > 0,
                ],
                'timeline_snapshots' => $snapshots,
            ],
        ]);
    }

    /**
     * Trigger Pengambilan Snapshot Baru (Manual atau Scheduled)
     */
    public function triggerSnapshot($id): JsonResponse
    {
        $post = ContentPost::findOrFail($id);

        if ($post->is_locked) {
            return response()->json([
                'status' => 'error',
                'message' => 'Tracking untuk posting ini telah selesai 7x24 jam dan data telah dikunci.',
            ], 422);
        }

        $isFinal = now() >= $post->tracking_end_at;
        $snapshot = $this->trackerService->captureSnapshot($post, $isFinal);

        return response()->json([
            'status' => 'success',
            'message' => $isFinal 
                ? 'Snapshot FINAL 7 hari berhasil diambil dan data sekarang dikunci permanen.' 
                : 'Snapshot insight terbaru berhasil diperbarui.',
            'data' => $snapshot,
        ]);
    }
}
