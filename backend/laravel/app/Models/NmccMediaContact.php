<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class NmccMediaContact extends Model
{
    protected $table = 'nmcc_media_contacts';

    protected $fillable = [
        'media_name', 'media_type', 'coverage', 'province', 'city',
        'contact_name', 'contact_email', 'contact_phone', 'contact_position',
        'da_score', 'dr_score', 'is_active', 'notes', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'da_score'  => 'integer',
        'dr_score'  => 'integer',
    ];

    public function creator(): BelongsTo { return $this->belongsTo(User::class, 'created_by'); }
    public function pitches(): HasMany { return $this->hasMany(NmccPrPitch::class, 'media_contact_id'); }

    public function scopeActive($query) { return $query->where('is_active', true); }
}
