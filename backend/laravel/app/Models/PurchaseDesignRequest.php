<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PurchaseDesignRequest extends Model
{
    public const TYPES = [
        'spanduk_toko' => 'Spanduk Toko / Spanduk Dipo',
        'kartu_nama' => 'Kartu Nama',
        'karangan_bunga' => 'Karangan Bunga',
        'lainnya' => 'Lainnya',
    ];

    public const STATUSES = [
        'pending' => 'Pending',
        'in_progress' => 'In Progress',
        'revision' => 'Revision',
        'completed' => 'Completed',
        'rejected' => 'Rejected',
    ];

    protected $fillable = [
        'request_code', 'request_type', 'division', 'title', 'description', 'details',
        'reference_link', 'deadline_at', 'priority',
        'status', 'created_by', 'assigned_to', 'result_link', 'revision_note',
        'started_at', 'completed_at',
    ];

    protected $casts = [
        'details' => 'array',
        'deadline_at' => 'date:Y-m-d',
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    protected $appends = ['type_label', 'status_label'];

    public function getTypeLabelAttribute(): string
    {
        return self::TYPES[$this->request_type] ?? $this->request_type;
    }

    public function getStatusLabelAttribute(): string
    {
        return self::STATUSES[$this->status] ?? $this->status;
    }

    public static function generateCode(): string
    {
        $prefix = 'PR-' . now()->format('Ym') . '-';
        $last = static::where('request_code', 'like', $prefix . '%')->orderByDesc('request_code')->value('request_code');
        $next = $last ? ((int) substr($last, -4)) + 1 : 1;
        return $prefix . str_pad((string) $next, 4, '0', STR_PAD_LEFT);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function logs(): HasMany
    {
        return $this->hasMany(PurchaseRequestLog::class, 'request_id')->orderByDesc('id');
    }
}
