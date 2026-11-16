<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Queue\SerializesModels;

class PicCredentialsMail extends Mailable
{
    use Queueable, SerializesModels;

    public string $picName;
    public string $picEmail;
    public string $picPassword;
    public string $branchName;

    public function __construct(
        string $picName,
        string $email,
        string $password,
        string $branchName
    ) {
        $this->picName    = $picName;
        $this->picEmail   = $email;
        $this->picPassword = $password;
        $this->branchName = $branchName;
    }

    public function envelope(): Envelope
    {
        $fromEmail = config('mail.from.address') ?: 'admin@kencanaindonesia.co.id';

        return new Envelope(
            from: new Address($fromEmail, 'Admin PT Kencana Maju Bersama'),
            subject: "Akun PIC Cabang {$this->branchName} - PT Kencana Maju Bersama",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.pic_credentials',
            with: [
                'picName'    => $this->picName,
                'picEmail'   => $this->picEmail,
                'picPassword' => $this->picPassword,
                'branchName' => $this->branchName,
            ]
        );
    }
}
