<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class NmccPntItem extends Model
{
    protected $table = 'nmcc_pnt_items';

    protected $fillable = [
        'pnt_code', 'branch_id', 'store_id', 'vendor_id', 'campaign_id', 'pic_user_id',
        'store_name', 'store_address', 'store_city', 'store_lat', 'store_lng',
        'store_pic_name', 'store_pic_phone',
        'pnt_type', 'width_m', 'height_m', 'qty',
        'tax_borne_by_store', 'is_eligible', 'store_status', 'board_status', 'initiative_by',
        'store_owner_agreement_proof', 'agreement_date',
        'request_date', 'offer_date', 'production_cost', 'installation_cost', 'total_cost',
        'status', 'design_approved_at', 'installation_date', 'qc_date', 'qc_notes',
        'last_inspection_date', 'inspection_notes',
        'warranty_months', 'warranty_end', 'defect_notes', 'defect_reported_at',
        'workflow_status', 'rejection_reason', 'cancellation_reason', 'requires_reapproval',
        'approved_by', 'approved_at', 'verified_by', 'verified_at',
        'notes', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'request_date'                => 'date',
        'offer_date'                  => 'date',
        'design_approved_at'          => 'date',
        'installation_date'           => 'date',
        'qc_date'                     => 'date',
        'last_inspection_date'        => 'date',
        'warranty_end'                => 'date',
        'agreement_date'              => 'date',
        'defect_reported_at'          => 'date',
        'approved_at'                 => 'datetime',
        'verified_at'                 => 'datetime',
        'store_lat'                   => 'float',
        'store_lng'                   => 'float',
        'width_m'                     => 'float',
        'height_m'                    => 'float',
        'production_cost'             => 'decimal:2',
        'installation_cost'           => 'decimal:2',
        'total_cost'                  => 'decimal:2',
        'qty'                         => 'integer',
        'warranty_months'             => 'integer',
        'tax_borne_by_store'          => 'boolean',
        'is_eligible'                 => 'boolean',
        'requires_reapproval'         => 'boolean',
    ];

    // Status workflow constants
    const STATUSES = [
        'draft', 'design_review', 'approved', 'in_production',
        'installed', 'qc_check', 'qc_passed', 'active', 'warranty', 'defect',
    ];

    public function branch(): BelongsTo { return $this->belongsTo(Branch::class); }
    public function store(): BelongsTo { return $this->belongsTo(NmccStore::class, 'store_id'); }
    public function vendor(): BelongsTo { return $this->belongsTo(NmccVendor::class, 'vendor_id'); }
    public function campaign(): BelongsTo { return $this->belongsTo(NmccCampaign::class, 'campaign_id'); }
    public function pic(): BelongsTo { return $this->belongsTo(User::class, 'pic_user_id'); }
    public function creator(): BelongsTo { return $this->belongsTo(User::class, 'created_by'); }
    public function documents(): HasMany { return $this->hasMany(NmccPntDocument::class, 'pnt_item_id'); }
    public function approvals(): HasMany { return $this->hasMany(NmccPntApproval::class, 'pnt_item_id'); }

    public function scopeByBranch($query, $branchId) { return $branchId ? $query->where('branch_id', $branchId) : $query; }
    public function scopeByStatus($query, $status) { return $status ? $query->where('status', $status) : $query; }
}
