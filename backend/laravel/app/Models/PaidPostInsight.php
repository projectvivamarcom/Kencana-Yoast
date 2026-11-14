<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PaidPostInsight extends Model
{
    use HasFactory;

    protected $fillable = [
        'endorsement_id',
        'platform',
        'post_url',
        'posted_at',
        'views',
        'followers_pct',
        'non_followers_pct',
        'likes',
        'comments',
        'shares',
        'reposts',
        'saves',
        'total_engagement',
        'reach',
        'cpe',
        'notes',
        'evidence_files',
    ];

    protected $casts = [
        'posted_at' => 'datetime',
        'views' => 'integer',
        'followers_pct' => 'decimal:2',
        'non_followers_pct' => 'decimal:2',
        'likes' => 'integer',
        'comments' => 'integer',
        'shares' => 'integer',
        'reposts' => 'integer',
        'saves' => 'integer',
        'total_engagement' => 'integer',
        'reach' => 'integer',
        'cpe' => 'decimal:2',
        'evidence_files' => 'array',
    ];

    public function endorsement(): BelongsTo
    {
        return $this->belongsTo(EndorsementPlan::class, 'endorsement_id');
    }
}
