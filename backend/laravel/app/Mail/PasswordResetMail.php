<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Queue\SerializesModels;

class PasswordResetMail extends Mailable
{
    use Queueable, SerializesModels;

    public string $userName;
    public string $resetUrl;
    public int $expiresInMinutes;
    public string $portalName;

    public function __construct(
        string $userName,
        string $resetUrl,
        int $expiresInMinutes = 60,
        string $portalName = 'KENCANA Portal'
    ) {
        $this->userName = $userName;
        $this->resetUrl = $resetUrl;
        $this->expiresInMinutes = $expiresInMinutes;
        $this->portalName = $portalName;
    }

    public function envelope(): Envelope
    {
        $fromEmail = config('mail.from.address') ?: 'admin@kencanaindonesia.co.id';
        $fromName = config('mail.from.name') ?: 'PT Kencana Maju Bersama';

        return new Envelope(
            from: new Address($fromEmail, $fromName),
            subject: 'Atur Ulang Kata Sandi Akun KENCANA',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.password_reset',
            with: [
                'userName' => $this->userName,
                'resetUrl' => $this->resetUrl,
                'expiresInMinutes' => $this->expiresInMinutes,
                'portalName' => $this->portalName,
            ]
        );
    }
}

