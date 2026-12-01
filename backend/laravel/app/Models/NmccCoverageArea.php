<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NmccCoverageArea extends Model
{
    protected $table = 'nmcc_coverage_areas';

    protected $fillable = [
        'branch_id', 'area_name', 'area_type', 'kemendagri_code', 'province_code', 'regency_code', 'district_code',
        'province', 'lat', 'lng', 'polygon_coords', 'is_primary', 'created_by',
    ];

    protected $casts = [
        'lat'        => 'float',
        'lng'        => 'float',
        'is_primary' => 'boolean',
    ];

    public function branch(): BelongsTo { return $this->belongsTo(Branch::class); }
    public function creator(): BelongsTo { return $this->belongsTo(User::class, 'created_by'); }

    public function scopeByBranch($query, $branchId) { return $branchId ? $query->where('branch_id', $branchId) : $query; }
    public function scopeByProvince($query, $province) { return $province ? $query->where('province', $province) : $query; }
}
