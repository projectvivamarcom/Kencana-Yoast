<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NmccHijackingDocument extends Model
{
    protected $table = 'nmcc_hijacking_documents';
    protected $fillable = ['hijacking_id', 'type', 'file_path', 'file_name', 'file_size', 'mime_type', 'notes', 'uploaded_by'];
    protected $casts = ['file_size' => 'integer'];

    public function hijacking(): BelongsTo { return $this->belongsTo(NmccHijackingProgram::class, 'hijacking_id'); }
    public function uploader(): BelongsTo { return $this->belongsTo(User::class, 'uploaded_by'); }
}
