<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ImpactEvaluation extends Model
{
    use HasFactory;

    protected $fillable = [
        'endorsement_id',
        'followers_before',
        'followers_after',
        'profile_visit_delta',
        'other_impact_json',
        'impact_level',
        'notes',
        'recommendation',
    ];

    protected $casts = [
        'followers_before' => 'integer',
        'followers_after' => 'integer',
        'profile_visit_delta' => 'integer',
        'other_impact_json' => 'array',
    ];

    public function endorsement(): BelongsTo
    {
        return $this->belongsTo(EndorsementPlan::class, 'endorsement_id');
    }
}
