<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SubscriberCampaign extends Model
{
    use HasFactory;

    protected $table = 'subscriber_campaigns';

    protected $fillable = [
        'title',
        'category',
        'design_mode',
        'header_color',
        'preview_text',
        'hero_image',
        'body',
        'custom_html',
        'cta_text',
        'cta_url',
        'promo_section_title',
        'promo_cards',
        'image_blocks',
        'sender_name',
        'sender_email',
        'target_type',
        'target_ids',
        'total_recipients',
        'total_sent',
        'total_failed',
        'status',
        'scheduled_at',
        'started_at',
        'completed_at',
        'created_by_user_id',
        'error_log',
    ];

    protected $casts = [
        'target_ids' => 'array',
        'promo_cards' => 'array',
        'image_blocks' => 'array',
        'total_recipients' => 'integer',
        'total_sent' => 'integer',
        'total_failed' => 'integer',
        'scheduled_at' => 'datetime',
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function logs(): HasMany
    {
        return $this->hasMany(SubscriberCampaignLog::class, 'campaign_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by_user_id');
    }

    /**
     * Scope for scheduled campaigns that are ready to run
     */
    public function scopeDueForSending($query)
    {
        return $query->where('status', 'scheduled')
            ->where(function ($q) {
                $q->whereNull('scheduled_at')
                  ->orWhere('scheduled_at', '<=', now());
            });
    }
}

