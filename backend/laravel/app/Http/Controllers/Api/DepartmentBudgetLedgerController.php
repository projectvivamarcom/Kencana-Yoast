<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DepartmentBudgetAccount;
use App\Models\DepartmentBudgetTransaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DepartmentBudgetLedgerController extends Controller
{
    public const SUB_POS_MAP = [
        'digital_marketing' => [
            'collaboration' => 'Collaboration (Endorsement)',
            'social_media_ads' => 'Social Media Ads',
            'google_ads' => 'Google Ads',
            'hadiah_kuis' => 'Hadiah Kuis',
            'produksi_konten' => 'Produksi Konten/Iklan Digital',
            'subscription' => 'Subscription',
            'workshop' => 'Workshop Digital Marketing',
        ],
        'media_nmcc' => [
            'tv' => 'TV',
            'radio' => 'Radio',
            'ooh' => 'OOH (Billboard / Baliho)',
            'pr' => 'PR & Press Release',
            'portal' => 'Portal Berita / Media Online',
            'pnt' => 'PNT / Print',
        ],
    ];

    private function resolveDepartment(string $department): string
    {
        if (!array_key_exists($department, self::SUB_POS_MAP)) {
            abort(404, 'Department budget ledger not found.');
        }

        return $department;
    }

    private function getSubPosMap(string $department): array
    {
        $rows = DB::table('department_budget_sub_posts')
            ->where('department', $department)
            ->where('is_active', true)
            ->orderBy('id')
            ->pluck('label', 'key')
            ->toArray();

        return !empty($rows) ? $rows : self::SUB_POS_MAP[$department];
    }

    public function storeSubPost(Request $request, string $department): JsonResponse
    {
        $dept = $this->resolveDepartment($department);
        $validated = $request->validate([
            'label' => ['required', 'string', 'max:120'],
        ]);

        $label = trim($validated['label']);
        $baseKey = Str::slug($label, '_') ?: 'sub_pos';
        $baseKey = substr($baseKey, 0, 55);
        $key = $baseKey;
        $counter = 2;

        while (DB::table('department_budget_sub_posts')->where('department', $dept)->where('key', $key)->exists()) {
            $key = $baseKey . '_' . $counter;
            $counter++;
        }

        DB::table('department_budget_sub_posts')->insert([
            'department' => $dept,
            'key' => $key,
            'label' => $label,
            'is_active' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => "Sub-pos \"{$label}\" berhasil ditambahkan.",
            'data' => [
                'key' => $key,
                'label' => $label,
            ],
        ], 201);
    }

    public function dashboard(Request $request, string $department): JsonResponse
    {
        $dept = $this->resolveDepartment($department);
        $subPosMap = $this->getSubPosMap($dept);
        $fiscalYear = (int) $request->input('fiscal_year', date('Y'));
        $subPosFilter = $request->input('sub_pos_code');

        $targetSubPos = $subPosFilter && array_key_exists($subPosFilter, $subPosMap)
            ? [$subPosFilter]
            : array_keys($subPosMap);

        $accounts = DepartmentBudgetAccount::where('department', $dept)
            ->where('fiscal_year', $fiscalYear)
            ->whereIn('sub_pos_code', $targetSubPos)
            ->get();

        $summary = [
            'department' => $dept,
            'fiscal_year' => $fiscalYear,
            'initial_balance' => (float) $accounts->sum('initial_balance'),
            'total_in' => (float) $accounts->sum('total_in'),
            'total_out' => (float) $accounts->sum('total_out'),
            'current_balance' => (float) $accounts->sum('current_balance'),
            'transaction_count' => DepartmentBudgetTransaction::where('department', $dept)
                ->where('fiscal_year', $fiscalYear)
                ->whereIn('sub_pos_code', $targetSubPos)
                ->count(),
        ];

        $monthlyTrx = DepartmentBudgetTransaction::where('department', $dept)
            ->where('fiscal_year', $fiscalYear)
            ->whereIn('sub_pos_code', $targetSubPos)
            ->where('is_reversed', false)
            ->get(['transaction_date', 'type', 'amount']);

        $monthlyCashflow = [];
        for ($m = 1; $m <= 12; $m++) {
            $in = (float) $monthlyTrx->filter(fn ($t) => $t->type === 'IN' && (int) $t->transaction_date->format('n') === $m)->sum('amount');
            $out = (float) $monthlyTrx->filter(fn ($t) => $t->type === 'OUT' && (int) $t->transaction_date->format('n') === $m)->sum('amount');
            $monthlyCashflow[] = [
                'month' => $m,
                'label' => date('M', mktime(0, 0, 0, $m, 1)),
                'total_in' => $in,
                'total_out' => $out,
            ];
        }

        $comparison = [];
        $allAccounts = DepartmentBudgetAccount::where('department', $dept)
            ->where('fiscal_year', $fiscalYear)
            ->get()
            ->keyBy('sub_pos_code');

        foreach ($subPosMap as $code => $name) {
            $acc = $allAccounts->get($code);
            $comparison[] = [
                'sub_pos_code' => $code,
                'sub_pos_name' => $name,
                'initial_balance' => (float) ($acc->initial_balance ?? 0),
                'total_in' => (float) ($acc->total_in ?? 0),
                'total_out' => (float) ($acc->total_out ?? 0),
                'current_balance' => (float) ($acc->current_balance ?? 0),
            ];
        }

        return response()->json([
            'summary' => $summary,
            'monthly_cashflow' => $monthlyCashflow,
            'comparison' => $comparison,
            'sub_pos_options' => collect($subPosMap)->map(fn ($name, $code) => [
                'code' => $code,
                'name' => $name,
            ])->values(),
        ]);
    }

    public function topUp(Request $request, string $department): JsonResponse
    {
        $dept = $this->resolveDepartment($department);
        $subPosMap = $this->getSubPosMap($dept);

        $validated = $request->validate([
            'fiscal_year' => 'required|integer|min:2020|max:2100',
            'sub_pos_code' => 'required|in:' . implode(',', array_keys($subPosMap)),
            'amount' => 'required|numeric|min:1',
            'description' => 'required|string|max:500',
            'reference_no' => 'nullable|string|max:100',
            'transaction_date' => 'nullable|date',
        ]);

        $userId = $request->user()?->id;
        $subPosCode = $validated['sub_pos_code'];
        $subPosName = $subPosMap[$subPosCode];

        $trx = DB::transaction(function () use ($dept, $validated, $subPosCode, $subPosName, $userId) {
            $account = DepartmentBudgetAccount::where('department', $dept)
                ->where('fiscal_year', $validated['fiscal_year'])
                ->where('sub_pos_code', $subPosCode)
                ->lockForUpdate()
                ->first();

            $isInitial = false;
            if (!$account) {
                $isInitial = true;
                $account = DepartmentBudgetAccount::create([
                    'department' => $dept,
                    'fiscal_year' => $validated['fiscal_year'],
                    'sub_pos_code' => $subPosCode,
                    'sub_pos_name' => $subPosName,
                    'initial_balance' => 0,
                    'total_in' => 0,
                    'total_out' => 0,
                    'current_balance' => 0,
                    'created_by' => $userId,
                ]);
            }

            $amount = (float) $validated['amount'];
            $before = (float) $account->current_balance;
            $after = $before + $amount;

            if ($isInitial || ((float) $account->initial_balance === 0.0 && (float) $account->total_in === 0.0)) {
                $account->initial_balance = (float) $account->initial_balance + $amount;
                $category = 'TOPUP_INITIAL';
            } else {
                $category = 'TOPUP_ADD';
            }

            $account->total_in = (float) $account->total_in + $amount;
            $account->current_balance = $after;
            $account->save();

            return DepartmentBudgetTransaction::create([
                'account_id' => $account->id,
                'department' => $dept,
                'fiscal_year' => $validated['fiscal_year'],
                'sub_pos_code' => $subPosCode,
                'transaction_code' => 'TRX-' . strtoupper(substr($dept, 0, 2)) . '-' . date('YmdHis') . '-' . strtoupper(Str::random(4)),
                'type' => 'IN',
                'category' => $category,
                'amount' => $amount,
                'balance_before' => $before,
                'balance_after' => $after,
                'description' => $validated['description'],
                'reference_no' => $validated['reference_no'] ?? null,
                'transaction_date' => $validated['transaction_date'] ?? date('Y-m-d'),
                'created_by' => $userId,
            ]);
        });

        return response()->json([
            'message' => 'Saldo anggaran berhasil ditambahkan.',
            'data' => $trx,
        ], 201);
    }

    public function expense(Request $request, string $department): JsonResponse
    {
        $dept = $this->resolveDepartment($department);
        $subPosMap = $this->getSubPosMap($dept);

        $validated = $request->validate([
            'fiscal_year' => 'required|integer|min:2020|max:2100',
            'sub_pos_code' => 'required|in:' . implode(',', array_keys($subPosMap)),
            'amount' => 'required|numeric|min:1',
            'description' => 'required|string|max:500',
            'reference_no' => 'nullable|string|max:100',
            'transaction_date' => 'nullable|date',
        ]);

        $userId = $request->user()?->id;
        $subPosCode = $validated['sub_pos_code'];

        $result = DB::transaction(function () use ($dept, $validated, $subPosCode, $userId) {
            $account = DepartmentBudgetAccount::where('department', $dept)
                ->where('fiscal_year', $validated['fiscal_year'])
                ->where('sub_pos_code', $subPosCode)
                ->lockForUpdate()
                ->first();

            $available = $account ? (float) $account->current_balance : 0.0;
            $amount = (float) $validated['amount'];

            if (!$account || $available < $amount) {
                return ['error' => true, 'available' => $available];
            }

            $before = $available;
            $after = $before - $amount;

            $account->total_out = (float) $account->total_out + $amount;
            $account->current_balance = $after;
            $account->save();

            $trx = DepartmentBudgetTransaction::create([
                'account_id' => $account->id,
                'department' => $dept,
                'fiscal_year' => $validated['fiscal_year'],
                'sub_pos_code' => $subPosCode,
                'transaction_code' => 'TRX-' . strtoupper(substr($dept, 0, 2)) . '-' . date('YmdHis') . '-' . strtoupper(Str::random(4)),
                'type' => 'OUT',
                'category' => 'EXPENSE',
                'amount' => $amount,
                'balance_before' => $before,
                'balance_after' => $after,
                'description' => $validated['description'],
                'reference_no' => $validated['reference_no'] ?? null,
                'transaction_date' => $validated['transaction_date'] ?? date('Y-m-d'),
                'created_by' => $userId,
            ]);

            return ['error' => false, 'trx' => $trx];
        });

        if ($result['error']) {
            return response()->json([
                'message' => 'Saldo anggaran tidak mencukupi. Saldo tersedia: Rp ' . number_format($result['available'], 0, ',', '.'),
                'available_balance' => $result['available'],
            ], 422);
        }

        return response()->json([
            'message' => 'Pengeluaran berhasil dicatat dan saldo telah dipotong.',
            'data' => $result['trx'],
        ], 201);
    }

    public function reverse(Request $request, string $department, int $id): JsonResponse
    {
        $dept = $this->resolveDepartment($department);

        $validated = $request->validate([
            'reason' => 'required|string|max:500',
        ]);

        $trx = DepartmentBudgetTransaction::where('department', $dept)->findOrFail($id);

        if ($trx->is_reversed) {
            return response()->json(['message' => 'Transaksi ini sudah pernah dibatalkan.'], 422);
        }
        if ($trx->category === 'REVERSAL') {
            return response()->json(['message' => 'Transaksi reversal tidak dapat dibatalkan lagi.'], 422);
        }

        $userId = $request->user()?->id;

        $reversalTrx = DB::transaction(function () use ($trx, $validated, $userId, $dept) {
            $account = DepartmentBudgetAccount::where('id', $trx->account_id)->lockForUpdate()->firstOrFail();

            $amount = (float) $trx->amount;
            $before = (float) $account->current_balance;
            $reverseType = $trx->type === 'OUT' ? 'IN' : 'OUT';
            $after = $reverseType === 'IN' ? $before + $amount : $before - $amount;

            if ($trx->type === 'OUT') {
                $account->total_out = max(0, (float) $account->total_out - $amount);
            } else {
                $account->total_in = max(0, (float) $account->total_in - $amount);
            }
            $account->current_balance = $after;
            $account->save();

            $trx->is_reversed = true;
            $trx->reversed_by = $userId;
            $trx->reversed_at = now();
            $trx->reversal_reason = $validated['reason'];
            $trx->save();

            return DepartmentBudgetTransaction::create([
                'account_id' => $account->id,
                'department' => $dept,
                'fiscal_year' => $trx->fiscal_year,
                'sub_pos_code' => $trx->sub_pos_code,
                'transaction_code' => 'REV-' . strtoupper(substr($dept, 0, 2)) . '-' . date('YmdHis') . '-' . strtoupper(Str::random(4)),
                'type' => $reverseType,
                'category' => 'REVERSAL',
                'amount' => $amount,
                'balance_before' => $before,
                'balance_after' => $after,
                'description' => 'Pembatalan ' . $trx->transaction_code . ': ' . $validated['reason'],
                'reference_no' => $trx->transaction_code,
                'transaction_date' => date('Y-m-d'),
                'created_by' => $userId,
            ]);
        });

        return response()->json([
            'message' => 'Transaksi berhasil dibatalkan (reversal) dan saldo telah dikembalikan.',
            'data' => $reversalTrx,
        ]);
    }

    public function transactions(Request $request, string $department): JsonResponse
    {
        $dept = $this->resolveDepartment($department);
        $subPosMap = $this->getSubPosMap($dept);

        $query = DepartmentBudgetTransaction::with(['creator:id,name'])
            ->where('department', $dept);

        if ($request->filled('fiscal_year')) {
            $query->where('fiscal_year', (int) $request->input('fiscal_year'));
        }
        if ($request->filled('sub_pos_code') && array_key_exists($request->input('sub_pos_code'), $subPosMap)) {
            $query->where('sub_pos_code', $request->input('sub_pos_code'));
        }
        if ($request->filled('type') && in_array($request->input('type'), ['IN', 'OUT'], true)) {
            $query->where('type', $request->input('type'));
        }
        if ($request->filled('search')) {
            $s = $request->input('search');
            $query->where(function ($q) use ($s) {
                $q->where('transaction_code', 'like', "%{$s}%")
                    ->orWhere('description', 'like', "%{$s}%")
                    ->orWhere('reference_no', 'like', "%{$s}%");
            });
        }

        $perPage = min((int) $request->input('per_page', 15), 100);
        $paginated = $query->orderByDesc('transaction_date')->orderByDesc('id')->paginate($perPage);

        $paginated->getCollection()->transform(function ($item) use ($subPosMap) {
            $item->sub_pos_name = $subPosMap[$item->sub_pos_code] ?? $item->sub_pos_code;
            return $item;
        });

        return response()->json($paginated);
    }

    public function export(Request $request, string $department): StreamedResponse
    {
        $dept = $this->resolveDepartment($department);
        $subPosMap = $this->getSubPosMap($dept);

        $query = DepartmentBudgetTransaction::with(['creator:id,name'])
            ->where('department', $dept);

        if ($request->filled('fiscal_year')) {
            $query->where('fiscal_year', (int) $request->input('fiscal_year'));
        }
        if ($request->filled('sub_pos_code') && array_key_exists($request->input('sub_pos_code'), $subPosMap)) {
            $query->where('sub_pos_code', $request->input('sub_pos_code'));
        }

        $rows = $query->orderByDesc('transaction_date')->orderByDesc('id')->get();
        $filename = 'mutasi-saldo-' . $dept . '-' . ($request->input('fiscal_year') ?: date('Y')) . '.csv';

        return response()->streamDownload(function () use ($rows, $subPosMap) {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, [
                'Kode Transaksi',
                'Tanggal',
                'Sub Pos',
                'Tipe',
                'Kategori',
                'Keterangan',
                'No Referensi',
                'Nominal',
                'Saldo Sebelum',
                'Saldo Setelah',
                'Status',
                'Dibuat Oleh',
            ]);

            foreach ($rows as $row) {
                fputcsv($handle, [
                    $row->transaction_code,
                    $row->transaction_date?->format('Y-m-d'),
                    $subPosMap[$row->sub_pos_code] ?? $row->sub_pos_code,
                    $row->type,
                    $row->category,
                    $row->description,
                    $row->reference_no ?? '-',
                    (float) $row->amount,
                    (float) $row->balance_before,
                    (float) $row->balance_after,
                    $row->is_reversed ? 'Dibatalkan' : 'Aktif',
                    $row->creator?->name ?? '-',
                ]);
            }
            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    public function updateTransaction(Request $request, string $department, int $id): JsonResponse
    {
        $dept = $this->normalizeDepartment($department);
        $trx = \App\Models\DepartmentBudgetTransaction::where('department', $dept)->findOrFail($id);

        if ($trx->is_reversed || $trx->category === 'REVERSAL') {
            return response()->json(['message' => 'Transaksi yang sudah dibatalkan atau merupakan reversal tidak dapat diubah.'], 422);
        }

        $validated = $request->validate([
            'amount' => 'required|numeric|min:1',
            'transaction_date' => 'required|date',
            'category' => 'required|string|max:100',
            'description' => 'required|string|max:1000',
            'reference_no' => 'nullable|string|max:120',
        ]);

        $result = DB::transaction(function () use ($trx, $validated) {
            $account = \App\Models\DepartmentBudgetAccount::where('id', $trx->account_id)
                ->lockForUpdate()
                ->firstOrFail();

            $trx->amount = (float) $validated['amount'];
            $trx->transaction_date = $validated['transaction_date'];
            $trx->category = $validated['category'];
            $trx->description = $validated['description'];
            $trx->reference_no = $validated['reference_no'] ?? null;
            $trx->save();

            $allTrx = \App\Models\DepartmentBudgetTransaction::where('account_id', $account->id)
                ->orderBy('transaction_date', 'asc')
                ->orderBy('id', 'asc')
                ->get();

            $runningBalance = (float) $account->initial_balance;
            $totalIn = 0.0;
            $totalOut = 0.0;

            foreach ($allTrx as $item) {
                $amt = (float) $item->amount;
                $before = $runningBalance;

                if ($item->type === 'OUT') {
                    $runningBalance -= $amt;
                    if (!$item->is_reversed) {
                        $totalOut += $amt;
                    }
                } else {
                    $runningBalance += $amt;
                    if ($item->category === 'REVERSAL') {
                        $totalOut -= $amt;
                    } elseif (!$item->is_reversed) {
                        $totalIn += $amt;
                    }
                }

                $item->balance_before = $before;
                $item->balance_after = $runningBalance;
                $item->save();
            }

            if ($runningBalance < 0) {
                DB::rollBack();
                return ['error' => true];
            }

            $account->total_in = $totalIn;
            $account->total_out = max(0, $totalOut);
            $account->current_balance = $runningBalance;
            $account->save();

            return ['error' => false, 'account' => $account, 'transaction' => $trx->fresh()];
        });

        if ($result['error']) {
            return response()->json([
                'message' => 'Perubahan nominal menyebabkan saldo anggaran menjadi negatif.',
            ], 422);
        }

        return response()->json([
            'message' => 'Transaksi anggaran berhasil diperbarui.',
            'account' => $result['account'],
            'transaction' => $result['transaction'],
        ]);
    }
}
