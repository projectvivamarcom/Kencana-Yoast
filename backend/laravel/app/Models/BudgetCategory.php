<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class BudgetCategory extends Model
{
    use HasFactory;

    protected $fillable = [
        'category_id',
        'category_name',
        'subcategory_id',
        'subcategory_name',
        'status',
    ];

    public function programs(): HasMany
    {
        return $this->hasMany(BudgetProgram::class, 'subcategory_id', 'subcategory_id');
    }
}
