<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Contract extends Model
{
    use HasFactory;

    protected $fillable = [
        'endorsement_id',
        'kol_id',
        'doc_type',
        'doc_number',
        'version',
        'body_json',
        'status',
        'pdf_path',
        'signed_file_path',
        'created_by',
        'signed_at',
    ];

    protected $casts = [
        'version' => 'integer',
        'body_json' => 'array',
        'signed_at' => 'datetime',
    ];

    public function endorsement(): BelongsTo
    {
        return $this->belongsTo(EndorsementPlan::class, 'endorsement_id');
    }

    public function kol(): BelongsTo
    {
        return $this->belongsTo(KolProfile::class, 'kol_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
