<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class BudgetRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'request_id',
        'budget_id',
        'submission_date',
        'activity_name',
        'vendor_plan',
        'submission_amount',
        'approved_amount',
        'status',
        'approval_date',
        'approved_by',
        'purpose',
        'benefit',
        'target_kpi',
        'document_link',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'submission_date' => 'date',
        'approval_date' => 'date',
        'submission_amount' => 'decimal:2',
        'approved_amount' => 'decimal:2',
    ];

    public function budget(): BelongsTo
    {
        return $this->belongsTo(BudgetAnnualBudget::class, 'budget_id');
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(BudgetInvoice::class, 'request_id');
    }
}
