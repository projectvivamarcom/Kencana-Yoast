<?php

namespace App\Mail;

use App\Models\EstimationHistory;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Queue\SerializesModels;

class EstimationQuotationMail extends Mailable
{
    use Queueable, SerializesModels;

    public EstimationHistory $estimation;
    public string $recipientName;
    public string $emailSubject;
    public ?string $customNote;
    public string $senderName;
    public string $replyToEmail;

    public function __construct(
        EstimationHistory $estimation,
        string $recipientName = 'Pelanggan Kencana',
        ?string $emailSubject = null,
        ?string $customNote = null,
        string $senderName = 'Halo KENCANA - PT Kencana Maju Bersama',
        string $replyToEmail = 'admin@kencanaindonesia.co.id'
    ) {
        $this->estimation    = $estimation;
        $this->recipientName = $recipientName;
        $this->emailSubject  = $emailSubject ?: '[KENCANA] Rangkuman Estimasi & Penawaran Kebutuhan Material - ' . ($estimation->title ?: 'Proyek Anda');
        $this->customNote    = $customNote;
        $this->senderName    = $senderName;
        $this->replyToEmail  = $replyToEmail;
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
            view: 'emails.estimation_quotation',
            with: [
                'estimation'    => $this->estimation,
                'recipientName' => $this->recipientName,
                'customNote'    => $this->customNote,
                'inputs'        => $this->estimation->inputs ?? [],
                'results'       => $this->estimation->results ?? [],
            ],
        );
    }
}
