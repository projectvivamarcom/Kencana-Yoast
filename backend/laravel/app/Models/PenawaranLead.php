<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Representasi lead yang masuk melalui formulir landing page /penawaran.
 */
class PenawaranLead extends Model
{
    use HasFactory;

    protected $table = 'penawaran_leads';

    protected $fillable = [
        'name',
        'phone',
        'email',
        'city',
        'product',
        'custom_product',
        'status',
        'pic_name',
        'notes',
        'last_follow_up_at',
        'next_follow_up_at',
        'source_path',
        'utm_source',
        'utm_medium',
        'utm_campaign',
        'ip_address',
        'user_agent',
    ];

    protected $casts = [
        'last_follow_up_at' => 'date:Y-m-d',
        'next_follow_up_at' => 'date:Y-m-d',
    ];
}
