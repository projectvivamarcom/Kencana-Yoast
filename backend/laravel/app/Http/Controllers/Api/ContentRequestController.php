<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ContentReference;
use App\Models\ContentRequest;
use App\Models\ContentStatusLog;
use App\Models\Role;
use App\Models\SocmedNotification;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class ContentRequestController extends Controller
{
    private function isRestrictedRequester(?User $user): bool
    {
        return (bool) ($user && $user->hasRole('content_requester') && !$user->hasRole(['super_admin', 'admin', 'social_media_analyst', 'content_writer']));
    }

    /**
     * List Content Requests with filters & pagination
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $isRequester = $this->isRestrictedRequester($user);

        $query = ContentRequest::with(['pillar', 'creator', 'assignee', 'delegate', 'account', 'references', 'post.latestSnapshot']);

        // Isolasi ketat per akun untuk Content Requester: hanya melihat request miliknya sendiri
        if ($isRequester) {
            $query->where('created_by', $user->id);
        } elseif ($user && !$user->hasRole(['super_admin', 'admin', 'social_media_analyst', 'content_writer', 'production_team'])) {
            // Divisi lain (misal HR): hanya melihat request dari divisinya sendiri
            if (!empty($user->division)) {
                $query->where('division', $user->division);
            } else {
                $query->where('created_by', $user->id);
            }
        } else {
            // Filter: Sumber (planning_internal / request_divisi)
            if ($request->filled('source') && $request->source !== 'all') {
                $query->where('source', $request->source);
            }

            // Filter: Divisi
            if ($request->filled('division') && $request->division !== 'all') {
                $query->where('division', $request->division);
            }

            // Filter: PIC (assigned_to)
            if ($request->filled('assigned_to') && $request->assigned_to !== 'all') {
                $query->where('assigned_to', $request->assigned_to);
            }

            // Filter: Belum Ada PIC
            if ($request->boolean('unassigned_only')) {
                $query->whereNull('assigned_to')
                      ->whereNotIn('status', ['ready_to_post', 'sudah_diposting', 'tracking_selesai', 'dibatalkan']);
            }

            // Filter: Tugas Saya (khusus PIC produksi / internal, termasuk yang didelegasikan ke saya)
            if ($request->boolean('assigned_to_me') && $user) {
                $query->where(function ($q) use ($user) {
                    $q->where('assigned_to', $user->id)
                      ->orWhere('delegated_to', $user->id);
                });
            }
        }

        // Filter: Hasil Produksi Siap Diambil
        if ($request->boolean('has_result')) {
            $query->where(function ($q) {
                $q->where(function ($sq) {
                    $sq->whereNotNull('result_link')->where('result_link', '!=', '');
                })->orWhere(function ($sq) {
                    $sq->whereNotNull('result_file_path')->where('result_file_path', '!=', '');
                });
            });
        }

        // Filter: Tipe (organik / paid)
        if ($request->filled('content_type') && $request->content_type !== 'all') {
            $query->where('content_type', $request->content_type);
        }

        // Filter: Account ID (Multi-Akun)
        if ($request->filled('account_id') && $request->account_id !== 'all') {
            $query->where('account_id', $request->account_id);
        }

        // Filter: Platform
        if ($request->filled('platform') && $request->platform !== 'all') {
            $query->where('platform', strtolower($request->platform));
        }

        // Filter: Pillar
        if ($request->filled('pillar_id') && $request->pillar_id !== 'all') {
            $query->where('pillar_id', $request->pillar_id);
        }

        // Filter: Status
        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        // Filter: Priority
        if ($request->filled('priority') && $request->priority !== 'all') {
            $query->where('priority', $request->priority);
        }

        // Filter: Overdue
        if ($request->boolean('overdue_only')) {
            $query->whereNotIn('status', ['ready_to_post', 'sudah_diposting', 'tracking_selesai', 'dibatalkan'])
                  ->where('deadline_at', '<', now());
        }

        // Search: Title, brief, caption, target_product
        if ($request->filled('search')) {
            $s = trim($request->search);
            $query->where(function ($q) use ($s) {
                $q->where('title', 'like', "%{$s}%")
                  ->orWhere('brief', 'like', "%{$s}%")
                  ->orWhere('caption', 'like', "%{$s}%")
                  ->orWhere('target_product', 'like', "%{$s}%")
                  ->orWhere('objective', 'like', "%{$s}%")
                  ->orWhere('headline', 'like', "%{$s}%")
                  ->orWhere('format', 'like', "%{$s}%")
                  ->orWhere('division', 'like', "%{$s}%")
                  ->orWhereHas('assignee', fn ($a) => $a->where('name', 'like', "%{$s}%"));
                if (ctype_digit($s)) {
                    $q->orWhere('id', (int) $s);
                }
            });
        }

        // Sorting
        $sortBy = $request->input('sort_by', 'created_at');
        $allowedSorts = ['created_at', 'deadline_at', 'planned_post_at', 'priority', 'status'];
        if (!in_array($sortBy, $allowedSorts, true)) {
            $sortBy = 'created_at';
        }
        $sortOrder = strtolower($request->input('sort_order', 'desc')) === 'asc' ? 'asc' : 'desc';
        $query->orderBy($sortBy, $sortOrder);

        $perPage = min((int) $request->input('per_page', 15), 100);
        $requests = $query->paginate($perPage);

        return response()->json([
            'status' => 'success',
            'data' => $requests,
        ]);
    }

    /**
     * Store Content Request (Form 2-Tahap Organik & Request Divisi)
     */
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        $isRequester = $this->isRestrictedRequester($user);

        $validated = $request->validate([
            // Tahap 1
            'content_type' => ['required', Rule::in(['organik', 'paid'])],
            'source' => ['nullable', Rule::in(['planning_internal', 'request_divisi'])],
            'division' => ['nullable', 'string', 'max:100'],
            'platform' => ['required', Rule::in(['instagram', 'tiktok', 'youtube', 'linkedin'])],
            'account_id' => ['nullable', 'exists:platform_accounts,id'],
            'pillar_id' => ['nullable', 'exists:content_pillars,id'],

            // Tahap 2 (Organik)
            'title' => ['required', 'string', 'max:255'],
            'brief' => ['required', 'string'],
            'objective' => ['required', 'string'],
            'format' => ['required', 'string', 'max:100'],
            'references' => ['nullable', 'array'],
            'references.*' => ['nullable', 'url'],
            'deadline_at' => ['required', 'date', 'after_or_equal:today'],
            'planned_post_at' => ['nullable', 'date'],
            'priority' => ['nullable', Rule::in(['low', 'normal', 'high', 'urgent'])],
            'caption' => ['nullable', 'string'],
            'target_product' => ['nullable', 'string', 'max:255'],
            'assigned_to' => ['nullable', 'exists:users,id'],
            'result_link' => ['nullable', 'string'],
            'headline' => ['nullable', 'string', 'max:255'],
            'subheadline' => ['nullable', 'string', 'max:255'],
            'cover_ref_url' => ['nullable', 'string'],
        ]);

        if ($isRequester) {
            $validated['content_type'] = 'organik';
            $validated['source'] = 'request_divisi';
            $validated['division'] = $user?->division ?: ($validated['division'] ?? 'Umum');
            $validated['assigned_to'] = null;
        } else {
            $validated['source'] = $validated['source'] ?? (!empty($validated['division']) ? 'request_divisi' : 'planning_internal');
        }

        DB::beginTransaction();
        try {
            $contentRequest = ContentRequest::create([
                'content_type' => $validated['content_type'],
                'source' => $validated['source'],
                'division' => $validated['division'] ?? $user?->division ?? null,
                'platform' => $validated['platform'],
                'account_id' => $validated['account_id'] ?? null,
                'pillar_id' => $validated['pillar_id'] ?? null,
                'title' => $validated['title'],
                'brief' => $validated['brief'],
                'objective' => $validated['objective'],
                'format' => $validated['format'],
                'deadline_at' => Carbon::parse($validated['deadline_at']),
                'planned_post_at' => !empty($validated['planned_post_at']) ? Carbon::parse($validated['planned_post_at']) : null,
                'priority' => $validated['priority'] ?? 'normal',
                'status' => 'request_baru',
                'created_by' => $user?->id,
                'assigned_to' => $validated['assigned_to'] ?? null,
                'caption' => $validated['caption'] ?? null,
                'target_product' => $validated['target_product'] ?? null,
                'result_link' => $validated['result_link'] ?? null,
                'headline' => $validated['headline'] ?? null,
                'subheadline' => $validated['subheadline'] ?? null,
                'cover_ref_url' => $validated['cover_ref_url'] ?? null,
            ]);

            // Save multiple reference links
            if (!empty($validated['references'])) {
                foreach ($validated['references'] as $url) {
                    if (!empty($url)) {
                        ContentReference::create([
                            'request_id' => $contentRequest->id,
                            'url' => trim($url),
                        ]);
                    }
                }
            }

            // Log initial status
            ContentStatusLog::create([
                'request_id' => $contentRequest->id,
                'from_status' => 'none',
                'to_status' => 'request_baru',
                'changed_by' => $user?->id,
                'note' => 'Request konten baru berhasil diajukan',
                'changed_at' => now(),
            ]);

            // In-app Notification to PIC if assigned
            if (!empty($validated['assigned_to'])) {
                SocmedNotification::create([
                    'user_id' => $validated['assigned_to'],
                    'title' => 'Request Konten Baru Ditugaskan',
                    'message' => "Anda ditugaskan mengerjakan konten: {$contentRequest->title} (Deadline: {$contentRequest->deadline_at->format('d M Y')})",
                    'type' => 'info',
                    'link' => "/socmed/requests",
                ]);
            }

            // Notifikasi ke Social Media Analyst jika diajukan oleh pemohon divisi
            if ($isRequester) {
                $analysts = User::whereHas('roles', fn($q) => $q->where('name', 'social_media_analyst'))->get();
                $divName = $contentRequest->division ?: 'Divisi Pemohon';
                foreach ($analysts as $an) {
                    SocmedNotification::create([
                        'user_id' => $an->id,
                        'title' => "Pengajuan Konten Baru ({$divName})",
                        'message' => "{$user->name} ({$divName}) mengajukan konten baru: {$contentRequest->title} (Deadline: {$contentRequest->deadline_at->format('d M Y')})",
                        'type' => 'info',
                        'link' => "/socmed/requests",
                    ]);
                }
            }

            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => 'Request konten berhasil dibuat.',
                'data' => $contentRequest->load(['pillar', 'references', 'statusLogs', 'creator', 'assignee']),
            ], 201);
        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json([
                'status' => 'error',
                'message' => 'Gagal membuat request konten: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Show single request detail with all history & logs
     */
    public function show(Request $request, $id): JsonResponse
    {
        $user = $request->user();
        $isRequester = $this->isRestrictedRequester($user);

        $contentRequest = ContentRequest::with([
            'pillar',
            'creator',
            'assignee',
            'delegate',
            'delegations.fromUser:id,name',
            'delegations.toUser:id,name',
            'account',
            'references',
            'statusLogs.user',
            'post.latestSnapshot',
            'post.snapshots',
            'endorsementPlan.kol',
        ])->findOrFail($id);

        if ($isRequester && (int) $contentRequest->created_by !== (int) $user->id) {
            return response()->json([
                'status' => 'error',
                'message' => 'Anda tidak memiliki hak akses untuk melihat pengajuan milik akun lain.',
            ], 403);
        }

        return response()->json([
            'status' => 'success',
            'data' => $contentRequest,
        ]);
    }

    /**
     * Update Content Request
     */
    public function update(Request $request, $id): JsonResponse
    {
        $contentRequest = ContentRequest::findOrFail($id);
        $user = $request->user();
        $isRequester = $this->isRestrictedRequester($user);

        if ($isRequester) {
            if ((int) $contentRequest->created_by !== (int) $user->id) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Anda tidak memiliki akses mengubah pengajuan milik akun lain.',
                ], 403);
            }

            if (!in_array($contentRequest->status, ['request_baru', 'revisi'])) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Pengajuan yang sedang diproduksi atau sudah siap tayang tidak dapat diedit secara langsung.',
                ], 403);
            }
        }

        $validated = $request->validate([
            'content_type' => ['sometimes', Rule::in(['organik', 'paid'])],
            'source' => ['sometimes', Rule::in(['planning_internal', 'request_divisi'])],
            'division' => ['nullable', 'string', 'max:100'],
            'platform' => ['sometimes', Rule::in(['instagram', 'tiktok', 'youtube', 'linkedin'])],
            'account_id' => ['nullable', 'exists:platform_accounts,id'],
            'title' => ['sometimes', 'string', 'max:255'],
            'brief' => ['sometimes', 'string'],
            'objective' => ['sometimes', 'string'],
            'format' => ['sometimes', 'string', 'max:100'],
            'pillar_id' => ['nullable'],
            'priority' => ['sometimes', Rule::in(['low', 'normal', 'high', 'urgent'])],
            'status' => ['sometimes', Rule::in(['request_baru', 'proses', 'selesai', 'revisi', 'ready_to_post', 'sudah_diposting', 'tracking_selesai', 'dibatalkan'])],
            'deadline_at' => ['sometimes', 'date'],
            'planned_post_at' => ['nullable'],
            'caption' => ['nullable', 'string'],
            'target_product' => ['nullable', 'string', 'max:255'],
            'assigned_to' => ['nullable'],
            'result_link' => ['nullable', 'string'],
            'headline' => ['nullable', 'string', 'max:255'],
            'subheadline' => ['nullable', 'string', 'max:255'],
            'cover_ref_url' => ['nullable', 'string'],
            'references' => ['nullable', 'array'],
        ]);

        if ($isRequester) {
            unset($validated['source'], $validated['division'], $validated['assigned_to'], $validated['status'], $validated['content_type']);
        }

        if (array_key_exists('account_id', $validated)) {
            $validated['account_id'] = !empty($validated['account_id']) ? (int)$validated['account_id'] : null;
        }

        if (array_key_exists('pillar_id', $validated)) {
            $validated['pillar_id'] = !empty($validated['pillar_id']) ? $validated['pillar_id'] : null;
        }
        if (array_key_exists('assigned_to', $validated)) {
            $validated['assigned_to'] = !empty($validated['assigned_to']) ? $validated['assigned_to'] : null;
        }
        if (array_key_exists('planned_post_at', $validated)) {
            $validated['planned_post_at'] = !empty($validated['planned_post_at']) ? Carbon::parse($validated['planned_post_at']) : null;
        }
        if (array_key_exists('deadline_at', $validated) && !empty($validated['deadline_at'])) {
            $validated['deadline_at'] = Carbon::parse($validated['deadline_at']);
        }

        DB::beginTransaction();
        try {
            $oldStatus = $contentRequest->status;
            $newStatus = $validated['status'] ?? null;

            $contentRequest->update($validated);

            if ($newStatus && $newStatus !== $oldStatus) {
                ContentStatusLog::create([
                    'request_id' => $contentRequest->id,
                    'from_status' => $oldStatus,
                    'to_status' => $newStatus,
                    'changed_by' => $request->user()?->id,
                    'note' => 'Perubahan status via edit planning',
                    'changed_at' => now(),
                ]);
            }

            if ($request->has('references')) {
                $contentRequest->references()->delete();
                foreach ($request->input('references', []) as $url) {
                    if (!empty($url)) {
                        ContentReference::create([
                            'request_id' => $contentRequest->id,
                            'url' => trim($url),
                        ]);
                    }
                }
            }

            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => 'Data konten berhasil diperbarui.',
                'data' => $contentRequest->fresh(['pillar', 'references', 'assignee', 'statusLogs']),
            ]);
        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json([
                'status' => 'error',
                'message' => 'Gagal memperbarui request konten: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Workflow Status Transition
     */
    public function updateStatus(Request $request, $id): JsonResponse
    {
        $contentRequest = ContentRequest::findOrFail($id);
        $user = $request->user();
        $isRequester = $this->isRestrictedRequester($user);

        if ($isRequester && (int) $contentRequest->created_by !== (int) $user->id) {
            return response()->json([
                'status' => 'error',
                'message' => 'Anda tidak memiliki hak akses mengubah status pengajuan milik akun lain.',
            ], 403);
        }

        $validated = $request->validate([
            'status' => [
                'required',
                Rule::in(['request_baru', 'proses', 'selesai', 'revisi', 'ready_to_post', 'sudah_diposting', 'dibatalkan'])
            ],
            'note' => ['nullable', 'string'],
        ]);

        $newStatus = $validated['status'];
        $fromStatus = $contentRequest->status;

        // Aturan khusus pemohon: hanya boleh meminta revisi draft, menandai siap/diterima (ready_to_post), atau membatalkan
        if ($isRequester && !in_array($newStatus, ['revisi', 'ready_to_post', 'dibatalkan'])) {
            return response()->json([
                'status' => 'error',
                'message' => 'Sebagai pemohon, Anda hanya diperkenankan meminta revisi draft, menyetujui/menerima hasil (Ready to Post), atau membatalkan pengajuan.',
            ], 403);
        }

        // Aturan: Status Revisi WAJIB menyertakan catatan
        if ($newStatus === 'revisi' && empty(trim($validated['note'] ?? ''))) {
            return response()->json([
                'status' => 'error',
                'message' => 'Catatan revisi wajib diisi agar tim produksi mengetahui bagian yang perlu diperbaiki.',
            ], 422);
        }

        $contentRequest->update(['status' => $newStatus]);

        ContentStatusLog::create([
            'request_id' => $contentRequest->id,
            'from_status' => $fromStatus,
            'to_status' => $newStatus,
            'changed_by' => $user?->id,
            'note' => $validated['note'] ?? null,
            'changed_at' => now(),
        ]);

        $productionTeamIds = User::whereHas('roles', fn($q) => $q->where('name', 'production_team'))
            ->pluck('id')
            ->all();

        $recipientIds = collect(array_merge(
            $productionTeamIds,
            [$contentRequest->created_by, $contentRequest->assigned_to]
        ))
            ->filter()
            ->map(fn($id) => (int) $id)
            ->unique()
            ->reject(fn($id) => $id === (int) $user?->id)
            ->values();

        if ($recipientIds->isNotEmpty()) {
            $statusLabels = [
                'proses' => 'Sedang Diproses',
                'selesai' => 'Ready to Review',
                'revisi' => 'Perlu Revisi',
                'ready_to_post' => 'Ready to Post',
                'sudah_diposting' => 'Sudah Diposting',
                'dibatalkan' => 'Dibatalkan',
            ];
            $label = $statusLabels[$newStatus] ?? $newStatus;

            foreach ($recipientIds as $recipientId) {
                SocmedNotification::create([
                    'user_id' => $recipientId,
                    'title' => "Status Konten Diubah: {$label}",
                    'message' => "Konten '{$contentRequest->title}' diubah statusnya menjadi {$label} oleh {$user->name}." . (!empty($validated['note']) ? " Catatan: {$validated['note']}" : ""),
                    'type' => $newStatus === 'revisi' ? 'warning' : 'info',
                    'link' => "/socmed/requests",
                ]);
            }
        }

        return response()->json([
            'status' => 'success',
            'message' => "Status berhasil diubah menjadi {$newStatus}.",
            'data' => $contentRequest->fresh(['statusLogs.user']),
        ]);
    }

    /**
     * Upload File Hasil Produksi / Simpan Link
     */
    public function uploadResult(Request $request, $id): JsonResponse
    {
        $user = $request->user();
        if ($this->isRestrictedRequester($user)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Pemohon tidak diperkenankan mengunggah hasil produksi.',
            ], 403);
        }

        $contentRequest = ContentRequest::findOrFail($id);

        $request->validate([
            'result_link' => ['nullable', 'url'],
            'result_file' => ['nullable', 'file', 'mimes:mp4,mov,avi,png,jpg,jpeg,webp,pdf,zip', 'max:51200'], // max 50MB
        ]);

        if ($request->hasFile('result_file')) {
            $path = $request->file('result_file')->store('socmed_results', 'public');
            $contentRequest->result_file_path = '/storage/' . $path;
        }

        if ($request->filled('result_link')) {
            $contentRequest->result_link = $request->result_link;
        }

        // Otomatis tandai "selesai" saat hasil diunggah (hanya jika masih tahap produksi)
        $oldStatus = $contentRequest->status;
        $hasResult = $request->hasFile('result_file') || $request->filled('result_link');
        if ($hasResult && in_array($oldStatus, ['request_baru', 'proses', 'revisi'], true)) {
            $contentRequest->status = 'selesai';
        }

        $contentRequest->save();

        if ($contentRequest->status !== $oldStatus) {
            ContentStatusLog::create([
                'request_id' => $contentRequest->id,
                'from_status' => $oldStatus,
                'to_status' => $contentRequest->status,
                'changed_by' => $user?->id,
                'note' => 'Otomatis selesai setelah hasil produksi diunggah',
                'changed_at' => now(),
            ]);
        }

        // Notifikasi otomatis ke pemilik request bahwa hasil sudah tersedia untuk diambil
        if ($contentRequest->created_by && (int) $contentRequest->created_by !== (int) $user?->id) {
            SocmedNotification::create([
                'user_id' => $contentRequest->created_by,
                'title' => 'Hasil Konten Siap Diambil',
                'message' => "Hasil produksi untuk request '{$contentRequest->title}' telah diunggah dan siap Anda unduh/tinjau.",
                'type' => 'success',
                'link' => "/socmed/requests",
            ]);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Hasil produksi berhasil diunggah.',
            'data' => $contentRequest,
        ]);
    }

    /**
     * Download uploaded production result file securely (per-account isolated for requesters)
     */
    public function downloadResult(Request $request, $id)
    {
        $user = $request->user();
        $contentRequest = ContentRequest::findOrFail($id);

        if ($this->isRestrictedRequester($user) && (int) $contentRequest->created_by !== (int) $user->id) {
            return response()->json([
                'status' => 'error',
                'message' => 'Anda tidak memiliki hak akses untuk mengunduh hasil pengajuan milik akun lain.',
            ], 403);
        }

        if (empty($contentRequest->result_file_path)) {
            return response()->json([
                'status' => 'error',
                'message' => 'File hasil produksi belum tersedia.',
            ], 404);
        }

        $relativePath = ltrim(preg_replace('#^/storage/#', '', $contentRequest->result_file_path), '/');
        $disk = Storage::disk('public');

        if (!$disk->exists($relativePath)) {
            return response()->json([
                'status' => 'error',
                'message' => 'File hasil produksi tidak ditemukan di penyimpanan.',
            ], 404);
        }

        $ext = pathinfo($relativePath, PATHINFO_EXTENSION);
        $safeTitle = Str::slug($contentRequest->title) ?: 'hasil-konten-' . $contentRequest->id;
        $filename = $ext ? "{$safeTitle}.{$ext}" : $safeTitle;

        return $disk->download($relativePath, $filename);
    }

    /**
     * Duplikasi Request ke Platform Lain
     */
    public function duplicate(Request $request, $id): JsonResponse
    {
        if ($this->isRestrictedRequester($request->user())) {
            return response()->json([
                'status' => 'error',
                'message' => 'Aksi tidak diizinkan untuk akun pemohon.',
            ], 403);
        }

        $origin = ContentRequest::with('references')->findOrFail($id);

        $validated = $request->validate([
            'target_platform' => ['required', Rule::in(['instagram', 'tiktok', 'youtube', 'linkedin'])],
            'new_format' => ['required', 'string'],
        ]);

        DB::beginTransaction();
        try {
            $copy = $origin->replicate([
                'status',
                'result_link',
                'result_file_path',
                'created_at',
                'updated_at',
            ]);

            $copy->platform = $validated['target_platform'];
            $copy->format = $validated['new_format'];
            $copy->title = "[Mirror {$validated['target_platform']}] " . $origin->title;
            $copy->status = 'request_baru';
            $copy->created_by = $request->user()?->id;
            $copy->save();

            foreach ($origin->references as $ref) {
                ContentReference::create([
                    'request_id' => $copy->id,
                    'url' => $ref->url,
                    'note' => $ref->note,
                ]);
            }

            ContentStatusLog::create([
                'request_id' => $copy->id,
                'from_status' => 'none',
                'to_status' => 'request_baru',
                'changed_by' => $request->user()?->id,
                'note' => "Diduplikasi dari request ID #{$origin->id} ({$origin->platform})",
                'changed_at' => now(),
            ]);

            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => "Berhasil menduplikasi request ke platform {$validated['target_platform']}.",
                'data' => $copy->load(['pillar', 'references']),
            ], 201);
        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json([
                'status' => 'error',
                'message' => 'Gagal menduplikasi request: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Delete Request
     */
    public function destroy(Request $request, $id): JsonResponse
    {
        try {
            $user = $request->user();
            $contentRequest = ContentRequest::findOrFail($id);

            $isRequester = $this->isRestrictedRequester($user);
            if ($isRequester) {
                if ((int) $contentRequest->created_by !== (int) $user->id) {
                    return response()->json([
                        'status' => 'error',
                        'message' => 'Anda hanya dapat menghapus pengajuan yang Anda buat sendiri.',
                    ], 403);
                }
                if ($contentRequest->status !== 'request_baru') {
                    return response()->json([
                        'status' => 'error',
                        'message' => 'Pengajuan yang sudah masuk proses produksi tidak dapat dihapus. Silakan ajukan pembatalan status.',
                    ], 403);
                }
            }

            $contentRequest->delete();

            return response()->json([
                'status' => 'success',
                'message' => 'Request konten berhasil dihapus.',
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Gagal menghapus konten: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * List Production Team Members (PIC Produksi) for Dropdown
     */
    public function listProductionTeam(Request $request): JsonResponse
    {
        $team = User::whereHas('roles', fn($q) => $q->where('name', 'production_team'))
            ->withCount(['assignedRequests as active_tasks_count' => function ($q) {
                $q->whereNotIn('status', ['ready_to_post', 'sudah_diposting', 'dibatalkan']);
            }])
            ->orderBy('name')
            ->get(['id', 'name', 'username', 'email', 'avatar', 'phone', 'created_at']);

        return response()->json([
            'status' => 'success',
            'data' => $team,
        ]);
    }

    /**
     * Store a new Production Team Member (PIC)
     */
    public function storeProductionTeam(Request $request): JsonResponse
    {
        if ($this->isRestrictedRequester($request->user())) {
            return response()->json([
                'status' => 'error',
                'message' => 'Aksi tidak diizinkan untuk akun pemohon.',
            ], 403);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['nullable', 'email', 'unique:users,email'],
            'username' => ['nullable', 'string', 'max:100', 'unique:users,username'],
            'password' => ['nullable', 'string', 'min:6'],
            'phone' => ['nullable', 'string', 'max:25'],
        ]);

        $base = strtolower(preg_replace('/[^a-zA-Z0-9]/', '', $validated['name']));
        if (empty($base)) $base = 'pic';

        $username = !empty($validated['username']) ? $validated['username'] : $base;
        $counter = 1;
        while (User::where('username', $username)->exists()) {
            $username = $base . $counter++;
        }

        $email = !empty($validated['email']) ? $validated['email'] : ($username . '@kencana.id');
        $counter = 1;
        while (User::where('email', $email)->exists()) {
            $email = $username . $counter++ . '@kencana.id';
        }

        $password = $validated['password'] ?? 'password123';

        $user = User::create([
            'name' => $validated['name'],
            'username' => $username,
            'email' => $email,
            'phone' => $validated['phone'] ?? null,
            'password' => Hash::make($password),
            'email_verified_at' => now(),
        ]);

        $prodRole = Role::firstOrCreate(
            ['name' => 'production_team'],
            ['label' => 'Tim Produksi (Visualitator)', 'description' => 'Akses khusus pengerjaan request konten']
        );
        $user->roles()->syncWithoutDetaching([$prodRole->id]);

        return response()->json([
            'status' => 'success',
            'message' => "Anggota PIC '{$user->name}' berhasil ditambahkan ke Tim Produksi.",
            'data' => $user->load('roles'),
        ], 201);
    }

    /**
     * Delete a Production Team Member (or revoke role if user has other roles)
     */
    public function deleteProductionTeam(Request $request, $id): JsonResponse
    {
        if ($this->isRestrictedRequester($request->user())) {
            return response()->json([
                'status' => 'error',
                'message' => 'Aksi tidak diizinkan untuk akun pemohon.',
            ], 403);
        }

        $user = User::findOrFail($id);

        ContentRequest::where('assigned_to', $user->id)->update(['assigned_to' => null]);

        $hasOtherRoles = $user->roles()->where('name', '!=', 'production_team')->exists();
        if ($hasOtherRoles) {
            $prodRole = Role::where('name', 'production_team')->first();
            if ($prodRole) {
                $user->roles()->detach($prodRole->id);
            }
            $message = "Role Tim Produksi berhasil dicabut dari '{$user->name}'.";
        } else {
            $name = $user->name;
            $user->roles()->detach();
            $user->delete();
            $message = "Anggota PIC '{$name}' berhasil dihapus dari sistem.";
        }

        return response()->json([
            'status' => 'success',
            'message' => $message,
        ]);
    }

    /**
     * Assign or unassign PIC on a Content Request
     */
    public function assignPic(Request $request, $id): JsonResponse
    {
        if ($this->isRestrictedRequester($request->user())) {
            return response()->json([
                'status' => 'error',
                'message' => 'Aksi penugasan PIC tidak diizinkan untuk akun pemohon.',
            ], 403);
        }

        $contentRequest = ContentRequest::findOrFail($id);

        $validated = $request->validate([
            'assigned_to' => ['nullable'],
        ]);

        $newPicId = !empty($validated['assigned_to']) ? (int)$validated['assigned_to'] : null;
        if ($newPicId && !User::where('id', $newPicId)->exists()) {
            return response()->json([
                'status' => 'error',
                'message' => 'User PIC yang dipilih tidak valid atau sudah tidak aktif.',
            ], 422);
        }

        $oldPicId = $contentRequest->assigned_to;
        $contentRequest->assigned_to = $newPicId;
        $contentRequest->save();

        if ($newPicId && $newPicId != $oldPicId) {
            SocmedNotification::create([
                'user_id' => $newPicId,
                'title' => 'Tugas Konten Baru',
                'message' => "Anda ditugaskan pada request konten: {$contentRequest->title}",
                'type' => 'info',
                'link' => "/socmed/requests",
            ]);
        }

        return response()->json([
            'status' => 'success',
            'message' => $newPicId ? 'PIC berhasil ditugaskan.' : 'Penugasan PIC berhasil dikosongkan.',
            'data' => $contentRequest->fresh(['pillar', 'assignee', 'delegate', 'creator']),
        ]);
    }

    /**
     * Delegate a Content Request to another PIC while keeping the main assignee intact
     */
    public function delegatePic(Request $request, $id): JsonResponse
    {
        if ($this->isRestrictedRequester($request->user())) {
            return response()->json([
                'status' => 'error',
                'message' => 'Aksi delegasi PIC tidak diizinkan untuk akun pemohon.',
            ], 403);
        }

        $contentRequest = ContentRequest::findOrFail($id);

        $validated = $request->validate([
            'delegated_to' => ['nullable'],
            'reason' => ['nullable', 'string', 'max:255'],
        ]);

        $newDelegateId = !empty($validated['delegated_to']) ? (int)$validated['delegated_to'] : null;
        if ($newDelegateId && !User::where('id', $newDelegateId)->exists()) {
            return response()->json([
                'status' => 'error',
                'message' => 'User PIC delegasi yang dipilih tidak valid atau sudah tidak aktif.',
            ], 422);
        }

        $contentRequest->delegated_to = $newDelegateId;
        $contentRequest->save();

        \App\Models\ContentRequestDelegation::create([
            'content_request_id' => $contentRequest->id,
            'from_user_id' => $request->user()->id,
            'to_user_id' => $newDelegateId,
            'reason' => $validated['reason'] ?? null,
        ]);

        if ($newDelegateId) {
            $reasonText = !empty($validated['reason']) ? " ({$validated['reason']})" : '';
            SocmedNotification::create([
                'user_id' => $newDelegateId,
                'title' => 'Tugas Konten Didelegasikan',
                'message' => "{$request->user()->name} mendelegasikan tugas konten: {$contentRequest->title}{$reasonText}",
                'type' => 'info',
                'link' => "/socmed/requests",
            ]);
        }

        return response()->json([
            'status' => 'success',
            'message' => $newDelegateId ? 'Tugas berhasil didelegasikan.' : 'Delegasi tugas dibatalkan.',
            'data' => $contentRequest->fresh(['pillar', 'assignee', 'delegate', 'delegations.fromUser:id,name', 'delegations.toUser:id,name', 'creator']),
        ]);
    }
}
