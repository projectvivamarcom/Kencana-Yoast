<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EstimationHistory extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'calculation_type',
        'title',
        'inputs',
        'results',
        'total_cost',
        'notes',
    ];

    protected $casts = [
        'inputs' => 'array',
        'results' => 'array',
        'total_cost' => 'decimal:2',
    ];

    /**
     * Get the user that owns the estimation history.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
