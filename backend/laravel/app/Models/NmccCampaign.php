<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class NmccCampaign extends Model
{
    protected $table = 'nmcc_campaigns';

    protected $fillable = [
        'code', 'name', 'type', 'start_date', 'end_date',
        'total_budget', 'is_active', 'status', 'objective', 'description', 'created_by',
    ];

    protected $casts = [
        'is_active'    => 'boolean',
        'start_date'   => 'date',
        'end_date'     => 'date',
        'total_budget' => 'decimal:2',
    ];

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function oohPlacements(): HasMany
    {
        return $this->hasMany(NmccOohPlacement::class, 'campaign_id');
    }

    public function budgetPlans(): HasMany
    {
        return $this->hasMany(NmccBudgetPlan::class, 'campaign_id');
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}
