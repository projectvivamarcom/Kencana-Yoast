<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NmccPeriodLock extends Model
{
    protected $table = 'nmcc_period_locks';

    protected $fillable = [
        'period',
        'year',
        'month',
        'is_locked',
        'locked_at',
        'locked_by',
        'unlocked_at',
        'unlocked_by',
        'unlock_reason',
    ];

    protected $casts = [
        'is_locked'   => 'boolean',
        'locked_at'   => 'datetime',
        'unlocked_at' => 'datetime',
        'year'        => 'integer',
        'month'       => 'integer',
    ];

    public function lockedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'locked_by');
    }

    public function unlockedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'unlocked_by');
    }

    /**
     * Check if a given date or period string (YYYY-MM) is locked
     */
    public static function isPeriodLocked(string $dateOrPeriod): bool
    {
        $period = substr($dateOrPeriod, 0, 7);
        return static::where('period', $period)->where('is_locked', true)->exists();
    }
}
