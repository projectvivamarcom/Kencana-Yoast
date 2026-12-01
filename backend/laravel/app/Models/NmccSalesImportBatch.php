<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class NmccSalesImportBatch extends Model
{
    protected $table = 'nmcc_sales_import_batches';

    protected $fillable = [
        'file_name',
        'source_system',
        'pulled_at',
        'total_rows',
        'imported_rows',
        'rejected_rows',
        'rejected_details',
        'imported_by',
    ];

    protected $casts = [
        'pulled_at'        => 'date',
        'total_rows'       => 'integer',
        'imported_rows'    => 'integer',
        'rejected_rows'    => 'integer',
        'rejected_details' => 'array',
    ];

    public function importer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'imported_by');
    }

    public function results(): HasMany
    {
        return $this->hasMany(NmccSalesResult::class, 'import_batch_id');
    }
}
