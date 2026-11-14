<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ContentPost extends Model
{
    use HasFactory;

    protected $fillable = [
        'request_id',
        'account_id',
        'platform',
        'post_url',
        'external_post_id',
        'posted_at',
        'tracking_start_at',
        'tracking_end_at',
        'tracking_status',
        'final_snapshot_at',
        'is_locked',
    ];

    protected $casts = [
        'posted_at' => 'datetime',
        'tracking_start_at' => 'datetime',
        'tracking_end_at' => 'datetime',
        'final_snapshot_at' => 'datetime',
        'is_locked' => 'boolean',
    ];

    public function request(): BelongsTo
    {
        return $this->belongsTo(ContentRequest::class, 'request_id');
    }

    public function account(): BelongsTo
    {
        return $this->belongsTo(PlatformAccount::class, 'account_id');
    }

    public function snapshots(): HasMany
    {
        return $this->hasMany(PostInsightSnapshot::class, 'post_id')->orderBy('captured_at', 'asc');
    }

    public function latestSnapshot()
    {
        return $this->hasOne(PostInsightSnapshot::class, 'post_id')->latestOfMany('captured_at');
    }

    public function isTrackingActive(): bool
    {
        return $this->tracking_status === 'active' && now() < $this->tracking_end_at;
    }
}
