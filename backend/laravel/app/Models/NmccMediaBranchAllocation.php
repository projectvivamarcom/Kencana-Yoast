<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NmccMediaBranchAllocation extends Model
{
    protected $table = 'nmcc_media_branch_allocations';

    protected $fillable = [
        'media_type',
        'media_record_id',
        'branch_id',
        'allocated_amount',
        'weight_pct',
        'allocation_method',
        'created_by',
    ];

    protected $casts = [
        'allocated_amount' => 'float',
        'weight_pct'       => 'float',
    ];

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
