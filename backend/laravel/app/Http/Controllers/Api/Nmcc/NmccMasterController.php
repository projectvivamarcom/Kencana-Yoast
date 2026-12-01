<?php

namespace App\Http\Controllers\Api\Nmcc;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use App\Models\NmccAuditLog;
use App\Models\NmccMediaBranchAllocation;
use App\Models\NmccStore;
use App\Models\NmccVendor;
use App\Traits\NmccAccessControl;
use App\Traits\NmccPdpProtection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NmccMasterController extends Controller
{
    use NmccAccessControl;
    use NmccPdpProtection;

    // ==========================================
    // MASTER TOKO TUNGGAL (Single ID PNT & Shop Sign - BRD v1.3 Bagian 4.7)
    // ==========================================

    public function storesIndex(Request $request): JsonResponse
    {
        $branchId = $request->input('branch_id');
        $status = $request->input('store_status');
        $eligible = $request->input('is_pnt_eligible');
        $search = $request->input('search');

        $stores = NmccStore::with(['branch', 'vendor'])
            ->withCount(['pntItems', 'oohPlacements'])
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->when($status && $status !== 'all', fn($q) => $q->where('store_status', $status))
            ->when($eligible !== null && $eligible !== 'all', fn($q) => $q->where('is_pnt_eligible', filter_var($eligible, FILTER_VALIDATE_BOOLEAN)))
            ->when($search, function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('store_code', 'like', "%{$search}%")
                        ->orWhere('store_name', 'like', "%{$search}%")
                        ->orWhere('city', 'like', "%{$search}%");
                });
            })
            ->orderBy('store_name')
            ->get();

        $canViewUnmasked = $this->canViewUnmaskedPdp($request->user());
        if (!$canViewUnmasked) {
            $stores->transform(function ($s) {
                $s->owner_phone = $this->maskPhone($s->owner_phone);
                return $s;
            });
        }

        return response()->json([
            'status' => 'success',
            'data'   => $stores,
        ]);
    }

    public function storesStore(Request $request): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $validated = $request->validate([
            'store_code'      => 'nullable|string|max:50|unique:nmcc_stores,store_code',
            'branch_id'       => 'required|exists:branches,id',
            'vendor_id'       => 'nullable|exists:nmcc_vendors,id',
            'store_name'      => 'required|string|max:300',
            'address'         => 'nullable|string',
            'province'        => 'nullable|string|max:100',
            'city'            => 'nullable|string|max:100',
            'district'        => 'nullable|string|max:100',
            'kemendagri_code' => 'nullable|string|max:20',
            'lat'             => 'nullable|numeric',
            'lng'             => 'nullable|numeric',
            'owner_name'      => 'nullable|string|max:150',
            'owner_phone'     => 'nullable|string|max:50',
            'is_pnt_eligible' => 'nullable|boolean',
            'store_status'    => 'nullable|string|in:aktif,tutup,beralih_merek',
            'register_as_shop_sign_vendor' => 'nullable|boolean',
            'notes'           => 'nullable|string',
        ]);

        $year = date('Y');
        $count = NmccStore::where('store_code', 'like', "STR-{$year}-%")->count() + 1;
        $storeCode = !empty($validated['store_code']) ? strtoupper(trim($validated['store_code'])) : sprintf("STR-%s-%04d", $year, $count);

        $store = NmccStore::create([
            'store_code'      => $storeCode,
            'branch_id'       => $validated['branch_id'],
            'vendor_id'       => $validated['vendor_id'] ?? null,
            'store_name'      => $validated['store_name'],
            'address'         => $validated['address'] ?? null,
            'province'        => $validated['province'] ?? null,
            'city'            => $validated['city'] ?? null,
            'district'        => $validated['district'] ?? null,
            'kemendagri_code' => $validated['kemendagri_code'] ?? null,
            'lat'             => $validated['lat'] ?? null,
            'lng'             => $validated['lng'] ?? null,
            'owner_name'      => $validated['owner_name'] ?? null,
            'owner_phone'     => $validated['owner_phone'] ?? null,
            'is_pnt_eligible' => $validated['is_pnt_eligible'] ?? true,
            'store_status'    => $validated['store_status'] ?? 'aktif',
            'notes'           => $validated['notes'] ?? null,
            'created_by'      => $request->user()?->id,
            'updated_by'      => $request->user()?->id,
        ]);

        // Optionally auto-link as Shop Sign vendor in Master Vendor
        if (!empty($validated['register_as_shop_sign_vendor']) && !$store->vendor_id) {
            $vCount = NmccVendor::where('code', 'like', "VND-{$year}-%")->count() + 1;
            $vendor = NmccVendor::create([
                'code'       => sprintf("VND-%s-%04d", $year, $vCount),
                'name'       => $store->store_name . ' (Toko Shop Sign)',
                'type'       => 'shop_sign',
                'store_id'   => $store->id,
                'pic_name'   => $store->owner_name,
                'pic_phone'  => $store->owner_phone,
                'address'    => $store->address,
                'city'       => $store->city,
                'is_active'  => true,
                'created_by' => $request->user()?->id,
            ]);
            $store->update(['vendor_id' => $vendor->id]);
        }

        NmccAuditLog::record(
            'create_store',
            'master',
            $store->id,
            "Master Toko tunggal dibuat: {$store->store_code} ({$store->store_name})"
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Master Toko berhasil ditambahkan dengan satu ID unik.',
            'data'    => $store->load(['branch', 'vendor']),
        ], 201);
    }

    public function storesUpdate(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $store = NmccStore::findOrFail($id);

        $validated = $request->validate([
            'branch_id'       => 'required|exists:branches,id',
            'vendor_id'       => 'nullable|exists:nmcc_vendors,id',
            'store_name'      => 'required|string|max:300',
            'address'         => 'nullable|string',
            'province'        => 'nullable|string|max:100',
            'city'            => 'nullable|string|max:100',
            'district'        => 'nullable|string|max:100',
            'kemendagri_code' => 'nullable|string|max:20',
            'lat'             => 'nullable|numeric',
            'lng'             => 'nullable|numeric',
            'owner_name'      => 'nullable|string|max:150',
            'owner_phone'     => 'nullable|string|max:50',
            'is_pnt_eligible' => 'nullable|boolean',
            'store_status'    => 'nullable|string|in:aktif,tutup,beralih_merek',
            'notes'           => 'nullable|string',
        ]);

        $store->update([
            ...$validated,
            'updated_by' => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            'update_store',
            'master',
            $store->id,
            "Master Toko {$store->store_code} ({$store->store_name}) diperbarui."
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Data Master Toko berhasil diperbarui.',
            'data'    => $store->load(['branch', 'vendor']),
        ]);
    }

    public function storesDestroy(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request, 'approve')) {
            return $denied;
        }

        $store = NmccStore::findOrFail($id);
        NmccAuditLog::record(
            'delete_store',
            'master',
            $store->id,
            "Master Toko {$store->store_code} ({$store->store_name}) dihapus."
        );
        $store->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'Master Toko berhasil dihapus.',
        ]);
    }

    // ==========================================
    // MULTI-BRANCH COST ALLOCATION (BRD v1.3 Bagian 4.5)
    // ==========================================

    public function getAllocations(Request $request): JsonResponse
    {
        $mediaType = $request->input('media_type');
        $recordId = $request->input('media_record_id');

        $items = NmccMediaBranchAllocation::with('branch')
            ->when($mediaType, fn($q) => $q->where('media_type', $mediaType))
            ->when($recordId, fn($q) => $q->where('media_record_id', $recordId))
            ->orderBy('branch_id')
            ->get();

        return response()->json([
            'status' => 'success',
            'data'   => $items,
        ]);
    }

    public function saveAllocations(Request $request): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $validated = $request->validate([
            'media_type'        => 'required|string|in:ooh,tv,radio,portal,pnt,contract',
            'media_record_id'   => 'required|integer|min:1',
            'allocation_method' => 'required|string|in:equal,proportional_area,manual',
            'total_amount'      => 'required|numeric|min:0',
            'allocations'       => 'required|array|min:1',
            'allocations.*.branch_id'        => 'required|exists:branches,id',
            'allocations.*.allocated_amount' => 'nullable|numeric|min:0',
            'allocations.*.weight_pct'       => 'nullable|numeric|min:0|max:100',
        ]);

        $method = $validated['allocation_method'];
        $totalAmount = (float) $validated['total_amount'];
        $rows = $validated['allocations'];

        NmccMediaBranchAllocation::where('media_type', $validated['media_type'])
            ->where('media_record_id', $validated['media_record_id'])
            ->delete();

        $saved = [];
        $count = count($rows);
        foreach ($rows as $row) {
            if ($method === 'equal') {
                $pct = round(100 / $count, 2);
                $amt = round($totalAmount / $count, 2);
            } else {
                $amt = (float) ($row['allocated_amount'] ?? 0);
                $pct = $row['weight_pct'] ?? ($totalAmount > 0 ? round(($amt / $totalAmount) * 100, 2) : 0);
            }

            $saved[] = NmccMediaBranchAllocation::create([
                'media_type'        => $validated['media_type'],
                'media_record_id'   => $validated['media_record_id'],
                'branch_id'         => $row['branch_id'],
                'allocated_amount'  => $amt,
                'weight_pct'        => $pct,
                'allocation_method' => $method,
                'created_by'        => $request->user()?->id,
            ]);
        }

        NmccAuditLog::record(
            'save_branch_allocations',
            'budget',
            $validated['media_record_id'],
            "Alokasi biaya multi-cabang disimpan untuk {$validated['media_type']} #{$validated['media_record_id']} ({$method}, {$count} cabang)."
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Alokasi biaya multi-cabang berhasil disimpan.',
            'data'    => $saved,
        ]);
    }

    // ==========================================
    // MASTER REFERENCE OPTIONS (Media Types, Statuses, Kemendagri Regions - Bagian 4.1 & 4.7)
    // ==========================================

    public function masterOptions(): JsonResponse
    {
        $provinces = Branch::whereNotNull('province')
            ->distinct()
            ->orderBy('province')
            ->pluck('province')
            ->values();

        return response()->json([
            'status' => 'success',
            'data'   => [
                'provinces' => $provinces,
                'media_types' => [
                    ['code' => 'ooh_billboard', 'label' => 'OOH - Billboard / Baliho / Videotron', 'phase' => 'P0'],
                    ['code' => 'ooh_pnt',       'label' => 'OOH - Papan Nama Toko (PNT)',        'phase' => 'P0'],
                    ['code' => 'ooh_shop_sign', 'label' => 'OOH - Shop Sign (Sewa Toko 1 Tahun)', 'phase' => 'P0'],
                    ['code' => 'tv',            'label' => 'TV Broadcast',                        'phase' => 'P0'],
                    ['code' => 'radio',         'label' => 'Radio Siaran',                        'phase' => 'P0'],
                    ['code' => 'portal',        'label' => 'Portal Online (Berbayar)',            'phase' => 'P0'],
                    ['code' => 'pr',            'label' => 'PR Management (Earned)',              'phase' => 'P1'],
                    ['code' => 'hijacking',     'label' => 'Hijacking & Tactical Activation',     'phase' => 'P1'],
                ],
                'status_dictionary' => [
                    'ooh_billboard' => ['pending', 'active', 'expired', 'removed', 'on_hold', 'cancelled', 'terminated'],
                    'ooh_shop_sign' => ['pending', 'active', 'expired', 'removed', 'cancelled', 'terminated'],
                    'pnt'           => ['draft', 'design_review', 'approved', 'in_production', 'installed', 'qc_check', 'qc_passed', 'active', 'warranty', 'defect', 'rejected', 'cancelled'],
                    'tv'            => ['active', 'completed', 'cancelled', 'on_hold'],
                    'radio'         => ['active', 'completed', 'cancelled', 'on_hold'],
                    'portal'        => ['draft', 'pending', 'published', 'rejected', 'removed'],
                    'contract'      => ['draft', 'active', 'expired', 'terminated', 'cancelled'],
                    'hijacking'     => ['idea', 'assessment', 'proposal', 'approval', 'execution', 'evaluation', 'closed', 'cancelled'],
                ],
                'workflow_stages' => [
                    ['key' => 'planning',       'label' => '1. Marketing Planning',          'actor' => 'Marketing PIC'],
                    ['key' => 'pending_approval','label' => '2-3. Review & Approval Internal','actor' => 'Manager Marketing'],
                    ['key' => 'contract_po',    'label' => '4. Contract / PO',               'actor' => 'Marketing PIC & Manager Marketing'],
                    ['key' => 'execution',      'label' => '5. Execution',                   'actor' => 'Marketing PIC'],
                    ['key' => 'proof_uploaded', 'label' => '6. Upload Bukti',                'actor' => 'Marketing PIC'],
                    ['key' => 'verified',       'label' => '7. Verifikasi Bukti',            'actor' => 'Supervisor Marketing'],
                    ['key' => 'closed',         'label' => '8-10. Evaluasi, Rekonsiliasi & Closed', 'actor' => 'Manager Marketing'],
                ],
                'kemendagri_sample_codes' => [
                    ['code' => '31.71', 'name' => 'Kota Adm. Jakarta Selatan', 'type' => 'kota', 'province' => 'DKI Jakarta'],
                    ['code' => '31.73', 'name' => 'Kota Adm. Jakarta Barat',   'type' => 'kota', 'province' => 'DKI Jakarta'],
                    ['code' => '32.73', 'name' => 'Kota Bandung',              'type' => 'kota', 'province' => 'Jawa Barat'],
                    ['code' => '32.75', 'name' => 'Kota Bekasi',               'type' => 'kota', 'province' => 'Jawa Barat'],
                    ['code' => '33.74', 'name' => 'Kota Semarang',             'type' => 'kota', 'province' => 'Jawa Tengah'],
                    ['code' => '34.71', 'name' => 'Kota Yogyakarta',           'type' => 'kota', 'province' => 'DI Yogyakarta'],
                    ['code' => '35.15', 'name' => 'Kab. Sidoarjo',             'type' => 'kabupaten', 'province' => 'Jawa Timur'],
                    ['code' => '35.73', 'name' => 'Kota Malang',               'type' => 'kota', 'province' => 'Jawa Timur'],
                    ['code' => '35.78', 'name' => 'Kota Surabaya',             'type' => 'kota', 'province' => 'Jawa Timur'],
                    ['code' => '51.71', 'name' => 'Kota Denpasar',             'type' => 'kota', 'province' => 'Bali'],
                    ['code' => '12.71', 'name' => 'Kota Medan',                'type' => 'kota', 'province' => 'Sumatera Utara'],
                    ['code' => '16.71', 'name' => 'Kota Palembang',            'type' => 'kota', 'province' => 'Sumatera Selatan'],
                    ['code' => '64.71', 'name' => 'Kota Balikpapan',           'type' => 'kota', 'province' => 'Kalimantan Timur'],
                    ['code' => '73.71', 'name' => 'Kota Makassar',             'type' => 'kota', 'province' => 'Sulawesi Selatan'],
                ],
            ],
        ]);
    }
}
