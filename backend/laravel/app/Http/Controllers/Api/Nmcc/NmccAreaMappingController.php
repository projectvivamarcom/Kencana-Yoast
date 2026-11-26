<?php

namespace App\Http\Controllers\Api\Nmcc;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use App\Models\NmccCoverageArea;
use App\Models\NmccOohPlacement;
use App\Models\NmccPntItem;
use App\Models\NmccPortalPublication;
use App\Models\NmccRadioRecord;
use App\Models\NmccTvRecord;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NmccAreaMappingController extends Controller
{
    /**
     * Get complete National Area Mapping data for 60 branches and map layers.
     */
    public function index(Request $request): JsonResponse
    {
        $mediaType = $request->input('media_type'); // all, ooh, pnt, tv, radio, portal
        $region = $request->input('region');
        $status = $request->input('status'); // all, strong, medium, low, no_coverage

        $branches = Branch::query()
            ->when($region && $region !== 'all', fn($q) => $q->where('region', 'like', "%{$region}%"))
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        $mappingData = [];
        $totalOohPoints = 0;
        $totalPntPoints = 0;
        $statusSummary = [
            'strong'      => 0,
            'medium'      => 0,
            'low'         => 0,
            'no_coverage' => 0,
        ];

        foreach ($branches as $branch) {
            $oohItems = NmccOohPlacement::where('branch_id', $branch->id)
                ->where('status', 'active')
                ->select(['id', 'ooh_code', 'location_name', 'ooh_type', 'lat', 'lng', 'contract_end', 'status'])
                ->get();

            $pntItems = NmccPntItem::where('branch_id', $branch->id)
                ->whereIn('status', ['installed', 'qc_passed', 'active', 'warranty'])
                ->select(['id', 'pnt_code', 'store_name', 'store_address', 'store_lat', 'store_lng', 'status'])
                ->get();

            $tvCount = NmccTvRecord::where('branch_id', $branch->id)->where('status', 'active')->count();
            $radioCount = NmccRadioRecord::where('branch_id', $branch->id)->where('status', 'active')->count();
            $portalCount = NmccPortalPublication::where('branch_id', $branch->id)->where('status', 'published')->count();

            $coverageAreas = NmccCoverageArea::where('branch_id', $branch->id)->get(['id', 'area_name', 'area_type', 'is_primary']);

            $totalOoh = $oohItems->count();
            $totalPnt = $pntItems->count();
            $totalActive = $totalOoh + $totalPnt + $tvCount + $radioCount + $portalCount;

            $totalOohPoints += $totalOoh;
            $totalPntPoints += $totalPnt;

            // Gap Status classification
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
            } else {
                $gapStatus = 'no_coverage';
                $gapLabel = 'No Coverage';
                $gapBadgeClass = 'bg-red-500/10 text-red-600 border-red-500/20';
                $statusSummary['no_coverage']++;
            }

            if ($status && $status !== 'all' && $status !== $gapStatus) {
                continue;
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
                'pic_phone'       => $branch->pic_phone,
                'coverage_areas'  => $coverageAreas,
                'gap_status'      => $gapStatus,
                'gap_label'       => $gapLabel,
                'gap_badge_class' => $gapBadgeClass,
                'media_counts'    => [
                    'ooh'    => $totalOoh,
                    'pnt'    => $totalPnt,
                    'tv'     => $tvCount,
                    'radio'  => $radioCount,
                    'portal' => $portalCount,
                    'total'  => $totalActive,
                ],
                'ooh_markers'     => $oohItems,
                'pnt_markers'     => $pntItems,
            ];
        }

        return response()->json([
            'status' => 'success',
            'data' => [
                'branches' => $mappingData,
                'summary'  => [
                    'total_branches'  => count($mappingData),
                    'total_ooh_dots'  => $totalOohPoints,
                    'total_pnt_dots'  => $totalPntPoints,
                    'status_breakdown' => $statusSummary,
                ],
            ],
        ]);
    }

    /**
     * Store new Coverage Area for a branch.
     */
    public function storeCoverageArea(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'branch_id'      => 'required|exists:branches,id',
            'area_name'      => 'required|string|max:200',
            'area_type'      => 'nullable|string|in:kota,kabupaten,kecamatan',
            'province'       => 'nullable|string|max:100',
            'lat'            => 'nullable|numeric',
            'lng'            => 'nullable|numeric',
            'polygon_coords' => 'nullable|string',
            'is_primary'     => 'nullable|boolean',
        ]);

        $area = NmccCoverageArea::create([
            ...$validated,
            'created_by' => $request->user()?->id,
        ]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Wilayah coverage berhasil ditambahkan.',
            'data'    => $area,
        ]);
    }

    /**
     * Delete a coverage area.
     */
    public function deleteCoverageArea(int $id): JsonResponse
    {
        $area = NmccCoverageArea::findOrFail($id);
        $area->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'Wilayah coverage berhasil dihapus.',
        ]);
    }
}
