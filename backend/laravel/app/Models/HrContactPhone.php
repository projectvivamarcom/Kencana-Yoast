<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HrContactPhone extends Model
{
    protected $fillable = ['label', 'phone', 'is_active'];

    protected $casts = ['is_active' => 'boolean'];
}
