<?php

namespace App\Http\Controllers\Api\Nmcc;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use App\Models\NmccAuditLog;
use App\Models\NmccPeriodLock;
use App\Models\NmccSalesImportBatch;
use App\Models\NmccSalesResult;
use App\Services\NmccSpendSalesService;
use App\Traits\NmccAccessControl;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NmccSalesResultController extends Controller
{
    use NmccAccessControl;

    public function __construct(private readonly NmccSpendSalesService $spendSalesService)
    {
    }

    /**
     * List imported Sales Result records + Spend vs Sales Result calculation (BRD v1.3 Bagian 4.12).
     */
    public function index(Request $request): JsonResponse
    {
        $year = (int) ($request->input('year') ?: date('Y'));
        $month = $request->input('month') ? (int) $request->input('month') : null;
        $branchId = $request->input('branch_id') ? (int) $request->input('branch_id') : null;
        $province = $request->input('province');
        $mediaType = $request->input('media_type');

        $records = NmccSalesResult::with(['branch', 'pic', 'batch'])
            ->where('year', $year)
            ->when($month, fn($q) => $q->where('month', $month))
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->when($province && $province !== 'all', function ($q) use ($province) {
                $q->whereHas('branch', fn($b) => $b->where('province', 'like', "%{$province}%"));
            })
            ->orderByDesc('period')
            ->orderBy('branch_id')
            ->get();

        $spendVsSales = $this->spendSalesService->calculate($year, $month, $branchId, $province, $mediaType);
        $batches = NmccSalesImportBatch::with('importer')->orderByDesc('id')->take(20)->get();

        return response()->json([
            'status' => 'success',
            'data'   => [
                'year'           => $year,
                'month'          => $month,
                'records'        => $records,
                'spend_vs_sales' => $spendVsSales,
                'batches'        => $batches,
            ],
        ]);
    }

    /**
     * Import monthly branch Sales Result from Excel rows (parsed via SheetJS or CSV upload).
     * BRD v1.3 Bagian 4.12:
     * - Baris ditolak bila cabang tidak ada di master, periode kosong/ganda, angka negatif/bukan angka,
     *   atau periode sudah dikunci (4.10).
     * - Mengembalikan alasan penolakan per baris.
     */
    public function import(Request $request): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $validated = $request->validate([
            'file_name'     => 'nullable|string|max:300',
            'source_system' => 'required|string|max:150',
            'pulled_at'     => 'required|date',
            'rows'          => 'required|array|min:1',
        ]);

        $branchesByCode = Branch::all()->keyBy(fn($b) => strtoupper(trim((string) $b->code)));
        $branchesByName = Branch::all()->keyBy(fn($b) => strtoupper(trim((string) $b->name)));

        $rows = $validated['rows'];
        $seenKeys = [];
        $accepted = [];
        $rejected = [];

        foreach ($rows as $idx => $row) {
            $rowNumber = isset($row['_row']) ? (int) $row['_row'] : ($idx + 2);
            $reasons = [];

            $rawPeriod = trim((string) ($row['period'] ?? $row['periode'] ?? ''));
            $rawBranchCode = strtoupper(trim((string) ($row['branch_code'] ?? $row['kode_cabang'] ?? '')));
            $rawBranchId = $row['branch_id'] ?? null;
            $rawTonnage = $row['tonnage_ton'] ?? $row['tonnage'] ?? $row['tonase'] ?? $row['tonase_ton'] ?? null;
            $rawSalesRp = $row['sales_amount_rp'] ?? $row['sales_value'] ?? $row['nilai_penjualan'] ?? $row['nilai_penjualan_rp'] ?? null;

            // 1. Validate period YYYY-MM
            $year = null;
            $month = null;
            if ($rawPeriod === '') {
                $reasons[] = 'Periode kosong (wajib format YYYY-MM, mis. 2026-11).';
            } elseif (!preg_match('/^(\d{4})-(0[1-9]|1[0-2])$/', $rawPeriod, $m)) {
                $reasons[] = "Format periode '{$rawPeriod}' tidak valid (wajib YYYY-MM).";
            } else {
                $year = (int) $m[1];
                $month = (int) $m[2];
            }

            // 2. Validate branch against master
            $branch = null;
            if ($rawBranchId) {
                $branch = Branch::find($rawBranchId);
            } elseif ($rawBranchCode !== '') {
                $branch = $branchesByCode->get($rawBranchCode) ?? $branchesByName->get($rawBranchCode);
            }
            if (!$branch) {
                $reasons[] = "Cabang '{$rawBranchCode}' tidak ditemukan di Master Cabang.";
            }

            // 3. Duplicate check within same import file
            if ($branch && $rawPeriod !== '' && empty($reasons)) {
                $dupKey = $branch->id . '|' . $rawPeriod;
                if (isset($seenKeys[$dupKey])) {
                    $reasons[] = "Duplikat baris untuk cabang {$branch->code} pada periode {$rawPeriod} di file import (baris pertama di #{$seenKeys[$dupKey]}).";
                } else {
                    $seenKeys[$dupKey] = $rowNumber;
                }
            }

            // 4. Period Lock check (Bagian 4.10 & 4.12)
            if ($rawPeriod !== '' && $year && NmccPeriodLock::isPeriodLocked($rawPeriod)) {
                $reasons[] = "Periode {$rawPeriod} sudah dikunci (Finance Reconciliation) dan tidak dapat ditimpa tanpa buka kunci.";
            }

            // 5. Numeric validation (tonnage & sales Rp >= 0)
            $tonnage = $this->parseNumeric($rawTonnage);
            if ($tonnage === null) {
                $reasons[] = 'Tonase penjualan (ton) bukan angka yang valid.';
            } elseif ($tonnage < 0) {
                $reasons[] = 'Tonase penjualan (ton) tidak boleh bernilai negatif.';
            }

            $salesRp = $this->parseNumeric($rawSalesRp);
            if ($salesRp === null) {
                $reasons[] = 'Nilai penjualan (Rp) bukan angka yang valid.';
            } elseif ($salesRp < 0) {
                $reasons[] = 'Nilai penjualan (Rp) tidak boleh bernilai negatif.';
            }

            if (!empty($reasons)) {
                $rejected[] = [
                    'row'         => $rowNumber,
                    'period'      => $rawPeriod,
                    'branch_code' => $rawBranchCode,
                    'reasons'     => $reasons,
                    'reason_text' => implode(' ', $reasons),
                ];
                continue;
            }

            $accepted[] = [
                'period'          => $rawPeriod,
                'year'            => $year,
                'month'           => $month,
                'branch_id'       => $branch->id,
                'tonnage_ton'     => $tonnage,
                'sales_amount_rp' => $salesRp,
                'notes'           => isset($row['notes']) ? (string) $row['notes'] : ($row['catatan'] ?? null),
            ];
        }

        $batch = NmccSalesImportBatch::create([
            'file_name'        => $validated['file_name'] ?? 'sales_result_import.xlsx',
            'source_system'    => $validated['source_system'],
            'pulled_at'        => $validated['pulled_at'],
            'total_rows'       => count($rows),
            'imported_rows'    => count($accepted),
            'rejected_rows'    => count($rejected),
            'rejected_details' => $rejected,
            'imported_by'      => $request->user()?->id,
        ]);

        foreach ($accepted as $item) {
            NmccSalesResult::updateOrCreate(
                [
                    'branch_id' => $item['branch_id'],
                    'period'    => $item['period'],
                ],
                [
                    'year'            => $item['year'],
                    'month'           => $item['month'],
                    'tonnage_ton'     => $item['tonnage_ton'],
                    'sales_amount_rp' => $item['sales_amount_rp'],
                    'source_system'   => $validated['source_system'],
                    'pulled_at'       => $validated['pulled_at'],
                    'pic_user_id'     => $request->user()?->id,
                    'import_batch_id' => $batch->id,
                    'notes'           => $item['notes'],
                    'created_by'      => $request->user()?->id,
                    'updated_by'      => $request->user()?->id,
                ]
            );
        }

        NmccAuditLog::record(
            'import_sales_result',
            'sales_result',
            $batch->id,
            "Import Sales Result ({$batch->file_name}): {$batch->imported_rows} diterima, {$batch->rejected_rows} ditolak. Sumber: {$batch->source_system}."
        );

        return response()->json([
            'status'  => count($accepted) > 0 ? 'success' : 'warning',
            'message' => "Import selesai: {$batch->imported_rows} baris valid disimpan, {$batch->rejected_rows} baris ditolak.",
            'data'    => [
                'batch'          => $batch,
                'imported_count' => count($accepted),
                'rejected_count' => count($rejected),
                'rejected_rows'  => $rejected,
            ],
        ]);
    }

    private function parseNumeric(mixed $value): ?float
    {
        if ($value === null || $value === '') return null;
        if (is_int($value) || is_float($value)) return (float) $value;
        $str = trim((string) $value);
        // Strip currency prefix/spaces
        $str = preg_replace('/[Rp\s]/i', '', $str);
        // Handle Indonesian or standard decimals safely if only numeric chars + ,/.
        if (!preg_match('/^-?[\d.,]+$/', $str)) {
            return null;
        }
        // If both comma and dot exist, determine decimal separator by last occurrence
        if (str_contains($str, ',') && str_contains($str, '.')) {
            if (strrpos($str, ',') > strrpos($str, '.')) {
                $str = str_replace('.', '', $str);
                $str = str_replace(',', '.', $str);
            } else {
                $str = str_replace(',', '', $str);
            }
        } elseif (str_contains($str, ',')) {
            $str = str_replace(',', '.', $str);
        }
        return is_numeric($str) ? (float) $str : null;
    }
}
