<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class NmccStore extends Model
{
    protected $table = 'nmcc_stores';

    protected $fillable = [
        'store_code',
        'customer_id',
        'branch_id',
        'vendor_id',
        'store_name',
        'store_type',
        'address',
        'province',
        'province_id',
        'city',
        'regency_id',
        'district',
        'district_id',
        'village',
        'village_id',
        'postal_code',
        'kemendagri_code',
        'lat',
        'lng',
        'location_url',
        'owner_name',
        'owner_phone',
        'owner_email',
        'sales_name',
        'store_width_m',
        'store_length_m',
        'is_pnt_eligible',
        'store_status',
        'operational_status',
        'notes',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'lat'             => 'float',
        'lng'             => 'float',
        'is_pnt_eligible' => 'boolean',
    ];

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function vendor(): BelongsTo
    {
        return $this->belongsTo(NmccVendor::class, 'vendor_id');
    }

    public function pntItems(): HasMany
    {
        return $this->hasMany(NmccPntItem::class, 'store_id');
    }

    public function oohPlacements(): HasMany
    {
        return $this->hasMany(NmccOohPlacement::class, 'store_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
