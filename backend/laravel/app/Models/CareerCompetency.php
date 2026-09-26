<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CareerCompetency extends Model
{
    protected $table = 'career_competencies';

    protected $fillable = [
        'career_profile_id',
        'type',
        'name',
        'level',
        'speaking_level',
        'writing_level',
        'issuer',
        'issued_date',
        'expiry_date',
        'no_expiry',
        'certificate_no',
    ];

    protected $casts = [
        'issued_date' => 'date:Y-m-d',
        'expiry_date' => 'date:Y-m-d',
        'no_expiry'   => 'boolean',
        'level'       => 'integer',
    ];

    public function careerProfile(): BelongsTo
    {
        return $this->belongsTo(CareerProfile::class, 'career_profile_id');
    }

    /**
     * Human-readable level label for skill/software.
     */
    public function getLevelLabelAttribute(): string
    {
        return match ($this->level) {
            1 => 'Pemula',
            2 => 'Dasar',
            3 => 'Menengah',
            4 => 'Mahir',
            5 => 'Ahli',
            default => '-',
        };
    }
}
