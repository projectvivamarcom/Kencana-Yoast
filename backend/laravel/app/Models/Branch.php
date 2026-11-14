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
     * Intelligently get clean mobile WhatsApp number (avoids concatenated landline numbers).
     */
    public function getWhatsappAttribute($value)
    {
        $clean = preg_replace('/[^0-9]/', '', (string)$value);
        if (!empty($clean) && strlen($clean) >= 10 && strlen($clean) <= 15 && (str_starts_with($clean, '08') || str_starts_with($clean, '628'))) {
            return $clean;
        }

        if (!empty($this->phone)) {
            $parts = preg_split('/[,\\/]/', $this->phone);
            foreach ($parts as $p) {
                $digits = preg_replace('/[^0-9]/', '', trim($p));
                if (str_starts_with($digits, '08') || str_starts_with($digits, '628')) {
                    return $digits;
                }
            }
        }

        return $value;
    }

    /**
     * Ensure only clean single mobile number is stored as WhatsApp.
     */
    public function setWhatsappAttribute($value)
    {
        if (empty($value)) {
            $this->attributes['whatsapp'] = null;
            return;
        }

        $parts = preg_split('/[,\\/]/', (string)$value);
        foreach ($parts as $p) {
            $digits = preg_replace('/[^0-9]/', '', trim($p));
            if (str_starts_with($digits, '08') || str_starts_with($digits, '628')) {
                $this->attributes['whatsapp'] = $digits;
                return;
            }
        }

        $this->attributes['whatsapp'] = preg_replace('/[^0-9]/', '', (string)$value);
    }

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

    /**
     * Events associated with this branch.
     */
    public function events(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(Event::class);
    }

    /**
     * Users assigned to this branch as PIC.
     */
    public function picUsers(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(User::class, 'branch_id');
    }
}

