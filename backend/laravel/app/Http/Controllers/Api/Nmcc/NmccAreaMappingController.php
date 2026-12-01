<?php

namespace App\Http\Controllers\Api\Nmcc;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use App\Models\NmccAuditLog;
use App\Models\NmccCoverageArea;
use App\Models\NmccOohPlacement;
use App\Models\NmccPntItem;
use App\Models\NmccPortalPublication;
use App\Models\NmccRadioRecord;
use App\Models\NmccTvRecord;
use App\Services\NmccEvidenceMatrixService;
use App\Traits\NmccAccessControl;
use App\Traits\NmccPdpProtection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NmccAreaMappingController extends Controller
{
    use NmccAccessControl;
    use NmccPdpProtection;

    public function __construct(private readonly NmccEvidenceMatrixService $evidenceMatrixService)
    {
    }

    /**
     * Get complete National Area Mapping data for 60+ branches, Kemendagri coverage codes, and P0 media layers (BRD v1.3 Bagian 4.1).
     */
    public function index(Request $request): JsonResponse
    {
        $mediaType = $request->input('media_type'); // all, ooh_billboard, ooh_pnt, ooh_shop_sign, tv, radio, portal
        $region = $request->input('region');
        $province = $request->input('province');
        $branchId = $request->input('branch_id') ? (int) $request->input('branch_id') : null;
        $status = $request->input('status'); // all, strong, medium, low, no_coverage, not_mapped
        $year = $request->input('year') ? (int) $request->input('year') : null;
        $month = $request->input('month') ? (int) $request->input('month') : null;

        $branches = Branch::query()
            ->where('is_active', true)
            ->when($region && $region !== 'all', fn($q) => $q->where('region', 'like', "%{$region}%"))
            ->when($province && $province !== 'all', fn($q) => $q->where('province', 'like', "%{$province}%"))
            ->when($branchId, fn($q) => $q->where('id', $branchId))
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        // Precompute Kemendagri code overlap counts across branches
        $codeOverlapCounts = NmccCoverageArea::whereNotNull('kemendagri_code')
            ->selectRaw('kemendagri_code, COUNT(DISTINCT branch_id) as branch_cnt')
            ->groupBy('kemendagri_code')
            ->pluck('branch_cnt', 'kemendagri_code');

        // Precompute evidence status per record from Matrix 4.9
        $matrixEval = $this->evidenceMatrixService->evaluateAll();
        $evidenceMap = collect($matrixEval['records'])
            ->keyBy(fn($r) => $r['module'] . ':' . $r['record_id']);

        $canViewUnmasked = $this->canViewUnmaskedPdp($request->user());

        $mappingData = [];
        $totalOohPoints = 0;
        $totalPntPoints = 0;
        $statusSummary = [
            'strong'      => 0,
            'medium'      => 0,
            'low'         => 0,
            'no_coverage' => 0,
            'not_mapped'  => 0,
        ];

        foreach ($branches as $branch) {
            $oohItems = NmccOohPlacement::with(['pic', 'vendor'])
                ->where('branch_id', $branch->id)
                ->where('status', 'active')
                ->when($year, fn($q) => $q->where(fn($sub) => $sub->whereYear('contract_start', '<=', $year)->orWhereNull('contract_start')))
                ->when($month && $year, fn($q) => $q->where(fn($sub) => $sub->whereMonth('contract_start', '<=', $month)->orWhereNull('contract_start')))
                ->get()
                ->map(function ($item) use ($evidenceMap) {
                    $ev = $evidenceMap->get('ooh:' . $item->id);
                    return [
                        'id'             => $item->id,
                        'ooh_code'       => $item->ooh_code,
                        'location_name'  => $item->location_name,
                        'ooh_type'       => $item->ooh_type,
                        'ooh_sub_type'   => $item->ooh_sub_type ?: 'billboard',
                        'lat'            => $item->lat,
                        'lng'            => $item->lng,
                        'contract_start' => $item->contract_start?->format('Y-m-d'),
                        'contract_end'   => $item->contract_end?->format('Y-m-d'),
                        'total_cost'     => (float) $item->total_cost,
                        'pic_name'       => $item->pic?->name ?? '-',
                        'status'         => $item->status,
                        'evidence_badge' => $ev['badge_label'] ?? 'Belum Dicek',
                    ];
                });

            $billboardItems = $oohItems->where('ooh_sub_type', '!=', 'shop_sign')->values();
            $shopSignItems = $oohItems->where('ooh_sub_type', 'shop_sign')->values();

            $pntItems = NmccPntItem::with(['pic'])
                ->where('branch_id', $branch->id)
                ->whereIn('status', ['installed', 'qc_passed', 'active', 'warranty'])
                ->get()
                ->map(function ($item) use ($evidenceMap) {
                    $ev = $evidenceMap->get('pnt:' . $item->id);
                    return [
                        'id'             => $item->id,
                        'pnt_code'       => $item->pnt_code,
                        'store_name'     => $item->store_name,
                        'store_address'  => $item->store_address,
                        'store_lat'      => $item->store_lat,
                        'store_lng'      => $item->store_lng,
                        'total_cost'     => (float) $item->total_cost,
                        'pic_name'       => $item->pic?->name ?? '-',
                        'status'         => $item->status,
                        'evidence_badge' => $ev['badge_label'] ?? 'Belum Dicek',
                    ];
                });

            $tvCount = NmccTvRecord::where('branch_id', $branch->id)->where('status', 'active')->count();
            $radioCount = NmccRadioRecord::where('branch_id', $branch->id)->where('status', 'active')->count();
            $portalCount = NmccPortalPublication::where('branch_id', $branch->id)->where('status', 'published')->where('is_paid', true)->count();

            $coverageAreas = NmccCoverageArea::where('branch_id', $branch->id)
                ->get(['id', 'area_name', 'area_type', 'kemendagri_code', 'province', 'is_primary'])
                ->map(function ($a) use ($codeOverlapCounts) {
                    return [
                        'id'              => $a->id,
                        'area_name'       => $a->area_name,
                        'area_type'       => $a->area_type,
                        'kemendagri_code' => $a->kemendagri_code,
                        'province'        => $a->province,
                        'is_primary'      => $a->is_primary,
                        'overlap_count'   => $a->kemendagri_code ? (int) ($codeOverlapCounts[$a->kemendagri_code] ?? 1) : 1,
                    ];
                });

            $totalBillboard = $billboardItems->count();
            $totalShopSign = $shopSignItems->count();
            $totalOoh = $oohItems->count();
            $totalPnt = $pntItems->count();
            $totalActive = $totalOoh + $totalPnt + $tvCount + $radioCount + $portalCount;

            $totalOohPoints += $totalOoh;
            $totalPntPoints += $totalPnt;

            $hasCoordinates = !empty($branch->latitude) && !empty($branch->longitude);
            $hasCoverageMapped = $coverageAreas->count() > 0;

            // Gap Status classification (BRD v1.3: Strong, Medium, Low, No Coverage, Not Mapped)
            if ($totalActive >= 5) {
                $gapStatus = 'strong';
                $gapLabel = 'Strong Coverage';
                $gapBadgeClass = 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20';
                $statusSummary['strong']++;
            } elseif ($totalActive >= 2) {
                $gapStatus = 'medium';
                $gapLabel = 'Medium Coverage';
                $gapBadgeClass = 'bg-blue-500/10 text-blue-600 border-blue-500/20';
                $statusSummary['medium']++;
            } elseif ($totalActive === 1) {
                $gapStatus = 'low';
                $gapLabel = 'Low Coverage';
                $gapBadgeClass = 'bg-amber-500/10 text-amber-600 border-amber-500/20';
                $statusSummary['low']++;
            } elseif (!$hasCoordinates || !$hasCoverageMapped) {
                $gapStatus = 'not_mapped';
                $gapLabel = 'Not Mapped';
                $gapBadgeClass = 'bg-slate-500/10 text-slate-600 border-slate-500/20';
                $statusSummary['not_mapped']++;
            } else {
                $gapStatus = 'no_coverage';
                $gapLabel = 'No Coverage';
                $gapBadgeClass = 'bg-red-500/10 text-red-600 border-red-500/20';
                $statusSummary['no_coverage']++;
            }

            if ($status && $status !== 'all' && $status !== $gapStatus) {
                continue;
            }

            // Optional media_type layer filter
            if ($mediaType && $mediaType !== 'all') {
                $hasSelectedLayer = match ($mediaType) {
                    'ooh', 'ooh_billboard' => $totalBillboard > 0,
                    'ooh_shop_sign'        => $totalShopSign > 0,
                    'pnt', 'ooh_pnt'       => $totalPnt > 0,
                    'tv'                   => $tvCount > 0,
                    'radio'                => $radioCount > 0,
                    'portal'               => $portalCount > 0,
                    default                => true,
                };
                if (!$hasSelectedLayer) {
                    continue;
                }
            }

            $mappingData[] = [
                'branch_id'       => $branch->id,
                'code'            => $branch->code,
                'name'            => $branch->name,
                'type'            => $branch->type,
                'region'          => $branch->region,
                'province'        => $branch->province,
                'city'            => $branch->city,
                'address'         => $branch->address,
                'lat'             => (float) $branch->latitude,
                'lng'             => (float) $branch->longitude,
                'pic_name'        => $branch->pic_name,
                'pic_phone'       => $canViewUnmasked ? $branch->pic_phone : $this->maskPhone($branch->pic_phone),
                'coverage_areas'  => $coverageAreas,
                'gap_status'      => $gapStatus,
                'gap_label'       => $gapLabel,
                'gap_badge_class' => $gapBadgeClass,
                'media_counts'    => [
                    'ooh'           => $totalOoh,
                    'ooh_billboard' => $totalBillboard,
                    'ooh_shop_sign' => $totalShopSign,
                    'pnt'           => $totalPnt,
                    'tv'            => $tvCount,
                    'radio'         => $radioCount,
                    'portal'        => $portalCount,
                    'total'         => $totalActive,
                ],
                'ooh_markers'       => $billboardItems,
                'shop_sign_markers' => $shopSignItems,
                'pnt_markers'       => $pntItems,
            ];
        }

        return response()->json([
            'status' => 'success',
            'data'   => [
                'branches' => $mappingData,
                'summary'  => [
                    'total_branches'   => count($mappingData),
                    'total_ooh_dots'   => $totalOohPoints,
                    'total_pnt_dots'   => $totalPntPoints,
                    'status_breakdown' => $statusSummary,
                ],
                'layers' => [
                    'p0' => ['ooh_billboard', 'ooh_pnt', 'ooh_shop_sign', 'tv', 'radio', 'portal'],
                    'p1' => ['pr', 'hijacking'],
                ],
            ],
        ]);
    }

    /**
     * Store new Coverage Area with official Kemendagri administrative code (BRD v1.3 Bagian 4.1).
     */
    public function storeCoverageArea(Request $request): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $validated = $request->validate([
            'branch_id'       => 'required|exists:branches,id',
            'area_name'       => 'required|string|max:200',
            'area_type'       => 'required|string|in:provinsi,kota,kabupaten,kecamatan',
            'kemendagri_code' => ['required', 'string', 'max:20', 'regex:/^\d{2}(\.\d{2}(\.\d{2})?)?$/'],
            'province'        => 'nullable|string|max:100',
            'lat'             => 'nullable|numeric',
            'lng'             => 'nullable|numeric',
            'polygon_coords'  => 'nullable|string',
            'is_primary'      => 'nullable|boolean',
        ], [
            'kemendagri_code.required' => 'Kode wilayah administrasi resmi Kemendagri wajib diisi (mis. 35.78 atau 35.78.01).',
            'kemendagri_code.regex'    => 'Format kode Kemendagri harus XX, XX.XX, atau XX.XX.XX (contoh: 35.78 atau 35.78.01).',
        ]);

        $parts = explode('.', $validated['kemendagri_code']);
        $area = NmccCoverageArea::create([
            ...$validated,
            'province_code' => $parts[0] ?? null,
            'regency_code'  => isset($parts[1]) ? ($parts[0] . '.' . $parts[1]) : null,
            'district_code' => isset($parts[2]) ? $validated['kemendagri_code'] : null,
            'created_by'    => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            'create_coverage_area',
            'mapping',
            $area->id,
            "Wilayah coverage {$area->area_name} (Kode Kemendagri: {$area->kemendagri_code}) ditambahkan ke Cabang #{$area->branch_id}."
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Wilayah coverage resmi Kemendagri berhasil ditambahkan.',
            'data'    => $area,
        ]);
    }

    /**
     * Delete a coverage area.
     */
    public function deleteCoverageArea(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $area = NmccCoverageArea::findOrFail($id);
        NmccAuditLog::record(
            'delete_coverage_area',
            'mapping',
            $area->id,
            "Wilayah coverage {$area->area_name} ({$area->kemendagri_code}) dihapus dari Cabang #{$area->branch_id}."
        );
        $area->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'Wilayah coverage berhasil dihapus.',
        ]);
    }
}
