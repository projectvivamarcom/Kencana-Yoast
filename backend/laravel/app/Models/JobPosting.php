<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class JobPosting extends Model
{
    use HasFactory;

    protected $table = 'job_postings';

    protected $fillable = [
        'title',
        'department',
        'location',
        'type',
        'description',
        'requirements',
        'responsibilities',
        'salary_range',
        'status',
        'deadline',
        'applicants_count',
    ];

    protected $casts = [
        'deadline' => 'date',
    ];

    /**
     * Applications submitted for this job posting.
     */
    public function applications(): HasMany
    {
        return $this->hasMany(CareerApplication::class, 'job_posting_id');
    }

    /**
     * Scope: only open postings.
     */
    public function scopeOpen($query)
    {
        return $query->where('status', 'open')
                     ->where(function ($q) {
                         $q->whereNull('deadline')
                           ->orWhere('deadline', '>=', now()->toDateString());
                     });
    }

    /**
     * Human-readable employment type label.
     */
    public function getTypeLabelAttribute(): string
    {
        return match ($this->type) {
            'full_time'   => 'Full-Time',
            'part_time'   => 'Part-Time',
            'contract'    => 'Kontrak',
            'internship'  => 'Magang',
            default       => $this->type,
        };
    }
}
