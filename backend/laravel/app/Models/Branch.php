<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Branch extends Model
{
    use HasFactory;

    protected $table = 'branches';

    protected $fillable = [
        'code',
        'name',
        'type',
        'region',
        'province',
        'city',
        'district',
        'postal_code',
        'address',
        'latitude',
        'longitude',
        'phone',
        'whatsapp',
        'email',
        'google_maps_url',
        'operating_hours',
        'pic_name',
        'pic_phone',
        'facilities',
        'is_active',
        'is_headquarters',
        'sort_order',
        'notes',
    ];

    protected $casts = [
        'latitude' => 'float',
        'longitude' => 'float',
        'is_active' => 'boolean',
        'is_headquarters' => 'boolean',
        'facilities' => 'array',
        'sort_order' => 'integer',
    ];

    /**
     * Scope for active branches.
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope by island region.
     */
    public function scopeByRegion($query, ?string $region)
    {
        if (!empty($region) && $region !== 'Semua') {
            return $query->where('region', $region);
        }
        return $query;
    }

    /**
     * Scope for search query.
     */
    public function scopeSearch($query, ?string $search)
    {
        if (empty($search)) {
            return $query;
        }

        $term = '%' . trim($search) . '%';
        return $query->where(function ($q) use ($term) {
            $q->where('name', 'like', $term)
              ->orWhere('city', 'like', $term)
              ->orWhere('province', 'like', $term)
              ->orWhere('address', 'like', $term)
              ->orWhere('code', 'like', $term)
              ->orWhere('phone', 'like', $term)
              ->orWhere('pic_name', 'like', $term);
        });
    }
}

