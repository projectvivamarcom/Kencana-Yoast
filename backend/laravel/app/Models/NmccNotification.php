<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NmccNotification extends Model
{
    protected $table = 'nmcc_notifications';

    protected $fillable = [
        'user_id', 'type', 'media_type', 'record_id', 'record_type',
        'title', 'message', 'action_url', 'is_read',
    ];

    protected $casts = [
        'is_read'   => 'boolean',
        'record_id' => 'integer',
    ];

    public function user(): BelongsTo { return $this->belongsTo(User::class); }

    public function scopeUnread($query) { return $query->where('is_read', false); }
    public function scopeForUser($query, int $userId) { return $query->where('user_id', $userId); }
}
