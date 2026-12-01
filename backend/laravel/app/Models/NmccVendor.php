<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class NmccVendor extends Model
{
    protected $table = 'nmcc_vendors';

    protected $fillable = [
        'code', 'name', 'type', 'store_id', 'pic_name', 'pic_phone', 'pic_email',
        'address', 'city', 'bank_name', 'bank_account', 'npwp', 'rating',
        'is_active', 'notes', 'created_by',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'rating'    => 'integer',
    ];

    public function store(): BelongsTo
    {
        return $this->belongsTo(NmccStore::class, 'store_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function oohPlacements(): HasMany
    {
        return $this->hasMany(NmccOohPlacement::class, 'vendor_id');
    }

    public function tvRecords(): HasMany
    {
        return $this->hasMany(NmccTvRecord::class, 'vendor_id');
    }

    public function radioRecords(): HasMany
    {
        return $this->hasMany(NmccRadioRecord::class, 'vendor_id');
    }

    public function pntItems(): HasMany
    {
        return $this->hasMany(NmccPntItem::class, 'vendor_id');
    }

    public function contracts(): HasMany
    {
        return $this->hasMany(NmccContract::class, 'vendor_id');
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeByType($query, ?string $type)
    {
        return $type ? $query->where('type', $type) : $query;
    }
}
