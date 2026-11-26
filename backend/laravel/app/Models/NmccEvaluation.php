<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NmccEvaluation extends Model
{
    protected $table = 'nmcc_evaluations';

    protected $fillable = [
        'media_type', 'media_record_id', 'evaluator_user_id',
        'evaluation_date', 'period_start', 'period_end',
        'compliance_score', 'effectiveness_score',
        'recommendation', 'recommendation_notes', 'notes', 'created_by',
    ];

    protected $casts = [
        'evaluation_date'     => 'date',
        'period_start'        => 'date',
        'period_end'          => 'date',
        'compliance_score'    => 'integer',
        'effectiveness_score' => 'integer',
    ];

    const RECOMMENDATIONS = ['maintain', 'optimize', 'expand', 'rotate', 'renegotiate', 'stop'];

    public function evaluator(): BelongsTo { return $this->belongsTo(User::class, 'evaluator_user_id'); }
    public function creator(): BelongsTo { return $this->belongsTo(User::class, 'created_by'); }

    public function scopeByMediaType($query, ?string $type) { return $type ? $query->where('media_type', $type) : $query; }
}
