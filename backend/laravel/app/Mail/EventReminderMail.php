<?php

namespace App\Mail;

use App\Models\Event;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Queue\SerializesModels;

class EventReminderMail extends Mailable
{
    use Queueable, SerializesModels;

    public Event $event;
    public string $reminderType; // 'report' or 'sales'
    public int $daysPassed;
    public string $recipientName;
    public string $actionUrl;

    public function __construct(
        Event $event,
        string $reminderType,
        int $daysPassed,
        string $recipientName = 'PIC Event',
        ?string $actionUrl = null
    ) {
        $this->event = $event;
        $this->reminderType = $reminderType;
        $this->daysPassed = $daysPassed;
        $this->recipientName = $recipientName;
        $this->actionUrl = $actionUrl ?: (config('app.url', 'http://localhost:5173') . '/events');
    }

    public function envelope(): Envelope
    {
        $subject = $this->reminderType === 'report'
            ? "[PENGINGAT H+{$this->daysPassed}] Silakan Lengkapi Laporan Pelaksanaan Event: {$this->event->name}"
            : "[PENGINGAT H+{$this->daysPassed}] Waktunya Input Realisasi Omset Penjualan: {$this->event->name}";

        return new Envelope(
            from: new Address(config('mail.from.address', 'marketing@kencanaindonesia.co.id'), 'Sistem Evaluasi Event Kencana'),
            subject: $subject,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.event_reminder',
            with: [
                'event' => $this->event,
                'reminderType' => $this->reminderType,
                'daysPassed' => $this->daysPassed,
                'recipientName' => $this->recipientName,
                'actionUrl' => $this->actionUrl,
            ]
        );
    }
}
