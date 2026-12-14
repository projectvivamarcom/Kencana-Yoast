<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class HrDesignRequest extends Model
{
    public const TYPE_LOKER = 'design_loker';
    public const TYPE_ID_CARD = 'design_id_card';

    public const TYPES = [
        self::TYPE_LOKER => 'Design Loker',
        self::TYPE_ID_CARD => 'Design ID Card',
    ];

    public const STATUSES = [
        'pending' => 'Pending',
        'in_progress' => 'In Progress',
        'revision' => 'Revision',
        'completed' => 'Completed',
        'rejected' => 'Rejected',
    ];

    protected $fillable = [
        'request_code', 'request_type', 'division',
        'branch_id', 'branch_label',
        'contact_email_id', 'contact_email',
        'contact_phone_id', 'contact_phone',
        'template_id', 'position_title', 'qualifications',
        'details', 'notes', 'deadline_at', 'priority',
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
        $prefix = 'HR-' . now()->format('Ym') . '-';
        $last = static::where('request_code', 'like', $prefix . '%')->orderByDesc('request_code')->value('request_code');
        $next = $last ? ((int) substr($last, -4)) + 1 : 1;
        return $prefix . str_pad((string) $next, 4, '0', STR_PAD_LEFT);
    }

    public function branch(): BelongsTo
    {
        return $this->belongsTo(Branch::class);
    }

    public function template(): BelongsTo
    {
        return $this->belongsTo(HrJobTemplate::class, 'template_id');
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
        return $this->hasMany(HrRequestLog::class, 'request_id')->orderByDesc('id');
    }
}
