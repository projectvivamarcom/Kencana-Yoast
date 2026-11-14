<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class BudgetAnnualBudget extends Model
{
    use HasFactory;

    protected $fillable = [
        'budget_id',
        'year',
        'program_id',
        'budget_plan',
        'budget_approved',
        'distribution_type',
        'plan_m01',
        'plan_m02',
        'plan_m03',
        'plan_m04',
        'plan_m05',
        'plan_m06',
        'plan_m07',
        'plan_m08',
        'plan_m09',
        'plan_m10',
        'plan_m11',
        'plan_m12',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'year' => 'integer',
        'budget_plan' => 'decimal:2',
        'budget_approved' => 'decimal:2',
        'plan_m01' => 'decimal:2',
        'plan_m02' => 'decimal:2',
        'plan_m03' => 'decimal:2',
        'plan_m04' => 'decimal:2',
        'plan_m05' => 'decimal:2',
        'plan_m06' => 'decimal:2',
        'plan_m07' => 'decimal:2',
        'plan_m08' => 'decimal:2',
        'plan_m09' => 'decimal:2',
        'plan_m10' => 'decimal:2',
        'plan_m11' => 'decimal:2',
        'plan_m12' => 'decimal:2',
    ];

    public function program(): BelongsTo
    {
        return $this->belongsTo(BudgetProgram::class, 'program_id');
    }

    public function requests(): HasMany
    {
        return $this->hasMany(BudgetRequest::class, 'budget_id');
    }

    public function invoices(): HasMany
    {
        return $this->hasMany(BudgetInvoice::class, 'budget_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    // Hitung total distribusi 12 bulan
    public function getTotalDistributionAttribute(): float
    {
        return (float)(
            $this->plan_m01 + $this->plan_m02 + $this->plan_m03 + $this->plan_m04 +
            $this->plan_m05 + $this->plan_m06 + $this->plan_m07 + $this->plan_m08 +
            $this->plan_m09 + $this->plan_m10 + $this->plan_m11 + $this->plan_m12
        );
    }
}
