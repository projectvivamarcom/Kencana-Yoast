<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CareerHealthScreening extends Model
{
    protected $table = 'career_health_screenings';

    protected $fillable = [
        'career_profile_id',
        // Group A
        'blood_pressure',
        'heart_disease',
        'lung_disease',
        'diabetes',
        'kidney_disease',
        'bone_disorder',
        'mental_disorder',
        'skin_disease',
        'substance_abuse',
        'digestive_disorder',
        // Group B
        'vision_left',
        'vision_right',
        'hearing_left',
        'hearing_right',
        'uses_glasses',
        'color_blind',
        'physical_disability',
        'disability_detail',
        // Group C
        'surgery_history',
        'surgery_detail',
        'allergy',
        'allergy_detail',
        'additional_notes',
        'treatment_notes',
    ];

    protected $casts = [
        'blood_pressure'      => 'boolean',
        'heart_disease'       => 'boolean',
        'lung_disease'        => 'boolean',
        'diabetes'            => 'boolean',
        'kidney_disease'      => 'boolean',
        'bone_disorder'       => 'boolean',
        'mental_disorder'     => 'boolean',
        'skin_disease'        => 'boolean',
        'substance_abuse'     => 'boolean',
        'digestive_disorder'  => 'boolean',
        'uses_glasses'        => 'boolean',
        'color_blind'         => 'boolean',
        'physical_disability' => 'boolean',
        'surgery_history'     => 'boolean',
        'allergy'             => 'boolean',
    ];

    public function careerProfile(): BelongsTo
    {
        return $this->belongsTo(CareerProfile::class, 'career_profile_id');
    }
}
