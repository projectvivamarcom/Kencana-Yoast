<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SocmedMeetingNote extends Model
{
    protected $fillable = [
        'title',
        'meeting_date',
        'participants',
        'summary',
        'action_items',
        'created_by',
    ];

    protected $casts = [
        'meeting_date' => 'date:Y-m-d',
        'action_items' => 'array',
    ];

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
