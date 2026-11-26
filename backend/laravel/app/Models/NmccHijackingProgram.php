<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class NmccHijackingProgram extends Model
{
    protected $table = 'nmcc_hijacking_programs';

    protected $fillable = [
        'hijack_code', 'pic_user_id', 'campaign_id', 'vendor_id',
        'momentum_name', 'momentum_date', 'momentum_description',
        'target_area', 'target_audience', 'creative_concept', 'channels', 'objective',
        'budget_estimate', 'budget_approved', 'proposal_file',
        'status', 'approved_by', 'approved_at',
        'timeline_start', 'timeline_end',
        'result_notes', 'evaluation_notes',
        'notes', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'momentum_date'  => 'date',
        'timeline_start' => 'date',
        'timeline_end'   => 'date',
        'approved_at'    => 'datetime',
        'channels'       => 'array',
        'budget_estimate' => 'decimal:2',
        'budget_approved' => 'decimal:2',
    ];

    // Workflow statuses
    const STATUSES = ['idea', 'assessment', 'proposal', 'approval', 'execution', 'evaluation', 'closed'];

    public function pic(): BelongsTo { return $this->belongsTo(User::class, 'pic_user_id'); }
    public function campaign(): BelongsTo { return $this->belongsTo(NmccCampaign::class, 'campaign_id'); }
    public function vendor(): BelongsTo { return $this->belongsTo(NmccVendor::class, 'vendor_id'); }
    public function approver(): BelongsTo { return $this->belongsTo(User::class, 'approved_by'); }
    public function creator(): BelongsTo { return $this->belongsTo(User::class, 'created_by'); }
    public function documents(): HasMany { return $this->hasMany(NmccHijackingDocument::class, 'hijacking_id'); }

    public function scopeByStatus($query, $status) { return $status ? $query->where('status', $status) : $query; }
}
