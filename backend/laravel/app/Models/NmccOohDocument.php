<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class NmccOohDocument extends Model
{
    protected $table = 'nmcc_ooh_documents';

    protected $fillable = [
        'ooh_placement_id', 'type', 'file_path', 'file_name',
        'file_size', 'mime_type', 'notes', 'uploaded_by',
    ];

    protected $casts = [
        'file_size' => 'integer',
    ];

    public function placement(): BelongsTo
    {
        return $this->belongsTo(NmccOohPlacement::class, 'ooh_placement_id');
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
