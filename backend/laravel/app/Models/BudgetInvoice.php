<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class BudgetInvoice extends Model
{
    use HasFactory;

    protected $fillable = [
        'invoice_id',
        'budget_id',
        'request_id',
        'tax_rule_id',
        'vendor_name',
        'invoice_number',
        'invoice_date',
        'activity_end_date',
        'due_date',
        'initial_amount',
        'extra_cost',
        'extra_cost_note',
        'dpp',
        'ppn',
        'pph',
        'bill_amount',
        'paid_amount',
        'status',
        'document_path',
        'faktur_number',
        'activity_name',
        'period',
        'branch',
        'execution_location',
        'benefit_notes',
        'documentation_link',
        'account_name',
        'account_number',
        'bank_name',
        'handover_date',
        'quarter',
        'created_by',
    ];

    protected $casts = [
        'invoice_date' => 'date',
        'activity_end_date' => 'date',
        'due_date' => 'date',
        'handover_date' => 'date',
        'initial_amount' => 'decimal:2',
        'extra_cost' => 'decimal:2',
        'dpp' => 'decimal:2',
        'ppn' => 'decimal:2',
        'pph' => 'decimal:2',
        'bill_amount' => 'decimal:2',
        'paid_amount' => 'decimal:2',
    ];

    public function budget(): BelongsTo
    {
        return $this->belongsTo(BudgetAnnualBudget::class, 'budget_id');
    }

    public function request(): BelongsTo
    {
        return $this->belongsTo(BudgetRequest::class, 'request_id');
    }

    public function taxRule(): BelongsTo
    {
        return $this->belongsTo(BudgetTaxRule::class, 'tax_rule_id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(BudgetPayment::class, 'invoice_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function getRemainingDueAttribute(): float
    {
        return max(0, (float)$this->bill_amount - (float)$this->paid_amount);
    }
}
