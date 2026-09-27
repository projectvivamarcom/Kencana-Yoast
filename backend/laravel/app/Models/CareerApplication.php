<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CareerApplication extends Model
{
    use HasFactory;

    protected $table = 'career_applications';

    protected $fillable = [
        'user_id',
        'job_posting_id',
        'career_profile_id',
        'source', // 'member', 'legacy_wordpress'
        'job_id',
        'job_title',
        'full_name',
        'email',
        'phone',
        'bio',
        'cv_path',
        'cv_filename',
        'status', // pending, reviewed, interview, offering, accepted, rejected
        'interview_at',
        'interview_location',
        'interview_type',
        'hr_notes',
        'rejection_reason',
    ];

    protected $casts = [
        'interview_at' => 'datetime',
    ];

    /**
     * User account who submitted (if member).
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Linked job posting.
     */
    public function jobPosting(): BelongsTo
    {
        return $this->belongsTo(JobPosting::class, 'job_posting_id');
    }

    /**
     * Linked 7-section career profile.
     */
    public function careerProfile(): BelongsTo
    {
        return $this->belongsTo(CareerProfile::class, 'career_profile_id');
    }

    /**
     * History of emails sent to this applicant.
     */
    public function emailLogs(): HasMany
    {
        return $this->hasMany(CareerEmailLog::class, 'career_application_id')->orderBy('created_at', 'desc');
    }
}

