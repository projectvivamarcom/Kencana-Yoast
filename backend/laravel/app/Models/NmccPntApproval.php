<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NmccPntApproval extends Model
{
    protected $table = 'nmcc_pnt_approvals';
    protected $fillable = ['pnt_item_id', 'action', 'from_status', 'to_status', 'approved_by', 'approved_at', 'notes'];
    protected $casts = ['approved_at' => 'datetime'];

    public function pntItem(): BelongsTo { return $this->belongsTo(NmccPntItem::class, 'pnt_item_id'); }
    public function approver(): BelongsTo { return $this->belongsTo(User::class, 'approved_by'); }
}
