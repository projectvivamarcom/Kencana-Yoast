<?php

namespace App\Http\Controllers\Api\Nmcc;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use App\Models\NmccAuditLog;
use App\Models\NmccBudgetPlan;
use App\Models\NmccContract;
use App\Models\NmccCoverageArea;
use App\Models\NmccOohPlacement;
use App\Models\NmccPntItem;
use App\Models\NmccPortalPublication;
use App\Models\NmccRadioRecord;
use App\Models\NmccTvRecord;
use App\Services\NmccEvidenceMatrixService;
use App\Services\NmccSpendSalesService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class NmccDashboardController extends Controller
{
    public function __construct(
        private readonly NmccEvidenceMatrixService $evidenceMatrixService,
        private readonly NmccSpendSalesService $spendSalesService
    ) {
    }

    /**
     * Get Executive Overview Dashboard data for NMCC (BRD v1.3 Section 4.8 & 4.12).
     * Filter minimum: tahun, bulan, jenis media, provinsi, cabang, vendor, campaign.
     */
    public function index(Request $request): JsonResponse
    {
        $year = (int) ($request->input('year') ?: date('Y'));
        $month = $request->input('month') ? (int) $request->input('month') : null;
        $mediaType = $request->input('media_type') ?: null;
        $province = $request->input('province') ?: null;
        $branchId = $request->input('branch_id') ? (int) $request->input('branch_id') : null;
        $vendorId = $request->input('vendor_id') ? (int) $request->input('vendor_id') : null;
        $campaignId = $request->input('campaign_id') ? (int) $request->input('campaign_id') : null;
        $freshnessDays = max(1, (int) ($request->input('freshness_days') ?: 30));
        $commitmentThreshold = (float) ($request->input('commitment_threshold') ?: 90.0);

        $provinceBranchIds = null;
        if ($province && $province !== 'all') {
            $provinceBranchIds = Branch::where('province', 'like', "%{$province}%")->pluck('id')->all();
        }

        // Helper closure for branch + province filtering
        $applyCommonFilters = function ($query, bool $hasVendor = true) use ($branchId, $provinceBranchIds, $vendorId, $campaignId) {
            return $query
                ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
                ->when($provinceBranchIds !== null, fn($q) => $q->whereIn('branch_id', $provinceBranchIds))
                ->when($hasVendor && $vendorId, fn($q) => $q->where('vendor_id', $vendorId))
                ->when($campaignId, fn($q) => $q->where('campaign_id', $campaignId));
        };

        // 1. Budget Overview (BRD v1.3 Section 4.5)
        $budgetQuery = NmccBudgetPlan::query()
            ->where('year', $year)
            ->when($mediaType && $mediaType !== 'all', fn($q) => $q->where('media_type', $this->normalizeBudgetMediaType($mediaType)))
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->when($provinceBranchIds !== null, fn($q) => $q->whereIn('branch_id', $provinceBranchIds))
            ->when($campaignId, fn($q) => $q->where('campaign_id', $campaignId));

        $totalApproved = (float) (clone $budgetQuery)->sum('budget_approved');
        $totalCommitted = (float) (clone $budgetQuery)->sum('budget_committed');
        $totalActual = (float) (clone $budgetQuery)->sum('budget_actual');

        // Remaining = Approved - (Committed + Actual) -> untuk keputusan menambah aktivitas
        $remaining = $totalApproved - ($totalCommitted + $totalActual);
        // Utilization = (Actual / Approved) * 100%
        $utilization = $totalApproved > 0 ? round(($totalActual / $totalApproved) * 100, 1) : 0.0;
        // Commitment Rate = ((Committed + Actual) / Approved) * 100%
        $commitmentRate = $totalApproved > 0 ? round((($totalCommitted + $totalActual) / $totalApproved) * 100, 1) : 0.0;
        // Budget Variance = Approved - Actual -> untuk rekonsiliasi Finance (realisasi saja)
        $budgetVariance = $totalApproved - $totalActual;
        $isCommitmentWarning = $commitmentRate >= $commitmentThreshold;

        // 2. Active Media Counts (P0 ONLY: Billboard, Shop Sign, PNT, TV, Radio, Portal Online)
        $oohBillboardActive = ($mediaType && !in_array($mediaType, ['all', 'ooh', 'ooh_billboard'])) ? 0 :
            $applyCommonFilters(NmccOohPlacement::query())
                ->where('status', 'active')
                ->where(fn($q) => $q->where('ooh_sub_type', '!=', 'shop_sign')->orWhereNull('ooh_sub_type'))
                ->count();

        $oohShopSignActive = ($mediaType && !in_array($mediaType, ['all', 'ooh', 'ooh_shop_sign'])) ? 0 :
            $applyCommonFilters(NmccOohPlacement::query())
                ->where('status', 'active')
                ->where('ooh_sub_type', 'shop_sign')
                ->count();

        $oohActive = $oohBillboardActive + $oohShopSignActive;

        $pntActive = ($mediaType && !in_array($mediaType, ['all', 'pnt', 'ooh_pnt'])) ? 0 :
            $applyCommonFilters(NmccPntItem::query())
                ->whereIn('status', ['installed', 'qc_passed', 'active', 'warranty'])
                ->count();

        $tvActive = ($mediaType && !in_array($mediaType, ['all', 'tv'])) ? 0 :
            $applyCommonFilters(NmccTvRecord::query())
                ->where('status', 'active')
                ->count();

        $radioActive = ($mediaType && !in_array($mediaType, ['all', 'radio'])) ? 0 :
            $applyCommonFilters(NmccRadioRecord::query())
                ->where('status', 'active')
                ->count();

        $portalActive = ($mediaType && !in_array($mediaType, ['all', 'portal'])) ? 0 :
            $applyCommonFilters(NmccPortalPublication::query())
                ->where('status', 'published')
                ->where('is_paid', true)
                ->count();

        $totalActiveMedia = $oohActive + $pntActive + $tvActive + $radioActive + $portalActive;

        // 3. Area Coverage (Cabang dengan coverage, tanpa coverage, belum terpetakan - Bagian 4.8)
        $branchScope = Branch::query()
            ->where('is_active', true)
            ->when($branchId, fn($q) => $q->where('id', $branchId))
            ->when($provinceBranchIds !== null, fn($q) => $q->whereIn('id', $provinceBranchIds))
            ->get();

        $mappedAreaBranchIds = NmccCoverageArea::distinct()->pluck('branch_id')->flip();
        $oohBranchIds = NmccOohPlacement::where('status', 'active')->pluck('branch_id');
        $pntBranchIds = NmccPntItem::whereIn('status', ['installed', 'qc_passed', 'active', 'warranty'])->pluck('branch_id');
        $radioBranchIds = NmccRadioRecord::where('status', 'active')->whereNotNull('branch_id')->pluck('branch_id');
        $tvBranchIds = NmccTvRecord::where('status', 'active')->whereNotNull('branch_id')->pluck('branch_id');
        $portalBranchIds = NmccPortalPublication::where('status', 'published')->whereNotNull('branch_id')->pluck('branch_id');

        $coveredBranchSet = collect()
            ->merge($oohBranchIds)
            ->merge($pntBranchIds)
            ->merge($radioBranchIds)
            ->merge($tvBranchIds)
            ->merge($portalBranchIds)
            ->unique()
            ->filter()
            ->flip();

        $totalBranches = $branchScope->count();
        $branchesWithCoverage = 0;
        $branchesWithoutCoverage = 0;
        $branchesNotMapped = 0;

        foreach ($branchScope as $b) {
            $hasMedia = $coveredBranchSet->has($b->id);
            $hasAreaMapped = $mappedAreaBranchIds->has($b->id) && !empty($b->latitude) && !empty($b->longitude);
            if ($hasMedia) {
                $branchesWithCoverage++;
            } elseif (!$hasAreaMapped) {
                $branchesNotMapped++;
            } else {
                $branchesWithoutCoverage++;
            }
        }
        $coverageRate = $totalBranches > 0 ? round(($branchesWithCoverage / $totalBranches) * 100, 1) : 0.0;

        // 4. PNT Overview (BRD v1.3 Bagian 4.8: Toko eligible, ditawari, setuju, terpasang, lolos QC)
        $pntQuery = $applyCommonFilters(NmccPntItem::query());
        $pntTotal = (clone $pntQuery)->count();
        $pntEligible = (clone $pntQuery)->where('is_eligible', true)->count();
        $pntOffered = (clone $pntQuery)->whereNotNull('offer_date')->count()
            ?: (clone $pntQuery)->whereIn('status', ['design_review', 'approved', 'in_production', 'installed', 'qc_check', 'qc_passed', 'active', 'warranty'])->count();
        $pntAgreed = (clone $pntQuery)->where(fn($q) => $q->whereNotNull('agreement_date')->orWhereNotNull('store_owner_agreement_proof'))->count();
        $pntInProduction = (clone $pntQuery)->where('status', 'in_production')->count();
        $pntInstalled = (clone $pntQuery)->whereIn('status', ['installed', 'qc_check', 'qc_passed', 'active', 'warranty'])->count();
        $pntQcPassed = (clone $pntQuery)->whereIn('status', ['qc_passed', 'active', 'warranty'])->count();
        $pntDefect = (clone $pntQuery)->where(fn($q) => $q->where('status', 'defect')->orWhere('board_status', 'rusak'))->count();

        // 5. Data Quality (Matriks Bukti Wajib 4.9 + Kesegaran Data > N hari)
        $matrixEval = $this->evidenceMatrixService->evaluateAll($branchId, $campaignId);

        $staleDate = now()->subDays($freshnessDays);
        $staleRecordsCount = NmccOohPlacement::where('status', 'active')->where('updated_at', '<', $staleDate)->count()
            + NmccTvRecord::where('status', 'active')->where('updated_at', '<', $staleDate)->count()
            + NmccRadioRecord::where('status', 'active')->where('updated_at', '<', $staleDate)->count()
            + NmccPntItem::whereIn('status', ['installed', 'qc_passed', 'active'])->where('updated_at', '<', $staleDate)->count();

        // 6. Alerts (BRD v1.3 Bagian 4.8: kontrak expiry, izin reklame expiry, bukti belum lengkap, underdelivery spot, keterlambatan, commitment rate)
        $alerts = [];

        if ($isCommitmentWarning) {
            $alerts[] = [
                'type'     => 'budget_warning',
                'severity' => 'danger',
                'title'    => "Peringatan Dini: Commitment Rate {$commitmentRate}%",
                'message'  => "Total komitmen + aktual melewati batas {$commitmentThreshold}%. Sisa anggaran (Remaining): Rp " . number_format($remaining, 0, ',', '.'),
                'link'     => '/nmcc/budget',
            ];
        }

        // Izin reklame Billboard akan berakhir (<= 30 hari) - NEW BRD v1.3
        $expiringPermits = NmccOohPlacement::where('status', 'active')
            ->whereNotNull('permit_expiry_date')
            ->whereDate('permit_expiry_date', '<=', now()->addDays(30))
            ->take(4)
            ->get();

        foreach ($expiringPermits as $ooh) {
            $daysLeft = (int) now()->diffInDays(Carbon::parse($ooh->permit_expiry_date), false);
            $alerts[] = [
                'type'     => 'permit_expiry',
                'severity' => $daysLeft <= 7 ? 'danger' : 'warning',
                'title'    => "Izin Reklame {$ooh->ooh_code} " . ($daysLeft < 0 ? 'Sudah Kedaluwarsa' : "Berakhir {$daysLeft} Hari"),
                'message'  => "No. Izin: " . ($ooh->permit_number ?: '-') . " | Lokasi: {$ooh->location_name}",
                'link'     => '/nmcc/ooh',
            ];
        }

        // Kontrak akan berakhir (<= 30 hari)
        $expiringContracts = NmccContract::with(['vendor'])
            ->where('status', 'active')
            ->whereNotNull('contract_end')
            ->whereDate('contract_end', '<=', now()->addDays(30))
            ->whereDate('contract_end', '>=', now())
            ->take(4)
            ->get();

        foreach ($expiringContracts as $c) {
            $daysLeft = (int) now()->diffInDays(Carbon::parse($c->contract_end), false);
            $alerts[] = [
                'type'     => 'expiry',
                'severity' => $daysLeft <= 7 ? 'danger' : 'warning',
                'title'    => "Kontrak {$c->contract_code} akan berakhir",
                'message'  => "Media {$c->media_type} - Vendor: " . ($c->vendor?->name ?? 'N/A') . " ({$daysLeft} hari lagi)",
                'link'     => '/nmcc/contracts',
            ];
        }

        // Bukti belum lengkap (per Matriks Bukti Wajib 4.9)
        if ($matrixEval['incomplete_records'] > 0) {
            $alerts[] = [
                'type'     => 'proof_missing',
                'severity' => 'warning',
                'title'    => "{$matrixEval['incomplete_records']} Record Aktif: Bukti Belum Lengkap",
                'message'  => "Skor kelengkapan Matriks Bukti Wajib: {$matrixEval['evidence_completeness_pct']}%. Lengkapi di Document Management.",
                'link'     => '/nmcc/documents',
            ];
        }

        // Underdelivery spot TV / Radio
        $tvUnderdelivered = NmccTvRecord::where('status', 'active')
            ->where('target_spots', '>', 0)
            ->whereRaw('actual_spots < target_spots * 0.5')
            ->take(2)
            ->get();

        foreach ($tvUnderdelivered as $tv) {
            $alerts[] = [
                'type'     => 'underdelivery',
                'severity' => 'danger',
                'title'    => "Underdelivery Spot TV: {$tv->station_name}",
                'message'  => "Tercapai {$tv->actual_spots} dari target {$tv->target_spots} spot.",
                'link'     => '/nmcc/tv',
            ];
        }

        $radioUnderdelivered = NmccRadioRecord::where('status', 'active')
            ->where('target_spots', '>', 0)
            ->whereRaw('actual_spots < target_spots * 0.5')
            ->take(2)
            ->get();

        foreach ($radioUnderdelivered as $rad) {
            $alerts[] = [
                'type'     => 'underdelivery',
                'severity' => 'danger',
                'title'    => "Underdelivery Spot Radio: {$rad->station_name}",
                'message'  => "Tercapai {$rad->actual_spots} dari target {$rad->target_spots} spot.",
                'link'     => '/nmcc/radio',
            ];
        }

        // Keterlambatan PNT / Re-approval needed
        $latePnt = NmccPntItem::whereIn('status', ['draft', 'design_review', 'approved', 'in_production'])
            ->whereNotNull('request_date')
            ->whereDate('request_date', '<', now()->subDays(30))
            ->count();
        if ($latePnt > 0) {
            $alerts[] = [
                'type'     => 'overdue',
                'severity' => 'warning',
                'title'    => "{$latePnt} Pengajuan PNT Terlambat (>30 hari)",
                'message'  => "Terdapat pengajuan PNT yang belum selesai terpasang melebihi 30 hari sejak pengajuan.",
                'link'     => '/nmcc/pnt',
            ];
        }

        // 7. Spend vs Sales Result (P0 - Bagian 4.8 & 4.12)
        $spendVsSales = $this->spendSalesService->calculate($year, $month, $branchId, $province, $mediaType);

        // 8. Regional Distribution (OOH Billboard, Shop Sign, PNT)
        $regions = ['Jawa', 'Sumatera', 'Kalimantan', 'Sulawesi', 'Bali & Nusa Tenggara', 'Maluku & Papua'];
        $regionalDistribution = [];
        foreach ($regions as $reg) {
            $branchIdsInRegion = Branch::where('region', 'like', "%{$reg}%")->pluck('id');
            $branchCount = $branchIdsInRegion->count();
            $oohCount = NmccOohPlacement::whereIn('branch_id', $branchIdsInRegion)->where('status', 'active')->count();
            $pntCount = NmccPntItem::whereIn('branch_id', $branchIdsInRegion)->whereIn('status', ['installed', 'qc_passed', 'active', 'warranty'])->count();
            $regionalDistribution[] = [
                'region'       => $reg,
                'branch_count' => $branchCount,
                'ooh_count'    => $oohCount,
                'pnt_count'    => $pntCount,
                'total'        => $oohCount + $pntCount,
            ];
        }

        // 9. P1 Modules Status (Gated - NOT displayed as active P0 data unless enabled)
        $p1Modules = [
            'is_p1_enabled' => false,
            'components'    => [
                ['key' => 'pr_overview',      'label' => 'PR Overview',      'phase' => 'P1', 'status' => 'inactive_p1', 'description' => 'Aktif setelah modul PR Management (P1) dirilis.'],
                ['key' => 'hijacking_overview','label' => 'Hijacking Overview','phase' => 'P1', 'status' => 'inactive_p1', 'description' => 'Aktif setelah modul Hijacking Program (P1) dirilis.'],
                ['key' => 'media_compliance', 'label' => 'Media Compliance', 'phase' => 'P1', 'status' => 'inactive_p1', 'description' => 'Aktif setelah modul Performance Evaluation (P1) dirilis.'],
                ['key' => 'branch_growth',    'label' => 'Branch Growth',    'phase' => 'P1', 'status' => 'inactive_p1', 'description' => 'Aktif setelah modul Performance Evaluation (P1) & baseline tahun lalu tersedia.'],
            ],
        ];

        return response()->json([
            'status' => 'success',
            'data'   => [
                'year'   => $year,
                'month'  => $month,
                'budget' => [
                    'approved'                   => $totalApproved,
                    'committed'                  => $totalCommitted,
                    'actual'                     => $totalActual,
                    'remaining'                  => $remaining,
                    'utilization'                => $utilization,
                    'commitment_rate'            => $commitmentRate,
                    'variance'                   => $budgetVariance,
                    'is_commitment_rate_warning' => $isCommitmentWarning,
                    'commitment_threshold'       => $commitmentThreshold,
                    'remaining_note'             => 'Remaining = Approved − (Committed + Actual), dipakai untuk keputusan menambah aktivitas.',
                    'variance_note'              => 'Budget Variance = Approved − Actual, dipakai saat rekonsiliasi Finance yang mencatat realisasi saja.',
                ],
                'data_quality' => [
                    'evidence_completeness_pct' => $matrixEval['evidence_completeness_pct'],
                    'stale_records_count'       => $staleRecordsCount,
                    'freshness_threshold_days'  => $freshnessDays,
                    'total_active_records'      => $matrixEval['total_records'],
                    'records_with_evidence'     => $matrixEval['complete_records'],
                    'incomplete_records_count'  => $matrixEval['incomplete_records'],
                ],
                'active_media' => [
                    'ooh'           => $oohActive,
                    'ooh_billboard' => $oohBillboardActive,
                    'ooh_shop_sign' => $oohShopSignActive,
                    'pnt'           => $pntActive,
                    'tv'            => $tvActive,
                    'radio'         => $radioActive,
                    'portal'        => $portalActive,
                    'total'         => $totalActiveMedia,
                ],
                'coverage' => [
                    'total_branches'      => $totalBranches,
                    'covered_branches'    => $branchesWithCoverage,
                    'uncovered_branches'  => $branchesWithoutCoverage,
                    'not_mapped_branches' => $branchesNotMapped,
                    'coverage_rate'       => $coverageRate,
                ],
                'pnt_overview' => [
                    'total'         => $pntTotal,
                    'eligible'      => $pntEligible,
                    'offered'       => $pntOffered,
                    'agreed'        => $pntAgreed,
                    'in_production' => $pntInProduction,
                    'installed'     => $pntInstalled,
                    'qc_passed'     => $pntQcPassed,
                    'defect'        => $pntDefect,
                ],
                'spend_vs_sales'        => $spendVsSales,
                'alerts'                => $alerts,
                'regional_distribution' => $regionalDistribution,
                'p1_modules'            => $p1Modules,
            ],
        ]);
    }

    private function normalizeBudgetMediaType(string $mediaType): string
    {
        return match ($mediaType) {
            'ooh_billboard', 'ooh_shop_sign' => 'ooh',
            'ooh_pnt' => 'pnt',
            default => $mediaType,
        };
    }

    /**
     * Audit trail logs for NMCC activities
     */
    public function auditLogs(Request $request): JsonResponse
    {
        $module = $request->input('module');
        $logs = NmccAuditLog::with('user')
            ->when($module && $module !== 'all', fn($q) => $q->where('module', $module))
            ->orderBy('id', 'desc')
            ->paginate($request->input('per_page', 20));

        return response()->json([
            'status' => 'success',
            'data'   => $logs,
        ]);
    }
}
