<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PostInsightSnapshot extends Model
{
    use HasFactory;

    protected $fillable = [
        'post_id',
        'captured_at',
        'views',
        'reach',
        'likes',
        'comments',
        'shares',
        'saves',
        'watch_time',
        'extra_json',
        'is_final',
    ];

    protected $casts = [
        'captured_at' => 'datetime',
        'views' => 'integer',
        'reach' => 'integer',
        'likes' => 'integer',
        'comments' => 'integer',
        'shares' => 'integer',
        'saves' => 'integer',
        'watch_time' => 'integer',
        'extra_json' => 'array',
        'is_final' => 'boolean',
    ];

    public function post(): BelongsTo
    {
        return $this->belongsTo(ContentPost::class, 'post_id');
    }

    /**
     * Rumus resmi Engagement Rate:
     * ER = (Likes + Comments + Shares + Saves) / Views * 100%
     */
    public function getEngagementRateAttribute(): float
    {
        if ($this->views <= 0) {
            return 0.0;
        }
        $totalEngagements = $this->likes + $this->comments + $this->shares + $this->saves;
        return round(($totalEngagements / $this->views) * 100, 2);
    }
}
