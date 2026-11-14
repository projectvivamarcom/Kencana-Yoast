<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class KolMeeting extends Model
{
    use HasFactory;

    protected $fillable = [
        'kol_id',
        'endorsement_id',
        'title',
        'meeting_date',
        'duration_minutes',
        'platform_type',
        'location_or_link',
        'status',
        'internal_attendees',
        'external_attendees',
        'notes',
        'action_items',
        'created_by',
    ];

    protected $casts = [
        'meeting_date' => 'datetime',
        'duration_minutes' => 'integer',
    ];

    public function kol(): BelongsTo
    {
        return $this->belongsTo(KolProfile::class, 'kol_id');
    }

    public function endorsement(): BelongsTo
    {
        return $this->belongsTo(EndorsementPlan::class, 'endorsement_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
