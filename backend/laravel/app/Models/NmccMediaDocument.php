<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NmccMediaDocument extends Model
{
    protected $table = 'nmcc_media_documents';

    protected $fillable = [
        'module',
        'record_id',
        'record_code',
        'doc_type',
        'file_path',
        'file_name',
        'file_size',
        'mime_type',
        'verification_status',
        'verified_by',
        'verified_at',
        'verification_notes',
        'notes',
        'uploaded_by',
    ];

    protected $casts = [
        'file_size'   => 'integer',
        'verified_at' => 'datetime',
    ];

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    public function verifier(): BelongsTo
    {
        return $this->belongsTo(User::class, 'verified_by');
    }
}
