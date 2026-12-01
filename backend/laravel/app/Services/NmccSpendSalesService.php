<?php

namespace App\Services;

use App\Models\Branch;
use App\Models\NmccBudgetPlan;
use App\Models\NmccMediaBranchAllocation;
use App\Models\NmccSalesResult;

class NmccSpendSalesService
{
    /**
     * Compute Spend vs Sales Result (BRD v1.3 Bagian 4.5 & 4.12):
     * - Actual media per cabang memakai alokasi 4.5 (NmccMediaBranchAllocation) atau alokasi budget_actual per cabang.
     * - Media yang belum dialokasikan masuk kelompok "Nasional" dan hanya dihitung di level nasional.
     * - Cost per Ton = Actual media (Rp) / Tonase penjualan (ton)
     * - Media-to-Sales Ratio = Actual media (Rp) / Nilai penjualan (Rp) * 100%
     * - Sales per Rp1 Media = Nilai penjualan (Rp) / Actual media (Rp)
     * - Cabang dengan tonase atau penjualan nol ditampilkan "tidak dapat dihitung" (null).
     */
    public function calculate(int $year, ?int $month = null, ?int $branchId = null, ?string $province = null, ?string $mediaType = null): array
    {
        $branches = Branch::query()
            ->where('is_active', true)
            ->when($branchId, fn($q) => $q->where('id', $branchId))
            ->when($province && $province !== 'all', fn($q) => $q->where('province', 'like', "%{$province}%"))
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        // Sales results for the selected year (and optional month)
        $salesQuery = NmccSalesResult::where('year', $year)
            ->when($month, fn($q) => $q->where('month', $month))
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId));

        $salesByBranch = (clone $salesQuery)
            ->selectRaw('branch_id, SUM(tonnage_ton) as total_tonnage, SUM(sales_amount_rp) as total_sales')
            ->groupBy('branch_id')
            ->get()
            ->keyBy('branch_id');

        // Actual media from Budget Plans (allocated per branch vs national/unallocated)
        $budgetQuery = NmccBudgetPlan::where('year', $year)
            ->when($mediaType && $mediaType !== 'all', fn($q) => $q->where('media_type', $mediaType));

        $branchActualFromBudget = (clone $budgetQuery)
            ->whereNotNull('branch_id')
            ->selectRaw('branch_id, SUM(budget_actual) as total_actual')
            ->groupBy('branch_id')
            ->pluck('total_actual', 'branch_id');

        $nationalUnallocatedBudgetActual = (float) (clone $budgetQuery)
            ->whereNull('branch_id')
            ->sum('budget_actual');

        // Multi-branch explicit allocations from NmccMediaBranchAllocation
        $allocQuery = NmccMediaBranchAllocation::query()
            ->when($mediaType && $mediaType !== 'all', fn($q) => $q->where('media_type', $mediaType));

        $allocatedPerBranch = (clone $allocQuery)
            ->selectRaw('branch_id, SUM(allocated_amount) as total_allocated')
            ->groupBy('branch_id')
            ->pluck('total_allocated', 'branch_id');

        // Note: when month filter is applied on budget_plans (which are annual), prorate or keep annual?
        // In BRD 4.12: "Dihitung nasional, per cabang, per bulan, dan kumulatif tahun berjalan."
        // Keep exact stored values and avoid fabricating monthly splits if budget isn't month-tagged.
        $branchRows = [];
        $sumAllocatedActual = 0.0;
        $sumTonnage = 0.0;
        $sumSalesRp = 0.0;

        foreach ($branches as $branch) {
            $sales = $salesByBranch->get($branch->id);
            $tonnage = $sales ? (float) $sales->total_tonnage : 0.0;
            $salesRp = $sales ? (float) $sales->total_sales : 0.0;

            $actualFromPlan = (float) ($branchActualFromBudget[$branch->id] ?? 0);
            $actualFromAlloc = (float) ($allocatedPerBranch[$branch->id] ?? 0);
            $actualMedia = $actualFromPlan + $actualFromAlloc;

            $sumAllocatedActual += $actualMedia;
            $sumTonnage += $tonnage;
            $sumSalesRp += $salesRp;

            $costPerTon = $tonnage > 0 ? round($actualMedia / $tonnage, 2) : null;
            $mediaToSalesRatio = $salesRp > 0 ? round(($actualMedia / $salesRp) * 100, 2) : null;
            $salesPerRp1Media = $actualMedia > 0 ? round($salesRp / $actualMedia, 2) : null;

            $branchRows[] = [
                'branch_id'                  => $branch->id,
                'branch_code'                => $branch->code,
                'branch_name'                => $branch->name,
                'province'                   => $branch->province,
                'region'                     => $branch->region,
                'actual_media_rp'            => $actualMedia,
                'tonnage_ton'                => round($tonnage, 3),
                'sales_amount_rp'            => $salesRp,
                'cost_per_ton'               => $costPerTon,
                'cost_per_ton_label'         => $costPerTon !== null ? $costPerTon : 'tidak dapat dihitung',
                'media_to_sales_ratio_pct'   => $mediaToSalesRatio,
                'media_to_sales_ratio_label' => $mediaToSalesRatio !== null ? "{$mediaToSalesRatio}%" : 'tidak dapat dihitung',
                'sales_per_rp1_media'        => $salesPerRp1Media,
                'has_sales_data'             => $sales !== null,
            ];
        }

        // If no branch filter is set, include unallocated national media in National total
        $totalNationalActual = (!$branchId && !$province)
            ? ($sumAllocatedActual + $nationalUnallocatedBudgetActual)
            : $sumAllocatedActual;

        $nationalCostPerTon = $sumTonnage > 0 ? round($totalNationalActual / $sumTonnage, 2) : null;
        $nationalRatio = $sumSalesRp > 0 ? round(($totalNationalActual / $sumSalesRp) * 100, 2) : null;
        $nationalSalesPerRp1 = $totalNationalActual > 0 ? round($sumSalesRp / $totalNationalActual, 2) : null;

        return [
            'year'                             => $year,
            'month'                            => $month,
            'national'                         => [
                'actual_media_rp'              => $totalNationalActual,
                'allocated_branch_actual_rp'   => $sumAllocatedActual,
                'unallocated_national_actual'  => (!$branchId && !$province) ? $nationalUnallocatedBudgetActual : 0.0,
                'tonnage_ton'                  => round($sumTonnage, 3),
                'sales_amount_rp'              => $sumSalesRp,
                'cost_per_ton'                 => $nationalCostPerTon,
                'cost_per_ton_label'           => $nationalCostPerTon !== null ? $nationalCostPerTon : 'tidak dapat dihitung',
                'media_to_sales_ratio_pct'     => $nationalRatio,
                'media_to_sales_ratio_label'   => $nationalRatio !== null ? "{$nationalRatio}%" : 'tidak dapat dihitung',
                'sales_per_rp1_media'          => $nationalSalesPerRp1,
            ],
            'national_unallocated_group' => [
                'group_name'      => 'Nasional (Media Multi-Cabang Belum Dialokasikan)',
                'actual_media_rp' => $nationalUnallocatedBudgetActual,
                'note'            => 'Sesuai BRD v1.3 Bagian 4.5 & 4.12, media nasional tanpa alokasi cabang tidak dibebankan ke cabang individual.',
            ],
            'branches' => $branchRows,
            'disclaimer' => 'Rasio ini menunjukkan efisiensi biaya media terhadap hasil penjualan (keterkaitan), bukan bukti sebab-akibat tunggal. Harga, kompetitor, dan operasional cabang tetap berpengaruh.',
        ];
    }
}
