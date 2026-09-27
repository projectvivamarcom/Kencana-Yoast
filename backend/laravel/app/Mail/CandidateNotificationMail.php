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
    public string $senderEmail;
    public string $senderName;
    public string $recipientName;

    public function __construct(
        string $emailSubject,
        string $emailBody,
        string $senderEmail = 'recruitment@kencanaindonesia.co.id',
        string $senderName = 'HRD PT Kencana Maju Bersama',
        string $recipientName = 'Kandidat'
    ) {
        $this->emailSubject  = $emailSubject;
        $this->emailBody     = $emailBody;
        $this->senderEmail   = $senderEmail;
        $this->senderName    = $senderName;
        $this->recipientName = $recipientName;
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            from: new Address($this->senderEmail, $this->senderName),
            replyTo: [new Address($this->senderEmail, $this->senderName)],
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

