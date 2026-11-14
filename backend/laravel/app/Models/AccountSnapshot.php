<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AccountSnapshot extends Model
{
    use HasFactory;

    protected $fillable = [
        'account_id',
        'snapshot_date',
        'followers',
        'total_posts',
        'total_views',
        'extra_json',
    ];

    protected $casts = [
        'snapshot_date' => 'date',
        'followers' => 'integer',
        'total_posts' => 'integer',
        'total_views' => 'integer',
        'extra_json' => 'array',
    ];

    public function account(): BelongsTo
    {
        return $this->belongsTo(PlatformAccount::class, 'account_id');
    }
}
