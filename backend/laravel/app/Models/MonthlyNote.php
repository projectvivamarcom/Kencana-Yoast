<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class MonthlyNote extends Model
{
    use HasFactory;

    protected $fillable = [
        'month',
        'type',
        'title',
        'due_date',
        'is_done',
        'notes',
    ];

    protected $casts = [
        'due_date' => 'datetime',
        'is_done' => 'boolean',
    ];
}
