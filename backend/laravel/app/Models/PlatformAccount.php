<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PlatformAccount extends Model
{
    use HasFactory;

    protected $fillable = [
        'platform',
        'account_name',
        'account_handle',
        'external_id',
        'access_token',
        'token_expires_at',
        'avatar_url',
        'is_active',
    ];

    protected $casts = [
        'token_expires_at' => 'datetime',
        'is_active' => 'boolean',
    ];

    public function pillars(): HasMany
    {
        return $this->hasMany(ContentPillar::class, 'account_id');
    }

    public function posts(): HasMany
    {
        return $this->hasMany(ContentPost::class, 'account_id');
    }

    public function snapshots(): HasMany
    {
        return $this->hasMany(AccountSnapshot::class, 'account_id');
    }

    public function endorsements(): HasMany
    {
        return $this->hasMany(EndorsementPlan::class, 'account_id');
    }

    public function kols(): HasMany
    {
        return $this->hasMany(KolProfile::class, 'account_id');
    }
}
