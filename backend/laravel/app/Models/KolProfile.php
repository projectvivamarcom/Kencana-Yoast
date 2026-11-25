<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class KolProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'username',
        'platform',
        'account_id',
        'profile_url',
        'category',
        'contact',
        'payment_account',
        'notes',
        'rating',
    ];

    protected $casts = [
        'rating' => 'decimal:2',
    ];

    public function account(): BelongsTo
    {
        return $this->belongsTo(PlatformAccount::class, 'account_id');
    }

    public function endorsements(): HasMany
    {
        return $this->hasMany(EndorsementPlan::class, 'kol_id');
    }

    public function screenings(): HasMany
    {
        return $this->hasMany(KolScreening::class, 'kol_id');
    }

    public function meetings(): HasMany
    {
        return $this->hasMany(KolMeeting::class, 'kol_id');
    }

    public function contracts(): HasMany
    {
        return $this->hasMany(Contract::class, 'kol_id');
    }
}
