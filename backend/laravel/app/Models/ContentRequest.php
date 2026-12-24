<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class ContentRequest extends Model
{
    use HasFactory;

    protected $fillable = [
        'content_type',
        'source',
        'division',
        'title',
        'platform',
        'account_id',
        'pillar_id',
        'target_product',
        'objective',
        'format',
        'brief',
        'deadline_at',
        'planned_post_at',
        'priority',
        'status',
        'created_by',
        'assigned_to',
        'delegated_to',
        'result_link',
        'result_file_path',
        'caption',
        'headline',
        'subheadline',
        'cover_ref_url',
    ];

    protected $casts = [
        'deadline_at' => 'datetime',
        'planned_post_at' => 'datetime',
    ];

    public function account(): BelongsTo
    {
        return $this->belongsTo(PlatformAccount::class, 'account_id');
    }

    public function pillar(): BelongsTo
    {
        return $this->belongsTo(ContentPillar::class, 'pillar_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function delegate(): BelongsTo
    {
        return $this->belongsTo(User::class, 'delegated_to');
    }

    public function delegations(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(ContentRequestDelegation::class)->latest('id');
    }

    public function references(): HasMany
    {
        return $this->hasMany(ContentReference::class, 'request_id');
    }

    public function statusLogs(): HasMany
    {
        return $this->hasMany(ContentStatusLog::class, 'request_id')->orderBy('id', 'desc');
    }

    public function post(): HasOne
    {
        return $this->hasOne(ContentPost::class, 'request_id');
    }

    public function endorsementPlan(): HasOne
    {
        return $this->hasOne(EndorsementPlan::class, 'request_id');
    }

    public function isOverdue(): bool
    {
        return !in_array($this->status, ['ready_to_post', 'sudah_diposting', 'tracking_selesai', 'dibatalkan']) 
            && $this->deadline_at < now();
    }
}
