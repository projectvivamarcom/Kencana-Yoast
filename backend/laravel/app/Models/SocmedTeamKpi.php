<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SocmedTeamKpi extends Model
{
    protected $fillable = [
        'user_id',
        'employee_name',
        'job_title',
        'job_code',
        'supervisor_title',
        'subordinates',
        'period_month',
        'objectives',
        'discipline',
        'total_kpi_score',
        'kpi_category',
        'total_discipline_score',
        'final_score',
        'evaluator_notes',
        'validation_data',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'objectives' => 'array',
        'discipline' => 'array',
        'validation_data' => 'array',
        'total_kpi_score' => 'float',
        'total_discipline_score' => 'float',
        'final_score' => 'float',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
