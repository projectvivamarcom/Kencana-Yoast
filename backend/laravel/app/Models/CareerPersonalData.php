<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CareerPersonalData extends Model
{
    protected $table = 'career_personal_data';

    protected $fillable = [
        'career_profile_id',
        'full_name',
        'nik',
        'birth_date',
        'birth_place',
        'gender',
        'religion',
        'marital_status',
        'blood_type',
        'nationality',
        'height_cm',
        'weight_kg',
        'address',
        'village',
        'district',
        'city',
        'province',
        'postal_code',
        'phone',
        'vehicles',
        'sim_types',
        'description',
        'linkedin_url',
        'social_media',
    ];

    protected $casts = [
        'birth_date'   => 'date:Y-m-d',
        'vehicles'     => 'array',
        'sim_types'    => 'array',
        'social_media' => 'array',
    ];

    public function careerProfile(): BelongsTo
    {
        return $this->belongsTo(CareerProfile::class, 'career_profile_id');
    }
}
