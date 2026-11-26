<?php

namespace App\Http\Controllers\Api\Nmcc;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use App\Models\NmccAuditLog;
use App\Models\NmccBudgetPlan;
use App\Models\NmccContract;
use App\Models\NmccEvaluation;
use App\Models\NmccHijackingProgram;
use App\Models\NmccOohPlacement;
use App\Models\NmccPntItem;
use App\Models\NmccPortalPublication;
use App\Models\NmccRadioRecord;
use App\Models\NmccTvRecord;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class NmccDashboardController extends Controller
{
    /**
     * Get Executive Overview Dashboard data for NMCC (BRD v1.2 Section 4).
     */
    public function index(Request $request): JsonResponse
    {
        $year = (int) ($request->input('year') ?: date('Y'));
        $month = $request->input('month') ? (int) $request->input('month') : null;
        $branchId = $request->input('branch_id') ? (int) $request->input('branch_id') : null;
        $campaignId = $request->input('campaign_id') ? (int) $request->input('campaign_id') : null;

        // 1. Budget Overview (BRD v1.2 Formulas)
        $budgetQuery = NmccBudgetPlan::query()->where('year', $year);
        if ($branchId) $budgetQuery->where('branch_id', $branchId);
        if ($campaignId) $budgetQuery->where('campaign_id', $campaignId);

        $totalApproved = (float) (clone $budgetQuery)->sum('budget_approved');
        $totalCommitted = (float) (clone $budgetQuery)->sum('budget_committed');
        $totalActual = (float) (clone $budgetQuery)->sum('budget_actual');

        // Remaining = Approved - (Committed + Actual)
        $remaining = max(0, $totalApproved - ($totalCommitted + $totalActual));
        // Utilization = (Actual / Approved) * 100%
        $utilization = $totalApproved > 0 ? round(($totalActual / $totalApproved) * 100, 1) : 0;
        // Commitment Rate = ((Committed + Actual) / Approved) * 100%
        $commitmentRate = $totalApproved > 0 ? round((($totalCommitted + $totalActual) / $totalApproved) * 100, 1) : 0;
        $budgetVariance = $totalApproved - $totalActual;
        $isCommitmentWarning = $commitmentRate >= 90.0;

        // 2. Active Media Counts
        $oohActive = NmccOohPlacement::query()
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->when($campaignId, fn($q) => $q->where('campaign_id', $campaignId))
            ->where('status', 'active')
            ->count();

        $tvActive = NmccTvRecord::query()
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->when($campaignId, fn($q) => $q->where('campaign_id', $campaignId))
            ->where('status', 'active')
            ->count();

        $radioActive = NmccRadioRecord::query()
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->when($campaignId, fn($q) => $q->where('campaign_id', $campaignId))
            ->where('status', 'active')
            ->count();

        $portalActive = NmccPortalPublication::query()
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->when($campaignId, fn($q) => $q->where('campaign_id', $campaignId))
            ->where('status', 'published')
            ->count();

        $pntActive = NmccPntItem::query()
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->when($campaignId, fn($q) => $q->where('campaign_id', $campaignId))
            ->whereIn('status', ['installed', 'qc_passed', 'active', 'warranty'])
            ->count();

        $hijackingActive = NmccHijackingProgram::query()
            ->when($campaignId, fn($q) => $q->where('campaign_id', $campaignId))
            ->where('status', 'execution')
            ->count();

        $totalActiveMedia = $oohActive + $tvActive + $radioActive + $portalActive + $pntActive + $hijackingActive;

        // 3. Area Coverage & Branches status (Tersinkronisasi Realtime dengan Master Jaringan Cabang)
        $totalBranches = Branch::where('is_active', true)->count() ?: Branch::count();
        $coveredBranchIds = collect();

        $oohBranchIds = NmccOohPlacement::where('status', 'active')->pluck('branch_id');
        $pntBranchIds = NmccPntItem::whereIn('status', ['installed', 'qc_passed', 'active'])->pluck('branch_id');
        $radioBranchIds = NmccRadioRecord::where('status', 'active')->whereNotNull('branch_id')->pluck('branch_id');
        $tvBranchIds = NmccTvRecord::where('status', 'active')->whereNotNull('branch_id')->pluck('branch_id');

        $coveredBranchIds = $coveredBranchIds
            ->merge($oohBranchIds)
            ->merge($pntBranchIds)
            ->merge($radioBranchIds)
            ->merge($tvBranchIds)
            ->unique()
            ->filter();

        $branchesWithCoverage = $coveredBranchIds->count();
        $branchesWithoutCoverage = max(0, $totalBranches - $branchesWithCoverage);
        $coverageRate = $totalBranches > 0 ? round(($branchesWithCoverage / $totalBranches) * 100, 1) : 0;

        // 4. Media Compliance & Delivery
        $tvDeliveryAvg = NmccTvRecord::where('status', 'active')->where('target_spots', '>', 0)
            ->selectRaw('AVG((actual_spots / target_spots) * 100) as avg_delivery')
            ->value('avg_delivery') ?: 0;

        $radioDeliveryAvg = NmccRadioRecord::where('status', 'active')->where('target_spots', '>', 0)
            ->selectRaw('AVG((actual_spots / target_spots) * 100) as avg_delivery')
            ->value('avg_delivery') ?: 0;

        $evalComplianceAvg = NmccEvaluation::whereYear('evaluation_date', $year)
            ->whereNotNull('compliance_score')
            ->avg('compliance_score') ?: 0;

        // 5. PNT Breakdown
        $pntTotal = NmccPntItem::count();
        $pntInProduction = NmccPntItem::where('status', 'in_production')->count();
        $pntInstalled = NmccPntItem::whereIn('status', ['installed', 'qc_check'])->count();
        $pntQcPassed = NmccPntItem::whereIn('status', ['qc_passed', 'active', 'warranty'])->count();
        $pntDefect = NmccPntItem::where('status', 'defect')->count();

        // 6. PR & Portal breakdown
        $prTotal = NmccPortalPublication::count();
        $prWithBacklink = NmccPortalPublication::where('backlink_exists', true)->count();
        $prRegional = NmccPortalPublication::whereNotNull('branch_id')->count();
        $prNasional = max(0, $prTotal - $prRegional);

        // 7. Hijacking Pipeline
        $hijackingPipeline = [
            'idea'       => NmccHijackingProgram::where('status', 'idea')->count(),
            'assessment' => NmccHijackingProgram::where('status', 'assessment')->count(),
            'proposal'   => NmccHijackingProgram::where('status', 'proposal')->count(),
            'approval'   => NmccHijackingProgram::where('status', 'approval')->count(),
            'execution'  => NmccHijackingProgram::where('status', 'execution')->count(),
            'evaluation' => NmccHijackingProgram::where('status', 'evaluation')->count(),
            'closed'     => NmccHijackingProgram::where('status', 'closed')->count(),
        ];

        // 8. DATA QUALITY & EVIDENCE COMPLETION (BRD v1.2 Section 4.5.2)
        $evidenceChecks = [
            'ooh'       => ['total' => NmccOohPlacement::where('status', 'active')->count(), 'valid' => NmccOohPlacement::where('status', 'active')->whereNotNull('installation_photo')->count()],
            'portal'    => ['total' => NmccPortalPublication::where('status', 'published')->count(), 'valid' => NmccPortalPublication::where('status', 'published')->whereNotNull('proof_screenshot')->count()],
            'tv'        => ['total' => NmccTvRecord::where('status', 'active')->count(), 'valid' => NmccTvRecord::where('status', 'active')->has('airProofs')->count()],
            'radio'     => ['total' => NmccRadioRecord::where('status', 'active')->count(), 'valid' => NmccRadioRecord::where('status', 'active')->has('airProofs')->count()],
            'contracts' => ['total' => NmccContract::where('status', 'active')->count(), 'valid' => NmccContract::where('status', 'active')->has('documents')->count()],
            'pnt'       => ['total' => NmccPntItem::whereIn('status', ['installed', 'qc_passed', 'active'])->count(), 'valid' => NmccPntItem::whereIn('status', ['installed', 'qc_passed', 'active'])->has('documents')->count()],
        ];

        $totalActiveEvidenceRecords = array_sum(array_column($evidenceChecks, 'total'));
        $totalValidEvidenceRecords = array_sum(array_column($evidenceChecks, 'valid'));
        $evidenceCompletenessPct = $totalActiveEvidenceRecords > 0 ? round(($totalValidEvidenceRecords / $totalActiveEvidenceRecords) * 100, 1) : 100.0;

        // Stale records (> 30 days without update)
        $freshnessThresholdDays = 30;
        $staleDate = now()->subDays($freshnessThresholdDays);
        $staleRecordsCount = NmccOohPlacement::where('status', 'active')->where('updated_at', '<', $staleDate)->count()
            + NmccTvRecord::where('status', 'active')->where('updated_at', '<', $staleDate)->count()
            + NmccRadioRecord::where('status', 'active')->where('updated_at', '<', $staleDate)->count()
            + NmccPntItem::whereIn('status', ['installed', 'active'])->where('updated_at', '<', $staleDate)->count();

        // 9. Alerts (Krusial Manajemen & Finance)
        $alerts = [];

        // Alert: Commitment Rate > 90% (Peringatan Dini Overspend)
        if ($isCommitmentWarning) {
            $alerts[] = [
                'type'     => 'budget_warning',
                'severity' => 'danger',
                'title'    => "Peringatan Dini: Commitment Rate {$commitmentRate}%",
                'message'  => "Alokasi budget telah terikat melebihi 90% sebelum seluruh invoice masuk. Total Committed: Rp " . number_format($totalCommitted, 0, ',', '.'),
                'link'     => '/nmcc/budget',
            ];
        }

        // Alert: Kontrak Mendekati Expiry (<= 30 hari)
        $expiringContracts = NmccContract::with(['vendor', 'branch'])
            ->where('status', 'active')
            ->whereNotNull('contract_end')
            ->whereDate('contract_end', '<=', now()->addDays(30))
            ->whereDate('contract_end', '>=', now())
            ->take(4)
            ->get();

        foreach ($expiringContracts as $c) {
            $daysLeft = now()->diffInDays(Carbon::parse($c->contract_end), false);
            $alerts[] = [
                'type'     => 'expiry',
                'severity' => $daysLeft <= 7 ? 'danger' : 'warning',
                'title'    => "Kontrak {$c->contract_code} akan berakhir",
                'message'  => "Media {$c->media_type} - Vendor: " . ($c->vendor?->name ?? 'N/A') . " ({$daysLeft} hari lagi)",
                'link'     => '/nmcc/contracts',
            ];
        }

        // Alert: OOH Tanpa Bukti Pasang
        $oohMissingPhotos = NmccOohPlacement::where('status', 'active')
            ->whereNull('installation_photo')
            ->take(3)
            ->get();

        foreach ($oohMissingPhotos as $ooh) {
            $alerts[] = [
                'type'     => 'proof_missing',
                'severity' => 'warning',
                'title'    => "OOH {$ooh->ooh_code} belum ada foto pasang",
                'message'  => "Lokasi: {$ooh->location_name}",
                'link'     => '/nmcc/ooh',
            ];
        }

        // Alert: Underdelivery Spot TV / Radio
        $tvUnderdelivered = NmccTvRecord::where('status', 'active')
            ->where('target_spots', '>', 0)
            ->whereRaw('actual_spots < target_spots * 0.5')
            ->where('end_date', '<=', now()->addDays(14))
            ->take(2)
            ->get();

        foreach ($tvUnderdelivered as $tv) {
            $alerts[] = [
                'type'     => 'underdelivery',
                'severity' => 'danger',
                'title'    => "TV Spot di bawah 50%: {$tv->station_name}",
                'message'  => "Tercapai {$tv->actual_spots} dari target {$tv->target_spots} spot",
                'link'     => '/nmcc/tv',
            ];
        }

        // Alert: PNT dengan status Defect
        $pntDefects = NmccPntItem::where('status', 'defect')->take(2)->get();
        foreach ($pntDefects as $pnt) {
            $alerts[] = [
                'type'     => 'defect',
                'severity' => 'danger',
                'title'    => "Defek Papan Nama: {$pnt->store_name}",
                'message'  => "Catatan: " . ($pnt->defect_notes ?: 'Perlu perbaikan vendor'),
                'link'     => '/nmcc/pnt',
            ];
        }

        // 10. Media Distribution by Region
        $regions = ['Jawa', 'Sumatera', 'Kalimantan', 'Sulawesi', 'Bali & Nusa Tenggara', 'Maluku & Papua'];
        $regionalDistribution = [];
        foreach ($regions as $reg) {
            $branchIdsInRegion = Branch::where('region', 'like', "%{$reg}%")->pluck('id');
            $branchCount = $branchIdsInRegion->count();
            $oohCount = NmccOohPlacement::whereIn('branch_id', $branchIdsInRegion)->where('status', 'active')->count();
            $pntCount = NmccPntItem::whereIn('branch_id', $branchIdsInRegion)->whereIn('status', ['installed', 'qc_passed', 'active'])->count();
            $regionalDistribution[] = [
                'region'       => $reg,
                'branch_count' => $branchCount,
                'ooh_count'    => $oohCount,
                'pnt_count'    => $pntCount,
                'total'        => $oohCount + $pntCount,
            ];
        }

        return response()->json([
            'status' => 'success',
            'data'   => [
                'year'   => $year,
                'budget' => [
                    'approved'                   => $totalApproved,
                    'committed'                  => $totalCommitted,
                    'actual'                     => $totalActual,
                    'remaining'                  => $remaining,
                    'utilization'                => $utilization,
                    'commitment_rate'            => $commitmentRate,
                    'variance'                   => $budgetVariance,
                    'is_commitment_rate_warning' => $isCommitmentWarning,
                ],
                'data_quality' => [
                    'evidence_completeness_pct' => $evidenceCompletenessPct,
                    'stale_records_count'       => $staleRecordsCount,
                    'freshness_threshold_days'  => $freshnessThresholdDays,
                    'total_active_records'      => $totalActiveEvidenceRecords,
                    'records_with_evidence'     => $totalValidEvidenceRecords,
                ],
                'active_media' => [
                    'ooh'       => $oohActive,
                    'tv'        => $tvActive,
                    'radio'     => $radioActive,
                    'portal'    => $portalActive,
                    'pnt'       => $pntActive,
                    'hijacking' => $hijackingActive,
                    'total'     => $totalActiveMedia,
                ],
                'coverage' => [
                    'total_branches'     => $totalBranches,
                    'covered_branches'   => $branchesWithCoverage,
                    'uncovered_branches' => $branchesWithoutCoverage,
                    'coverage_rate'      => $coverageRate,
                ],
                'compliance' => [
                    'tv_delivery_rate'    => round($tvDeliveryAvg, 1),
                    'radio_delivery_rate' => round($radioDeliveryAvg, 1),
                    'evaluation_score'    => round($evalComplianceAvg, 1),
                ],
                'pnt_overview' => [
                    'total'         => $pntTotal,
                    'in_production' => $pntInProduction,
                    'installed'     => $pntInstalled,
                    'qc_passed'     => $pntQcPassed,
                    'defect'        => $pntDefect,
                ],
                'pr_overview' => [
                    'total'         => $prTotal,
                    'with_backlink' => $prWithBacklink,
                    'nasional'      => $prNasional,
                    'regional'      => $prRegional,
                ],
                'hijacking_pipeline'    => $hijackingPipeline,
                'alerts'                => $alerts,
                'regional_distribution' => $regionalDistribution,
                'phasing'               => [
                    'growth_matrix' => ['is_p1' => true, 'label' => 'Fase P1 - Program Impact & Branch Growth Scorecard'],
                ],
            ],
        ]);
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
