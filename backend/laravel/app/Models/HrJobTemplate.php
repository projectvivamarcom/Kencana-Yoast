<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class HrJobTemplate extends Model
{
    protected $fillable = ['name', 'position_title', 'qualifications', 'created_by', 'updated_by'];
}
