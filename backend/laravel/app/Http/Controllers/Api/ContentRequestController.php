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
use Illuminate\Validation\Rule;

class ContentRequestController extends Controller
{
    /**
     * List Content Requests with filters & pagination
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $isRequester = $user && $user->hasRole('content_requester') && !$user->hasRole(['super_admin', 'admin', 'social_media_analyst']);

        $query = ContentRequest::with(['pillar', 'creator', 'assignee', 'account', 'references', 'post.latestSnapshot']);

        // Scope khusus Content Requester: Hanya melihat request miliknya atau satu divisi
        if ($isRequester) {
            $query->where(function ($q) use ($user) {
                $q->where('created_by', $user->id);
                if (!empty($user->division)) {
                    $q->orWhere('division', $user->division);
                }
            });
        }

        // Filter: Divisi
        if ($request->filled('division') && $request->division !== 'all') {
            $query->where('division', $request->division);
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

        // Filter: PIC (assigned_to)
        if ($request->filled('assigned_to') && $request->assigned_to !== 'all') {
            $query->where('assigned_to', $request->assigned_to);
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
                  ->orWhere('target_product', 'like', "%{$s}%");
            });
        }

        // Sorting
        $sortBy = $request->input('sort_by', 'created_at');
        $sortOrder = $request->input('sort_order', 'desc');
        $query->orderBy($sortBy, $sortOrder);

        $perPage = min((int)$request->input('per_page', 15), 100);
        $requests = $query->paginate($perPage);

        return response()->json([
            'status' => 'success',
            'data' => $requests,
        ]);
    }

    /**
     * Store Content Request (Form 2-Tahap Organik)
     */
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();
        $isRequester = $user && $user->hasRole('content_requester') && !$user->hasRole(['super_admin', 'admin', 'social_media_analyst']);

        $validated = $request->validate([
            // Tahap 1
            'content_type' => ['required', Rule::in(['organik', 'paid'])],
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
            $validated['division'] = $validated['division'] ?? $user?->division ?? 'Umum';
        }

        DB::beginTransaction();
        try {
            $contentRequest = ContentRequest::create([
                'content_type' => $validated['content_type'],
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
                    'link' => "/socmed/requests/{$contentRequest->id}",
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
                        'link' => "/socmed/requests/{$contentRequest->id}",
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
        $isRequester = $user && $user->hasRole('content_requester') && !$user->hasRole(['super_admin', 'admin', 'social_media_analyst']);

        $contentRequest = ContentRequest::with([
            'pillar',
            'creator',
            'assignee',
            'account',
            'references',
            'statusLogs.user',
            'post.latestSnapshot',
            'post.snapshots',
            'endorsementPlan.kol',
        ])->findOrFail($id);

        if ($isRequester) {
            $canAccess = ($contentRequest->created_by === $user->id) || (!empty($user->division) && $contentRequest->division === $user->division);
            if (!$canAccess) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Anda tidak memiliki hak akses untuk melihat pengajuan divisi lain.',
                ], 403);
            }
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
        $isRequester = $user && $user->hasRole('content_requester') && !$user->hasRole(['super_admin', 'admin', 'social_media_analyst']);

        if ($isRequester) {
            $canAccess = ($contentRequest->created_by === $user->id) || (!empty($user->division) && $contentRequest->division === $user->division);
            if (!$canAccess) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Anda tidak memiliki akses mengubah pengajuan divisi lain.',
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
     * Allowed: request_baru -> proses -> selesai -> revisi -> ready_to_post -> dibatalkan
     */
    public function updateStatus(Request $request, $id): JsonResponse
    {
        $contentRequest = ContentRequest::findOrFail($id);
        $user = $request->user();
        $isRequester = $user && $user->hasRole('content_requester') && !$user->hasRole(['super_admin', 'admin', 'social_media_analyst']);

        if ($isRequester) {
            $canAccess = ($contentRequest->created_by === $user->id) || (!empty($user->division) && $contentRequest->division === $user->division);
            if (!$canAccess) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Anda tidak memiliki hak akses mengubah status pengajuan divisi lain.',
                ], 403);
            }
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

        // Aturan khusus pemohon: hanya boleh meminta revisi draft, menyetujui (ready_to_post), atau membatalkan
        if ($isRequester && !in_array($newStatus, ['revisi', 'ready_to_post', 'dibatalkan'])) {
            return response()->json([
                'status' => 'error',
                'message' => 'Sebagai pemohon, Anda hanya diperkenankan meminta revisi draft, menyetujui hasil (Ready to Post), atau membatalkan pengajuan.',
            ], 403);
        }

        // Aturan: Status Revisi WAJIB menyertakan catatan
        if ($newStatus === 'revisi' && empty(trim($validated['note'] ?? ''))) {
            return response()->json([
                'status' => 'error',
                'message' => 'Catatan revisi wajib diisi agar tim produksi mengetahui bagian yang perlu diperbaiki.',
            ], 422);
        }

        // Catat activity log
        $contentRequest->update(['status' => $newStatus]);

        ContentStatusLog::create([
            'request_id' => $contentRequest->id,
            'from_status' => $fromStatus,
            'to_status' => $newStatus,
            'changed_by' => $user?->id,
            'note' => $validated['note'] ?? null,
            'changed_at' => now(),
        ]);

        // Kirim in-app notifikasi jika ada perubahan penting
        $recipientId = ($user?->id === $contentRequest->created_by) 
            ? $contentRequest->assigned_to 
            : $contentRequest->created_by;

        if ($recipientId) {
            $statusLabels = [
                'proses' => 'Sedang Diproses',
                'selesai' => 'Selesai Diproduksi',
                'revisi' => 'Perlu Revisi',
                'ready_to_post' => 'Ready to Post',
                'dibatalkan' => 'Dibatalkan',
            ];
            $label = $statusLabels[$newStatus] ?? $newStatus;

            SocmedNotification::create([
                'user_id' => $recipientId,
                'title' => "Status Konten Diubah: {$label}",
                'message' => "Konten '{$contentRequest->title}' diubah statusnya menjadi {$label} oleh {$user->name}." . ($validated['note'] ? " Catatan: {$validated['note']}" : ""),
                'type' => $newStatus === 'revisi' ? 'warning' : 'info',
                'link' => "/socmed/requests/{$contentRequest->id}",
            ]);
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
        $contentRequest = ContentRequest::findOrFail($id);

        $request->validate([
            'result_link' => ['nullable', 'url'],
            'result_file' => ['nullable', 'file', 'mimes:mp4,mov,avi,png,jpg,jpeg,pdf,zip', 'max:51200'], // max 50MB
        ]);

        if ($request->hasFile('result_file')) {
            $path = $request->file('result_file')->store('socmed_results', 'public');
            $contentRequest->result_file_path = '/storage/' . $path;
        }

        if ($request->filled('result_link')) {
            $contentRequest->result_link = $request->result_link;
        }

        $contentRequest->save();

        return response()->json([
            'status' => 'success',
            'message' => 'Hasil produksi berhasil diunggah.',
            'data' => $contentRequest,
        ]);
    }

    /**
     * Duplikasi Request ke Platform Lain
     * Fitur usulan dokumen: memudahkan mirroring konten antar platform
     */
    public function duplicate(Request $request, $id): JsonResponse
    {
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

            // Salin references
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

            $isRequester = $user && $user->hasRole('content_requester') && !$user->hasRole(['super_admin', 'admin', 'social_media_analyst']);
            if ($isRequester) {
                if ($contentRequest->created_by !== $user->id) {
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
    public function deleteProductionTeam($id): JsonResponse
    {
        $user = User::findOrFail($id);

        // Unassign any requests assigned to this user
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

        // Notification to new PIC if assigned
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
            'data' => $contentRequest->fresh(['pillar', 'assignee', 'creator']),
        ]);
    }
}
