<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payment extends Model
{
    use HasFactory;

    protected $fillable = [
        'endorsement_id',
        'amount',
        'payment_term',
        'paid_at',
        'proof_path',
        'status',
        'note',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'paid_at' => 'datetime',
    ];

    public function endorsement(): BelongsTo
    {
        return $this->belongsTo(EndorsementPlan::class, 'endorsement_id');
    }
}
