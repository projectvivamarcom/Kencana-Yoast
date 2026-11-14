<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SalesUpdate extends Model
{
    use HasFactory;

    protected $fillable = [
        'event_id',
        'revenue',
        'invoice_path',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'revenue' => 'decimal:2',
        ];
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }
}
