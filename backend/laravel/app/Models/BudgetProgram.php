<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class BudgetProgram extends Model
{
    use HasFactory;

    protected $fillable = [
        'program_id',
        'name',
        'subcategory_id',
        'pic',
        'status',
        'description',
    ];

    public function subcategory(): BelongsTo
    {
        return $this->belongsTo(BudgetCategory::class, 'subcategory_id', 'subcategory_id');
    }

    public function annualBudgets(): HasMany
    {
        return $this->hasMany(BudgetAnnualBudget::class, 'program_id');
    }
}
