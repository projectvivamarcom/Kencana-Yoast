<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NmccContractDocument extends Model
{
    protected $table = 'nmcc_contract_documents';
    protected $fillable = ['contract_id', 'type', 'file_path', 'file_name', 'file_size', 'mime_type', 'notes', 'uploaded_by'];
    protected $casts = ['file_size' => 'integer'];

    public function contract(): BelongsTo { return $this->belongsTo(NmccContract::class, 'contract_id'); }
    public function uploader(): BelongsTo { return $this->belongsTo(User::class, 'uploaded_by'); }
}
