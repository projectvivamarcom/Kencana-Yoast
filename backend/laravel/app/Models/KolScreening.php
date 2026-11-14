<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class KolScreening extends Model
{
    use HasFactory;

    protected $fillable = [
        'endorsement_id',
        'kol_id',
        'followers',
        'avg_views',
        'avg_likes',
        'avg_comments',
        'avg_shares',
        'avg_saves',
        'er',
        'audience_json',
        'est_cpe',
        'benchmark_cpe',
        'score',
        'recommendation',
        'decision',
        'decision_note',
        'evidence_files',
        'data_date',
    ];

    protected $casts = [
        'followers' => 'integer',
        'avg_views' => 'integer',
        'avg_likes' => 'integer',
        'avg_comments' => 'integer',
        'avg_shares' => 'integer',
        'avg_saves' => 'integer',
        'er' => 'decimal:2',
        'est_cpe' => 'decimal:2',
        'benchmark_cpe' => 'decimal:2',
        'score' => 'integer',
        'audience_json' => 'array',
        'evidence_files' => 'array',
        'data_date' => 'date',
    ];

    public function kol(): BelongsTo
    {
        return $this->belongsTo(KolProfile::class, 'kol_id');
    }

    public function endorsement(): BelongsTo
    {
        return $this->belongsTo(EndorsementPlan::class, 'endorsement_id');
    }
}
