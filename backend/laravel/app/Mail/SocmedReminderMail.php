<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Queue\SerializesModels;

class SocmedReminderMail extends Mailable
{
    use Queueable, SerializesModels;

    public string $reminderType; // 'deadline', 'post', or 'kol_meeting'
    public string $subjectText;
    public string $itemTitle;
    public string $scheduledTime;
    public string $detailsText;
    public string $recipientName;
    public string $actionUrl;

    public function __construct(
        string $reminderType,
        string $subjectText,
        string $itemTitle,
        string $scheduledTime,
        string $detailsText,
        string $recipientName = 'Tim Kencana',
        ?string $actionUrl = null
    ) {
        $this->reminderType = $reminderType;
        $this->subjectText = $subjectText;
        $this->itemTitle = $itemTitle;
        $this->scheduledTime = $scheduledTime;
        $this->detailsText = $detailsText;
        $this->recipientName = $recipientName;
        $this->actionUrl = $actionUrl ?: (config('app.url', 'http://localhost:5173') . '/socmed/requests');
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            from: new Address(config('mail.from.address', 'marketing@kencanaindonesia.co.id'), 'Sistem Notifikasi Sosial Media Kencana'),
            subject: $this->subjectText,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.socmed_reminder',
            with: [
                'reminderType' => $this->reminderType,
                'subjectText' => $this->subjectText,
                'itemTitle' => $this->itemTitle,
                'scheduledTime' => $this->scheduledTime,
                'detailsText' => $this->detailsText,
                'recipientName' => $this->recipientName,
                'actionUrl' => $this->actionUrl,
            ]
        );
    }
}
