<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EventBudgetTransaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'transaction_code',
        'account_id',
        'fiscal_year',
        'staff_code',
        'type',
        'event_id',
        'branch_name',
        'transaction_date',
        'category',
        'description',
        'amount',
        'balance_before',
        'balance_after',
        'proof_path',
        'idempotency_key',
        'reversed_transaction_id',
        'is_reversed',
        'created_by',
        'created_by_name',
    ];

    protected function casts(): array
    {
        return [
            'fiscal_year' => 'integer',
            'transaction_date' => 'date',
            'amount' => 'decimal:2',
            'balance_before' => 'decimal:2',
            'balance_after' => 'decimal:2',
            'is_reversed' => 'boolean',
        ];
    }

    public function account(): BelongsTo
    {
        return $this->belongsTo(EventBudgetAccount::class, 'account_id');
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class, 'event_id');
    }

    public function reversedTransaction(): BelongsTo
    {
        return $this->belongsTo(self::class, 'reversed_transaction_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
