<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NmccPortalPublication extends Model
{
    protected $table = 'nmcc_portal_publications';

    protected $fillable = [
        'portal_code', 'branch_id', 'vendor_id', 'campaign_id', 'pic_user_id',
        'portal_name', 'portal_url', 'domain_authority', 'domain_rating',
        'article_title', 'article_url', 'published_at', 'type', 'is_paid',
        'backlink_exists', 'backlink_url', 'status', 'proof_screenshot', 'cost',
        'notes', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'published_at'    => 'date',
        'is_paid'         => 'boolean',
        'backlink_exists' => 'boolean',
        'domain_authority' => 'integer',
        'domain_rating'   => 'integer',
        'cost'            => 'decimal:2',
    ];

    public function branch(): BelongsTo { return $this->belongsTo(Branch::class); }
    public function vendor(): BelongsTo { return $this->belongsTo(NmccVendor::class, 'vendor_id'); }
    public function campaign(): BelongsTo { return $this->belongsTo(NmccCampaign::class, 'campaign_id'); }
    public function pic(): BelongsTo { return $this->belongsTo(User::class, 'pic_user_id'); }
    public function creator(): BelongsTo { return $this->belongsTo(User::class, 'created_by'); }

    public function scopePublished($query) { return $query->where('status', 'published'); }
    public function scopeByBranch($query, $branchId) { return $branchId ? $query->where('branch_id', $branchId) : $query; }
}
