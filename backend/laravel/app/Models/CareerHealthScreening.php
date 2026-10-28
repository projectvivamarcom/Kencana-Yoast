<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CareerHealthScreening extends Model
{
    protected $table = 'career_health_screenings';

    protected $fillable = [
        'career_profile_id',
        'has_chronic_illness',
        // Group A & Extended Conditions (19 conditions)
        'blood_pressure',
        'stroke',
        'lung_disease',
        'liver_gallbladder',
        'kidney_disease',
        'bone_disorder',
        'skin_disease',
        'hemorrhoid_prostate',
        'mental_disorder',
        'substance_abuse',
        'blood_disorder',
        'vertigo_headache',
        'heart_disease',
        'diabetes',
        'digestive_disorder',
        'epilepsy_nerve',
        'tumor_growth',
        'severe_injury',
        'reproductive_disorder',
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
        'has_chronic_illness'   => 'boolean',
        'blood_pressure'        => 'boolean',
        'stroke'                => 'boolean',
        'lung_disease'          => 'boolean',
        'liver_gallbladder'     => 'boolean',
        'kidney_disease'        => 'boolean',
        'bone_disorder'         => 'boolean',
        'skin_disease'          => 'boolean',
        'hemorrhoid_prostate'   => 'boolean',
        'mental_disorder'       => 'boolean',
        'substance_abuse'       => 'boolean',
        'blood_disorder'        => 'boolean',
        'vertigo_headache'      => 'boolean',
        'heart_disease'         => 'boolean',
        'diabetes'              => 'boolean',
        'digestive_disorder'    => 'boolean',
        'epilepsy_nerve'        => 'boolean',
        'tumor_growth'          => 'boolean',
        'severe_injury'         => 'boolean',
        'reproductive_disorder' => 'boolean',
        'uses_glasses'          => 'boolean',
        'color_blind'           => 'boolean',
        'physical_disability'   => 'boolean',
        'surgery_history'       => 'boolean',
        'allergy'               => 'boolean',
    ];

    protected $appends = [
        'has_chronic_illness',
    ];

    public function getHasChronicIllnessAttribute(): bool
    {
        if (isset($this->attributes['has_chronic_illness']) && $this->attributes['has_chronic_illness'] !== null) {
            return (bool) $this->attributes['has_chronic_illness'];
        }

        if (!empty(trim($this->treatment_notes ?? ''))) {
            return true;
        }

        $legacyKeys = [
            'blood_pressure', 'stroke', 'lung_disease', 'liver_gallbladder',
            'kidney_disease', 'bone_disorder', 'skin_disease', 'hemorrhoid_prostate',
            'mental_disorder', 'substance_abuse', 'blood_disorder', 'vertigo_headache',
            'heart_disease', 'diabetes', 'digestive_disorder', 'epilepsy_nerve',
            'tumor_growth', 'severe_injury', 'reproductive_disorder',
        ];

        foreach ($legacyKeys as $k) {
            if (!empty($this->attributes[$k])) {
                return true;
            }
        }

        return false;
    }

    public function careerProfile(): BelongsTo
    {
        return $this->belongsTo(CareerProfile::class, 'career_profile_id');
    }
}
