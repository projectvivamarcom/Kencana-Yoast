<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EventReport extends Model
{
    use HasFactory;

    protected $fillable = [
        'event_id',
        'actual_participants',
        'valid_leads',
        'actual_team_cost',
        'attendance_doc_path',
        'documentation_doc_path',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'actual_participants' => 'integer',
            'valid_leads' => 'integer',
            'actual_team_cost' => 'decimal:2',
        ];
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }
}
