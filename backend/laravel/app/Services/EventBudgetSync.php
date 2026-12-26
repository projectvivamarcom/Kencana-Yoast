<?php

namespace App\Services;

use App\Models\Event;
use App\Models\EventBudgetAccount;
use App\Models\EventBudgetTransaction;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Menjaga saldo Budget Nasional selalu sama dengan nominal yang disetujui per event.
 *
 * Aturan:
 *  - Event berstatus Approved (atau tahap setelahnya) => saldo terpotong sebesar team_budget.
 *  - Event belum/tidak lagi Approved (Review, Revisi, Ditolak, Dibatalkan, dst) => potongan dikembalikan.
 *  - Jika nominal disetujui diubah, yang dipotong/dikembalikan hanya selisihnya.
 */
class EventBudgetSync
{
    public const CATEGORY = 'Approval Event';

    public const APPROVED_STATUSES = [
        'Approved', 'Preparation', 'Ready', 'In Progress', 'Completed', 'Evaluation', 'Closed',
    ];

    /**
     * @throws \DomainException jika saldo nasional tidak mencukupi.
     * @return array{delta: float, deducted: float, target: float}
     */
    public static function sync(Event $event, $user = null): array
    {
        $year = $event->event_date ? (int) $event->event_date->format('Y') : (int) date('Y');
        $target = in_array($event->director_decision, self::APPROVED_STATUSES, true)
            ? (float) $event->team_budget
            : 0.0;

        return DB::transaction(function () use ($event, $user, $year, $target) {
            $account = EventBudgetAccount::where('fiscal_year', $year)
                ->where('staff_code', 'national')
                ->lockForUpdate()
                ->first();

            $base = EventBudgetTransaction::where('staff_code', 'national')
                ->where('fiscal_year', $year)
                ->where('event_id', $event->id)
                ->where('category', self::CATEGORY)
                ->where('is_reversed', false);

            $deducted = (float) (clone $base)->where('type', 'OUT')->sum('amount')
                - (float) (clone $base)->where('type', 'IN')->sum('amount');

            $delta = round($target - $deducted, 2);

            if (abs($delta) < 0.01) {
                return ['delta' => 0.0, 'deducted' => $deducted, 'target' => $target];
            }

            $available = (float) ($account->current_balance ?? 0);

            if ($delta > 0 && (!$account || $available < $delta)) {
                throw new \DomainException(
                    'Saldo Budget Nasional ' . $year . ' tidak mencukupi. Dibutuhkan Rp '
                    . number_format($delta, 0, ',', '.') . ', saldo tersedia Rp '
                    . number_format($available, 0, ',', '.') . '.'
                );
            }

            $amount = abs($delta);
            $type = $delta > 0 ? 'OUT' : 'IN';
            $after = $delta > 0 ? $available - $amount : $available + $amount;

            if ($type === 'OUT') {
                $account->total_out = (float) $account->total_out + $amount;
            } else {
                // Pengembalian mengurangi total pengeluaran, bukan menambah "anggaran masuk".
                $account->total_out = max(0, (float) $account->total_out - $amount);
            }
            $account->current_balance = $after;
            $account->save();

            EventBudgetTransaction::create([
                'transaction_code' => ($type === 'OUT' ? 'OUT-' : 'REF-') . $year . '-' . strtoupper(Str::random(6)),
                'account_id' => $account->id,
                'fiscal_year' => $year,
                'staff_code' => 'national',
                'type' => $type,
                'event_id' => $event->id,
                'branch_name' => $event->branch?->name ?? $event->area ?? '-',
                'transaction_date' => now()->toDateString(),
                'category' => self::CATEGORY,
                'description' => $type === 'OUT'
                    ? 'Budget disetujui: ' . $event->name
                    : 'Pengembalian budget (perubahan/pembatalan): ' . $event->name,
                'amount' => $amount,
                'balance_before' => $available,
                'balance_after' => $after,
                'created_by' => $user?->id,
                'created_by_name' => $user?->name ?? 'System',
            ]);

            return ['delta' => $delta, 'deducted' => $deducted + $delta, 'target' => $target];
        });
    }
}
