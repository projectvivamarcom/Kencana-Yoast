<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ContentRequest;
use App\Models\HrDesignRequest;
use App\Models\PurchaseDesignRequest;
use App\Support\HrRequestPermissions as P;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;

/**
 * Antrean Produksi terpadu: menggabungkan HR Request & Request Konten
 * dengan status pengerjaan yang dinormalisasi. Masing-masing sumber tetap
 * disimpan di tabel & riwayatnya sendiri.
 */
class ProductionQueueController extends Controller
{
    /** Pemetaan status Request Konten (existing) -> status produksi terpadu */
    public const CONTENT_STATUS_MAP = [
        'request_baru' => 'pending',
        'proses' => 'in_progress',
        'revisi' => 'revision',
        'selesai' => 'completed',
        'ready_to_post' => 'completed',
        'sudah_diposting' => 'completed',
        'tracking_selesai' => 'completed',
        'dibatalkan' => 'rejected',
    ];

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $canProd = (bool) $user?->hasPermission(P::PRODUCTION);
        $canHrView = (bool) $user?->hasPermission(P::VIEW);
        $canPurchaseView = (bool) $user?->hasPermission('purchase_request.view');
        if (!$canProd && !$canHrView && !$canPurchaseView) {
            return response()->json(['status' => 'error', 'message' => 'Akses antrean produksi ditolak.'], 403);
        }

        if (!$canProd) {
            $source = $canHrView ? 'hr_request' : 'purchase_request';
        } else {
            $source = $request->input('source', 'all');
        }
        $status = $request->input('status', 'all');         // unified status
        $search = trim((string) $request->input('search', ''));
        $mine = $request->boolean('assigned_to_me');

        $items = collect();

        if ($source === 'all' || $source === 'hr_request') {
            $q = HrDesignRequest::with(['creator:id,name,division', 'assignee:id,name']);
            if ($status !== 'all') $q->where('status', $status);
            if ($mine) $q->where('assigned_to', $user->id);
            if ($search !== '') {
                $q->where(fn ($w) => $w->where('request_code', 'like', "%{$search}%")
                    ->orWhere('position_title', 'like', "%{$search}%")
                    ->orWhere('branch_label', 'like', "%{$search}%")
                    ->orWhere('details', 'like', "%{$search}%")
                    ->orWhereHas('creator', fn ($c) => $c->where('name', 'like', "%{$search}%")));
            }
            $items = $items->concat($q->latest()->limit(500)->get()->map(fn (HrDesignRequest $r) => [
                'key' => 'hr_request-' . $r->id,
                'id' => $r->id,
                'code' => $r->request_code,
                'source' => 'hr_request',
                'source_label' => 'HR Request',
                'type' => $r->request_type,
                'type_label' => $r->type_label,
                'division' => $r->division ?: ($r->creator?->division ?: 'HR'),
                'requester' => $r->creator?->name,
                'assignee' => $r->assignee?->name,
                'assigned_to' => $r->assigned_to,
                'created_at' => $r->created_at?->toIso8601String(),
                'deadline_at' => $r->deadline_at?->format('Y-m-d'),
                'description' => $r->request_type === HrDesignRequest::TYPE_LOKER
                    ? trim(($r->position_title ?? '') . ' – ' . ($r->branch_label ?? ''), ' –')
                    : trim(($r->details['full_name'] ?? '') . ' – NIP ' . ($r->details['nip'] ?? '') . ' – ' . ($r->details['reason'] ?? ''), ' –'),
                'status' => $r->status,
                'raw_status' => $r->status,
                'result_link' => $r->result_link,
                'priority' => $r->priority,
            ]));
        }

        if ($source === 'all' || $source === 'content_request') {
            ContentRequest::with(['creator:id,name,division', 'assignee:id,name'])
                ->where(function ($q) {
                    $q->where('division', 'Event')
                      ->orWhere('title', 'like', '[Event]%');
                })
                ->get()
                ->each(function (ContentRequest $r) use ($items, $status) {
                    $mappedStatus = self::CONTENT_STATUS_MAP[$r->status] ?? 'pending';
                    if ($status !== 'all' && $mappedStatus !== $status) {
                        return;
                    }
                    $items->push([
                        'id' => $r->id,
                        'request_code' => $r->code ?? ('REQ-' . $r->id),
                        'source' => 'content_request',
                        'source_label' => ($r->division === 'Event' || str_starts_with((string) $r->title, '[Event]')) ? 'Event' : 'Request Konten',
                        'type' => $r->format ?? $r->content_type,
                        'type_label' => $r->format ?? $r->content_type,
                        'division' => $r->division ?: ($r->creator?->division ?: 'Marketing'),
                        'requester' => $r->creator?->name,
                        'assignee' => $r->assignee?->name,
                        'assigned_to' => $r->assigned_to,
                        'created_at' => $r->created_at?->toIso8601String(),
                        'deadline_at' => $r->deadline_at?->format('Y-m-d'),
                        'description' => $r->title,
                        'status' => $mappedStatus,
                        'raw_status' => $r->status,
                        'result_link' => $r->result_link,
                        'priority' => $r->priority,
                    ]);
                });
        }

        if ($source === 'all' || $source === 'purchase_request') {
            $q = PurchaseDesignRequest::with(['creator:id,name,division', 'assignee:id,name']);
            if ($status !== 'all') $q->where('status', $status);
            if ($mine) $q->where('assigned_to', $user->id);
            if ($search !== '') {
                $q->where(fn ($w) => $w->where('request_code', 'like', "%{$search}%")
                    ->orWhere('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")
                    ->orWhereHas('creator', fn ($c) => $c->where('name', 'like', "%{$search}%")));
            }
            $items = $items->concat($q->latest()->limit(500)->get()->map(fn (PurchaseDesignRequest $r) => [
                'key' => 'purchase_request-' . $r->id,
                'id' => $r->id,
                'code' => $r->request_code,
                'source' => 'purchase_request',
                'source_label' => 'Purchase Request',
                'type' => $r->request_type,
                'type_label' => $r->type_label,
                'division' => $r->division ?: ($r->creator?->division ?: 'Purchase'),
                'requester' => $r->creator?->name,
                'assignee' => $r->assignee?->name,
                'assigned_to' => $r->assigned_to,
                'created_at' => $r->created_at?->toIso8601String(),
                'deadline_at' => $r->deadline_at?->format('Y-m-d'),
                'description' => $r->title,
                'status' => $r->status,
                'raw_status' => $r->status,
                'result_link' => $r->result_link,
                'priority' => $r->priority,
            ]));
        }

        if ($source === 'all' || $source === 'content_request') {
            ContentRequest::with(['creator:id,name,division', 'assignee:id,name'])
                ->where(function ($q) {
                    $q->where('division', 'Event')
                      ->orWhere('title', 'like', '[Event]%');
                })
                ->get()
                ->each(function (ContentRequest $r) use ($items, $status) {
                    $mappedStatus = self::CONTENT_STATUS_MAP[$r->status] ?? 'pending';
                    if ($status !== 'all' && $mappedStatus !== $status) {
                        return;
                    }
                    $items->push([
                        'id' => $r->id,
                        'request_code' => $r->code ?? ('REQ-' . $r->id),
                        'source' => 'content_request',
                        'source_label' => ($r->division === 'Event' || str_starts_with((string) $r->title, '[Event]')) ? 'Event' : 'Request Konten',
                        'type' => $r->format ?? $r->content_type,
                        'type_label' => $r->format ?? $r->content_type,
                        'division' => $r->division ?: ($r->creator?->division ?: 'Marketing'),
                        'requester' => $r->creator?->name,
                        'assignee' => $r->assignee?->name,
                        'assigned_to' => $r->assigned_to,
                        'created_at' => $r->created_at?->toIso8601String(),
                        'deadline_at' => $r->deadline_at?->format('Y-m-d'),
                        'description' => $r->title,
                        'status' => $mappedStatus,
                        'raw_status' => $r->status,
                        'result_link' => $r->result_link,
                        'priority' => $r->priority,
                    ]);
                });
        }

        // Ringkasan per status (untuk kartu KPI)
        $summary = collect(array_keys(HrDesignRequest::STATUSES))
            ->mapWithKeys(fn ($s) => [$s => $items->where('status', $s)->count()]);

        $sorted = $items->sortByDesc('created_at')->values();
        $perPage = min(max((int) $request->input('per_page', 15), 1), 100);
        $page = max((int) $request->input('page', 1), 1);
        $paginator = new LengthAwarePaginator($sorted->forPage($page, $perPage)->values(), $sorted->count(), $perPage, $page);

        return response()->json([
            'status' => 'success',
            'data' => $paginator,
            'summary' => $summary,
        ]);
    }
}
