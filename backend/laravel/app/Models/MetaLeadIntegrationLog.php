<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MetaLeadIntegrationLog extends Model
{
    public const STATUS_RECEIVED = 'Received';
    public const STATUS_PROCESSING = 'Processing';
    public const STATUS_SUCCESS = 'Success';
    public const STATUS_DUPLICATE = 'Duplicate';
    public const STATUS_PENDING_RETRY = 'Pending Retry';
    public const STATUS_FAILED = 'Failed';
    public const STATUS_REQUIRES_REVIEW = 'Requires Review';

    public const SOURCE_META_WEBHOOK = 'Meta Webhook';
    public const SOURCE_GOOGLE_SHEETS = 'Google Sheets';

    protected $table = 'meta_lead_integration_logs';

    protected $fillable = [
        'integration_source',
        'event_type',
        'external_lead_id',
        'external_hash',
        'page_id',
        'form_id',
        'ad_id',
        'processing_status',
        'http_response_code',
        'error_message',
        'retry_count',
        'payload_summary',
        'received_at',
        'processed_at',
    ];

    protected $casts = [
        'payload_summary' => 'array',
        'received_at' => 'datetime',
        'processed_at' => 'datetime',
    ];
}
