<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class NmccRadioRecord extends Model
{
    protected $table = 'nmcc_radio_records';

    protected $fillable = [
        'radio_code', 'branch_id', 'is_national', 'allocation_method', 'vendor_id', 'campaign_id', 'pic_user_id',
        'station_name', 'station_coverage', 'city', 'frequency', 'program_name', 'program_slot', 'ad_duration_seconds', 'spots_per_day',
        'start_date', 'end_date', 'target_spots', 'actual_spots', 'listener_data', 'contract_cost',
        'status', 'contract_file', 'material_notes',
        'workflow_status', 'rejection_reason', 'cancellation_reason', 'requires_reapproval',
        'approved_by', 'approved_at', 'verified_by', 'verified_at',
        'notes', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'start_date'          => 'date',
        'end_date'            => 'date',
        'approved_at'         => 'datetime',
        'verified_at'         => 'datetime',
        'target_spots'        => 'integer',
        'actual_spots'        => 'integer',
        'spots_per_day'       => 'integer',
        'contract_cost'       => 'decimal:2',
        'is_national'         => 'boolean',
        'requires_reapproval' => 'boolean',
    ];

    public function branch(): BelongsTo { return $this->belongsTo(Branch::class); }
    public function vendor(): BelongsTo { return $this->belongsTo(NmccVendor::class, 'vendor_id'); }
    public function campaign(): BelongsTo { return $this->belongsTo(NmccCampaign::class, 'campaign_id'); }
    public function pic(): BelongsTo { return $this->belongsTo(User::class, 'pic_user_id'); }
    public function creator(): BelongsTo { return $this->belongsTo(User::class, 'created_by'); }
    public function airProofs(): HasMany { return $this->hasMany(NmccRadioAirProof::class, 'radio_record_id'); }

    public function getDeliveryRateAttribute(): ?float
    {
        if (!$this->target_spots) return null;
        return round(($this->actual_spots / $this->target_spots) * 100, 1);
    }

    public function scopeActive($query) { return $query->where('status', 'active'); }
    public function scopeByBranch($query, $branchId) { return $branchId ? $query->where('branch_id', $branchId) : $query; }
}
