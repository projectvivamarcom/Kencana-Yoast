<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NmccBudgetPlan extends Model
{
    protected $table = 'nmcc_budget_plans';

    protected $fillable = [
        'year',
        'media_type',
        'branch_id',
        'campaign_id',
        'budget_approved',
        'budget_committed',
        'budget_actual',
        'is_reconciled',
        'reconciled_at',
        'notes',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'year'             => 'integer',
        'budget_approved'  => 'decimal:2',
        'budget_committed' => 'decimal:2',
        'budget_actual'    => 'decimal:2',
        'is_reconciled'    => 'boolean',
        'reconciled_at'    => 'datetime',
    ];

    public function branch(): BelongsTo { return $this->belongsTo(Branch::class); }
    public function campaign(): BelongsTo { return $this->belongsTo(NmccCampaign::class, 'campaign_id'); }
    public function creator(): BelongsTo { return $this->belongsTo(User::class, 'created_by'); }

    /**
     * BRD v1.2 Formulas (Section 4.5):
     * Remaining = Approved - (Committed + Actual)
     */
    public function getRemainingBudgetAttribute(): float
    {
        $app = (float) $this->budget_approved;
        $com = (float) $this->budget_committed;
        $act = (float) $this->budget_actual;
        return max(0, $app - ($com + $act));
    }

    /**
     * Budget Utilization = (Actual / Approved) * 100%
     */
    public function getBudgetUtilizationAttribute(): float
    {
        $app = (float) $this->budget_approved;
        $act = (float) $this->budget_actual;
        return $app > 0 ? round(($act / $app) * 100, 2) : 0.0;
    }

    /**
     * Commitment Rate = ((Committed + Actual) / Approved) * 100%
     * Dipakai sebagai peringatan dini overspend sebelum invoice masuk
     */
    public function getCommitmentRateAttribute(): float
    {
        $app = (float) $this->budget_approved;
        $com = (float) $this->budget_committed;
        $act = (float) $this->budget_actual;
        return $app > 0 ? round((($com + $act) / $app) * 100, 2) : 0.0;
    }

    /**
     * Budget Variance = Approved - Actual
     */
    public function getBudgetVarianceAttribute(): float
    {
        return (float) $this->budget_approved - (float) $this->budget_actual;
    }

    public function scopeByYear($query, int $year) { return $query->where('year', $year); }
    public function scopeByMediaType($query, $type) { return $type ? $query->where('media_type', $type) : $query; }
}
