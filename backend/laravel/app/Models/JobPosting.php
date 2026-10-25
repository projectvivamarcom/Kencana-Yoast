<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class JobPosting extends Model
{
    use HasFactory;

    protected $table = 'job_postings';

    protected $fillable = [
        'title',
        'slug',
        'department',
        'location',
        'type',
        'education_level',
        'experience_level',
        'description',
        'requirements',
        'responsibilities',
        'benefits',
        'salary_range',
        'status',
        'deadline',
        'applicants_count',
        'views_count',
    ];

    protected $casts = [
        'deadline' => 'date',
        'applicants_count' => 'integer',
        'views_count' => 'integer',
    ];

    protected $appends = [
        'type_label',
        'is_expired',
        'conversion_rate',
    ];

    /**
     * Boot model events: generate unique slug automatically if empty.
     */
    protected static function boot()
    {
        parent::boot();

        static::creating(function ($job) {
            if (empty($job->slug)) {
                $baseSlug = Str::slug($job->title);
                $slug = $baseSlug;
                $counter = 1;
                while (static::where('slug', $slug)->exists()) {
                    $slug = "{$baseSlug}-{$counter}";
                    $counter++;
                }
                $job->slug = $slug;
            }
        });
    }

    /**
     * Applications submitted for this job posting.
     */
    public function applications(): HasMany
    {
        return $this->hasMany(CareerApplication::class, 'job_posting_id');
    }

    /**
     * Scope: only open postings that haven't expired.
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
     * Check if job is expired.
     */
    public function getIsExpiredAttribute(): bool
    {
        if ($this->status === 'closed') return true;
        if ($this->deadline && $this->deadline->isPast() && !$this->deadline->isToday()) {
            return true;
        }
        return false;
    }

    /**
     * Conversion rate: applicants / views * 100
     */
    public function getConversionRateAttribute(): float
    {
        if ($this->views_count <= 0) return 0.0;
        return round(($this->applicants_count / $this->views_count) * 100, 1);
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
            default       => $this->type ?? 'Full-Time',
        };
    }
}

