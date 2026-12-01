<?php

namespace App\Http\Controllers\Api\Nmcc;

use App\Http\Controllers\Controller;
use App\Models\NmccAuditLog;
use App\Models\NmccOohDocument;
use App\Models\NmccOohPlacement;
use App\Models\NmccPeriodLock;
use App\Traits\NmccAccessControl;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class NmccOohController extends Controller
{
    use NmccAccessControl;
    public function index(Request $request): JsonResponse
    {
        $branchId = $request->input('branch_id');
        $vendorId = $request->input('vendor_id');
        $status = $request->input('status');
        $type = $request->input('ooh_type');
        $subType = $request->input('ooh_sub_type');
        $search = $request->input('search');

        $query = NmccOohPlacement::with(['branch', 'vendor', 'store', 'campaign', 'pic', 'documents'])
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->when($vendorId, fn($q) => $q->where('vendor_id', $vendorId))
            ->when($status && $status !== 'all', fn($q) => $q->where('status', $status))
            ->when($type && $type !== 'all', fn($q) => $q->where('ooh_type', $type))
            ->when($subType && $subType !== 'all', fn($q) => $q->where('ooh_sub_type', $subType))
            ->when($search, function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('ooh_code', 'like', "%{$search}%")
                        ->orWhere('location_name', 'like', "%{$search}%")
                        ->orWhere('address', 'like', "%{$search}%");
                });
            })
            ->orderBy('id', 'desc');

        $totalActive = NmccOohPlacement::where('status', 'active')->count();
        $totalExpiring = NmccOohPlacement::expiringSoon(30)->count();
        $totalCost = (float) NmccOohPlacement::where('status', 'active')->sum('total_cost');

        // Sub type counts (BRD v1.2: Billboard vs Shop Sign)
        $billboardCount = NmccOohPlacement::where('ooh_sub_type', 'billboard')->where('status', 'active')->count();
        $shopSignCount = NmccOohPlacement::where('ooh_sub_type', 'shop_sign')->where('status', 'active')->count();

        $data = $query->paginate($request->input('per_page', 15));

        return response()->json([
            'status' => 'success',
            'data'   => $data,
            'summary' => [
                'total_active'    => $totalActive,
                'total_expiring'  => $totalExpiring,
                'total_cost'      => $totalCost,
                'billboard_count' => $billboardCount,
                'shop_sign_count' => $shopSignCount,
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $validated = $request->validate([
            'branch_id'             => 'required|exists:branches,id',
            'is_national'           => 'nullable|boolean',
            'allocation_method'     => 'nullable|string|in:single_branch,equal,proportional_area,manual,national_unallocated',
            'vendor_id'             => 'nullable|exists:nmcc_vendors,id',
            'store_id'              => 'nullable|exists:nmcc_stores,id',
            'campaign_id'           => 'nullable|exists:nmcc_campaigns,id',
            'pic_user_id'           => 'nullable|exists:users,id',
            'location_name'         => 'required|string|max:300',
            'address'               => 'nullable|string',
            'lat'                   => 'nullable|numeric',
            'lng'                   => 'nullable|numeric',
            'ooh_type'              => 'required|string|max:100',
            'ooh_sub_type'          => 'nullable|string|in:billboard,shop_sign,videotron,baliho',
            'width_m'               => 'nullable|numeric',
            'height_m'              => 'nullable|numeric',
            'side_count'            => 'nullable|integer|min:1',
            'orientation'           => 'nullable|string|max:50',
            'contract_start'        => 'nullable|date',
            'contract_end'          => 'nullable|date|after_or_equal:contract_start',
            'monthly_cost'          => 'nullable|numeric',
            'total_cost'            => 'nullable|numeric',
            'shop_sign_rental_cost' => 'nullable|numeric',
            'shop_sign_start_date'  => 'nullable|date',
            'shop_sign_end_date'    => 'nullable|date',
            'tax_borne_by_store'    => 'nullable|boolean',
            'initiative_by'         => 'nullable|string|in:kencana,store',
            'po_number'             => 'nullable|string|max:100',
            'permit_number'         => 'nullable|string|max:150',
            'permit_expiry_date'    => 'nullable|date',
            'reklame_tax_status'    => 'nullable|string|in:paid,pending,exempt',
            'reklame_tax_bearer'    => 'nullable|string|in:kencana,vendor,toko',
            'rotation_status'       => 'nullable|string|in:none,renewal,rotasi,terminasi,ganti_materi',
            'status'                => 'nullable|string|in:pending,active,expired,removed,on_hold,cancelled,terminated',
            'installation_date'     => 'nullable|date',
            'notes'                 => 'nullable|string',
        ]);

        $checkDate = $validated['contract_start'] ?? $validated['installation_date'] ?? null;
        if ($checkDate && NmccPeriodLock::isPeriodLocked((string) $checkDate)) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Periode tanggal transaksi ini telah dikunci setelah rekonsiliasi Finance. Hubungi Manager Marketing.',
            ], 422);
        }

        // Auto-generate code: OOH-YYYYMM-XXXX
        $yearMonth = date('Ym');
        $count = NmccOohPlacement::where('ooh_code', 'like', "OOH-{$yearMonth}-%")->count() + 1;
        $oohCode = sprintf("OOH-%s-%04d", $yearMonth, $count);

        $subType = $validated['ooh_sub_type'] ?? 'billboard';

        $ooh = NmccOohPlacement::create([
            ...$validated,
            'ooh_code'           => $oohCode,
            'ooh_sub_type'       => $subType,
            'tax_borne_by_store' => $validated['tax_borne_by_store'] ?? true, // per BRD v1.2 pajak reklame ditanggung toko
            'initiative_by'      => $validated['initiative_by'] ?? ($subType === 'shop_sign' ? 'store' : 'kencana'),
            'status'             => $validated['status'] ?? 'pending',
            'created_by'         => $request->user()?->id,
            'updated_by'         => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            'create_ooh',
            'ooh',
            $ooh->id,
            "Titik OOH ({$subType}) {$oohCode} dibuat di lokasi {$ooh->location_name}"
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Titik OOH berhasil ditambahkan.',
            'data'    => $ooh->load(['branch', 'vendor', 'campaign']),
        ], 201);
    }

    public function show(int $id): JsonResponse
    {
        $ooh = NmccOohPlacement::with(['branch', 'vendor', 'campaign', 'pic', 'documents.uploader', 'contract'])
            ->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data'   => $ooh,
        ]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $ooh = NmccOohPlacement::findOrFail($id);

        $validated = $request->validate([
            'branch_id'             => 'required|exists:branches,id',
            'is_national'           => 'nullable|boolean',
            'allocation_method'     => 'nullable|string|in:single_branch,equal,proportional_area,manual,national_unallocated',
            'vendor_id'             => 'nullable|exists:nmcc_vendors,id',
            'store_id'              => 'nullable|exists:nmcc_stores,id',
            'campaign_id'           => 'nullable|exists:nmcc_campaigns,id',
            'pic_user_id'           => 'nullable|exists:users,id',
            'location_name'         => 'required|string|max:300',
            'address'               => 'nullable|string',
            'lat'                   => 'nullable|numeric',
            'lng'                   => 'nullable|numeric',
            'ooh_type'              => 'required|string|max:100',
            'ooh_sub_type'          => 'nullable|string|in:billboard,shop_sign,videotron,baliho',
            'width_m'               => 'nullable|numeric',
            'height_m'              => 'nullable|numeric',
            'side_count'            => 'nullable|integer|min:1',
            'orientation'           => 'nullable|string|max:50',
            'contract_start'        => 'nullable|date',
            'contract_end'          => 'nullable|date',
            'monthly_cost'          => 'nullable|numeric',
            'total_cost'            => 'nullable|numeric',
            'shop_sign_rental_cost' => 'nullable|numeric',
            'shop_sign_start_date'  => 'nullable|date',
            'shop_sign_end_date'    => 'nullable|date',
            'tax_borne_by_store'    => 'nullable|boolean',
            'initiative_by'         => 'nullable|string|in:kencana,store',
            'po_number'             => 'nullable|string|max:100',
            'permit_number'         => 'nullable|string|max:150',
            'permit_expiry_date'    => 'nullable|date',
            'reklame_tax_status'    => 'nullable|string|in:paid,pending,exempt',
            'reklame_tax_bearer'    => 'nullable|string|in:kencana,vendor,toko',
            'rotation_status'       => 'nullable|string|in:none,renewal,rotasi,terminasi,ganti_materi',
            'status'                => 'nullable|string|in:pending,active,expired,removed,on_hold,cancelled,terminated',
            'cancellation_reason'   => 'nullable|string',
            'installation_date'     => 'nullable|date',
            'last_inspection_date'  => 'nullable|date',
            'inspection_notes'      => 'nullable|string',
            'notes'                 => 'nullable|string',
        ]);

        $checkDate = $validated['contract_start'] ?? $ooh->contract_start;
        if ($checkDate && NmccPeriodLock::isPeriodLocked((string) $checkDate)) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Periode OOH ini telah dikunci setelah rekonsiliasi Finance. Hubungi Manager Marketing.',
            ], 422);
        }

        $oldValues = $ooh->only(['location_name', 'status', 'total_cost', 'contract_start', 'contract_end', 'vendor_id', 'branch_id']);
        $wasApproved = !empty($ooh->approved_at) || $ooh->workflow_status === 'approved';
        $criticalChanged = (float) ($validated['total_cost'] ?? $ooh->total_cost) !== (float) $ooh->total_cost
            || ($validated['contract_start'] ?? null) !== $ooh->contract_start?->format('Y-m-d')
            || ($validated['contract_end'] ?? null) !== $ooh->contract_end?->format('Y-m-d')
            || ($validated['vendor_id'] ?? null) != $ooh->vendor_id
            || ($validated['branch_id'] ?? null) != $ooh->branch_id;

        $extra = [];
        if ($wasApproved && $criticalChanged) {
            $extra['requires_reapproval'] = true;
            $extra['workflow_status'] = 'pending_approval';
        }

        $ooh->update([
            ...$validated,
            ...$extra,
            'updated_by' => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            $wasApproved && $criticalChanged ? 'edit_after_approval_ooh' : 'update_ooh',
            'ooh',
            $ooh->id,
            "Titik OOH {$ooh->ooh_code} diperbarui." . ($wasApproved && $criticalChanged ? ' Perubahan nilai/periode/vendor/cabang memicu approval ulang.' : ''),
            $oldValues,
            $ooh->only(['location_name', 'status', 'total_cost', 'contract_start', 'contract_end', 'vendor_id', 'branch_id'])
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Data titik OOH berhasil diperbarui.',
            'data'    => $ooh->load(['branch', 'vendor', 'store', 'campaign']),
        ]);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request, 'approve')) {
            return $denied;
        }

        $ooh = NmccOohPlacement::findOrFail($id);

        if ($ooh->contract_start && NmccPeriodLock::isPeriodLocked((string) $ooh->contract_start)) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Titik OOH pada periode yang telah dikunci tidak dapat dihapus.',
            ], 422);
        }

        NmccAuditLog::record(
            'delete_ooh',
            'ooh',
            $ooh->id,
            "Titik OOH {$ooh->ooh_code} ({$ooh->location_name}) dihapus."
        );

        $ooh->documents()->delete();
        $ooh->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'Titik OOH berhasil dihapus.',
        ]);
    }

    public function uploadDocument(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $ooh = NmccOohPlacement::findOrFail($id);

        $request->validate([
            'file'  => 'required|file|max:20480', // max 20MB
            'type'  => 'required|string|in:contract,foto_pasang,izin_reklame,bukti_bayar,inspeksi,po,invoice,lainnya',
            'notes' => 'nullable|string',
        ]);

        $file = $request->file('file');
        $fileName = $file->getClientOriginalName();
        $ext = $file->getClientOriginalExtension();
        $safeName = sprintf('%s_%s_%s.%s', $ooh->ooh_code, $request->input('type'), Str::random(8), $ext);
        $path = $file->storeAs('nmcc/ooh', $safeName, 'public');

        $doc = NmccOohDocument::create([
            'ooh_placement_id' => $ooh->id,
            'type'             => $request->input('type'),
            'file_path'        => '/storage/' . $path,
            'file_name'        => $fileName,
            'file_size'        => $file->getSize(),
            'mime_type'        => $file->getMimeType(),
            'notes'            => $request->input('notes'),
            'uploaded_by'      => $request->user()?->id,
        ]);

        // If uploading installation photo, update OOH main photo field
        if ($request->input('type') === 'foto_pasang') {
            $ooh->update([
                'installation_photo' => '/storage/' . $path,
                'installation_date'  => $ooh->installation_date ?: now()->toDateString(),
                'status'             => 'active',
            ]);
        }

        NmccAuditLog::record(
            'upload_document',
            'ooh',
            $ooh->id,
            "Dokumen bukti ({$doc->type}) diunggah untuk OOH {$ooh->ooh_code}: {$fileName}"
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Dokumen OOH berhasil diunggah.',
            'data'    => $doc->load('uploader'),
        ], 201);
    }

    public function recordInspection(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $ooh = NmccOohPlacement::findOrFail($id);

        $validated = $request->validate([
            'inspection_date'  => 'required|date',
            'inspection_notes' => 'required|string',
            'status'           => 'nullable|string|in:active,expired,removed,on_hold',
        ]);

        $ooh->update([
            'last_inspection_date' => $validated['inspection_date'],
            'inspection_notes'     => $validated['inspection_notes'],
            'status'               => $validated['status'] ?? $ooh->status,
            'updated_by'           => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            'record_inspection',
            'ooh',
            $ooh->id,
            "Inspeksi OOH {$ooh->ooh_code} dicatat pada tanggal {$validated['inspection_date']}"
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Hasil inspeksi OOH berhasil dicatat.',
            'data'    => $ooh,
        ]);
    }
}
