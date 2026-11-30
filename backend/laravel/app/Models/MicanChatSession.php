<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MicanChatSession extends Model
{
    use HasFactory;

    protected $table = 'mican_chat_sessions';

    protected $fillable = [
        'user_id',
        'session_id',
        'messages',
        'message_count',
        'last_message',
        'ip_address',
        'city',
        'region',
        'country',
        'country_code',
        'user_agent',
    ];

    protected $casts = [
        'messages' => 'array',
        'message_count' => 'integer',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Get the user who owns this chat session.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Scope sessions belonging to authenticated members.
     */
    public function scopeMembers($query)
    {
        return $query->whereNotNull('user_id')->whereHas('user');
    }

    /**
     * Scope sessions belonging to unauthenticated guest visitors.
     */
    public function scopeGuests($query)
    {
        return $query->where(function ($q) {
            $q->whereNull('user_id')->orWhereDoesntHave('user');
        });
    }
}

