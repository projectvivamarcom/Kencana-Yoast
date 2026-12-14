<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PurchaseRequestLog extends Model
{
    public $timestamps = false;

    protected $fillable = ['request_id', 'action', 'from_status', 'to_status', 'note', 'changed_by', 'changed_at'];

    protected $casts = ['changed_at' => 'datetime'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changed_by');
    }
}
