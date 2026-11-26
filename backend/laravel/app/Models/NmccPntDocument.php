<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NmccPntDocument extends Model
{
    protected $table = 'nmcc_pnt_documents';
    protected $fillable = ['pnt_item_id', 'type', 'file_path', 'file_name', 'file_size', 'mime_type', 'notes', 'uploaded_by'];
    protected $casts = ['file_size' => 'integer'];

    public function pntItem(): BelongsTo { return $this->belongsTo(NmccPntItem::class, 'pnt_item_id'); }
    public function uploader(): BelongsTo { return $this->belongsTo(User::class, 'uploaded_by'); }
}
