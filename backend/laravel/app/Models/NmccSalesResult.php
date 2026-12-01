<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NmccSalesResult extends Model
{
    protected $table = 'nmcc_sales_results';

    protected $fillable = [
        'period',
        'year',
        'month',
        'branch_id',
        'tonnage_ton',
        'sales_amount_rp',
        'source_system',
        'pulled_at',
        'pic_user_id',
        'import_batch_id',
        'notes',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'year'            => 'integer',
        'month'           => 'integer',
        'tonnage_ton'     => 'float',
        'sales_amount_rp' => 'float',
        'pulled_at'       => 'date',
    ];

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function pic(): BelongsTo
    {
        return $this->belongsTo(User::class, 'pic_user_id');
    }

    public function batch(): BelongsTo
    {
        return $this->belongsTo(NmccSalesImportBatch::class, 'import_batch_id');
    }
}
