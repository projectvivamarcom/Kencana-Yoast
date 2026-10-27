<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CareerAdditionalInfo extends Model
{
    protected $table = 'career_additional_info';

    protected $fillable = [
        'career_profile_id',
        'cv_path',
        'cv_filename',
        'ijazah_path',
        'ijazah_filename',
        'portfolio_url',
        'willing_shift',
        'willing_relocate',
        'willing_overtime',
        'available_in',
        'expected_salary',
        'job_interests',
        'worked_at_kmb_before',
        'kmb_history_detail',
        'interviewed_at_kmb_before',
        'recommended_by_employee',
        'recommender_name',
        'info_source',
        'subscribe_job_alert',
    ];

    protected $casts = [
        'willing_shift'              => 'boolean',
        'willing_relocate'           => 'boolean',
        'willing_overtime'           => 'boolean',
        'worked_at_kmb_before'       => 'boolean',
        'interviewed_at_kmb_before'  => 'boolean',
        'recommended_by_employee'    => 'boolean',
        'subscribe_job_alert'        => 'boolean',
        'job_interests'              => 'array',
        'expected_salary'            => 'integer',
    ];

    public function careerProfile(): BelongsTo
    {
        return $this->belongsTo(CareerProfile::class, 'career_profile_id');
    }
}
