<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NmccEventSubmission extends Model
{
    protected $table = 'nmcc_event_submissions';

    protected $fillable = [
        'event_code',
        'event_name',
        'event_type',
        'event_type_other',
        'branch_id',
        'pic_user_id',
        'location',
        'start_date',
        'end_date',
        'proposal_cost',
        'actual_cost',
        'attendance_count',
        'leads_count',
        'evaluation_summary',
        'evaluation_notes',
        'evaluated_by',
        'evaluated_at',
        'benefits',
        'description_purpose',
        'proposal_document_path',
        'proposal_document_name',
        'status',
        'revision_notes',
        'rejection_reason',
        'approved_by',
        'approved_at',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'start_date'    => 'date',
        'end_date'      => 'date',
        'proposal_cost' => 'decimal:2',
        'actual_cost'   => 'decimal:2',
        'approved_at'   => 'datetime',
        'evaluated_at'  => 'datetime',
    ];

    public function branch(): BelongsTo { return $this->belongsTo(Branch::class, 'branch_id'); }
    public function pic(): BelongsTo { return $this->belongsTo(User::class, 'pic_user_id'); }
    public function approver(): BelongsTo { return $this->belongsTo(User::class, 'approved_by'); }
    public function creator(): BelongsTo { return $this->belongsTo(User::class, 'created_by'); }
}
