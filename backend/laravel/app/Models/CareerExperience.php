<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CareerExperience extends Model
{
    protected $table = 'career_experiences';

    protected $fillable = [
        'career_profile_id',
        'type',
        'company_name',
        'position',
        'employment_type',
        'industry',
        'start_date',
        'end_date',
        'is_current',
        'description',
        'leave_reason',
        'last_salary',
        'salary_type',
        'reference',
        'is_fresh_graduate',
    ];

    protected $casts = [
        'start_date'        => 'date:Y-m-d',
        'end_date'          => 'date:Y-m-d',
        'is_current'        => 'boolean',
        'is_fresh_graduate' => 'boolean',
        'reference'         => 'array',
    ];

    public function careerProfile(): BelongsTo
    {
        return $this->belongsTo(CareerProfile::class, 'career_profile_id');
    }
}
