<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CareerEducation extends Model
{
    protected $table = 'career_educations';

    protected $fillable = [
        'career_profile_id',
        'level',
        'institution_name',
        'major',
        'start_year',
        'end_year',
        'is_current',
        'gpa',
        'gpa_max',
        'achievement',
    ];

    protected $casts = [
        'is_current' => 'boolean',
        'gpa'        => 'float',
        'gpa_max'    => 'float',
    ];

    public function careerProfile(): BelongsTo
    {
        return $this->belongsTo(CareerProfile::class, 'career_profile_id');
    }
}
