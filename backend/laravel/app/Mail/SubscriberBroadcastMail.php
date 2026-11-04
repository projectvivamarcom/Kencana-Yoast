<?php

namespace App\Mail;

use App\Models\SubscriberCampaign;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class SubscriberBroadcastMail extends Mailable
{
    use Queueable, SerializesModels;

    public SubscriberCampaign $campaign;
    public string $recipientEmail;
    public ?string $unsubscribeUrl;

    public function __construct(
        SubscriberCampaign $campaign,
        string $recipientEmail,
        ?string $unsubscribeUrl = null
    ) {
        $this->campaign = $campaign;
        $this->recipientEmail = $recipientEmail;
        $this->unsubscribeUrl = $unsubscribeUrl ?: url('/api/v1/public/newsletter/unsubscribe?email=' . urlencode($recipientEmail));
    }

    public function envelope(): Envelope
    {
        $fromEmail = config('mail.from.address') ?: 'promo@kencanaindonesia.co.id';
        $senderName = $this->campaign->sender_name ?: 'PT Kencana Maju Bersama';
        $replyTo = $this->campaign->sender_email ?: 'promo@kencanaindonesia.co.id';

        return new Envelope(
            from: new Address($fromEmail, $senderName),
            replyTo: [new Address($replyTo, $senderName)],
            subject: $this->campaign->title,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.subscriber_broadcast',
            with: [
                'campaign' => $this->campaign,
                'recipientEmail' => $this->recipientEmail,
                'unsubscribeUrl' => $this->unsubscribeUrl,
            ]
        );
    }
}

