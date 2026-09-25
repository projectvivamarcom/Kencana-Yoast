<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Media extends Model
{
    use HasFactory;

    protected $table = 'media';

    protected $fillable = [
        'title',
        'filename',
        'path',
        'url',
        'mime_type',
        'file_type',
        'size',
        'file_size',
        'dimensions',
        'width',
        'height',
        'alt_text',
        'caption',
        'description',
        'user_id',
    ];

    protected $casts = [
        'file_size' => 'integer',
        'width' => 'integer',
        'height' => 'integer',
    ];

    protected $appends = [
        'date',
    ];

    public function getDateAttribute(): string
    {
        return $this->created_at ? $this->created_at->format('F d, Y') : now()->format('F d, Y');
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
