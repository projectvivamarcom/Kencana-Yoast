<?php

namespace App\Http\Controllers\Api\Nmcc;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use App\Models\NmccAuditLog;
use App\Models\NmccBranchBusinessMetric;
use App\Models\NmccBudgetPlan;
use App\Models\NmccCampaign;
use App\Models\NmccContract;
use App\Models\NmccEvaluation;
use App\Models\NmccHijackingProgram;
use App\Models\NmccKpiTarget;
use App\Models\NmccOohPlacement;
use App\Models\NmccPntItem;
use App\Models\NmccPortalPublication;
use App\Models\NmccPrPitch;
use App\Models\NmccRadioRecord;
use App\Models\NmccSalesResult;
use App\Models\NmccTvRecord;
use App\Models\NmccVendor;
use App\Services\NmccSpendSalesService;
use App\Traits\NmccAccessControl;
use App\Traits\NmccPdpProtection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NmccEvaluationReportController extends Controller
{
    use NmccAccessControl;
    use NmccPdpProtection;

    public function __construct(private readonly NmccSpendSalesService $spendSalesService)
    {
    }

    // ==========================================
    // MASTER: VENDORS & CAMPAIGNS
    // ==========================================

    public function vendorsIndex(Request $request): JsonResponse
    {
        $type = $request->input('type') ?? $request->input('category');
        $search = $request->input('search');

        $vendors = NmccVendor::with('store')
            ->when($type && $type !== 'all', fn($q) => $q->where('type', $type))
            ->when($search, fn($q) => $q->where(fn($s) => $s->where('name', 'like', "%{$search}%")->orWhere('code', 'like', "%{$search}%")->orWhere('pic_name', 'like', "%{$search}%")))
            ->orderBy('name')
            ->get()
            ->map(function ($v) {
                $v->category = $v->type; // frontend alias
                return $v;
            });

        return response()->json([
            'status' => 'success',
            'data'   => $vendors,
        ]);
    }

    public function vendorsStore(Request $request): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $validated = $request->validate([
            'name'         => 'required|string|max:200',
            'type'         => 'nullable|string|max:100',
            'category'     => 'nullable|string|max:100',
            'store_id'     => 'nullable|exists:nmcc_stores,id',
            'pic_name'     => 'nullable|string|max:150',
            'pic_phone'    => 'nullable|string|max:50',
            'pic_email'    => 'nullable|email|max:150',
            'address'      => 'nullable|string|max:500',
            'city'         => 'nullable|string|max:100',
            'bank_name'    => 'nullable|string|max:150',
            'bank_account' => 'nullable|string|max:100',
            'npwp'         => 'nullable|string|max:50',
            'rating'       => 'nullable|integer|between:1,5',
            'is_active'    => 'nullable|boolean',
            'notes'        => 'nullable|string',
        ]);

        $year = date('Y');
        $count = NmccVendor::where('code', 'like', "VND-{$year}-%")->count() + 1;
        $code = sprintf("VND-%s-%04d", $year, $count);
        $resolvedType = $validated['type'] ?? $validated['category'] ?? 'ooh';

        $vendor = NmccVendor::create([
            ...$validated,
            'type'       => $resolvedType,
            'code'       => $code,
            'rating'     => $validated['rating'] ?? 5,
            'is_active'  => $validated['is_active'] ?? true,
            'created_by' => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            'create_vendor',
            'master',
            $vendor->id,
            "Master vendor media dibuat: {$vendor->code} ({$vendor->name})"
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Vendor media berhasil ditambahkan.',
            'data'    => $vendor,
        ], 201);
    }

    public function vendorsUpdate(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $vendor = NmccVendor::findOrFail($id);

        $validated = $request->validate([
            'name'         => 'required|string|max:200',
            'type'         => 'nullable|string|max:100',
            'category'     => 'nullable|string|max:100',
            'store_id'     => 'nullable|exists:nmcc_stores,id',
            'pic_name'     => 'nullable|string|max:150',
            'pic_phone'    => 'nullable|string|max:50',
            'pic_email'    => 'nullable|email|max:150',
            'address'      => 'nullable|string|max:500',
            'city'         => 'nullable|string|max:100',
            'bank_name'    => 'nullable|string|max:150',
            'bank_account' => 'nullable|string|max:100',
            'npwp'         => 'nullable|string|max:50',
            'rating'       => 'nullable|integer|between:1,5',
            'is_active'    => 'nullable|boolean',
            'notes'        => 'nullable|string',
        ]);

        $resolvedType = $validated['type'] ?? $validated['category'] ?? $vendor->type;
        $vendor->update([
            ...$validated,
            'type' => $resolvedType,
        ]);

        NmccAuditLog::record(
            'update_vendor',
            'master',
            $vendor->id,
            "Master vendor {$vendor->code} ({$vendor->name}) diperbarui."
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Data vendor media berhasil diperbarui.',
            'data'    => $vendor,
        ]);
    }

    public function vendorsDestroy(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request, 'approve')) {
            return $denied;
        }

        $vendor = NmccVendor::findOrFail($id);

        NmccAuditLog::record(
            'delete_vendor',
            'master',
            $vendor->id,
            "Master vendor {$vendor->code} ({$vendor->name}) dihapus."
        );

        $vendor->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'Vendor media berhasil dihapus.',
        ]);
    }

    public function campaignsIndex(Request $request): JsonResponse
    {
        $search = $request->input('search');
        $status = $request->input('status');
        $campaigns = NmccCampaign::query()
            ->when($search, fn($q) => $q->where('name', 'like', "%{$search}%")->orWhere('code', 'like', "%{$search}%"))
            ->when($status && $status !== 'all', fn($q) => $q->where('status', $status))
            ->orderBy('id', 'desc')
            ->get()
            ->map(function ($c) {
                $c->budget = $c->total_budget;
                return $c;
            });

        return response()->json([
            'status' => 'success',
            'data'   => $campaigns,
        ]);
    }

    public function campaignsStore(Request $request): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $validated = $request->validate([
            'name'         => 'required|string|max:200',
            'code'         => 'nullable|string|max:50|unique:nmcc_campaigns,code',
            'type'         => 'nullable|string|max:100',
            'start_date'   => 'nullable|date',
            'end_date'     => 'nullable|date|after_or_equal:start_date',
            'total_budget' => 'nullable|numeric|min:0',
            'budget'       => 'nullable|numeric|min:0',
            'objective'    => 'nullable|string',
            'description'  => 'nullable|string',
            'status'       => 'nullable|string|in:active,draft,completed,cancelled',
            'is_active'    => 'nullable|boolean',
        ]);

        $year = date('Y');
        $count = NmccCampaign::where('code', 'like', "CMP-{$year}-%")->count() + 1;
        $code = !empty($validated['code']) ? $validated['code'] : sprintf("CMP-%s-%04d", $year, $count);
        $budgetVal = $validated['total_budget'] ?? $validated['budget'] ?? 0;

        $campaign = NmccCampaign::create([
            ...$validated,
            'code'         => $code,
            'total_budget' => $budgetVal,
            'status'       => $validated['status'] ?? 'active',
            'is_active'    => $validated['is_active'] ?? true,
            'created_by'   => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            'create_campaign',
            'master',
            $campaign->id,
            "Master campaign dibuat: {$campaign->code} ({$campaign->name})"
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Campaign berhasil dibuat.',
            'data'    => $campaign,
        ], 201);
    }

    public function campaignsUpdate(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $campaign = NmccCampaign::findOrFail($id);

        $validated = $request->validate([
            'name'         => 'required|string|max:200',
            'type'         => 'nullable|string|max:100',
            'start_date'   => 'nullable|date',
            'end_date'     => 'nullable|date',
            'total_budget' => 'nullable|numeric|min:0',
            'budget'       => 'nullable|numeric|min:0',
            'objective'    => 'nullable|string',
            'description'  => 'nullable|string',
            'status'       => 'nullable|string|in:active,draft,completed,cancelled',
            'is_active'    => 'nullable|boolean',
        ]);

        $budgetVal = $validated['total_budget'] ?? $validated['budget'] ?? $campaign->total_budget;
        $campaign->update([
            ...$validated,
            'total_budget' => $budgetVal,
        ]);

        NmccAuditLog::record(
            'update_campaign',
            'master',
            $campaign->id,
            "Master campaign {$campaign->code} ({$campaign->name}) diperbarui."
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Campaign berhasil diperbarui.',
            'data'    => $campaign,
        ]);
    }

    public function campaignsDestroy(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request, 'approve')) {
            return $denied;
        }

        $campaign = NmccCampaign::findOrFail($id);

        NmccAuditLog::record(
            'delete_campaign',
            'master',
            $campaign->id,
            "Master campaign {$campaign->code} ({$campaign->name}) dihapus."
        );

        $campaign->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'Campaign berhasil dihapus.',
        ]);
    }

    // ==========================================
    // KPI TARGETS & EVALUATIONS
    // ==========================================

    public function kpiIndex(Request $request): JsonResponse
    {
        $year = (int) ($request->input('year') ?: date('Y'));
        $mediaType = $request->input('media_type');

        $kpis = NmccKpiTarget::with(['branch', 'campaign'])
            ->where('year', $year)
            ->when($mediaType && $mediaType !== 'all', fn($q) => $q->where('media_type', $mediaType))
            ->orderBy('id', 'desc')
            ->get();

        return response()->json([
            'status' => 'success',
            'data'   => $kpis,
        ]);
    }

    public function kpiStore(Request $request): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request, 'approve')) {
            return $denied;
        }

        $validated = $request->validate([
            'media_type'   => 'required|string|in:ooh,tv,radio,portal,pnt,pr,hijacking',
            'year'         => 'required|integer|min:2020|max:2035',
            'month'        => 'nullable|integer|between:1,12',
            'branch_id'    => 'nullable|exists:branches,id',
            'campaign_id'  => 'nullable|exists:nmcc_campaigns,id',
            'target_name'  => 'required|string|max:200',
            'target_value' => 'required|numeric',
            'target_unit'  => 'nullable|string|max:50',
            'description'  => 'nullable|string',
        ]);

        $kpi = NmccKpiTarget::create([
            ...$validated,
            'created_by' => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            'create_kpi_target',
            'evaluation',
            $kpi->id,
            "Target KPI {$kpi->target_name} ({$kpi->media_type}) ditetapkan: {$kpi->target_value} {$kpi->target_unit}"
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Target KPI media berhasil disimpan.',
            'data'    => $kpi->load(['branch', 'campaign']),
        ], 201);
    }

    public function kpiDestroy(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request, 'approve')) {
            return $denied;
        }

        $kpi = NmccKpiTarget::findOrFail($id);
        $kpi->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'Target KPI media berhasil dihapus.',
        ]);
    }

    public function evaluationIndex(Request $request): JsonResponse
    {
        $mediaType = $request->input('media_type');
        $evaluations = NmccEvaluation::with(['evaluator', 'creator'])
            ->when($mediaType && $mediaType !== 'all', fn($q) => $q->where('media_type', $mediaType))
            ->orderBy('id', 'desc')
            ->paginate($request->input('per_page', 15));

        return response()->json([
            'status' => 'success',
            'data'   => $evaluations,
        ]);
    }

    public function evaluationStore(Request $request): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request, 'verify')) {
            return $denied;
        }

        $validated = $request->validate([
            'media_type'           => 'required|string|in:ooh,tv,radio,portal,pnt,pr,hijacking',
            'media_record_id'      => 'nullable|integer',
            'evaluation_date'      => 'required|date',
            'period_start'         => 'nullable|date',
            'period_end'           => 'nullable|date',
            'compliance_score'     => 'nullable|integer|between:0,100',
            'effectiveness_score'  => 'nullable|integer|between:0,100',
            'recommendation'       => 'required|string|in:maintain,optimize,expand,rotate,renegotiate,stop',
            'recommendation_notes' => 'nullable|string',
            'notes'                => 'nullable|string',
        ]);

        $eval = NmccEvaluation::create([
            ...$validated,
            'evaluator_user_id' => $request->user()?->id,
            'created_by'        => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            'create_evaluation',
            'evaluation',
            $eval->id,
            "Evaluasi performa {$eval->media_type} dibuat dengan rekomendasi: {$eval->recommendation}"
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Evaluasi performa media berhasil disimpan.',
            'data'    => $eval->load(['evaluator']),
        ], 201);
    }

    // ==========================================
    // FASE P1: 2x2 GROWTH MATRIX & PROGRAM IMPACT SCORECARD (BRD v1.3 Bagian 4.11)
    // ==========================================

    public function getBranchGrowthMatrix(Request $request): JsonResponse
    {
        $year = (int) ($request->input('year') ?: date('Y'));
        $branches = Branch::where('is_active', true)->orderBy('sort_order')->get();

        // Load real imported Sales Results & Business Metrics (no fabricated numbers!)
        $salesThisYear = NmccSalesResult::where('year', $year)
            ->selectRaw('branch_id, SUM(tonnage_ton) as tonnage, SUM(sales_amount_rp) as revenue')
            ->groupBy('branch_id')
            ->get()
            ->keyBy('branch_id');

        $salesLastYear = NmccSalesResult::where('year', $year - 1)
            ->selectRaw('branch_id, SUM(tonnage_ton) as tonnage, SUM(sales_amount_rp) as revenue')
            ->groupBy('branch_id')
            ->get()
            ->keyBy('branch_id');

        $existingMetrics = NmccBranchBusinessMetric::where('year', $year)->get()->keyBy('branch_id');
        $spendSales = $this->spendSalesService->calculate($year);
        $spendByBranch = collect($spendSales['branches'])->keyBy('branch_id');

        $matrixItems = [];
        $measuredItems = [];
        $investmentValues = [];
        $growthValues = [];

        foreach ($branches as $branch) {
            $metric = $existingMetrics->get($branch->id);
            $curSales = $salesThisYear->get($branch->id);
            $prevSales = $salesLastYear->get($branch->id);
            $spendInfo = $spendByBranch->get($branch->id);

            $investment = (float) ($spendInfo['actual_media_rp'] ?? 0);
            $revenueAmount = $curSales ? (float) $curSales->revenue : ($metric ? (float) $metric->revenue_amount : 0.0);
            $baselineRevenue = $prevSales ? (float) $prevSales->revenue : ($metric ? (float) $metric->baseline_revenue : 0.0);
            $tonnage = $curSales ? (float) $curSales->tonnage : ($metric ? (float) $metric->tonnage_ton : 0.0);
            $baselineTonnage = $prevSales ? (float) $prevSales->tonnage : ($metric ? (float) $metric->baseline_tonnage_ton : 0.0);

            // BRD 4.11 Growth = (Periode ini - Baseline) / Baseline * 100%
            $growthRate = null;
            if ($baselineRevenue > 0 && $revenueAmount > 0) {
                $growthRate = round((($revenueAmount - $baselineRevenue) / $baselineRevenue) * 100, 1);
            } elseif ($metric && $metric->growth_rate_pct !== null && (float) $metric->baseline_revenue > 0) {
                $growthRate = (float) $metric->growth_rate_pct;
            }

            $tonnageGrowth = ($baselineTonnage > 0 && $tonnage > 0)
                ? round((($tonnage - $baselineTonnage) / $baselineTonnage) * 100, 1)
                : null;

            $row = [
                'branch_id'               => $branch->id,
                'branch_code'             => $branch->code,
                'branch_name'             => $branch->name,
                'city'                    => $branch->city,
                'region'                  => $branch->region,
                'media_investment_amount' => $investment,
                'growth_rate_pct'         => $growthRate,
                'tonnage_growth_pct'      => $tonnageGrowth,
                'revenue_amount'          => $revenueAmount,
                'baseline_revenue'        => $baselineRevenue,
                'tonnage_ton'             => $tonnage,
                'baseline_tonnage_ton'    => $baselineTonnage,
                'transaction_count'       => $metric?->transaction_count,
                'new_customers_count'     => $metric?->new_customers_count,
                'quadrant'                => 'Belum Terukur',
            ];

            $matrixItems[] = $row;
            if ($growthRate !== null) {
                $measuredItems[] = $row;
                $investmentValues[] = $investment;
                $growthValues[] = $growthRate;
            }
        }

        // Calculate medians from measured branches only
        sort($investmentValues);
        sort($growthValues);
        $measuredCount = count($measuredItems);
        $mid = (int) floor($measuredCount / 2);
        $medianInvestment = $measuredCount > 0 ? $investmentValues[$mid] : 0.0;
        $medianGrowth = $measuredCount > 0 ? $growthValues[$mid] : 0.0;

        $quadrants = [
            'Expand'   => [],
            'Maintain' => [],
            'Optimize' => [],
            'Evaluate' => [],
        ];

        foreach ($matrixItems as &$item) {
            if ($item['growth_rate_pct'] !== null) {
                $quadrant = NmccBranchBusinessMetric::determineQuadrant(
                    $item['growth_rate_pct'],
                    $item['media_investment_amount'],
                    $medianGrowth,
                    $medianInvestment
                );
                $item['quadrant'] = $quadrant;
                $quadrants[$quadrant][] = $item;
            }
        }
        unset($item);

        $measuredOnly = array_values(array_filter($matrixItems, fn($i) => $i['growth_rate_pct'] !== null));
        usort($measuredOnly, fn($a, $b) => $b['growth_rate_pct'] <=> $a['growth_rate_pct']);
        $top10 = array_slice($measuredOnly, 0, 10);
        $lowest10 = array_slice(array_reverse($measuredOnly), 0, 10);

        // 4-Level Program Scorecard (Real data or "belum terukur" per BRD 4.11)
        $tvDelivery = NmccTvRecord::where('status', 'active')->where('target_spots', '>', 0)
            ->selectRaw('AVG((actual_spots * 1.0 / target_spots) * 100) as avg_del')->value('avg_del');
        $nationalGrowth = $measuredCount > 0 ? round(array_sum(array_column($measuredOnly, 'growth_rate_pct')) / $measuredCount, 1) : null;

        return response()->json([
            'status' => 'success',
            'data'   => [
                'is_p1'             => true,
                'phase_note'        => 'Modul Performance Evaluation merupakan Fase P1 (BRD v1.3 Bagian 4.6 & 4.11). Level yang datanya belum tersedia ditampilkan "belum terukur".',
                'year'              => $year,
                'total_branches'    => count($matrixItems),
                'measured_branches' => $measuredCount,
                'median_investment' => $medianInvestment,
                'median_growth_pct' => $medianGrowth,
                'quadrants'         => [
                    'expand'   => ['label' => 'Peluang Ekspansi (Expand)', 'description' => 'Growth tinggi, biaya rendah.', 'count' => count($quadrants['Expand']), 'branches' => $quadrants['Expand']],
                    'maintain' => ['label' => 'Pertahankan (Maintain / Optimize)', 'description' => 'Investasi sejalan dengan growth.', 'count' => count($quadrants['Maintain']), 'branches' => $quadrants['Maintain']],
                    'optimize' => ['label' => 'Cek Penyebab (Gap Check)', 'description' => 'Investasi & growth sama-sama rendah.', 'count' => count($quadrants['Optimize']), 'branches' => $quadrants['Optimize']],
                    'evaluate' => ['label' => 'Evaluasi (Rotate / Renegotiate / Stop)', 'description' => 'Biaya tinggi namun growth rendah.', 'count' => count($quadrants['Evaluate']), 'branches' => $quadrants['Evaluate']],
                ],
                'top_10_growth'    => $top10,
                'lowest_10_growth' => $lowest10,
                'scorecard_4_level' => [
                    'level_1_delivery' => [
                        'metric' => 'Delivery: Actual vs Target Spot / Media Terpasang',
                        'score'  => $tvDelivery !== null ? round((float) $tvDelivery, 1) : null,
                        'unit'   => '%',
                        'status' => $tvDelivery !== null ? 'Terukur' : 'belum terukur',
                    ],
                    'level_2_exposure' => [
                        'metric' => 'Exposure: Cabang/Wilayah Tercakup',
                        'score'  => count(array_filter($matrixItems, fn($i) => $i['media_investment_amount'] > 0)),
                        'unit'   => 'Cabang',
                        'status' => 'Terukur',
                    ],
                    'level_3_response' => [
                        'metric' => 'Response: Leads / Inquiry / Traffic Cabang (Open Item 15)',
                        'score'  => null,
                        'unit'   => 'Inquiries',
                        'status' => 'belum terukur',
                    ],
                    'level_4_business' => [
                        'metric' => 'Business: Growth Tonase & Rp vs Baseline',
                        'score'  => $nationalGrowth,
                        'unit'   => '%',
                        'status' => $nationalGrowth !== null ? 'Terukur' : 'belum terukur',
                    ],
                ],
                'disclaimer' => 'Angka ini menunjukkan keterkaitan, bukan bukti sebab-akibat tunggal. Harga, kompetitor, dan operasional cabang tetap berpengaruh.',
            ],
        ]);
    }

    public function storeBranchMetrics(Request $request): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $validated = $request->validate([
            'branch_id'               => 'required|exists:branches,id',
            'year'                    => 'required|integer|min:2020|max:2035',
            'month'                   => 'nullable|integer|between:1,12',
            'revenue_amount'          => 'required|numeric|min:0',
            'tonnage_ton'             => 'nullable|numeric|min:0',
            'baseline_revenue'        => 'nullable|numeric|min:0',
            'baseline_tonnage_ton'    => 'nullable|numeric|min:0',
            'growth_rate_pct'         => 'required|numeric',
            'benchmark_branch_id'     => 'nullable|exists:branches,id',
            'program_uplift_pct'      => 'nullable|numeric',
            'media_investment_amount' => 'nullable|numeric|min:0',
            'transaction_count'       => 'nullable|integer|min:0',
            'new_customers_count'     => 'nullable|integer|min:0',
        ]);

        $periodStr = sprintf('%04d-%02d', $validated['year'], $validated['month'] ?? 1);

        $metric = NmccBranchBusinessMetric::updateOrCreate(
            [
                'branch_id' => $validated['branch_id'],
                'year'      => $validated['year'],
                'month'     => $validated['month'] ?? null,
            ],
            [
                ...$validated,
                'period'     => $periodStr,
                'created_by' => $request->user()?->id,
            ]
        );

        NmccAuditLog::record(
            'store_branch_metric',
            'evaluation',
            $metric->id,
            "Metrik bisnis cabang ID {$validated['branch_id']} periode {$periodStr} disimpan: Growth {$validated['growth_rate_pct']}%"
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Metrik bisnis cabang berhasil disimpan oleh Marketing.',
            'data'    => $metric->load(['branch']),
        ]);
    }

    // ==========================================
    // OUTPUT REPORTS (BRD v1.3 Bagian 5.5: 9 P0 + 7 P1)
    // Protected by UU No. 27/2022 PDP Compliance
    // ==========================================

    public function getReport(Request $request, string $reportType): JsonResponse
    {
        $year = (int) ($request->input('year') ?: date('Y'));
        $month = $request->input('month') ? (int) $request->input('month') : null;
        $branchId = $request->input('branch_id') ? (int) $request->input('branch_id') : null;
        $province = $request->input('province') ?: null;
        $mediaType = $request->input('media_type') ?: null;
        $canViewUnmasked = $this->canViewUnmaskedPdp($request->user());

        $provinceBranchIds = null;
        if ($province && $province !== 'all') {
            $provinceBranchIds = Branch::where('province', 'like', "%{$province}%")->pluck('id')->all();
        }

        switch ($reportType) {
            case 'national-performance':
                return response()->json([
                    'status' => 'success',
                    'data'   => [
                        'ooh'    => NmccOohPlacement::with(['branch', 'vendor', 'store'])->when($branchId, fn($q) => $q->where('branch_id', $branchId))->where('status', 'active')->get(),
                        'tv'     => NmccTvRecord::with(['vendor'])->when($branchId, fn($q) => $q->where('branch_id', $branchId))->where('status', 'active')->get(),
                        'radio'  => NmccRadioRecord::with(['branch', 'vendor'])->when($branchId, fn($q) => $q->where('branch_id', $branchId))->where('status', 'active')->get(),
                        'portal' => NmccPortalPublication::with(['branch'])->when($branchId, fn($q) => $q->where('branch_id', $branchId))->where('status', 'published')->where('is_paid', true)->get(),
                        'pnt'    => NmccPntItem::with(['branch', 'vendor', 'store'])->when($branchId, fn($q) => $q->where('branch_id', $branchId))->whereIn('status', ['installed', 'qc_passed', 'active', 'warranty'])->get()
                            ->map(function ($item) use ($canViewUnmasked) {
                                if (!$canViewUnmasked) $item->store_pic_phone = $this->maskPhone($item->store_pic_phone);
                                return $item;
                            }),
                    ],
                ]);

            case 'budget-realization':
                $plans = NmccBudgetPlan::with(['branch', 'campaign'])
                    ->where('year', $year)
                    ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
                    ->when($mediaType && $mediaType !== 'all', fn($q) => $q->where('media_type', $mediaType))
                    ->get()
                    ->map(function ($p) {
                        $p->remaining = $p->remaining_budget;
                        $p->budget_utilization = $p->budget_utilization;
                        $p->commitment_rate = $p->commitment_rate;
                        $p->budget_variance = $p->budget_variance;
                        return $p;
                    });
                return response()->json([
                    'status' => 'success',
                    'data'   => $plans,
                ]);

            case 'spend-vs-sales':
                $result = $this->spendSalesService->calculate($year, $month, $branchId, $province, $mediaType);
                return response()->json([
                    'status' => 'success',
                    'data'   => $result['branches'],
                    'meta'   => [
                        'national'                   => $result['national'],
                        'national_unallocated_group' => $result['national_unallocated_group'],
                        'disclaimer'                 => $result['disclaimer'],
                    ],
                ]);

            case 'contract-expiry':
                $days = (int) ($request->input('days') ?: 60);
                $contracts = NmccContract::with(['branch', 'vendor'])
                    ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
                    ->whereNotNull('contract_end')
                    ->whereDate('contract_end', '<=', now()->addDays($days))
                    ->orderBy('contract_end')
                    ->get();
                return response()->json([
                    'status' => 'success',
                    'data'   => $contracts,
                ]);

            case 'ooh-placement':
                $items = NmccOohPlacement::with(['branch', 'vendor', 'store', 'campaign'])
                    ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
                    ->when($provinceBranchIds !== null, fn($q) => $q->whereIn('branch_id', $provinceBranchIds))
                    ->orderBy('id', 'desc')
                    ->get();
                return response()->json(['status' => 'success', 'data' => $items]);

            case 'tv-radio-airing':
                return response()->json([
                    'status' => 'success',
                    'data'   => [
                        'tv'    => NmccTvRecord::with(['vendor', 'airProofs'])->when($branchId, fn($q) => $q->where('branch_id', $branchId))->get(),
                        'radio' => NmccRadioRecord::with(['vendor', 'airProofs'])->when($branchId, fn($q) => $q->where('branch_id', $branchId))->get(),
                    ],
                ]);

            case 'portal-publication':
                $items = NmccPortalPublication::with(['branch', 'vendor', 'campaign'])
                    ->where('is_paid', true)
                    ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
                    ->get();
                return response()->json(['status' => 'success', 'data' => $items]);

            case 'pnt-installation':
                $items = NmccPntItem::with(['branch', 'store', 'vendor', 'approvals'])
                    ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
                    ->get();
                if (!$canViewUnmasked) {
                    $items->transform(function ($item) {
                        $item->store_pic_phone = $this->maskPhone($item->store_pic_phone);
                        return $item;
                    });
                }
                return response()->json(['status' => 'success', 'data' => $items]);

            case 'area-coverage':
                $branches = Branch::query()
                    ->when($branchId, fn($q) => $q->where('id', $branchId))
                    ->when($provinceBranchIds !== null, fn($q) => $q->whereIn('id', $provinceBranchIds))
                    ->orderBy('sort_order')
                    ->get();
                return response()->json(['status' => 'success', 'data' => $branches]);

            // P1 Reports (marked with phase metadata)
            case 'pr-coverage':
                $pitches = NmccPrPitch::with(['mediaContact', 'campaign', 'publication'])->get();
                if (!$canViewUnmasked) {
                    $pitches->transform(function ($item) {
                        if ($item->mediaContact) {
                            $item->mediaContact->contact_phone = $this->maskPhone($item->mediaContact->contact_phone);
                            $item->mediaContact->contact_email = $this->maskEmail($item->mediaContact->contact_email);
                        }
                        return $item;
                    });
                }
                return response()->json(['status' => 'success', 'phase' => 'P1', 'data' => $pitches]);

            case 'hijacking-activity':
                $items = NmccHijackingProgram::with(['campaign', 'vendor', 'approver'])->get();
                return response()->json(['status' => 'success', 'phase' => 'P1', 'data' => $items]);

            case 'compliance':
                $evals = NmccEvaluation::with(['evaluator'])->get();
                return response()->json(['status' => 'success', 'phase' => 'P1', 'data' => $evals]);

            case 'effectiveness':
                $evals = NmccEvaluation::with(['evaluator'])->whereNotNull('recommendation')->get();
                return response()->json(['status' => 'success', 'phase' => 'P1', 'data' => $evals]);

            case 'branch-growth':
            case 'investment-vs-growth':
                $matrix = $this->getBranchGrowthMatrix($request)->getData(true);
                return response()->json([
                    'status' => 'success',
                    'phase'  => 'P1',
                    'data'   => $matrix['data']['top_10_growth'] ?? [],
                    'meta'   => $matrix['data'] ?? null,
                ]);

            case 'program-impact':
                $matrix = $this->getBranchGrowthMatrix($request)->getData(true);
                return response()->json([
                    'status' => 'success',
                    'phase'  => 'P1',
                    'data'   => $matrix['data']['scorecard_4_level'] ?? [],
                    'meta'   => $matrix['data'] ?? null,
                ]);

            default:
                return response()->json(['status' => 'error', 'message' => 'Jenis laporan tidak ditemukan.'], 404);
        }
    }
}
