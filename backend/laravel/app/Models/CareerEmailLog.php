<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class CareerEmailLog extends Model
{
    use HasFactory;

    protected $table = 'career_email_logs';

    protected $fillable = [
        'career_application_id',
        'sender_email',
        'sender_name',
        'recipient_email',
        'recipient_name',
        'template_type',
        'subject',
        'body',
        'sent_by_user_id',
        'sent_at',
    ];

    protected $casts = [
        'sent_at' => 'datetime',
    ];

    public function application(): BelongsTo
    {
        return $this->belongsTo(CareerApplication::class, 'career_application_id');
    }

    public function sentBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sent_by_user_id');
    }
}

