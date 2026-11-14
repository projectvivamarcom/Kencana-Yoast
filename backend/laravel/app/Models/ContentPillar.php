<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ContentPillar extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'code',
        'description',
        'target_quota',
        'color',
        'is_active',
    ];

    protected $casts = [
        'target_quota' => 'integer',
        'is_active' => 'boolean',
    ];

    public function requests(): HasMany
    {
        return $this->hasMany(ContentRequest::class, 'pillar_id');
    }
}
