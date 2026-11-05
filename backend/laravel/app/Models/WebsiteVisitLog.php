<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class WebsiteVisitLog extends Model
{
    use HasFactory;

    public $timestamps = false;

    protected $fillable = [
        'path',
        'title',
        'device_id',
        'device_category',
        'browser',
        'os',
        'channel',
        'referrer',
        'ip_hash',
        'visited_at',
    ];

    protected $casts = [
        'visited_at' => 'datetime',
    ];
}

