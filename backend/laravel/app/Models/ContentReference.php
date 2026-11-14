<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ContentReference extends Model
{
    use HasFactory;

    protected $fillable = [
        'request_id',
        'url',
        'note',
    ];

    public function request(): BelongsTo
    {
        return $this->belongsTo(ContentRequest::class, 'request_id');
    }
}
