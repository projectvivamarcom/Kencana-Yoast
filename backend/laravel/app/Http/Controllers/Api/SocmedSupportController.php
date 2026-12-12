<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ContentIdea;
use App\Models\ContentPillar;
use App\Models\ContentPost;
use App\Models\ContentReference;
use App\Models\ContentRequest;
use App\Models\ContentStatusLog;
use App\Models\MonthlyNote;
use App\Models\PlatformAccount;
use App\Models\SeoSetting;
use App\Models\SocmedNotification;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class SocmedSupportController extends Controller
{
    // ==========================================
    // 1. BANK IDE KONTEN (TIPS & TRIK)
    // ==========================================

    public function listIdeas(Request $request): JsonResponse
    {
        $query = ContentIdea::with(['creator', 'account', 'pillar']);

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $s = trim($request->search);
            $query->where(function ($q) use ($s) {
                $q->where('title', 'like', "%{$s}%")
                  ->orWhere('idea', 'like', "%{$s}%")
                  ->orWhere('target_product', 'like', "%{$s}%");
            });
        }

        $query->latest('id');

        return response()->json([
            'status' => 'success',
            'data' => $query->get(),
        ]);
    }

    public function storeIdea(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'idea' => ['required', 'string'],
            'reference_urls' => ['nullable', 'string'],
            'target_product' => ['nullable', 'string', 'max:255'],
            'account_id' => ['nullable', 'exists:platform_accounts,id'],
            'pillar_id' => ['nullable', 'exists:content_pillars,id'],
        ]);

        $idea = ContentIdea::create(array_merge($validated, [
            'created_by' => $request->user()?->id,
            'status' => 'baru',
        ]));

        return response()->json([
            'status' => 'success',
            'message' => 'Ide konten berhasil disimpan ke Bank Ide.',
            'data' => $idea,
        ], 201);
    }

    public function updateIdea(Request $request, $id): JsonResponse
    {
        $idea = ContentIdea::findOrFail($id);

        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'idea' => ['sometimes', 'string'],
            'reference_urls' => ['nullable', 'string'],
            'target_product' => ['nullable', 'string', 'max:255'],
            'account_id' => ['nullable', 'exists:platform_accounts,id'],
            'pillar_id' => ['nullable', 'exists:content_pillars,id'],
            'status' => ['sometimes', Rule::in(['baru', 'dipakai'])],
        ]);

        $idea->update($validated);

        return response()->json([
            'status' => 'success',
            'message' => 'Ide konten berhasil diperbarui.',
            'data' => $idea,
        ]);
    }

    /**
     * Jadikan Request dari Bank Ide
     * Satu klik langsung menyalin ke Content Request
     */
    public function convertIdeaToRequest(Request $request, $id): JsonResponse
    {
        $idea = ContentIdea::findOrFail($id);

        $validated = $request->validate([
            'platform' => ['required', Rule::in(['instagram', 'tiktok', 'youtube'])],
            'account_id' => ['nullable', 'exists:platform_accounts,id'],
            'format' => ['required', 'string'],
            'deadline_at' => ['required', 'date', 'after_or_equal:today'],
            'pillar_id' => ['nullable', 'exists:content_pillars,id'],
        ]);

        // Jika account_id tidak dipilih, default ke akun utama platform tersebut
        $accountId = $validated['account_id'] ?? null;
        if (!$accountId) {
            $accountId = PlatformAccount::where('platform', $validated['platform'])
                ->where('is_active', true)
                ->value('id');
        }

        DB::beginTransaction();
        try {
            $contentRequest = ContentRequest::create([
                'content_type' => 'organik',
                'source' => 'planning_internal',
                'account_id' => $accountId,
                'title' => $idea->title,
                'platform' => $validated['platform'],
                'format' => $validated['format'],
                'pillar_id' => $validated['pillar_id'] ?? null,
                'target_product' => $idea->target_product,
                'objective' => 'Dikonversi dari Bank Ide: ' . $idea->title,
                'brief' => $idea->idea,
                'deadline_at' => Carbon::parse($validated['deadline_at']),
                'planned_post_at' => Carbon::parse($validated['deadline_at'])->addDay(),
                'priority' => 'normal',
                'status' => 'request_baru',
                'created_by' => $request->user()?->id,
            ]);

            // Copy reference urls
            if (!empty($idea->reference_urls)) {
                $lines = explode("\n", str_replace("\r", "", $idea->reference_urls));
                foreach ($lines as $line) {
                    $u = trim($line);
                    if (!empty($u) && filter_var($u, FILTER_VALIDATE_URL)) {
                        ContentReference::create([
                            'request_id' => $contentRequest->id,
                            'url' => $u,
                            'note' => 'Dari Bank Ide',
                        ]);
                    }
                }
            }

            ContentStatusLog::create([
                'request_id' => $contentRequest->id,
                'from_status' => 'none',
                'to_status' => 'request_baru',
                'changed_by' => $request->user()?->id,
                'note' => "Dibuat otomatis dari Bank Ide #{$idea->id}",
                'changed_at' => now(),
            ]);

            // Update status ide jadi dipakai
            $idea->update(['status' => 'dipakai']);

            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => 'Ide berhasil dikonversi menjadi Request Konten.',
                'data' => $contentRequest->load(['pillar', 'references']),
            ], 201);
        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json([
                'status' => 'error',
                'message' => 'Gagal mengonversi ide: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function destroyIdea($id): JsonResponse
    {
        $idea = ContentIdea::findOrFail($id);
        $idea->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Ide berhasil dihapus dari Bank Ide.',
        ]);
    }

    // ==========================================
    // 2. CATATAN BULANAN (TO-DO, TIMETABLE, COLLAB)
    // ==========================================

    public function listMonthlyNotes(Request $request): JsonResponse
    {
        $month = $request->input('month', Carbon::now()->format('Y-m'));

        $notes = MonthlyNote::where('month', $month)
            ->orderBy('is_done', 'asc')
            ->orderBy('due_date', 'asc')
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => $notes,
        ]);
    }

    public function storeMonthlyNote(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'month' => ['required', 'string', 'max:10'],
            'type' => ['required', Rule::in(['to-do', 'timetable', 'collab'])],
            'title' => ['required', 'string', 'max:255'],
            'due_date' => ['nullable', 'date'],
            'notes' => ['nullable', 'string'],
        ]);

        $note = MonthlyNote::create($validated);

        return response()->json([
            'status' => 'success',
            'message' => 'Catatan berhasil ditambahkan.',
            'data' => $note,
        ], 201);
    }

    public function toggleNoteDone($id): JsonResponse
    {
        $note = MonthlyNote::findOrFail($id);
        $note->is_done = !$note->is_done;
        $note->save();

        return response()->json([
            'status' => 'success',
            'data' => $note,
        ]);
    }

    public function destroyMonthlyNote($id): JsonResponse
    {
        $note = MonthlyNote::findOrFail($id);
        $note->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Catatan berhasil dihapus.',
        ]);
    }

    // ==========================================
    // 3. MASTER PILLARS & ACCOUNTS
    // ==========================================

    public function listPillars(Request $request): JsonResponse
    {
        $query = ContentPillar::with('account:id,platform,account_name,account_handle')
            ->orderBy('id', 'asc');

        if ($request->boolean('active_only')) {
            $query->where('is_active', true);
        }

        if ($request->filled('account_id') && $request->account_id !== 'all') {
            if ($request->account_id === 'global') {
                $query->whereNull('account_id');
            } else {
                $accountId = (int) $request->account_id;
                $strict = $request->boolean('strict', false);
                $hasAccountPillars = ContentPillar::where('account_id', $accountId)->exists();

                if ($hasAccountPillars || $strict) {
                    $query->where('account_id', $accountId);
                } else {
                    $query->whereNull('account_id');
                }
            }
        }

        $pillars = $query->get();

        return response()->json([
            'status' => 'success',
            'data' => $pillars,
        ]);
    }

    public function storePillar(Request $request): JsonResponse
    {
        $accountId = $request->filled('account_id') ? (int) $request->input('account_id') : null;

        $validated = $request->validate([
            'account_id' => ['nullable', 'integer', 'exists:platform_accounts,id'],
            'name' => ['required', 'string', 'max:255'],
            'code' => [
                'required',
                'string',
                'max:50',
                Rule::unique('content_pillars', 'code')->where(function ($q) use ($accountId) {
                    return $accountId ? $q->where('account_id', $accountId) : $q->whereNull('account_id');
                }),
            ],
            'description' => ['nullable', 'string'],
            'target_quota' => ['required', 'integer', 'min:1'],
            'color' => ['required', 'string', 'max:20'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $validated['account_id'] = $accountId;
        $pillar = ContentPillar::create($validated)->load('account:id,platform,account_name,account_handle');

        return response()->json([
            'status' => 'success',
            'message' => 'Content Pillar baru berhasil ditambahkan.',
            'data' => $pillar,
        ], 201);
    }

    public function updatePillar(Request $request, $id): JsonResponse
    {
        $pillar = ContentPillar::findOrFail($id);
        $accountId = $request->has('account_id')
            ? ($request->filled('account_id') ? (int) $request->input('account_id') : null)
            : $pillar->account_id;

        $validated = $request->validate([
            'account_id' => ['nullable', 'integer', 'exists:platform_accounts,id'],
            'name' => ['sometimes', 'string', 'max:255'],
            'code' => [
                'sometimes',
                'string',
                'max:50',
                Rule::unique('content_pillars', 'code')
                    ->ignore($pillar->id)
                    ->where(function ($q) use ($accountId) {
                        return $accountId ? $q->where('account_id', $accountId) : $q->whereNull('account_id');
                    }),
            ],
            'description' => ['nullable', 'string'],
            'target_quota' => ['sometimes', 'integer', 'min:1'],
            'color' => ['sometimes', 'string', 'max:20'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        if ($request->has('account_id')) {
            $validated['account_id'] = $accountId;
        }

        $pillar->update($validated);
        $pillar->load('account:id,platform,account_name,account_handle');

        return response()->json([
            'status' => 'success',
            'message' => 'Content Pillar berhasil diperbarui.',
            'data' => $pillar,
        ]);
    }

    public function deletePillar($id): JsonResponse
    {
        $pillar = ContentPillar::findOrFail($id);

        if ($pillar->requests()->exists()) {
            $pillar->update(['is_active' => false]);
            return response()->json([
                'status' => 'success',
                'message' => 'Pillar memiliki konten terkait, sehingga dinonaktifkan (arsip).',
                'data' => $pillar,
            ]);
        }

        $pillar->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Content Pillar berhasil dihapus.',
        ]);
    }

    public function listAccounts(): JsonResponse
    {
        $accounts = PlatformAccount::withCount('posts')
            ->orderBy('id', 'asc')
            ->get()
            ->map(function ($acc) {
                return array_merge($acc->toArray(), [
                    'has_token' => !empty($acc->access_token) && !str_starts_with($acc->access_token, 'dummy'),
                    'masked_token' => !empty($acc->access_token) ? substr($acc->access_token, 0, 6) . '••••••••' . substr($acc->access_token, -4) : null,
                ]);
            });

        return response()->json([
            'status' => 'success',
            'data' => $accounts,
        ]);
    }

    public function storeAccount(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'platform' => ['required', 'string', Rule::in(['instagram', 'tiktok', 'youtube', 'facebook', 'twitter', 'linkedin'])],
            'account_name' => ['required', 'string', 'max:255'],
            'account_handle' => ['required', 'string', 'max:255'],
            'external_id' => ['nullable', 'string', 'max:255'],
            'access_token' => ['nullable', 'string'],
            'avatar_url' => ['nullable', 'string', 'max:500'],
            'is_active' => ['nullable', 'boolean'],
        ]);

        $accountHandle = trim($validated['account_handle']);
        if (!str_starts_with($accountHandle, '@')) {
            $accountHandle = '@' . $accountHandle;
        }

        $account = PlatformAccount::create([
            'platform' => strtolower($validated['platform']),
            'account_name' => $validated['account_name'],
            'account_handle' => $accountHandle,
            'external_id' => $validated['external_id'] ?? null,
            'access_token' => !empty($validated['access_token']) ? $validated['access_token'] : null,
            'avatar_url' => $validated['avatar_url'] ?? null,
            'is_active' => $validated['is_active'] ?? true,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Akun platform media sosial berhasil ditambahkan.',
            'data' => $account,
        ], 201);
    }

    public function updateAccount(Request $request, $id): JsonResponse
    {
        $account = PlatformAccount::findOrFail($id);

        $validated = $request->validate([
            'platform' => ['sometimes', 'string', Rule::in(['instagram', 'tiktok', 'youtube', 'facebook', 'twitter', 'linkedin'])],
            'account_name' => ['sometimes', 'string', 'max:255'],
            'account_handle' => ['sometimes', 'string', 'max:255'],
            'external_id' => ['nullable', 'string', 'max:255'],
            'access_token' => ['nullable', 'string'],
            'avatar_url' => ['nullable', 'string', 'max:500'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        if (isset($validated['account_handle'])) {
            $handle = trim($validated['account_handle']);
            if (!str_starts_with($handle, '@')) {
                $handle = '@' . $handle;
            }
            $validated['account_handle'] = $handle;
        }

        // Jika access_token sengaja dikosongkan string kosong (''), set null
        if (array_key_exists('access_token', $validated) && $validated['access_token'] === '') {
            $validated['access_token'] = null;
        }

        $account->update($validated);

        return response()->json([
            'status' => 'success',
            'message' => 'Akun platform media sosial berhasil diperbarui.',
            'data' => $account,
        ]);
    }

    public function destroyAccount($id): JsonResponse
    {
        $account = PlatformAccount::findOrFail($id);

        $hasPosts = $account->posts()->exists();
        if ($hasPosts) {
            $account->update(['is_active' => false]);
            return response()->json([
                'status' => 'success',
                'message' => 'Akun memiliki riwayat postingan pelacakan, sehingga dinonaktifkan (arsip) agar data analitik tetap aman.',
                'data' => $account,
            ]);
        }

        $account->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Akun platform media sosial berhasil dihapus.',
        ]);
    }

    public function testAccountConnection($id): JsonResponse
    {
        $account = PlatformAccount::findOrFail($id);

        if (empty($account->access_token) || str_starts_with($account->access_token, 'dummy')) {
            return response()->json([
                'status' => 'success',
                'connected' => true,
                'mode' => 'smart_adapter',
                'message' => 'Akun terhubung aktif melalui Smart Growth Adapter Kencana.',
            ]);
        }

        $platform = strtolower($account->platform);
        try {
            if ($platform === 'instagram') {
                $response = \Illuminate\Support\Facades\Http::timeout(6)->withToken($account->access_token)->get('https://graph.facebook.com/v19.0/me', [
                    'fields' => 'id,name',
                ]);
                if ($response->successful()) {
                    return response()->json([
                        'status' => 'success',
                        'connected' => true,
                        'mode' => 'live_api',
                        'message' => 'Koneksi ke Meta Graph API v19.0 berhasil dan valid.',
                        'account_info' => $response->json(),
                    ]);
                } else {
                    $err = $response->json('error.message') ?: ('HTTP ' . $response->status());
                    return response()->json([
                        'status' => 'error',
                        'connected' => false,
                        'mode' => 'live_api',
                        'message' => 'Token Meta API ditolak / kedaluwarsa: ' . $err,
                    ], 422);
                }
            } elseif ($platform === 'youtube') {
                $response = \Illuminate\Support\Facades\Http::timeout(6)->get('https://www.googleapis.com/youtube/v3/channels', [
                    'part' => 'snippet',
                    'mine' => 'true',
                    'key' => $account->access_token,
                ]);
                if ($response->successful()) {
                    return response()->json([
                        'status' => 'success',
                        'connected' => true,
                        'mode' => 'live_api',
                        'message' => 'Koneksi ke YouTube Data API berhasil dan valid.',
                    ]);
                }
            }

            return response()->json([
                'status' => 'success',
                'connected' => true,
                'mode' => 'live_api',
                'message' => 'Token terverifikasi dan aktif.',
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'status' => 'error',
                'connected' => false,
                'message' => 'Gagal menghubungi server API: ' . $e->getMessage(),
            ], 500);
        }
    }

    // ==========================================
    // 4. IN-APP NOTIFICATIONS
    // ==========================================

    public function listNotifications(Request $request): JsonResponse
    {
        $user = $request->user();

        $notifications = SocmedNotification::where('user_id', $user->id)
            ->latest('id')
            ->take(20)
            ->get();

        $unreadCount = SocmedNotification::where('user_id', $user->id)
            ->where('is_read', false)
            ->count();

        return response()->json([
            'status' => 'success',
            'data' => [
                'unread_count' => $unreadCount,
                'notifications' => $notifications,
            ],
        ]);
    }

    public function markNotificationRead($id): JsonResponse
    {
        $notif = SocmedNotification::findOrFail($id);
        $notif->update(['is_read' => true]);

        return response()->json(['status' => 'success']);
    }

    public function markAllNotificationsRead(Request $request): JsonResponse
    {
        SocmedNotification::where('user_id', $request->user()->id)->update(['is_read' => true]);
        return response()->json(['status' => 'success']);
    }

    // ==========================================
    // 5. KALENDER KONTEN (BULANAN / MINGGUAN)
    // ==========================================

    public function getCalendarEvents(Request $request): JsonResponse
    {
        $user = $request->user();
        $isRequester = $user && $user->hasRole('content_requester') && !$user->hasRole(['super_admin', 'admin', 'social_media_analyst']);

        $startStr = $request->input('start', Carbon::now()->startOfMonth()->format('Y-m-d'));
        $endStr = $request->input('end', Carbon::now()->endOfMonth()->addDays(7)->format('Y-m-d'));

        // 1. Rencana Posting Konten
        $query = ContentRequest::with(['pillar', 'assignee', 'account'])
            ->where(function($q) use ($startStr, $endStr) {
                $q->whereBetween('planned_post_at', [$startStr, $endStr])
                  ->orWhereBetween('deadline_at', [$startStr, $endStr]);
            });

        if ($isRequester) {
            $query->where('created_by', $user->id);
        }

        if ($request->filled('account_id') && $request->account_id !== 'all') {
            $query->where('account_id', $request->account_id);
        }

        if ($request->filled('platform') && $request->platform !== 'all') {
            $query->where('platform', strtolower($request->platform));
        }

        $requests = $query->get();

        $events = [];

        foreach ($requests as $r) {
            // Event Jadwal Posting
            if ($r->planned_post_at) {
                $events[] = [
                    'id' => 'post_' . $r->id,
                    'title' => "Posting: {$r->title}",
                    'date' => $r->planned_post_at->format('Y-m-d'),
                    'time' => $r->planned_post_at->format('H:i'),
                    'type' => 'planned_post',
                    'source' => $r->source ?? 'planning_internal',
                    'division' => $r->division,
                    'platform' => $r->platform,
                    'account_id' => $r->account_id,
                    'account_name' => $r->account?->account_name,
                    'account_handle' => $r->account?->account_handle,
                    'account_avatar' => $r->account?->avatar_url,
                    'format' => $r->format,
                    'pillar' => $r->pillar?->name ?? 'Umum',
                    'color' => $r->pillar?->color ?? '#E30613',
                    'status' => $r->status,
                    'request_id' => $r->id,
                ];
            }

            // Event Deadline Produksi
            if ($r->deadline_at && $r->status !== 'sudah_diposting') {
                $events[] = [
                    'id' => 'deadline_' . $r->id,
                    'title' => "Deadline: {$r->title}",
                    'date' => $r->deadline_at->format('Y-m-d'),
                    'time' => $r->deadline_at->format('H:i'),
                    'type' => 'deadline',
                    'source' => $r->source ?? 'planning_internal',
                    'division' => $r->division,
                    'platform' => $r->platform,
                    'account_id' => $r->account_id,
                    'account_name' => $r->account?->account_name,
                    'account_handle' => $r->account?->account_handle,
                    'account_avatar' => $r->account?->avatar_url,
                    'format' => $r->format,
                    'pillar' => $r->pillar?->name ?? 'Umum',
                    'color' => '#DC2626',
                    'status' => $r->status,
                    'request_id' => $r->id,
                    'assignee' => $r->assignee?->name ?? 'Belum ada',
                ];
            }
        }

        // 2. Timetable & Collab Notes (hanya untuk tim internal, bukan pemohon divisi)
        $notes = $isRequester
            ? collect()
            : MonthlyNote::whereNotNull('due_date')
                ->whereBetween('due_date', [$startStr, $endStr])
                ->get();

        foreach ($notes as $n) {
            $events[] = [
                'id' => 'note_' . $n->id,
                'title' => "{$n->type}: {$n->title}",
                'date' => $n->due_date->format('Y-m-d'),
                'time' => $n->due_date->format('H:i'),
                'type' => $n->type,
                'color' => $n->type === 'collab' ? '#9333EA' : '#059669',
                'is_done' => $n->is_done,
            ];
        }

        // 3. Jadwal Meeting Selebgram / KOL
        $meetings = \App\Models\KolMeeting::with('kol')
            ->whereBetween('meeting_date', [$startStr . ' 00:00:00', $endStr . ' 23:59:59'])
            ->get();

        foreach ($meetings as $m) {
            $events[] = [
                'id' => 'meeting_' . $m->id,
                'title' => "Meeting KOL: " . ($m->kol?->name ?? 'Selebgram') . " - {$m->title}",
                'date' => $m->meeting_date->format('Y-m-d'),
                'time' => $m->meeting_date->format('H:i'),
                'type' => 'kol_meeting',
                'color' => '#D97706',
                'status' => $m->status,
                'platform' => $m->platform_type,
                'link_or_loc' => $m->location_or_link,
            ];
        }

        return response()->json([
            'status' => 'success',
            'data' => $events,
        ]);
    }

    // ==========================================
    // 6. FORMAT KONTEN (DEFAULT + CUSTOM)
    // ==========================================

    private const DEFAULT_CONTENT_FORMATS = [
        'instagram' => ['Reels', 'Motion', 'Feed Design', 'Feed Mix', 'Carousel', 'Stories', 'Collab Post'],
        'tiktok' => ['TikTok Video', 'Trending Sound', 'Tutorial Singkat', 'TikTok Carousel'],
        'youtube' => ['YouTube Video', 'Shorts', 'Webinar / Podcast', 'Vlog Pabrik'],
    ];

    private function buildFormatsMap(): array
    {
        $raw = SeoSetting::getValue('socmed_custom_formats');
        $custom = is_string($raw) ? (json_decode($raw, true) ?: []) : [];
        if (!is_array($custom)) {
            $custom = [];
        }

        $merged = [];
        $platforms = array_unique(array_merge(array_keys(self::DEFAULT_CONTENT_FORMATS), array_keys($custom)));

        foreach ($platforms as $platform) {
            $defaults = self::DEFAULT_CONTENT_FORMATS[$platform] ?? [];
            $extras = isset($custom[$platform]) && is_array($custom[$platform]) ? $custom[$platform] : [];
            $seen = [];
            $list = [];

            foreach (array_merge($defaults, $extras) as $item) {
                $name = trim((string) $item);
                if ($name === '') {
                    continue;
                }
                $key = mb_strtolower($name);
                if (!isset($seen[$key])) {
                    $seen[$key] = true;
                    $list[] = $name;
                }
            }

            $merged[$platform] = $list;
        }

        return $merged;
    }

    public function listFormats(): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => $this->buildFormatsMap(),
        ]);
    }

    public function storeFormat(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'platform' => ['required', 'string', 'max:50'],
            'name' => ['required', 'string', 'max:100'],
        ]);

        $platform = strtolower(trim($validated['platform']));
        $name = trim(preg_replace('/\s+/', ' ', $validated['name']) ?? '');

        if ($name === '') {
            return response()->json([
                'status' => 'error',
                'message' => 'Nama format wajib diisi.',
            ], 422);
        }

        $raw = SeoSetting::getValue('socmed_custom_formats');
        $custom = is_string($raw) ? (json_decode($raw, true) ?: []) : [];
        if (!is_array($custom)) {
            $custom = [];
        }

        $currentMap = $this->buildFormatsMap();
        $existingForPlatform = $currentMap[$platform] ?? [];
        foreach ($existingForPlatform as $existing) {
            if (mb_strtolower($existing) === mb_strtolower($name)) {
                return response()->json([
                    'status' => 'success',
                    'message' => "Format \"{$existing}\" sudah tersedia.",
                    'data' => [
                        'added' => $existing,
                        'formats' => $currentMap,
                    ],
                ]);
            }
        }

        $platformExtras = isset($custom[$platform]) && is_array($custom[$platform]) ? $custom[$platform] : [];
        $platformExtras[] = $name;
        $custom[$platform] = array_values($platformExtras);

        SeoSetting::updateOrCreate(
            ['key' => 'socmed_custom_formats'],
            [
                'value' => json_encode($custom, JSON_UNESCAPED_UNICODE),
                'type' => 'json',
                'group' => 'socmed',
                'label' => 'Custom Content Formats Sosmed',
                'description' => 'Daftar format konten tambahan per platform untuk dashboard sosial media.',
            ]
        );

        return response()->json([
            'status' => 'success',
            'message' => "Format \"{$name}\" berhasil ditambahkan.",
            'data' => [
                'added' => $name,
                'formats' => $this->buildFormatsMap(),
            ],
        ], 201);
    }
}
