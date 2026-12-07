<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ContentPillar extends Model
{
    use HasFactory;

    protected $fillable = [
        'account_id',
        'name',
        'code',
        'description',
        'target_quota',
        'color',
        'is_active',
    ];

    protected $casts = [
        'account_id' => 'integer',
        'target_quota' => 'integer',
        'is_active' => 'boolean',
    ];

    public function account(): BelongsTo
    {
        return $this->belongsTo(PlatformAccount::class, 'account_id');
    }

    public function requests(): HasMany
    {
        return $this->hasMany(ContentRequest::class, 'pillar_id');
    }
}
