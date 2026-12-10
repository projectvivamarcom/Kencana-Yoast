<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NmccStoreComplaint extends Model
{
    protected $table = 'nmcc_store_complaints';

    protected $fillable = [
        'store_id',
        'pnt_item_id',
        'branch_id',
        'complaint_date',
        'category',
        'description',
        'status',
        'resolution_notes',
        'reported_by',
        'resolved_by',
        'resolved_at',
    ];

    protected $casts = [
        'complaint_date' => 'date',
        'resolved_at'    => 'datetime',
    ];

    public function store(): BelongsTo { return $this->belongsTo(NmccStore::class, 'store_id'); }
    public function pntItem(): BelongsTo { return $this->belongsTo(NmccPntItem::class, 'pnt_item_id'); }
    public function branch(): BelongsTo { return $this->belongsTo(Branch::class, 'branch_id'); }
    public function reporter(): BelongsTo { return $this->belongsTo(User::class, 'reported_by'); }
    public function resolver(): BelongsTo { return $this->belongsTo(User::class, 'resolved_by'); }
}
