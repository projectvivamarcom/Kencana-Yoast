<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Queue\SerializesModels;

class CandidateNotificationMail extends Mailable
{
    use Queueable, SerializesModels;

    public string $emailSubject;
    public string $emailBody;
    public string $replyToEmail;
    public string $senderName;
    public string $recipientName;

    public function __construct(
        string $emailSubject,
        string $emailBody,
        ?string $replyToEmail = 'hr@kencanaindonesia.co.id',
        string $senderName = 'HRD PT Kencana Maju Bersama',
        string $recipientName = 'Kandidat'
    ) {
        $this->emailSubject  = $emailSubject;
        $this->emailBody     = $emailBody;
        $this->replyToEmail  = $replyToEmail ?: 'hr@kencanaindonesia.co.id';
        $this->senderName    = $senderName ?: 'HRD PT Kencana Maju Bersama';
        $this->recipientName = $recipientName;
    }

    public function envelope(): Envelope
    {
        $fromEmail = config('mail.from.address') ?: 'admin@kencanaindonesia.co.id';

        return new Envelope(
            from: new Address($fromEmail, $this->senderName),
            replyTo: [new Address($this->replyToEmail, $this->senderName)],
            subject: $this->emailSubject,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.candidate_notification',
            with: [
                'emailSubject'  => $this->emailSubject,
                'emailBody'     => $this->emailBody,
                'recipientName' => $this->recipientName,
                'senderName'    => $this->senderName,
            ]
        );
    }
}

