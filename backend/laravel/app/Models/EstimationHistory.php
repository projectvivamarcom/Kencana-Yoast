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
        'contact_status',
        'contacted_at',
        'contacted_by',
        'admin_notes',
        'sp_number',
        'order_amount',
    ];

    protected $casts = [
        'inputs' => 'array',
        'results' => 'array',
        'total_cost' => 'decimal:2',
        'contacted_at' => 'datetime',
    ];

    protected $appends = ['ticket_code'];

    /**
     * Get the formatted ticket code for the estimation.
     */
    public function getTicketCodeAttribute(): string
    {
        return 'EST-' . str_pad((string) $this->id, 5, '0', STR_PAD_LEFT);
    }

    /**
     * Get the user that owns the estimation history.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the admin user who contacted the client.
     */
    public function contactedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'contacted_by');
    }
}
