<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HrContactEmail extends Model
{
    protected $fillable = ['label', 'email', 'is_active'];

    protected $casts = ['is_active' => 'boolean'];
}
