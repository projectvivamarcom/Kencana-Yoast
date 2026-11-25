<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class EndorsementPlan extends Model
{
    use HasFactory;

    protected $fillable = [
        'request_id',
        'account_id',
        'kol_id',
        'month',
        'week',
        'product_category',
        'kol_category',
        'objective',
        'compensation_type',
        'tax_status',
        'rate',
        'pph_amount',
        'dpp',
        'net_to_kol',
        'brief',
        'status',
    ];

    protected $casts = [
        'rate' => 'decimal:2',
        'pph_amount' => 'decimal:2',
        'dpp' => 'decimal:2',
        'net_to_kol' => 'decimal:2',
    ];

    public function kol(): BelongsTo
    {
        return $this->belongsTo(KolProfile::class, 'kol_id');
    }

    public function account(): BelongsTo
    {
        return $this->belongsTo(PlatformAccount::class, 'account_id');
    }

    public function request(): BelongsTo
    {
        return $this->belongsTo(ContentRequest::class, 'request_id');
    }

    public function deliverables(): HasMany
    {
        return $this->hasMany(EndorsementDeliverable::class, 'endorsement_id');
    }

    public function screenings(): HasMany
    {
        return $this->hasMany(KolScreening::class, 'endorsement_id');
    }

    public function contracts(): HasMany
    {
        return $this->hasMany(Contract::class, 'endorsement_id');
    }

    public function meetings(): HasMany
    {
        return $this->hasMany(KolMeeting::class, 'endorsement_id');
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class, 'endorsement_id');
    }

    public function postInsights(): HasMany
    {
        return $this->hasMany(PaidPostInsight::class, 'endorsement_id');
    }

    public function impactEvaluation(): HasOne
    {
        return $this->hasOne(ImpactEvaluation::class, 'endorsement_id');
    }
}
