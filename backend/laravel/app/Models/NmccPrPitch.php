<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NmccPrPitch extends Model
{
    protected $table = 'nmcc_pr_pitches';

    protected $fillable = [
        'media_contact_id', 'campaign_id', 'pic_user_id',
        'pitch_date', 'pitch_subject', 'pitch_notes', 'status', 'is_paid',
        'publication_id', 'notes', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'pitch_date' => 'date',
        'is_paid'    => 'boolean',
    ];

    public function mediaContact(): BelongsTo { return $this->belongsTo(NmccMediaContact::class, 'media_contact_id'); }
    public function campaign(): BelongsTo { return $this->belongsTo(NmccCampaign::class, 'campaign_id'); }
    public function pic(): BelongsTo { return $this->belongsTo(User::class, 'pic_user_id'); }
    public function publication(): BelongsTo { return $this->belongsTo(NmccPortalPublication::class, 'publication_id'); }
    public function creator(): BelongsTo { return $this->belongsTo(User::class, 'created_by'); }
}
