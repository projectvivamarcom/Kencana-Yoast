<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class NmccOohPlacement extends Model
{
    protected $table = 'nmcc_ooh_placements';

    protected $fillable = [
        'ooh_code', 'branch_id', 'is_national', 'allocation_method', 'vendor_id', 'store_id', 'campaign_id', 'pic_user_id',
        'location_name', 'address', 'lat', 'lng',
        'ooh_type', 'ooh_sub_type', 'width_m', 'height_m', 'side_count', 'orientation',
        'shop_sign_rental_cost', 'shop_sign_start_date', 'shop_sign_end_date', 'tax_borne_by_store', 'initiative_by',
        'contract_start', 'contract_end', 'monthly_cost', 'total_cost', 'po_number',
        'permit_number', 'permit_expiry_date', 'reklame_tax_status', 'reklame_tax_bearer', 'rotation_status',
        'status', 'installation_date', 'installation_photo',
        'last_inspection_date', 'inspection_notes',
        'workflow_status', 'rejection_reason', 'cancellation_reason', 'requires_reapproval',
        'approved_by', 'approved_at', 'verified_by', 'verified_at',
        'notes', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'contract_start'        => 'date',
        'contract_end'          => 'date',
        'shop_sign_start_date'  => 'date',
        'shop_sign_end_date'    => 'date',
        'permit_expiry_date'    => 'date',
        'installation_date'     => 'date',
        'last_inspection_date'  => 'date',
        'approved_at'           => 'datetime',
        'verified_at'           => 'datetime',
        'lat'                   => 'float',
        'lng'                   => 'float',
        'width_m'               => 'float',
        'height_m'              => 'float',
        'monthly_cost'          => 'decimal:2',
        'total_cost'            => 'decimal:2',
        'shop_sign_rental_cost' => 'decimal:2',
        'side_count'            => 'integer',
        'tax_borne_by_store'    => 'boolean',
        'is_national'           => 'boolean',
        'requires_reapproval'   => 'boolean',
    ];

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function vendor(): BelongsTo
    {
        return $this->belongsTo(NmccVendor::class, 'vendor_id');
    }

    public function store(): BelongsTo
    {
        return $this->belongsTo(NmccStore::class, 'store_id');
    }

    public function campaign(): BelongsTo
    {
        return $this->belongsTo(NmccCampaign::class, 'campaign_id');
    }

    public function pic(): BelongsTo
    {
        return $this->belongsTo(User::class, 'pic_user_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function documents(): HasMany
    {
        return $this->hasMany(NmccOohDocument::class, 'ooh_placement_id');
    }

    public function contract()
    {
        return $this->hasOne(NmccContract::class, 'media_record_id')
            ->where('media_type', 'ooh');
    }

    // Helpers
    public function getIsExpiredAttribute(): bool
    {
        return $this->contract_end && $this->contract_end->isPast();
    }

    public function getIsExpiringAttribute(): bool
    {
        return $this->contract_end && $this->contract_end->isFuture()
            && $this->contract_end->diffInDays(now()) <= 30;
    }

    // Scopes
    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopeByBranch($query, $branchId)
    {
        return $branchId ? $query->where('branch_id', $branchId) : $query;
    }

    public function scopeByStatus($query, $status)
    {
        return $status ? $query->where('status', $status) : $query;
    }

    public function scopeExpiringSoon($query, int $days = 30)
    {
        return $query->where('status', 'active')
            ->whereNotNull('contract_end')
            ->whereDate('contract_end', '<=', now()->addDays($days))
            ->whereDate('contract_end', '>=', now());
    }
}
