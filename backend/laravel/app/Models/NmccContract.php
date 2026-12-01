<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class NmccContract extends Model
{
    protected $table = 'nmcc_contracts';

    protected $fillable = [
        'contract_code', 'media_type', 'media_record_id',
        'branch_id', 'vendor_id', 'campaign_id', 'pic_user_id',
        'contract_title', 'contract_start', 'contract_end', 'contract_value',
        'includes_ppn', 'cross_period_mode',
        'po_number', 'po_date', 'po_file',
        'status', 'expiry_reminder_sent', 'reminder_days_before',
        'workflow_status', 'rejection_reason', 'cancellation_reason', 'requires_reapproval',
        'approved_by', 'approved_at', 'verified_by', 'verified_at',
        'notes', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'contract_start'       => 'date',
        'contract_end'         => 'date',
        'po_date'              => 'date',
        'approved_at'          => 'datetime',
        'verified_at'          => 'datetime',
        'contract_value'       => 'decimal:2',
        'includes_ppn'         => 'boolean',
        'requires_reapproval'  => 'boolean',
        'expiry_reminder_sent' => 'boolean',
        'reminder_days_before' => 'integer',
    ];

    public function branch(): BelongsTo { return $this->belongsTo(Branch::class); }
    public function vendor(): BelongsTo { return $this->belongsTo(NmccVendor::class, 'vendor_id'); }
    public function campaign(): BelongsTo { return $this->belongsTo(NmccCampaign::class, 'campaign_id'); }
    public function pic(): BelongsTo { return $this->belongsTo(User::class, 'pic_user_id'); }
    public function creator(): BelongsTo { return $this->belongsTo(User::class, 'created_by'); }
    public function documents(): HasMany { return $this->hasMany(NmccContractDocument::class, 'contract_id'); }

    public function getIsExpiredAttribute(): bool
    {
        return $this->contract_end && $this->contract_end->isPast() && $this->status !== 'terminated';
    }

    public function getIsExpiringAttribute(): bool
    {
        return $this->contract_end && $this->contract_end->isFuture()
            && $this->contract_end->diffInDays(now()) <= ($this->reminder_days_before ?? 30);
    }

    public function scopeActive($query) { return $query->where('status', 'active'); }
    public function scopeExpiringSoon($query, int $days = 30)
    {
        return $query->where('status', 'active')
            ->whereNotNull('contract_end')
            ->whereDate('contract_end', '<=', now()->addDays($days))
            ->whereDate('contract_end', '>=', now());
    }
}
