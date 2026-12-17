<?php

namespace App\Services;

use App\Models\BudgetAnnualBudget;
use App\Models\BudgetAuditLog;
use App\Models\BudgetCategory;
use App\Models\BudgetInvoice;
use App\Models\BudgetPayment;
use App\Models\BudgetProgram;
use App\Models\BudgetTaxRule;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Request;

class BudgetMarketingService
{
    /**
     * Hitung Pajak (DPP, PPN, PPH, dan Net Tagihan yang Harus Dibayar)
     * Catatan: Biaya tambahan ($extraCost) tidak dikenakan pajak.
     */
    public function calculateTax(BudgetTaxRule $rule, float $nominal, float $extraCost = 0.0): array
    {
        $f = (float)($rule->dpp_factor ?: 1.0);
        $ppnRate = (float)($rule->ppn_rate / 100);
        $pphRate = (float)($rule->pph_rate / 100);

        if ($rule->is_ppn_included) {
            // Nominal Pokok sudah termasuk PPN
            $base = $nominal / (1 + ($ppnRate * $f));
            $dpp = round($base * $f, 2);
            $ppn = round($dpp * $ppnRate, 2);
            $pph = round($base * $pphRate, 2);
            // Vendor dibayar: (DPP + PPN - PPh) + Biaya Tambahan
            $billAmount = round(($dpp + $ppn) - $pph + $extraCost, 2);
        } else {
            // Nominal Pokok belum termasuk PPN
            $base = $nominal;
            $dpp = round($base * $f, 2);
            $ppn = round($dpp * $ppnRate, 2);
            $pph = round($base * $pphRate, 2);
            // Vendor dibayar: (DPP + PPN - PPh) + Biaya Tambahan
            $billAmount = round(($dpp + $ppn) - $pph + $extraCost, 2);
        }

        return [
            'base' => round($base, 2),
            'dpp' => $dpp,
            'ppn' => $ppn,
            'pph' => $pph,
            'extra_cost' => round($extraCost, 2),
            'approved_amount' => round($nominal + $extraCost, 2),
            'bill_amount' => $billAmount,
        ];
    }

    /**
     * Bagi periode pelaksanaan (tanggal awal - tanggal akhir) secara proporsional per hari ke tiap bulan.
     * Hasil: ['YYYY-M' => proportion] (M = 1..12).
     */
    public function splitPeriodByMonth(string $startDate, ?string $endDate = null): array
    {
        $start = Carbon::parse(substr($startDate, 0, 10))->startOfDay();
        $end = $endDate ? Carbon::parse(substr($endDate, 0, 10))->startOfDay() : $start->copy();
        if ($end->lt($start)) {
            $end = $start->copy();
        }

        $totalDays = $start->diffInDays($end) + 1;
        if ($totalDays <= 0 || $totalDays > 4000) {
            return [];
        }

        $out = [];
        $cursor = $start->copy();
        while ($cursor->lte($end)) {
            $monthEnd = $cursor->copy()->endOfMonth()->startOfDay();
            $segEnd = $end->lt($monthEnd) ? $end : $monthEnd;
            $daysInSeg = $cursor->diffInDays($segEnd) + 1;
            $key = $cursor->format('Y') . '-' . (int)$cursor->format('n');
            $out[$key] = ($out[$key] ?? 0.0) + ($daysInSeg / $totalDays);
            $cursor = $segEnd->copy()->addDay();
        }

        return $out;
    }

    /**
     * Generate label kuartal otomatis: 'Q1 2026', 'Q1-Q2 2026', atau 'Q4 2026 - Q1 2027'.
     */
    public function generateQuarterLabel(string $startDate, ?string $endDate = null): string
    {
        $s = Carbon::parse(substr($startDate, 0, 10));
        $e = $endDate ? Carbon::parse(substr($endDate, 0, 10)) : $s->copy();
        if ($e->lt($s)) {
            $e = $s->copy();
        }

        $y1 = (int)$s->format('Y');
        $q1 = (int)ceil((int)$s->format('n') / 3);
        $y2 = (int)$e->format('Y');
        $q2 = (int)ceil((int)$e->format('n') / 3);

        if ($y1 === $y2 && $q1 === $q2) {
            return "Q{$q1} {$y1}";
        }
        if ($y1 === $y2) {
            return "Q{$q1}-Q{$q2} {$y1}";
        }
        return "Q{$q1} {$y1} - Q{$q2} {$y2}";
    }

    /**
     * Hitung Ulang Status dan Akumulasi Terbayar Invoice
     */
    public function recalculateInvoiceStatus(BudgetInvoice $invoice): void
    {
        $paid = (float)BudgetPayment::where('invoice_id', $invoice->id)->sum('amount');
        $due = (float)$invoice->bill_amount;

        $status = 'Unpaid';
        if ($due > 0 && $paid >= ($due - 1.0)) {
            $status = 'Paid';
        } elseif ($paid > 0) {
            $status = 'Partially Paid';
        }

        $invoice->update([
            'paid_amount' => $paid,
            'status' => $status,
        ]);
    }

    /**
     * Catat Jejak Audit Finansial
     */
    public function logAudit(
        string $action,
        string $entityType,
        string $entityId,
        ?array $old = null,
        ?array $new = null,
        ?int $userId = null
    ): void {
        try {
            BudgetAuditLog::create([
                'user_id' => $userId ?: auth('sanctum')->id(),
                'action' => $action,
                'entity_type' => $entityType,
                'entity_id' => $entityId,
                'old_values' => $old,
                'new_values' => $new,
                'ip_address' => Request::ip(),
            ]);
        } catch (\Throwable $e) {
            // Jangan gagalkan transaksi utama jika log gagal
        }
    }

    /**
     * Kalkulasi Agregasi Dashboard Monitoring Budget
     */
    public function getDashboardData(int $year, string $basis = 'invoice', ?string $categoryId = null): array
    {
        // 1. Filter Program & Budget Berdasarkan Divisi (jika ada)
        $budgetQuery = BudgetAnnualBudget::with(['program.subcategory'])
            ->where('year', $year);

        if ($categoryId && $categoryId !== 'all') {
            $budgetQuery->whereHas('program.subcategory', function ($q) use ($categoryId) {
                $q->where('category_id', $categoryId);
            });
        }

        $budgets = $budgetQuery->get();
        $budgetIds = $budgets->pluck('id')->toArray();

        // Total Budget Tahunan Approved
        $totalBudgetAnnual = (float)$budgets->sum('budget_approved');
        $totalBudgetPlan = (float)$budgets->sum('budget_plan');

        // Total Rencana 12 Bulan
        $monthlyPlans = array_fill(1, 12, 0.0);
        foreach ($budgets as $b) {
            for ($m = 1; $m <= 12; $m++) {
                $col = sprintf('plan_m%02d', $m);
                $monthlyPlans[$m] += (float)$b->$col;
            }
        }

        // 2. Realisasi Berdasarkan Basis (Invoice vs Pembayaran)
        $monthlyActuals = array_fill(1, 12, 0.0);
        $totalRealization = 0.0;

        if ($basis === 'payment') {
            // Basis Pembayaran: tanggal bayar & nilai bayar
            $paymentsQuery = BudgetPayment::whereHas('invoice', function ($q) use ($budgetIds) {
                $q->whereIn('budget_id', $budgetIds);
            })->whereYear('payment_date', $year);

            $payments = $paymentsQuery->get();
            foreach ($payments as $p) {
                $m = (int)Carbon::parse($p->payment_date)->format('n');
                if ($m >= 1 && $m <= 12) {
                    $monthlyActuals[$m] += (float)$p->amount;
                }
                $totalRealization += (float)$p->amount;
            }
        } else {
            // Basis Invoice (Default Akrual): tanggal awal - tanggal akhir dibagi proporsional per hari
            $yearStart = "{$year}-01-01";
            $yearEnd = "{$year}-12-31";
            $invoicesQuery = BudgetInvoice::whereIn('budget_id', $budgetIds)
                ->whereDate('invoice_date', '<=', $yearEnd)
                ->whereRaw('COALESCE(activity_end_date, invoice_date) >= ?', [$yearStart]);

            $invoices = $invoicesQuery->get();
            foreach ($invoices as $inv) {
                $startStr = $inv->invoice_date ? $inv->invoice_date->format('Y-m-d') : $yearStart;
                $endStr = $inv->activity_end_date ? $inv->activity_end_date->format('Y-m-d') : $startStr;
                $splits = $this->splitPeriodByMonth($startStr, $endStr);
                foreach ($splits as $ym => $prop) {
                    [$yPart, $mPart] = explode('-', $ym);
                    if ((int)$yPart === $year) {
                        $m = (int)$mPart;
                        $amt = (float)$inv->initial_amount * $prop;
                        if ($m >= 1 && $m <= 12) {
                            $monthlyActuals[$m] += $amt;
                        }
                        $totalRealization += $amt;
                    }
                }
            }
        }

        // Current Month (untuk menghitung s/d bulan ini)
        $currentYear = (int)date('Y');
        $currentMonth = $year === $currentYear ? (int)date('n') : 12;

        $planToDate = 0.0;
        $actualToDate = 0.0;
        for ($m = 1; $m <= $currentMonth; $m++) {
            $planToDate += $monthlyPlans[$m];
            $actualToDate += $monthlyActuals[$m];
        }

        // 3. Outstanding Invoices (Invoice belum lunas)
        $allInvoicesYear = BudgetInvoice::whereIn('budget_id', $budgetIds)
            ->whereYear('invoice_date', $year)
            ->get();

        $outstandingAmount = 0.0;
        foreach ($allInvoicesYear as $inv) {
            $outstandingAmount += max(0, (float)$inv->bill_amount - (float)$inv->paid_amount);
        }

        // 4. Hitung 6 KPI Utama
        $absorptionRate = $totalBudgetAnnual > 0 ? round(($totalRealization / $totalBudgetAnnual) * 100, 2) : 0.0;
        $remainingBudget = max(0, $totalBudgetAnnual - $totalRealization);
        $varianceVsPlan = round($actualToDate - $planToDate, 2);

        // 5. Visualisasi Alokasi Budget per Divisi
        $categoryBreakdown = [];
        $categories = BudgetCategory::where('status', 'Aktif')->get()->groupBy('category_id');

        foreach ($categories as $catId => $subcats) {
            $catName = $subcats->first()->category_name;
            $subcatIds = $subcats->pluck('subcategory_id')->toArray();

            $catBudgets = $budgets->filter(function ($b) use ($subcatIds) {
                return in_array($b->program?->subcategory_id, $subcatIds);
            });

            $catApproved = (float)$catBudgets->sum('budget_approved');
            
            // Realisasi per kategori
            $catBudgetIds = $catBudgets->pluck('id')->toArray();
            if ($basis === 'payment') {
                $catRealization = (float)BudgetPayment::whereHas('invoice', function ($q) use ($catBudgetIds) {
                    $q->whereIn('budget_id', $catBudgetIds);
                })->whereYear('payment_date', $year)->sum('amount');
            } else {
                $catRealization = (float)BudgetInvoice::whereIn('budget_id', $catBudgetIds)
                    ->whereYear('invoice_date', $year)->sum('initial_amount');
            }

            $catAbsorption = $catApproved > 0 ? round(($catRealization / $catApproved) * 100, 2) : 0;

            $categoryBreakdown[] = [
                'category_id' => $catId,
                'category_name' => $catName,
                'budget_approved' => $catApproved,
                'realization' => $catRealization,
                'remaining' => max(0, $catApproved - $catRealization),
                'absorption_rate' => $catAbsorption,
            ];
        }

        // 6. Visualisasi Realisasi Kumulatif 12 Bulan
        $cumulativePlan = [];
        $cumulativeActual = [];
        $cumP = 0.0;
        $cumA = 0.0;
        $monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

        for ($m = 1; $m <= 12; $m++) {
            $cumP += $monthlyPlans[$m];
            $cumulativePlan[] = round($cumP, 2);

            // Hanya akumulasikan actual sampai bulan terakhir yang ada data/current month
            if ($m <= $currentMonth || $monthlyActuals[$m] > 0) {
                $cumA += $monthlyActuals[$m];
                $cumulativeActual[] = round($cumA, 2);
            } else {
                $cumulativeActual[] = null;
            }
        }

        // 7. Visualisasi Realisasi per Kuartal (Q1, Q2, Q3, Q4)
        $quarterData = [
            'Q1' => ['plan' => $monthlyPlans[1] + $monthlyPlans[2] + $monthlyPlans[3], 'actual' => $monthlyActuals[1] + $monthlyActuals[2] + $monthlyActuals[3]],
            'Q2' => ['plan' => $monthlyPlans[4] + $monthlyPlans[5] + $monthlyPlans[6], 'actual' => $monthlyActuals[4] + $monthlyActuals[5] + $monthlyActuals[6]],
            'Q3' => ['plan' => $monthlyPlans[7] + $monthlyPlans[8] + $monthlyPlans[9], 'actual' => $monthlyActuals[7] + $monthlyActuals[8] + $monthlyActuals[9]],
            'Q4' => ['plan' => $monthlyPlans[10] + $monthlyPlans[11] + $monthlyPlans[12], 'actual' => $monthlyActuals[10] + $monthlyActuals[11] + $monthlyActuals[12]],
        ];

        // 8. Visualisasi per Sub Divisi
        $subDivisionBreakdown = [];
        $allSubcats = BudgetCategory::where('status', 'Aktif')->get();
        foreach ($allSubcats as $subcat) {
            $subBudgets = $budgets->filter(fn($b) => $b->program?->subcategory_id === $subcat->subcategory_id);
            $subApproved = (float)$subBudgets->sum('budget_approved');
            $subBudgetIds = $subBudgets->pluck('id')->toArray();

            if ($basis === 'payment') {
                $subRealization = (float)BudgetPayment::whereHas('invoice', fn($q) => $q->whereIn('budget_id', $subBudgetIds))
                    ->whereYear('payment_date', $year)->sum('amount');
            } else {
                $subRealization = (float)BudgetInvoice::whereIn('budget_id', $subBudgetIds)
                    ->whereYear('invoice_date', $year)->sum('initial_amount');
            }

            if ($subApproved > 0 || $subRealization > 0) {
                $subDivisionBreakdown[] = [
                    'subcategory_id' => $subcat->subcategory_id,
                    'subcategory_name' => $subcat->subcategory_name,
                    'category_id' => $subcat->category_id,
                    'budget_approved' => $subApproved,
                    'realization' => $subRealization,
                    'absorption_rate' => $subApproved > 0 ? round(($subRealization / $subApproved) * 100, 2) : 0,
                ];
            }
        }

        // 9. Tabel Hirarki Lengkap (Divisi -> Sub Divisi -> Program)
        $hierarchicalTable = [];
        foreach ($categories as $catId => $subcats) {
            $catApproved = 0.0;
            $catRealization = 0.0;
            $subList = [];

            foreach ($subcats as $sc) {
                $subBudgets = $budgets->filter(fn($b) => $b->program?->subcategory_id === $sc->subcategory_id);
                $subApproved = (float)$subBudgets->sum('budget_approved');
                $subBudgetIds = $subBudgets->pluck('id')->toArray();

                if ($basis === 'payment') {
                    $subRealization = (float)BudgetPayment::whereHas('invoice', fn($q) => $q->whereIn('budget_id', $subBudgetIds))
                        ->whereYear('payment_date', $year)->sum('amount');
                } else {
                    $subRealization = (float)BudgetInvoice::whereIn('budget_id', $subBudgetIds)
                        ->whereYear('invoice_date', $year)->sum('initial_amount');
                }

                $catApproved += $subApproved;
                $catRealization += $subRealization;

                // Programs under this subcategory
                $progList = [];
                foreach ($subBudgets as $b) {
                    $pRealization = $basis === 'payment'
                        ? (float)BudgetPayment::whereHas('invoice', fn($q) => $q->where('budget_id', $b->id))->whereYear('payment_date', $year)->sum('amount')
                        : (float)BudgetInvoice::where('budget_id', $b->id)->whereYear('invoice_date', $year)->sum('initial_amount');

                    $progList[] = [
                        'program_id' => $b->program?->program_id,
                        'program_name' => $b->program?->name,
                        'pic' => $b->program?->pic,
                        'budget_approved' => (float)$b->budget_approved,
                        'realization' => $pRealization,
                        'remaining' => max(0, (float)$b->budget_approved - $pRealization),
                        'absorption_rate' => (float)$b->budget_approved > 0 ? round(($pRealization / (float)$b->budget_approved) * 100, 2) : 0,
                    ];
                }

                $subList[] = [
                    'subcategory_id' => $sc->subcategory_id,
                    'subcategory_name' => $sc->subcategory_name,
                    'budget_approved' => $subApproved,
                    'realization' => $subRealization,
                    'remaining' => max(0, $subApproved - $subRealization),
                    'absorption_rate' => $subApproved > 0 ? round(($subRealization / $subApproved) * 100, 2) : 0,
                    'programs' => $progList,
                ];
            }

            $hierarchicalTable[] = [
                'category_id' => $catId,
                'category_name' => $subcats->first()->category_name,
                'budget_approved' => $catApproved,
                'realization' => $catRealization,
                'remaining' => max(0, $catApproved - $catRealization),
                'absorption_rate' => $catApproved > 0 ? round(($catRealization / $catApproved) * 100, 2) : 0,
                'subcategories' => $subList,
            ];
        }

        return [
            'year' => $year,
            'basis' => $basis,
            'kpis' => [
                'budget_annual' => $totalBudgetAnnual,
                'budget_plan' => $totalBudgetPlan,
                'realization' => $totalRealization,
                'absorption_rate' => $absorptionRate,
                'remaining_budget' => $remainingBudget,
                'variance_vs_plan' => $varianceVsPlan,
                'outstanding_invoice' => $outstandingAmount,
            ],
            'charts' => [
                'month_labels' => $monthLabels,
                'monthly_plan' => array_values($monthlyPlans),
                'monthly_actual' => array_values($monthlyActuals),
                'cumulative_plan' => $cumulativePlan,
                'cumulative_actual' => $cumulativeActual,
                'quarters' => $quarterData,
                'categories' => $categoryBreakdown,
                'subdivisions' => $subDivisionBreakdown,
            ],
            'table' => $hierarchicalTable,
        ];
    }

    /**
     * Detail Program Publik (hanya data kegiatan dan nominal; tanpa rekening, faktur, atau dokumen)
     */
    public function getProgramDetail(string $programId, int $year): array
    {
        $program = BudgetProgram::with('subcategory')->where('program_id', trim($programId))->firstOrFail();

        $budgets = BudgetAnnualBudget::where('program_id', $program->id)
            ->where('year', $year)
            ->get();

        $plan = array_fill(0, 12, 0.0);
        foreach ($budgets as $b) {
            for ($m = 1; $m <= 12; $m++) {
                $col = sprintf('plan_m%02d', $m);
                $plan[$m - 1] += (float)$b->$col;
            }
        }

        $budgetIds = $budgets->pluck('id')->toArray();
        $invoices = empty($budgetIds)
            ? collect()
            : BudgetInvoice::with('payments')
                ->whereIn('budget_id', $budgetIds)
                ->whereYear('invoice_date', $year)
                ->orderBy('invoice_date')
                ->get();

        $items = $invoices->map(function (BudgetInvoice $inv) {
            $dibayar = (float)$inv->payments->sum('amount');
            $startStr = $inv->invoice_date ? $inv->invoice_date->format('Y-m-d') : '';
            $endStr = $inv->activity_end_date ? $inv->activity_end_date->format('Y-m-d') : $startStr;
            return [
                'kegiatan' => $inv->activity_name ?: $inv->vendor_name,
                'tanggal' => $startStr,
                'akhir' => $endStr,
                'q' => $inv->quarter ?: ($startStr ? $this->generateQuarterLabel($startStr, $endStr) : '-'),
                'cabang' => $inv->branch ?? '',
                'lokasi' => $inv->execution_location ?? '',
                'benefit' => $inv->benefit_notes ?? '',
                'disetujui' => (float)$inv->initial_amount,
                'terbayar' => (float)$inv->bill_amount,
                'status' => $inv->status,
                'dibayar' => $dibayar,
                'bayar' => $inv->payments->map(fn (BudgetPayment $p) => [
                    'tanggal' => $p->payment_date ? $p->payment_date->format('Y-m-d') : '',
                    'jenis' => $p->payment_type,
                    'nilai' => (float)$p->amount,
                ])->values()->toArray(),
            ];
        })->values()->toArray();

        return [
            'program_id' => $program->program_id,
            'name' => $program->name,
            'sub' => $program->subcategory?->subcategory_name ?? '',
            'div' => $program->subcategory?->category_name ?? '',
            'year' => $year,
            'plan' => $plan,
            'items' => $items,
        ];
    }
}
