<?php

namespace App\Http\Controllers\Api\Nmcc;

use App\Http\Controllers\Controller;
use App\Models\NmccAuditLog;
use App\Models\NmccPeriodLock;
use App\Models\NmccPntApproval;
use App\Models\NmccPntDocument;
use App\Models\NmccPntItem;
use App\Models\NmccPortalPublication;
use App\Models\NmccStore;
use App\Models\NmccStoreComplaint;
use App\Models\Branch;
use App\Traits\NmccAccessControl;
use App\Traits\NmccPdpProtection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class NmccPortalPntController extends Controller
{
    use NmccAccessControl;
    use NmccPdpProtection;

    // ==========================================
    // PORTAL / PR ONLINE (Paid Media - BRD v1.2)
    // ==========================================

    public function portalIndex(Request $request): JsonResponse
    {
        $branchId = $request->input('branch_id');
        $vendorId = $request->input('vendor_id');
        $status = $request->input('status');
        $type = $request->input('type');
        $search = $request->input('search');

        $query = NmccPortalPublication::with(['branch', 'vendor', 'campaign', 'pic'])
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->when($vendorId, fn($q) => $q->where('vendor_id', $vendorId))
            ->when($status && $status !== 'all', fn($q) => $q->where('status', $status))
            ->when($type && $type !== 'all', fn($q) => $q->where('type', $type))
            ->when($search, function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('portal_code', 'like', "%{$search}%")
                        ->orWhere('portal_name', 'like', "%{$search}%")
                        ->orWhere('article_title', 'like', "%{$search}%");
                });
            })
            ->orderBy('id', 'desc');

        $totalPublished = NmccPortalPublication::where('status', 'published')->count();
        $totalWithBacklink = NmccPortalPublication::where('status', 'published')->where('backlink_exists', true)->count();
        $avgDa = NmccPortalPublication::whereNotNull('domain_authority')->avg('domain_authority') ?: 0;
        $totalCost = (float) NmccPortalPublication::sum('cost');

        $data = $query->paginate($request->input('per_page', 15));

        return response()->json([
            'status' => 'success',
            'data'   => $data,
            'summary' => [
                'total_published'      => $totalPublished,
                'total_with_backlink'  => $totalWithBacklink,
                'avg_domain_authority' => round($avgDa, 1),
                'total_cost'           => $totalCost,
            ],
        ]);
    }

    public function portalStore(Request $request): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $validated = $request->validate([
            'branch_id'          => 'nullable|exists:branches,id',
            'is_national'        => 'nullable|boolean',
            'vendor_id'          => 'nullable|exists:nmcc_vendors,id',
            'campaign_id'        => 'nullable|exists:nmcc_campaigns,id',
            'pic_user_id'        => 'nullable|exists:users,id',
            'portal_name'        => 'required|string|max:200',
            'portal_url'         => 'nullable|url|max:500',
            'category'           => 'nullable|string|max:100',
            'coverage_area'      => 'nullable|string|max:150',
            'domain_authority'   => 'nullable|integer|between:0,100',
            'domain_rating'      => 'nullable|integer|between:0,100',
            'da_dr_source'       => 'nullable|string|max:100',
            'da_dr_checked_at'   => 'nullable|date',
            'traffic_estimate'   => 'nullable|integer|min:0',
            'article_title'      => 'nullable|string|max:500',
            'article_url'        => 'nullable|url',
            'published_at'       => 'nullable|date',
            'type'               => 'required|string|in:press_release,advertorial,review,feature,berita',
            'backlink_exists'    => 'nullable|boolean',
            'backlink_url'       => 'nullable|string',
            'backlink_purpose'   => 'nullable|string|max:200',
            'backlink_attribute' => 'nullable|string|in:dofollow,nofollow,sponsored,ugc',
            'status'             => 'nullable|string|in:draft,pending,published,rejected,removed',
            'cost'               => 'nullable|numeric',
            'is_paid'            => 'nullable|boolean',
            'notes'              => 'nullable|string',
        ]);

        if (!empty($validated['published_at']) && NmccPeriodLock::isPeriodLocked($validated['published_at'])) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Periode tanggal publikasi portal ini telah dikunci setelah rekonsiliasi Finance.',
            ], 422);
        }

        $yearMonth = date('Ym');
        $count = NmccPortalPublication::where('portal_code', 'like', "PRT-{$yearMonth}-%")->count() + 1;
        $portalCode = sprintf("PRT-%s-%04d", $yearMonth, $count);

        $portal = NmccPortalPublication::create([
            ...$validated,
            'portal_code'     => $portalCode,
            'is_paid'         => true, // BRD v1.3: Portal Online = publikasi berbayar/berkontrak (PR earned ada di modul PR P1)
            'is_national'     => $validated['is_national'] ?? empty($validated['branch_id']),
            'status'          => $validated['status'] ?? 'published',
            'backlink_exists' => $validated['backlink_exists'] ?? false,
            'created_by'      => $request->user()?->id,
            'updated_by'      => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            'create_portal_publication',
            'portal',
            $portal->id,
            "Publikasi portal dibuat: {$portalCode} di {$portal->portal_name}"
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Publikasi Portal berhasil dicatat.',
            'data'    => $portal->load(['branch', 'vendor', 'campaign']),
        ], 201);
    }

    public function portalShow(int $id): JsonResponse
    {
        $portal = NmccPortalPublication::with(['branch', 'vendor', 'campaign', 'pic'])->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data'   => $portal,
        ]);
    }

    public function portalUpdate(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $portal = NmccPortalPublication::findOrFail($id);

        $validated = $request->validate([
            'branch_id'          => 'nullable|exists:branches,id',
            'is_national'        => 'nullable|boolean',
            'vendor_id'          => 'nullable|exists:nmcc_vendors,id',
            'campaign_id'        => 'nullable|exists:nmcc_campaigns,id',
            'pic_user_id'        => 'nullable|exists:users,id',
            'portal_name'        => 'required|string|max:200',
            'portal_url'         => 'nullable|url|max:500',
            'category'           => 'nullable|string|max:100',
            'coverage_area'      => 'nullable|string|max:150',
            'domain_authority'   => 'nullable|integer|between:0,100',
            'domain_rating'      => 'nullable|integer|between:0,100',
            'da_dr_source'       => 'nullable|string|max:100',
            'da_dr_checked_at'   => 'nullable|date',
            'traffic_estimate'   => 'nullable|integer|min:0',
            'article_title'      => 'nullable|string|max:500',
            'article_url'        => 'nullable|url',
            'published_at'       => 'nullable|date',
            'type'               => 'required|string|in:press_release,advertorial,review,feature,berita',
            'backlink_exists'    => 'nullable|boolean',
            'backlink_url'       => 'nullable|string',
            'backlink_purpose'   => 'nullable|string|max:200',
            'backlink_attribute' => 'nullable|string|in:dofollow,nofollow,sponsored,ugc',
            'status'             => 'nullable|string|in:draft,pending,published,rejected,removed',
            'cost'               => 'nullable|numeric',
            'is_paid'            => 'nullable|boolean',
            'notes'              => 'nullable|string',
        ]);

        $checkDate = $validated['published_at'] ?? $portal->published_at;
        if ($checkDate && NmccPeriodLock::isPeriodLocked((string) $checkDate)) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Periode publikasi ini telah dikunci setelah rekonsiliasi Finance.',
            ], 422);
        }

        $portal->update([
            ...$validated,
            'is_paid'    => true,
            'updated_by' => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            'update_portal_publication',
            'portal',
            $portal->id,
            "Publikasi portal {$portal->portal_code} diperbarui."
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Data publikasi portal berhasil diperbarui.',
            'data'    => $portal->load(['branch', 'vendor', 'campaign']),
        ]);
    }

    public function portalDestroy(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request, 'approve')) {
            return $denied;
        }

        $portal = NmccPortalPublication::findOrFail($id);

        if ($portal->published_at && NmccPeriodLock::isPeriodLocked((string) $portal->published_at)) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Publikasi pada periode yang telah dikunci tidak dapat dihapus.',
            ], 422);
        }

        NmccAuditLog::record(
            'delete_portal_publication',
            'portal',
            $portal->id,
            "Publikasi portal {$portal->portal_code} dihapus."
        );

        $portal->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'Publikasi portal berhasil dihapus.',
        ]);
    }

    public function portalUploadProof(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $portal = NmccPortalPublication::findOrFail($id);

        $request->validate([
            'file' => 'required|file|image|max:10240', // screenshot max 10MB
        ]);

        $file = $request->file('file');
        $ext = $file->getClientOriginalExtension();
        $safeName = sprintf('%s_proof_%s.%s', $portal->portal_code, Str::random(8), $ext);
        $path = $file->storeAs('nmcc/portal', $safeName, 'public');

        $portal->update([
            'proof_screenshot' => '/storage/' . $path,
            'updated_by'       => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            'upload_proof',
            'portal',
            $portal->id,
            "Screenshot bukti publikasi diunggah untuk {$portal->portal_code}"
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Screenshot bukti publikasi berhasil diunggah.',
            'data'    => $portal,
        ]);
    }

    // ==========================================
    // PNT (PAPAN NAMA TOKO) - BRD v1.2
    // ==========================================

    public function pntIndex(Request $request): JsonResponse
    {
        $branchId = $request->input('branch_id');
        $vendorId = $request->input('vendor_id');
        $status = $request->input('status');
        $submissionType = $request->input('submission_type');
        $dateFrom = $request->input('date_from');
        $dateTo = $request->input('date_to');
        $picUserId = $request->input('pic_user_id');
        $search = $request->input('search');

        $query = NmccPntItem::with(['branch', 'store', 'vendor', 'campaign', 'pic', 'documents', 'complaints'])
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->when($vendorId, fn($q) => $q->where('vendor_id', $vendorId))
            ->when($submissionType && $submissionType !== 'all', fn($q) => $q->where('submission_type', $submissionType))
            ->when($picUserId, fn($q) => $q->where('pic_user_id', $picUserId))
            ->when($dateFrom, fn($q) => $q->whereDate('request_date', '>=', $dateFrom))
            ->when($dateTo, fn($q) => $q->whereDate('request_date', '<=', $dateTo))
            ->when($status && $status !== 'all', fn($q) => $q->where('status', $status))
            ->when($search, function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('pnt_code', 'like', "%{$search}%")
                        ->orWhere('store_name', 'like', "%{$search}%")
                        ->orWhere('store_address', 'like', "%{$search}%")
                        ->orWhere('store_city', 'like', "%{$search}%");
                });
            })
            ->orderBy('id', 'desc');

        $totalItems = NmccPntItem::count();
        $totalInstalled = NmccPntItem::whereIn('status', ['installed', 'qc_passed', 'active', 'warranty'])->count();
        $totalInProduction = NmccPntItem::where('status', 'in_production')->count();
        $totalDefect = NmccPntItem::where('status', 'defect')->count();
        $totalCost = (float) NmccPntItem::sum('total_cost');

        $data = $query->paginate($request->input('per_page', 15));

        // PDP Protection: Mask store owner phone if user is not marketing/admin
        $canViewUnmasked = $this->canViewUnmaskedPdp($request->user());
        if (!$canViewUnmasked) {
            $data->getCollection()->transform(function ($item) {
                $item->store_pic_phone = $this->maskPhone($item->store_pic_phone);
                return $item;
            });
        }

        return response()->json([
            'status' => 'success',
            'data'   => $data,
            'summary' => [
                'total_items'         => $totalItems,
                'total_installed'     => $totalInstalled,
                'total_in_production' => $totalInProduction,
                'total_defect'        => $totalDefect,
                'total_cost'          => $totalCost,
            ],
        ]);
    }

    public function pntStore(Request $request): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $validated = $request->validate([
            'branch_id'                   => 'required|exists:branches,id',
            'store_id'                    => 'nullable|exists:nmcc_stores,id',
            'vendor_id'                   => 'nullable|exists:nmcc_vendors,id',
            'campaign_id'                 => 'nullable|exists:nmcc_campaigns,id',
            'pic_user_id'                 => 'nullable|exists:users,id',
            'store_name'                  => 'required|string|max:300',
            'store_address'               => 'nullable|string',
            'store_city'                  => 'nullable|string|max:100',
            'store_lat'                   => 'nullable|numeric',
            'store_lng'                   => 'nullable|numeric',
            'store_pic_name'              => 'nullable|string|max:150',
            'store_pic_phone'             => 'nullable|string|max:50',
            'pnt_type'                    => 'required|string|max:100',
            'width_m'                     => 'nullable|numeric',
            'height_m'                    => 'nullable|numeric',
            'qty'                         => 'nullable|integer|min:1',
            'request_date'                => 'nullable|date',
            'offer_date'                  => 'nullable|date',
            'production_cost'             => 'nullable|numeric',
            'installation_cost'           => 'nullable|numeric',
            'total_cost'                  => 'nullable|numeric',
            'tax_borne_by_store'          => 'nullable|boolean',
            'is_eligible'                 => 'nullable|boolean',
            'store_status'                => 'nullable|string|in:aktif,tutup,beralih_merek',
            'board_status'                => 'nullable|string|in:terpasang,rusak,dibongkar',
            'initiative_by'               => 'nullable|string|in:kencana,store',
            'agreement_date'              => 'nullable|date',
            'store_owner_agreement_proof' => 'nullable|string',
            'status'                      => 'nullable|string|in:draft,design_review,approved,in_production,installed,qc_check,qc_passed,active,warranty,defect,rejected,cancelled',
            'warranty_months'             => 'nullable|integer|min:0',
            'notes'                       => 'nullable|string',
        ]);

        // If store_id provided from Master Toko, sync core store info
        if (!empty($validated['store_id'])) {
            $store = NmccStore::find($validated['store_id']);
            if ($store) {
                $validated['store_name'] = $validated['store_name'] ?: $store->store_name;
                $validated['store_address'] = $validated['store_address'] ?? $store->address;
                $validated['store_city'] = $validated['store_city'] ?? $store->city;
                $validated['store_lat'] = $validated['store_lat'] ?? $store->lat;
                $validated['store_lng'] = $validated['store_lng'] ?? $store->lng;
                $validated['store_pic_name'] = $validated['store_pic_name'] ?? $store->owner_name;
                $validated['store_pic_phone'] = $validated['store_pic_phone'] ?? $store->owner_phone;
            }
        }

        $yearMonth = date('Ym');
        $count = NmccPntItem::where('pnt_code', 'like', "PNT-{$yearMonth}-%")->count() + 1;
        $pntCode = sprintf("PNT-%s-%04d", $yearMonth, $count);

        $totalCost = $validated['total_cost'] ?? (($validated['production_cost'] ?? 0) + ($validated['installation_cost'] ?? 0));

        $pnt = NmccPntItem::create([
            ...$validated,
            'pnt_code'           => $pntCode,
            'total_cost'         => $totalCost,
            'tax_borne_by_store' => $validated['tax_borne_by_store'] ?? true,
            'is_eligible'        => $validated['is_eligible'] ?? true,
            'store_status'       => $validated['store_status'] ?? 'aktif',
            'board_status'       => $validated['board_status'] ?? 'terpasang',
            'initiative_by'      => $validated['initiative_by'] ?? 'kencana',
            'status'             => $validated['status'] ?? 'draft',
            'created_by'         => $request->user()?->id,
            'updated_by'         => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            'create_pnt',
            'pnt',
            $pnt->id,
            "Pengajuan PNT baru {$pntCode} untuk toko {$pnt->store_name}"
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Pengajuan PNT berhasil dibuat.',
            'data'    => $pnt->load(['branch', 'store', 'vendor', 'campaign']),
        ], 201);
    }

    public function pntShow(Request $request, int $id): JsonResponse
    {
        $pnt = NmccPntItem::with(['branch', 'store', 'vendor', 'campaign', 'pic', 'documents.uploader', 'approvals.approver'])
            ->findOrFail($id);

        if (!$this->canViewUnmaskedPdp($request->user())) {
            $pnt->store_pic_phone = $this->maskPhone($pnt->store_pic_phone);
        }

        return response()->json([
            'status' => 'success',
            'data'   => $pnt,
        ]);
    }

    public function pntUpdate(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $pnt = NmccPntItem::findOrFail($id);

        $validated = $request->validate([
            'branch_id'                   => 'required|exists:branches,id',
            'store_id'                    => 'nullable|exists:nmcc_stores,id',
            'vendor_id'                   => 'nullable|exists:nmcc_vendors,id',
            'campaign_id'                 => 'nullable|exists:nmcc_campaigns,id',
            'pic_user_id'                 => 'nullable|exists:users,id',
            'store_name'                  => 'required|string|max:300',
            'store_address'               => 'nullable|string',
            'store_city'                  => 'nullable|string|max:100',
            'store_lat'                   => 'nullable|numeric',
            'store_lng'                   => 'nullable|numeric',
            'store_pic_name'              => 'nullable|string|max:150',
            'store_pic_phone'             => 'nullable|string|max:50',
            'pnt_type'                    => 'required|string|max:100',
            'width_m'                     => 'nullable|numeric',
            'height_m'                    => 'nullable|numeric',
            'qty'                         => 'nullable|integer|min:1',
            'request_date'                => 'nullable|date',
            'offer_date'                  => 'nullable|date',
            'production_cost'             => 'nullable|numeric',
            'installation_cost'           => 'nullable|numeric',
            'total_cost'                  => 'nullable|numeric',
            'tax_borne_by_store'          => 'nullable|boolean',
            'is_eligible'                 => 'nullable|boolean',
            'store_status'                => 'nullable|string|in:aktif,tutup,beralih_merek',
            'board_status'                => 'nullable|string|in:terpasang,rusak,dibongkar',
            'initiative_by'               => 'nullable|string|in:kencana,store',
            'agreement_date'              => 'nullable|date',
            'store_owner_agreement_proof' => 'nullable|string',
            'status'                      => 'nullable|string|in:draft,design_review,approved,in_production,installed,qc_check,qc_passed,active,warranty,defect,rejected,cancelled',
            'installation_date'           => 'nullable|date',
            'qc_date'                     => 'nullable|date',
            'qc_notes'                    => 'nullable|string',
            'last_inspection_date'        => 'nullable|date',
            'inspection_notes'            => 'nullable|string',
            'warranty_months'             => 'nullable|integer|min:0',
            'defect_notes'                => 'nullable|string',
            'defect_reported_at'          => 'nullable|date',
            'notes'                       => 'nullable|string',
        ]);

        $totalCost = $validated['total_cost'] ?? (($validated['production_cost'] ?? $pnt->production_cost) + ($validated['installation_cost'] ?? $pnt->installation_cost));

        $pnt->update([
            ...$validated,
            'total_cost' => $totalCost,
            'updated_by' => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            'update_pnt',
            'pnt',
            $pnt->id,
            "Data PNT {$pnt->pnt_code} ({$pnt->store_name}) diperbarui."
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Data PNT berhasil diperbarui.',
            'data'    => $pnt->load(['branch', 'store', 'vendor', 'campaign']),
        ]);
    }

    public function pntDestroy(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request, 'approve')) {
            return $denied;
        }

        $pnt = NmccPntItem::findOrFail($id);

        NmccAuditLog::record(
            'delete_pnt',
            'pnt',
            $pnt->id,
            "Data PNT {$pnt->pnt_code} ({$pnt->store_name}) dihapus."
        );

        $pnt->documents()->delete();
        $pnt->approvals()->delete();
        $pnt->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'Data PNT berhasil dihapus.',
        ]);
    }

    public function pntApprove(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $pnt = NmccPntItem::findOrFail($id);

        $validated = $request->validate([
            'action'    => 'required|string|in:design_approve,production_approve,qc_approve,mark_installed,mark_defect,reject',
            'to_status' => 'required|string|in:draft,design_review,approved,in_production,installed,qc_check,qc_passed,active,warranty,defect',
            'notes'     => 'nullable|string',
        ]);

        $fromStatus = $pnt->status;
        $toStatus = $validated['to_status'];

        $updateData = [
            'status'     => $toStatus,
            'updated_by' => $request->user()?->id,
        ];

        if ($validated['action'] === 'design_approve') {
            $updateData['design_approved_at'] = now()->toDateString();
        } elseif ($validated['action'] === 'mark_installed') {
            $updateData['installation_date'] = now()->toDateString();
        } elseif ($validated['action'] === 'qc_approve') {
            $updateData['qc_date'] = now()->toDateString();
            $updateData['qc_notes'] = $validated['notes'] ?? $pnt->qc_notes;
            if ($pnt->warranty_months > 0) {
                $updateData['warranty_end'] = now()->addMonths($pnt->warranty_months)->toDateString();
            }
        } elseif ($validated['action'] === 'mark_defect') {
            $updateData['defect_reported_at'] = now()->toDateString();
            $updateData['defect_notes'] = $validated['notes'] ?? $pnt->defect_notes;
        }

        $pnt->update($updateData);

        // Record Approval Audit Log
        NmccPntApproval::create([
            'pnt_item_id' => $pnt->id,
            'action'      => $validated['action'],
            'from_status' => $fromStatus,
            'to_status'   => $toStatus,
            'approved_by' => $request->user()?->id,
            'approved_at' => now(),
            'notes'       => $validated['notes'] ?? null,
        ]);

        NmccAuditLog::record(
            'approve_pnt',
            'pnt',
            $pnt->id,
            "Approval PNT {$pnt->pnt_code}: {$fromStatus} -> {$toStatus}. Tindakan: {$validated['action']}"
        );

        return response()->json([
            'status'  => 'success',
            'message' => "Status PNT berhasil diubah menjadi: {$toStatus}.",
            'data'    => $pnt->load(['approvals.approver']),
        ]);
    }

    public function pntUploadDocument(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $pnt = NmccPntItem::findOrFail($id);

        $request->validate([
            'file'  => 'required|file|max:20480', // max 20MB
            'type'  => 'required|string|in:desain,mockup,foto_instalasi,foto_before_after,qc_foto,hasil_qc,invoice,agreement_toko,lainnya',
            'notes' => 'nullable|string',
        ]);

        $file = $request->file('file');
        $fileName = $file->getClientOriginalName();
        $ext = $file->getClientOriginalExtension();
        $safeName = sprintf('%s_%s_%s.%s', $pnt->pnt_code, $request->input('type'), Str::random(8), $ext);
        $path = $file->storeAs('nmcc/pnt', $safeName, 'public');

        $doc = NmccPntDocument::create([
            'pnt_item_id' => $pnt->id,
            'type'        => $request->input('type'),
            'file_path'   => '/storage/' . $path,
            'file_name'   => $fileName,
            'file_size'   => $file->getSize(),
            'mime_type'   => $file->getMimeType(),
            'notes'       => $request->input('notes'),
            'uploaded_by' => $request->user()?->id,
        ]);

        // If uploading store owner agreement proof, also save to main field
        if ($request->input('type') === 'agreement_toko') {
            $pnt->update([
                'store_owner_agreement_proof' => '/storage/' . $path,
                'agreement_date'              => $pnt->agreement_date ?: now()->toDateString(),
            ]);
        }

        NmccAuditLog::record(
            'upload_document',
            'pnt',
            $pnt->id,
            "Dokumen ({$doc->type}) diunggah untuk PNT {$pnt->pnt_code}: {$fileName}"
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Dokumen PNT berhasil diunggah.',
            'data'    => $doc->load('uploader'),
        ], 201);
    }

    /**
     * Export Toko PNT untuk Saluran Digital Kencana (BRD v1.2 PDP Compliance).
     * TIDAK MENAMPILKAN data pribadi pemilik toko (store_pic_name & store_pic_phone).
     */
    public function exportDigitalStores(Request $request): JsonResponse
    {
        $stores = NmccPntItem::with('branch')
            ->whereIn('status', ['installed', 'qc_passed', 'active', 'warranty'])
            ->get()
            ->map(function ($item) {
                return [
                    'id'                => $item->id,
                    'pnt_code'          => $item->pnt_code,
                    'store_name'        => $item->store_name,
                    'store_address'     => $item->store_address,
                    'store_city'        => $item->store_city,
                    'branch_name'       => $item->branch?->name,
                    'lat'               => $item->store_lat,
                    'lng'               => $item->store_lng,
                    'pnt_type'          => $item->pnt_type,
                    'installation_date' => $item->installation_date,
                    'status'            => $item->status,
                ];
            });

        return response()->json([
            'status'  => 'success',
            'message' => 'Daftar toko PNT untuk saluran digital berhasil diekstrak dengan kepatuhan UU PDP (tanpa data pribadi kontak).',
            'data'    => $stores,
        ]);
    }

    // ==========================================
    // STORE COMPLAINTS (Pencatatan Komplain Toko)
    // ==========================================

    public function pntComplaintsIndex(Request $request): JsonResponse
    {
        $query = NmccStoreComplaint::with(['store', 'pntItem', 'branch', 'reporter', 'resolver'])
            ->when($request->store_id, fn($q, $v) => $q->where('store_id', $v))
            ->when($request->pnt_item_id, fn($q, $v) => $q->where('pnt_item_id', $v))
            ->when($request->branch_id, fn($q, $v) => $q->where('branch_id', $v))
            ->when($request->status, fn($q, $v) => $q->where('status', $v))
            ->orderByDesc('complaint_date')
            ->orderByDesc('id');

        return response()->json([
            'status' => 'success',
            'data'   => $query->paginate($request->integer('per_page', 20)),
        ]);
    }

    public function pntComplaintsStore(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'store_id'       => 'nullable|exists:nmcc_stores,id',
            'pnt_item_id'    => 'nullable|exists:nmcc_pnt_items,id',
            'branch_id'      => 'nullable|exists:branches,id',
            'complaint_date' => 'required|date',
            'category'       => 'required|string|max:80',
            'description'    => 'required|string',
        ]);

        $complaint = NmccStoreComplaint::create([
            'store_id'       => $validated['store_id'] ?? null,
            'pnt_item_id'    => $validated['pnt_item_id'] ?? null,
            'branch_id'      => $validated['branch_id'] ?? null,
            'complaint_date' => $validated['complaint_date'],
            'category'       => $validated['category'],
            'description'    => $validated['description'],
            'status'         => 'open',
            'reported_by'    => $request->user()?->id,
        ]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Komplain toko berhasil dicatat.',
            'data'    => $complaint->load(['store', 'pntItem', 'branch', 'reporter']),
        ], 201);
    }

    public function pntComplaintsUpdate(Request $request, int $id): JsonResponse
    {
        $complaint = NmccStoreComplaint::findOrFail($id);
        $validated = $request->validate([
            'status'           => 'required|in:open,in_progress,resolved,closed',
            'resolution_notes' => 'nullable|string',
        ]);

        $complaint->update([
            'status'           => $validated['status'],
            'resolution_notes' => $validated['resolution_notes'] ?? $complaint->resolution_notes,
            'resolved_by'      => in_array($validated['status'], ['resolved', 'closed']) ? $request->user()?->id : $complaint->resolved_by,
            'resolved_at'      => in_array($validated['status'], ['resolved', 'closed']) ? now() : $complaint->resolved_at,
        ]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Status komplain berhasil diperbarui.',
            'data'    => $complaint->fresh(['store', 'pntItem', 'branch', 'reporter', 'resolver']),
        ]);
    }
}
