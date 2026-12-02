<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MarketingPixelEvent extends Model
{
    use HasFactory;

    public $timestamps = false;

    protected $fillable = [
        'device_id',
        'user_id',
        'event_name',
        'content_name',
        'content_category',
        'content_id',
        'path',
        'referrer',
        'channel',
        'utm_source',
        'utm_medium',
        'utm_campaign',
        'device_category',
        'browser',
        'os',
        'consent_status',
        'occurred_at',
    ];

    protected function casts(): array
    {
        return [
            'occurred_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
