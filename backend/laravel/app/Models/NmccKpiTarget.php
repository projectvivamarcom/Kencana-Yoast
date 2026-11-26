<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NmccKpiTarget extends Model
{
    protected $table = 'nmcc_kpi_targets';

    protected $fillable = [
        'media_type', 'year', 'month', 'branch_id', 'campaign_id',
        'target_name', 'target_value', 'target_unit', 'description', 'created_by',
    ];

    protected $casts = [
        'year'         => 'integer',
        'month'        => 'integer',
        'target_value' => 'decimal:4',
    ];

    public function branch(): BelongsTo { return $this->belongsTo(Branch::class); }
    public function campaign(): BelongsTo { return $this->belongsTo(NmccCampaign::class, 'campaign_id'); }
    public function creator(): BelongsTo { return $this->belongsTo(User::class, 'created_by'); }

    public function scopeByYear($query, int $year) { return $query->where('year', $year); }
    public function scopeByMediaType($query, ?string $type) { return $type ? $query->where('media_type', $type) : $query; }
}
