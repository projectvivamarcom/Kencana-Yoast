<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CareerFamily extends Model
{
    protected $table = 'career_families';

    protected $fillable = [
        'career_profile_id',
        'relation',
        'name',
        'birth_date',
        'occupation',
        'phone',
        'address',
        'is_emergency_contact',
        'works_at_kmb',
        'kmb_position',
    ];

    protected $casts = [
        'birth_date'           => 'date:Y-m-d',
        'is_emergency_contact' => 'boolean',
        'works_at_kmb'         => 'boolean',
    ];

    public function careerProfile(): BelongsTo
    {
        return $this->belongsTo(CareerProfile::class, 'career_profile_id');
    }
}
