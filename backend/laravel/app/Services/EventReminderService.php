<?php

namespace App\Services;

use App\Enums\Goal;
use App\Mail\EventReminderMail;
use App\Models\Event;
use App\Models\SocmedNotification;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class EventReminderService
{
    /**
     * Check events and send in-app and email reminders for Stage 2 (H+1 to H+7) and Stage 3 (H+85 to H+90).
     */
    public function checkAndSendReminders(bool $dryRun = false): array
    {
        $today = Carbon::today();
        $processedReports = 0;
        $processedSales = 0;
        $notificationsCreated = 0;
        $emailsSent = 0;

        // -------------------------------------------------------------
        // 1. TAHAP 2: Pengingat Laporan Pasca-Event (H+1 s/d H+7)
        // -------------------------------------------------------------
        $eventsPendingReport = Event::with(['branch', 'picUser'])
            ->whereDate('event_date', '<=', $today)
            ->whereDoesntHave('report')
            ->get();

        foreach ($eventsPendingReport as $event) {
            $eventDate = Carbon::parse($event->event_date);
            $daysPassed = (int) $eventDate->diffInDays($today);

            // Cek apakah masuk dalam jendela H+1 s/d H+7 (atau lewat jika belum dilaporkan)
            if ($daysPassed >= 1 && $daysPassed <= 14) {
                $processedReports++;
                $recipients = $this->resolveRecipients($event);

                foreach ($recipients as $user) {
                    // Hindari duplikasi dalam 24 jam terakhir untuk event yang sama
                    $alreadyNotifiedToday = SocmedNotification::where('user_id', $user->id)
                        ->where('type', 'event_reminder_report')
                        ->where('title', 'like', "%{$event->code}%")
                        ->where('created_at', '>=', now()->subHours(24))
                        ->exists();

                    if ($alreadyNotifiedToday) {
                        continue;
                    }

                    if (!$dryRun) {
                        // 1. Buat In-App Bell Notification
                        SocmedNotification::create([
                            'user_id' => $user->id,
                            'title' => "Pengingat Laporan Event (H+{$daysPassed}) - {$event->code}",
                            'message' => "Event '{$event->name}' telah selesai {$daysPassed} hari lalu. Silakan lengkapi Laporan Pelaksanaan Tahap 2.",
                            'type' => 'event_reminder_report',
                            'link' => '/events',
                            'is_read' => false,
                        ]);
                        $notificationsCreated++;

                        // 2. Kirim Email Notifikasi
                        if (!empty($user->email)) {
                            try {
                                Mail::to($user->email)->send(
                                    new EventReminderMail(
                                        $event,
                                        'report',
                                        $daysPassed,
                                        $user->name,
                                        config('app.url', 'http://localhost:5173') . '/events'
                                    )
                                );
                                $emailsSent++;
                            } catch (\Throwable $e) {
                                Log::warning("[EventReminderService] Gagal kirim email reminder report ke {$user->email}: " . $e->getMessage());
                            }
                        }
                    }
                }
            }
        }

        // -------------------------------------------------------------
        // 2. TAHAP 3: Pengingat Realisasi Penjualan Sales H+90 (H+85 s/d H+95)
        // -------------------------------------------------------------
        $eventsPendingSales = Event::with(['branch', 'picUser'])
            ->where(function ($q) {
                $q->where('goal', Goal::SALES)
                  ->orWhere('goal', 'sales');
            })
            ->whereDate('event_date', '<=', $today->copy()->subDays(85))
            ->whereDoesntHave('salesUpdate')
            ->get();

        foreach ($eventsPendingSales as $event) {
            $eventDate = Carbon::parse($event->event_date);
            $daysPassed = (int) $eventDate->diffInDays($today);

            if ($daysPassed >= 85 && $daysPassed <= 98) {
                $processedSales++;
                $recipients = $this->resolveRecipients($event);

                foreach ($recipients as $user) {
                    $alreadyNotifiedToday = SocmedNotification::where('user_id', $user->id)
                        ->where('type', 'event_reminder_sales')
                        ->where('title', 'like', "%{$event->code}%")
                        ->where('created_at', '>=', now()->subHours(24))
                        ->exists();

                    if ($alreadyNotifiedToday) {
                        continue;
                    }

                    if (!$dryRun) {
                        // 1. Buat In-App Bell Notification
                        SocmedNotification::create([
                            'user_id' => $user->id,
                            'title' => "Pengingat Realisasi Sales Event (H+{$daysPassed}) - {$event->code}",
                            'message' => "Event '{$event->name}' telah memasuki H+{$daysPassed}. Silakan input realisasi omset penjualan Tahap 3.",
                            'type' => 'event_reminder_sales',
                            'link' => '/events',
                            'is_read' => false,
                        ]);
                        $notificationsCreated++;

                        // 2. Kirim Email Notifikasi
                        if (!empty($user->email)) {
                            try {
                                Mail::to($user->email)->send(
                                    new EventReminderMail(
                                        $event,
                                        'sales',
                                        $daysPassed,
                                        $user->name,
                                        config('app.url', 'http://localhost:5173') . '/events'
                                    )
                                );
                                $emailsSent++;
                            } catch (\Throwable $e) {
                                Log::warning("[EventReminderService] Gagal kirim email reminder sales ke {$user->email}: " . $e->getMessage());
                            }
                        }
                    }
                }
            }
        }

        return [
            'status' => 'success',
            'dry_run' => $dryRun,
            'report_reminders_eligible' => $processedReports,
            'sales_reminders_eligible' => $processedSales,
            'notifications_created' => $notificationsCreated,
            'emails_sent' => $emailsSent,
        ];
    }

    /**
     * Get list of pending reminders for Admin UI Dashboard / Banner.
     */
    public function getPendingReminders(): array
    {
        $today = Carbon::today();

        $eventsPendingReport = Event::with(['branch', 'picUser'])
            ->whereDate('event_date', '<=', $today)
            ->whereDoesntHave('report')
            ->get()
            ->map(function ($e) use ($today) {
                $days = (int) Carbon::parse($e->event_date)->diffInDays($today);
                return [
                    'id' => $e->id,
                    'code' => $e->code,
                    'name' => $e->name,
                    'event_date' => $e->event_date?->format('Y-m-d'),
                    'event_date_formatted' => $e->event_date?->format('d/m/Y'),
                    'days_passed' => $days,
                    'branch' => $e->branch?->name,
                    'pic_name' => $e->pic_name,
                    'is_in_h7_window' => $days >= 1 && $days <= 7,
                    'is_overdue' => $days > 7,
                ];
            })
            ->filter(fn ($item) => $item['days_passed'] >= 1)
            ->values();

        $eventsPendingSales = Event::with(['branch', 'picUser'])
            ->where(function ($q) {
                $q->where('goal', Goal::SALES)
                  ->orWhere('goal', 'sales');
            })
            ->whereDate('event_date', '<=', $today->copy()->subDays(85))
            ->whereDoesntHave('salesUpdate')
            ->get()
            ->map(function ($e) use ($today) {
                $days = (int) Carbon::parse($e->event_date)->diffInDays($today);
                return [
                    'id' => $e->id,
                    'code' => $e->code,
                    'name' => $e->name,
                    'event_date' => $e->event_date?->format('Y-m-d'),
                    'event_date_formatted' => $e->event_date?->format('d/m/Y'),
                    'days_passed' => $days,
                    'branch' => $e->branch?->name,
                    'pic_name' => $e->pic_name,
                    'is_in_h90_window' => $days >= 85 && $days <= 95,
                    'is_overdue' => $days > 95,
                ];
            })
            ->values();

        return [
            'pending_reports' => $eventsPendingReport,
            'pending_sales' => $eventsPendingSales,
            'counts' => [
                'reports' => $eventsPendingReport->count(),
                'sales' => $eventsPendingSales->count(),
                'total' => $eventsPendingReport->count() + $eventsPendingSales->count(),
            ],
        ];
    }

    /**
     * Resolve target users to notify (PIC, Event Marketing, and Admins).
     */
    protected function resolveRecipients(Event $event): array
    {
        $users = [];

        // 1. PIC User spesifik jika ada
        if (!empty($event->pic_user_id)) {
            $pic = User::find($event->pic_user_id);
            if ($pic) {
                $users[$pic->id] = $pic;
            }
        }

        // 2. Pengguna dengan role event_pic, event_marketing, admin, super_admin
        $roleUsers = User::whereHas('roles', function ($q) {
            $q->whereIn('name', ['event_pic', 'event_marketing', 'admin', 'super_admin']);
        })->take(10)->get();

        foreach ($roleUsers as $u) {
            $users[$u->id] = $u;
        }

        return array_values($users);
    }
}
