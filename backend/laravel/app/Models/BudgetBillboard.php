<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BudgetBillboard extends Model
{
    use HasFactory;

    public const RENEWAL_STATUSES = [
        'Belum diproses',
        'Negosiasi',
        'Disetujui',
        'Sudah diperpanjang',
        'Tidak diperpanjang',
    ];

    protected $fillable = [
        'billboard_id',
        'name',
        'city',
        'type',
        'size',
        'vendor',
        'contract_no',
        'start_date',
        'end_date',
        'annual_value',
        'renewal_status',
        'program_id',
        'contract_file_path',
        'contract_link',
        'notes',
        'created_by',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'annual_value' => 'decimal:2',
    ];

    public function program(): BelongsTo
    {
        return $this->belongsTo(BudgetProgram::class, 'program_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
