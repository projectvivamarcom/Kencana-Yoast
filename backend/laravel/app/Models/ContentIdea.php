<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ContentIdea extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'idea',
        'reference_urls',
        'target_product',
        'account_id',
        'pillar_id',
        'status',
        'created_by',
    ];

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function account(): BelongsTo
    {
        return $this->belongsTo(PlatformAccount::class, 'account_id');
    }

    public function pillar(): BelongsTo
    {
        return $this->belongsTo(ContentPillar::class, 'pillar_id');
    }
}
