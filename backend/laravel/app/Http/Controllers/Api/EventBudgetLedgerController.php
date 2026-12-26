<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\EventBudgetAccount;
use App\Models\EventBudgetTransaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\StreamedResponse;

class EventBudgetLedgerController extends Controller
{
    private const STAFF_MAP = [
        'national' => [
            'area' => 'Nasional',
            'staff_name' => 'Budget Nasional',
        ],
        'staff_event_1' => [
            'area' => 'Indonesia Barat',
            'staff_name' => 'Staff Event 1 (Barat)',
        ],
        'staff_event_2' => [
            'area' => 'Indonesia Timur',
            'staff_name' => 'Staff Event 2 (Timur)',
        ],
    ];

    private function isSuperAdmin(Request $request): bool
    {
        $user = $request->user();
        return $user ? $user->hasRole('super_admin') : false;
    }

    /**
     * Resolve allowed staff_code scope based on authenticated user's role/area.
     * Staff Event 1 -> ['staff_event_1'], Staff Event 2 -> ['staff_event_2'],
     * Super Admin -> both.
     */
    private function resolveAllowedStaffCodes(Request $request): array
    {
        $user = $request->user();
        if (!$user || $user->hasRole('super_admin')) {
            return ['staff_event_1', 'staff_event_2'];
        }

        $roleName = strtolower((string) ($user->getRoleName() ?? ''));
        $userName = strtolower((string) ($user->name ?? ''));

        if (str_contains($roleName, 'staff event 1') || str_contains($roleName, 'staff_event_1') || str_contains($userName, 'staff event 1')) {
            return ['staff_event_1'];
        }
        if (str_contains($roleName, 'staff event 2') || str_contains($roleName, 'staff_event_2') || str_contains($userName, 'staff event 2')) {
            return ['staff_event_2'];
        }

        return ['staff_event_1', 'staff_event_2'];
    }

    private function canManageStaffCode(Request $request, string $staffCode): bool
    {
        if ($this->isSuperAdmin($request)) {
            return true;
        }
        return in_array($staffCode, $this->resolveAllowedStaffCodes($request), true);
    }

    public function dashboard(Request $request): JsonResponse
    {
        $fiscalYear = (int) $request->input('fiscal_year', date('Y'));
        $staffCodeFilter = $request->input('staff_code');
        $allowedStaff = $this->resolveAllowedStaffCodes($request);

        $targetStaffCodes = $staffCodeFilter && in_array($staffCodeFilter, $allowedStaff, true)
            ? [$staffCodeFilter]
            : $allowedStaff;

        $accounts = EventBudgetAccount::where('fiscal_year', $fiscalYear)
            ->whereIn('staff_code', $targetStaffCodes)
            ->get();

        $summary = [
            'fiscal_year' => $fiscalYear,
            'initial_balance' => (float) $accounts->sum('initial_balance'),
            'total_in' => (float) $accounts->sum('total_in'),
            'total_out' => (float) $accounts->sum('total_out'),
            'current_balance' => (float) $accounts->sum('current_balance'),
            'transaction_count' => EventBudgetTransaction::where('fiscal_year', $fiscalYear)
                ->whereIn('staff_code', $targetStaffCodes)
                ->count(),
        ];

        // Monthly cashflow (1..12) - DB-agnostic (works on SQLite & MySQL)
        $monthlyTrx = EventBudgetTransaction::where('fiscal_year', $fiscalYear)
            ->whereIn('staff_code', $targetStaffCodes)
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

        // Comparison for national roles (both staff_event_1 and staff_event_2)
        $comparison = [];
        if (count($allowedStaff) > 1) {
            $nationalEventOutByStaff = EventBudgetTransaction::where('fiscal_year', $fiscalYear)
                ->where('staff_code', 'national')
                ->where('is_reversed', false)
                ->whereNotNull('event_id')
                ->with('event:id,pic_staff_code')
                ->get()
                ->groupBy(fn ($trx) => $trx->event?->pic_staff_code ?? '')
                ->map(fn ($items) => (float) $items->sum(fn ($t) => $t->type === 'OUT' ? (float) $t->amount : -(float) $t->amount));

            foreach (self::STAFF_MAP as $code => $meta) {
                if ($code === 'national') {
                    continue;
                }
                $acc = EventBudgetAccount::where('fiscal_year', $fiscalYear)
                    ->where('staff_code', $code)
                    ->first();
                $nationalOut = (float) ($nationalEventOutByStaff->get($code, 0));
                $comparison[] = [
                    'staff_code' => $code,
                    'staff_name' => $meta['staff_name'],
                    'area' => $meta['area'],
                    'initial_balance' => (float) ($acc->initial_balance ?? 0),
                    'total_in' => (float) ($acc->total_in ?? 0),
                    'total_out' => (float) ($acc->total_out ?? 0) + $nationalOut,
                    'current_balance' => (float) ($acc->current_balance ?? 0),
                ];
            }
        }

        $nationalAccount = EventBudgetAccount::where('fiscal_year', $fiscalYear)
            ->where('staff_code', 'national')
            ->first();

        if ($nationalAccount && !$staffCodeFilter) {
            $summary['initial_balance'] = (float) $nationalAccount->initial_balance;
            $summary['total_in'] = (float) $nationalAccount->total_in;
            $summary['total_out'] = (float) $nationalAccount->total_out;
            $summary['current_balance'] = (float) $nationalAccount->current_balance;
        }

        return response()->json([
            'summary' => $summary,
            'national_account' => $nationalAccount,
            'accounts' => $accounts,
            'monthly_cashflow' => $monthlyCashflow,
            'comparison' => $comparison,
            'allowed_staff_codes' => $allowedStaff,
            'is_super_admin' => $this->isSuperAdmin($request),
        ]);
    }

    public function topUp(Request $request): JsonResponse
    {
        if (!$this->isSuperAdmin($request)) {
            return response()->json(['message' => 'Hanya Super Admin yang dapat menginput budget nasional.'], 403);
        }

        $validated = $request->validate([
            'fiscal_year' => 'required|integer|min:2024|max:2100',
            'staff_code' => 'nullable|in:national,staff_event_1,staff_event_2',
            'amount' => 'required|numeric|min:1',
            'transaction_date' => 'required|date',
            'description' => 'required|string|max:1000',
            'category' => 'nullable|string|max:100',
            'idempotency_key' => 'nullable|string|max:100',
        ]);
        $validated['staff_code'] = $validated['staff_code'] ?? 'national';

        if (!empty($validated['idempotency_key'])) {
            $existing = EventBudgetTransaction::where('idempotency_key', $validated['idempotency_key'])->first();
            if ($existing) {
                return response()->json([
                    'message' => 'Transaksi sudah tercatat sebelumnya.',
                    'transaction' => $existing,
                ], 200);
            }
        }

        $meta = self::STAFF_MAP[$validated['staff_code']];
        $user = $request->user();

        $result = DB::transaction(function () use ($validated, $meta, $user) {
            $account = EventBudgetAccount::where('fiscal_year', $validated['fiscal_year'])
                ->where('staff_code', $validated['staff_code'])
                ->lockForUpdate()
                ->first();

            if (!$account) {
                $account = EventBudgetAccount::create([
                    'fiscal_year' => $validated['fiscal_year'],
                    'area' => $meta['area'],
                    'staff_code' => $validated['staff_code'],
                    'staff_name' => $meta['staff_name'],
                    'initial_balance' => 0,
                    'total_in' => 0,
                    'total_out' => 0,
                    'current_balance' => 0,
                    'created_by' => $user?->id,
                ]);
                $account = EventBudgetAccount::where('id', $account->id)->lockForUpdate()->first();
            }

            $amount = (float) $validated['amount'];
            $before = (float) $account->current_balance;
            $after = $before + $amount;

            $account->initial_balance = (float) $account->initial_balance + $amount;
            $account->total_in = (float) $account->total_in + $amount;
            $account->current_balance = $after;
            $account->save();

            $trx = EventBudgetTransaction::create([
                'transaction_code' => 'TRX-' . $validated['fiscal_year'] . '-' . strtoupper(Str::random(6)),
                'account_id' => $account->id,
                'fiscal_year' => $validated['fiscal_year'],
                'staff_code' => $validated['staff_code'],
                'type' => 'IN',
                'event_id' => null,
                'branch_name' => $meta['area'],
                'transaction_date' => $validated['transaction_date'],
                'category' => $validated['category'] ?? 'Tambah Anggaran',
                'description' => $validated['description'],
                'amount' => $amount,
                'balance_before' => $before,
                'balance_after' => $after,
                'idempotency_key' => $validated['idempotency_key'] ?? null,
                'created_by' => $user?->id,
                'created_by_name' => $user?->name ?? 'System',
            ]);

            return ['account' => $account, 'transaction' => $trx];
        });

        return response()->json([
            'message' => 'Anggaran berhasil ditambahkan.',
            'account' => $result['account'],
            'transaction' => $result['transaction'],
        ], 201);
    }

    public function expense(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'fiscal_year' => 'required|integer|min:2024|max:2100',
            'staff_code' => 'required|in:national,staff_event_1,staff_event_2',
            'event_id' => 'required|exists:events,id',
            'amount' => 'required|numeric|min:1',
            'transaction_date' => 'required|date',
            'category' => 'required|string|max:100',
            'description' => 'required|string|max:1000',
            'proof' => 'nullable|file|mimes:pdf,jpg,jpeg,png|max:5120',
            'idempotency_key' => 'nullable|string|max:100',
        ]);

        if (!$this->canManageStaffCode($request, $validated['staff_code'])) {
            return response()->json(['message' => 'Anda tidak memiliki izin mencatat pengeluaran area ini.'], 403);
        }

        if (!empty($validated['idempotency_key'])) {
            $existing = EventBudgetTransaction::where('idempotency_key', $validated['idempotency_key'])->first();
            if ($existing) {
                return response()->json([
                    'message' => 'Transaksi pengeluaran sudah tercatat sebelumnya.',
                    'transaction' => $existing,
                ], 200);
            }
        }

        $event = Event::with('branch')->findOrFail($validated['event_id']);
        $proofPath = $request->hasFile('proof')
            ? $request->file('proof')->store('event-budget-proofs', 'public')
            : null;
        $user = $request->user();

        $result = DB::transaction(function () use ($validated, $event, $proofPath, $user) {
            $account = EventBudgetAccount::where('fiscal_year', $validated['fiscal_year'])
                ->where('staff_code', $validated['staff_code'])
                ->lockForUpdate()
                ->first();

            $amount = (float) $validated['amount'];
            $available = (float) ($account->current_balance ?? 0);

            if (!$account || $available < $amount) {
                return ['error' => true, 'available' => $available];
            }

            $before = $available;
            $after = $before - $amount;

            $account->total_out = (float) $account->total_out + $amount;
            $account->current_balance = $after;
            $account->save();

            $trx = EventBudgetTransaction::create([
                'transaction_code' => 'OUT-' . $validated['fiscal_year'] . '-' . strtoupper(Str::random(6)),
                'account_id' => $account->id,
                'fiscal_year' => $validated['fiscal_year'],
                'staff_code' => $validated['staff_code'],
                'type' => 'OUT',
                'event_id' => $event->id,
                'branch_name' => $event->branch?->name ?? $event->area ?? '-',
                'transaction_date' => $validated['transaction_date'],
                'category' => $validated['category'],
                'description' => $validated['description'],
                'amount' => $amount,
                'balance_before' => $before,
                'balance_after' => $after,
                'proof_path' => $proofPath,
                'idempotency_key' => $validated['idempotency_key'] ?? null,
                'created_by' => $user?->id,
                'created_by_name' => $user?->name ?? 'System',
            ]);

            return ['error' => false, 'account' => $account, 'transaction' => $trx];
        });

        if ($result['error']) {
            return response()->json([
                'message' => 'Saldo anggaran tidak mencukupi. Saldo tersedia: Rp ' . number_format($result['available'], 0, ',', '.'),
            ], 422);
        }

        return response()->json([
            'message' => 'Pengeluaran anggaran berhasil dicatat.',
            'account' => $result['account'],
            'transaction' => $result['transaction']->load('event:id,code,name'),
        ], 201);
    }

    public function reverse(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'reason' => 'required|string|max:500',
        ]);

        $original = EventBudgetTransaction::findOrFail($id);

        if (!$this->canManageStaffCode($request, $original->staff_code)) {
            return response()->json(['message' => 'Anda tidak memiliki izin membatalkan transaksi area ini.'], 403);
        }

        if ($original->type !== 'OUT' || $original->is_reversed) {
            return response()->json(['message' => 'Transaksi ini tidak dapat dibatalkan (sudah di-reverse atau bukan pengeluaran).'], 422);
        }

        $user = $request->user();

        $result = DB::transaction(function () use ($original, $validated, $user) {
            $account = EventBudgetAccount::where('id', $original->account_id)
                ->lockForUpdate()
                ->firstOrFail();

            $amount = (float) $original->amount;
            $before = (float) $account->current_balance;
            $after = $before + $amount;

            $account->total_out = max(0, (float) $account->total_out - $amount);
            $account->current_balance = $after;
            $account->save();

            $original->is_reversed = true;
            $original->save();

            $reversal = EventBudgetTransaction::create([
                'transaction_code' => 'REV-' . $original->fiscal_year . '-' . strtoupper(Str::random(6)),
                'account_id' => $account->id,
                'fiscal_year' => $original->fiscal_year,
                'staff_code' => $original->staff_code,
                'type' => 'REVERSAL',
                'event_id' => $original->event_id,
                'branch_name' => $original->branch_name,
                'transaction_date' => now()->toDateString(),
                'category' => 'Pembatalan / Reversal',
                'description' => 'Reversal ' . $original->transaction_code . ': ' . $validated['reason'],
                'amount' => $amount,
                'balance_before' => $before,
                'balance_after' => $after,
                'reversed_transaction_id' => $original->id,
                'created_by' => $user?->id,
                'created_by_name' => $user?->name ?? 'System',
            ]);

            return ['account' => $account, 'reversal' => $reversal];
        });

        return response()->json([
            'message' => 'Transaksi berhasil dibatalkan (reversal) dan saldo telah dikembalikan.',
            'account' => $result['account'],
            'transaction' => $result['reversal'],
        ]);
    }

    public function transactions(Request $request): JsonResponse
    {
        $query = $this->buildTransactionQuery($request);
        $transactions = $query->paginate((int) $request->input('per_page', 50));

        return response()->json($transactions);
    }

    public function export(Request $request): StreamedResponse
    {
        $rows = $this->buildTransactionQuery($request)->get();
        $filename = 'mutasi-anggaran-' . date('Ymd-His') . '.csv';

        return response()->streamDownload(function () use ($rows) {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, [
                'Tanggal',
                'ID Transaksi',
                'Tahun',
                'Staff Event',
                'Jenis',
                'Keterangan',
                'Event Terkait',
                'Nominal Masuk',
                'Nominal Keluar',
                'Saldo Setelah Transaksi',
                'Pengguna',
            ]);

            foreach ($rows as $row) {
                $isIn = in_array($row->type, ['IN', 'REVERSAL'], true);
                fputcsv($handle, [
                    $row->transaction_date?->format('Y-m-d'),
                    $row->transaction_code,
                    $row->fiscal_year,
                    $row->staff_code,
                    $row->type,
                    $row->description,
                    $row->event?->name ?? '-',
                    $isIn ? $row->amount : 0,
                    !$isIn ? $row->amount : 0,
                    $row->balance_after,
                    $row->created_by_name,
                ]);
            }
            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv',
        ]);
    }

    private function buildTransactionQuery(Request $request)
    {
        $allowedStaff = $this->resolveAllowedStaffCodes($request);

        $query = EventBudgetTransaction::with('event:id,code,name')
            ->whereIn('staff_code', $allowedStaff)
            ->orderByDesc('transaction_date')
            ->orderByDesc('id');

        if ($request->filled('fiscal_year')) {
            $query->where('fiscal_year', (int) $request->input('fiscal_year'));
        }
        if ($request->filled('staff_code') && in_array($request->input('staff_code'), $allowedStaff, true)) {
            $query->where('staff_code', $request->input('staff_code'));
        }
        if ($request->filled('type')) {
            $query->where('type', $request->input('type'));
        }
        if ($request->filled('event_id')) {
            $query->where('event_id', (int) $request->input('event_id'));
        }
        if ($request->filled('date_from')) {
            $query->whereDate('transaction_date', '>=', $request->input('date_from'));
        }
        if ($request->filled('date_to')) {
            $query->whereDate('transaction_date', '<=', $request->input('date_to'));
        }
        if ($request->filled('search')) {
            $search = '%' . $request->input('search') . '%';
            $query->where(function ($q) use ($search) {
                $q->where('transaction_code', 'like', $search)
                    ->orWhere('description', 'like', $search)
                    ->orWhere('category', 'like', $search)
                    ->orWhere('created_by_name', 'like', $search);
            });
        }

        return $query;
    }

    public function updateTransaction(Request $request, int $id): JsonResponse
    {
        $trx = EventBudgetTransaction::findOrFail($id);

        if (!$this->canManageStaffCode($request, $trx->staff_code)) {
            return response()->json(['message' => 'Anda tidak memiliki izin mengubah transaksi area ini.'], 403);
        }

        if ($trx->is_reversed || $trx->type === 'REVERSAL') {
            return response()->json(['message' => 'Transaksi yang sudah di-reverse atau merupakan reversal tidak dapat diubah.'], 422);
        }

        $rules = [
            'amount' => 'required|numeric|min:1',
            'transaction_date' => 'required|date',
            'category' => 'required|string|max:100',
            'description' => 'required|string|max:1000',
        ];
        if ($trx->type === 'OUT') {
            $rules['event_id'] = 'required|exists:events,id';
        }

        $validated = $request->validate($rules);

        $result = DB::transaction(function () use ($trx, $validated) {
            $account = EventBudgetAccount::where('id', $trx->account_id)
                ->lockForUpdate()
                ->firstOrFail();

            $trx->amount = (float) $validated['amount'];
            $trx->transaction_date = $validated['transaction_date'];
            $trx->category = $validated['category'];
            $trx->description = $validated['description'];

            if ($trx->type === 'OUT' && isset($validated['event_id'])) {
                $event = Event::with('branch')->findOrFail($validated['event_id']);
                $trx->event_id = $event->id;
                $trx->branch_name = $event->branch?->name ?? $event->area ?? '-';
            }

            $trx->save();

            // Recalculate account totals and running balances chronologically
            $allTrx = EventBudgetTransaction::where('account_id', $account->id)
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
                    if ($item->type === 'IN' && !$item->is_reversed) {
                        $totalIn += $amt;
                    } elseif ($item->type === 'REVERSAL') {
                        $totalOut -= $amt;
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

            return ['error' => false, 'account' => $account, 'transaction' => $trx->fresh()->load('event:id,code,name')];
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

    public function adjustBalance(Request $request): JsonResponse
    {
        if (!$this->isSuperAdmin($request)) {
            return response()->json(['message' => 'Hanya Super Admin yang dapat mengubah saldo anggaran.'], 403);
        }

        $validated = $request->validate([
            'fiscal_year' => 'required|integer|min:2024|max:2100',
            'new_balance' => 'required|numeric|min:0',
            'reason' => 'nullable|string|max:500',
            'is_initial' => 'nullable|boolean',
        ]);

        $user = $request->user();
        $fiscalYear = (int) $validated['fiscal_year'];
        $newBalance = (float) $validated['new_balance'];
        $isInitial = (bool) ($validated['is_initial'] ?? false);
        $reason = trim((string) ($validated['reason'] ?? '')) ?: ($isInitial ? 'Set Saldo Awal Tahun oleh Super Admin' : 'Penyesuaian Saldo oleh Super Admin');

        $result = DB::transaction(function () use ($fiscalYear, $newBalance, $isInitial, $reason, $user) {
            $account = EventBudgetAccount::where('fiscal_year', $fiscalYear)
                ->where('staff_code', 'national')
                ->lockForUpdate()
                ->first();

            if (!$account) {
                $account = EventBudgetAccount::create([
                    'fiscal_year' => $fiscalYear,
                    'area' => 'Nasional',
                    'staff_code' => 'national',
                    'staff_name' => 'Budget Nasional',
                    'initial_balance' => 0,
                    'total_in' => 0,
                    'total_out' => 0,
                    'current_balance' => 0,
                    'created_by' => $user?->id,
                ]);
            }

            if ($isInitial) {
                $account->initial_balance = $newBalance;
                $account->current_balance = $newBalance + (float) $account->total_in - (float) $account->total_out;
                $account->save();
                return ['account' => $account, 'transaction' => null];
            }

            $oldBalance = (float) $account->current_balance;
            $diff = $newBalance - $oldBalance;

            if (abs($diff) < 0.01) {
                return ['account' => $account, 'transaction' => null];
            }

            $type = $diff > 0 ? 'IN' : 'OUT';
            $amount = abs($diff);

            if ($type === 'IN') {
                $account->total_in = (float) $account->total_in + $amount;
            } else {
                $account->total_out = (float) $account->total_out + $amount;
            }
            $account->current_balance = $newBalance;
            $account->save();

            $trx = EventBudgetTransaction::create([
                'account_id' => $account->id,
                'fiscal_year' => $fiscalYear,
                'staff_code' => 'national',
                'transaction_code' => 'ADJ-' . $fiscalYear . '-' . strtoupper(Str::random(6)),
                'transaction_date' => now()->toDateString(),
                'type' => $type,
                'amount' => $amount,
                'balance_before' => $oldBalance,
                'balance_after' => $newBalance,
                'description' => $reason,
                'category' => 'Penyesuaian Saldo',
                'created_by' => $user?->id,
                'created_by_name' => $user?->name ?? 'Super Admin',
            ]);

            return ['account' => $account, 'transaction' => $trx];
        });

        return response()->json([
            'message' => 'Saldo anggaran berhasil disesuaikan.',
            'account' => $result['account'],
            'transaction' => $result['transaction'],
        ]);
    }
}
