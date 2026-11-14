<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class BudgetTaxRule extends Model
{
    use HasFactory;

    protected $fillable = [
        'rule_id',
        'name',
        'is_ppn_included',
        'dpp_factor',
        'ppn_rate',
        'pph_rate',
        'status',
        'description',
    ];

    protected $casts = [
        'is_ppn_included' => 'boolean',
        'dpp_factor' => 'decimal:4',
        'ppn_rate' => 'decimal:2',
        'pph_rate' => 'decimal:2',
    ];

    public function invoices(): HasMany
    {
        return $this->hasMany(BudgetInvoice::class, 'tax_rule_id');
    }
}
