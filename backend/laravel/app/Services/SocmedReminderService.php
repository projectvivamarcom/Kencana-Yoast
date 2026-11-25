<?php

namespace App\Services;

use App\Mail\SocmedReminderMail;
use App\Models\ContentRequest;
use App\Models\KolMeeting;
use App\Models\SocmedNotification;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class SocmedReminderService
{
    /**
     * Check approaching deadlines and meetings, then send in-app and email reminders.
     */
    public function checkAndSendReminders(bool $dryRun = false): array
    {
        $now = Carbon::now();
        $next36Hours = $now->copy()->addHours(36);

        $postingRemindersCount = 0;
        $productionRemindersCount = 0;
        $kolMeetingRemindersCount = 0;
        $notificationsCreated = 0;
        $emailsSent = 0;

        // -------------------------------------------------------------
        // 1. PENGINGAT DEADLINE POSTING KONTEN (planned_post_at)
        // -------------------------------------------------------------
        $requestsNearingPost = ContentRequest::with(['pillar', 'assignee', 'creator'])
            ->whereNotIn('status', ['sudah_diposting', 'tracking_selesai', 'dibatalkan'])
            ->whereNotNull('planned_post_at')
            ->whereBetween('planned_post_at', [$now->copy()->subHours(6), $next36Hours])
            ->get();

        foreach ($requestsNearingPost as $req) {
            $postingRemindersCount++;
            $postTimeStr = Carbon::parse($req->planned_post_at)->locale('id')->isoFormat('dddd, D MMMM Y - HH:mm');
            $title = "[Jadwal Posting] {$req->title}";
            $message = "Konten '{$req->title}' dijadwalkan tayang pada {$postTimeStr} WIB. Pastikan materi visual dan caption sudah siap tayang.";

            $recipients = $this->resolveRecipientsForPost($req);

            foreach ($recipients as $user) {
                // Hindari duplikasi dalam 12 jam terakhir
                $alreadyNotified = SocmedNotification::where('user_id', $user->id)
                    ->where('type', 'socmed_reminder_post')
                    ->where('title', 'like', "%{$req->title}%")
                    ->where('created_at', '>=', now()->subHours(12))
                    ->exists();

                if ($alreadyNotified) {
                    continue;
                }

                if (!$dryRun) {
                    // 1. In-App Notification
                    SocmedNotification::create([
                        'user_id' => $user->id,
                        'title' => $title,
                        'message' => $message,
                        'type' => 'socmed_reminder_post',
                        'link' => '/socmed/planning',
                        'is_read' => false,
                    ]);
                    $notificationsCreated++;

                    // 2. Email
                    if (!empty($user->email)) {
                        try {
                            Mail::to($user->email)->send(
                                new SocmedReminderMail(
                                    'post',
                                    "Pengingat Jadwal Posting: {$req->title}",
                                    $req->title,
                                    $postTimeStr . ' WIB',
                                    $message,
                                    $user->name,
                                    config('app.url', 'http://localhost:5173') . '/socmed/planning'
                                )
                            );
                            $emailsSent++;
                        } catch (\Throwable $e) {
                            Log::warning("[SocmedReminderService] Gagal kirim email post ke {$user->email}: " . $e->getMessage());
                        }
                    }
                }
            }
        }

        // -------------------------------------------------------------
        // 2. PENGINGAT DEADLINE PRODUKSI TIM KREATIF (deadline_at)
        // -------------------------------------------------------------
        $requestsNearingDeadline = ContentRequest::with(['pillar', 'assignee', 'creator'])
            ->whereIn('status', ['brief_diajukan', 'proses', 'sedang_dikerjakan', 'revisi'])
            ->whereNotNull('deadline_at')
            ->whereBetween('deadline_at', [$now->copy()->subHours(12), $next36Hours])
            ->get();

        foreach ($requestsNearingDeadline as $req) {
            $productionRemindersCount++;
            $deadlineTimeStr = Carbon::parse($req->deadline_at)->locale('id')->isoFormat('dddd, D MMMM Y - HH:mm');
            $title = "[Deadline Produksi] {$req->title}";
            $message = "Tenggat waktu pengerjaan konten '{$req->title}' berakhir pada {$deadlineTimeStr} WIB. Segera selesaikan dan unggah draf hasil materi konten.";

            $recipients = $this->resolveRecipientsForProduction($req);

            foreach ($recipients as $user) {
                $alreadyNotified = SocmedNotification::where('user_id', $user->id)
                    ->where('type', 'socmed_reminder_deadline')
                    ->where('title', 'like', "%{$req->title}%")
                    ->where('created_at', '>=', now()->subHours(12))
                    ->exists();

                if ($alreadyNotified) {
                    continue;
                }

                if (!$dryRun) {
                    SocmedNotification::create([
                        'user_id' => $user->id,
                        'title' => $title,
                        'message' => $message,
                        'type' => 'socmed_reminder_deadline',
                        'link' => '/socmed/requests',
                        'is_read' => false,
                    ]);
                    $notificationsCreated++;

                    if (!empty($user->email)) {
                        try {
                            Mail::to($user->email)->send(
                                new SocmedReminderMail(
                                    'deadline',
                                    "Mendekati Deadline Produksi: {$req->title}",
                                    $req->title,
                                    $deadlineTimeStr . ' WIB',
                                    $message,
                                    $user->name,
                                    config('app.url', 'http://localhost:5173') . '/socmed/requests'
                                )
                            );
                            $emailsSent++;
                        } catch (\Throwable $e) {
                            Log::warning("[SocmedReminderService] Gagal kirim email deadline ke {$user->email}: " . $e->getMessage());
                        }
                    }
                }
            }
        }

        // -------------------------------------------------------------
        // 3. PENGINGAT JADWAL MEETING DENGAN KOL / INFLUENCER
        // -------------------------------------------------------------
        $meetingsUpcoming = KolMeeting::with(['kol', 'creator'])
            ->where('status', 'scheduled')
            ->whereNotNull('meeting_date')
            ->whereBetween('meeting_date', [$now->copy()->subHours(2), $next36Hours])
            ->get();

        foreach ($meetingsUpcoming as $meet) {
            $kolMeetingRemindersCount++;
            $kolName = $meet->kol?->name ?: 'KOL';
            $meetingTimeStr = Carbon::parse($meet->meeting_date)->locale('id')->isoFormat('dddd, D MMMM Y - HH:mm');
            $title = "[Meeting KOL] {$kolName}";
            $locationInfo = !empty($meet->location_or_link) ? " (Tautan/Lokasi: {$meet->location_or_link})" : "";
            $message = "Meeting bersama {$kolName} ('{$meet->title}') dijadwalkan pada {$meetingTimeStr} WIB via {$meet->platform_type}{$locationInfo}. Mohon hadir tepat waktu.";

            $recipients = $this->resolveRecipientsForKol($meet);

            foreach ($recipients as $user) {
                $alreadyNotified = SocmedNotification::where('user_id', $user->id)
                    ->where('type', 'socmed_reminder_kol_meeting')
                    ->where('title', 'like', "%{$kolName}%")
                    ->where('created_at', '>=', now()->subHours(12))
                    ->exists();

                if ($alreadyNotified) {
                    continue;
                }

                if (!$dryRun) {
                    SocmedNotification::create([
                        'user_id' => $user->id,
                        'title' => $title,
                        'message' => $message,
                        'type' => 'socmed_reminder_kol_meeting',
                        'link' => '/socmed/endorsements',
                        'is_read' => false,
                    ]);
                    $notificationsCreated++;

                    if (!empty($user->email)) {
                        try {
                            Mail::to($user->email)->send(
                                new SocmedReminderMail(
                                    'kol_meeting',
                                    "Pengingat Jadwal Meeting KOL: {$kolName}",
                                    "Meeting dengan {$kolName}: {$meet->title}",
                                    $meetingTimeStr . ' WIB',
                                    $message,
                                    $user->name,
                                    config('app.url', 'http://localhost:5173') . '/socmed/endorsements'
                                )
                            );
                            $emailsSent++;
                        } catch (\Throwable $e) {
                            Log::warning("[SocmedReminderService] Gagal kirim email KOL ke {$user->email}: " . $e->getMessage());
                        }
                    }
                }
            }
        }

        return [
            'status' => 'success',
            'dry_run' => $dryRun,
            'posting_reminders' => $postingRemindersCount,
            'production_reminders' => $productionRemindersCount,
            'kol_meeting_reminders' => $kolMeetingRemindersCount,
            'notifications_created' => $notificationsCreated,
            'emails_sent' => $emailsSent,
        ];
    }

    /**
     * Get pending reminders list for UI cards or widgets.
     */
    public function getPendingReminders(): array
    {
        $now = Carbon::now();
        $next48Hours = $now->copy()->addHours(48);

        $posts = ContentRequest::with(['pillar', 'assignee'])
            ->whereNotIn('status', ['sudah_diposting', 'tracking_selesai', 'dibatalkan'])
            ->whereNotNull('planned_post_at')
            ->whereBetween('planned_post_at', [$now->copy()->subHours(12), $next48Hours])
            ->get()
            ->map(fn($r) => [
                'id' => $r->id,
                'title' => $r->title,
                'platform' => $r->platform,
                'status' => $r->status,
                'planned_post_at' => $r->planned_post_at?->format('Y-m-d H:i:s'),
                'assignee' => $r->assignee?->name,
            ]);

        $deadlines = ContentRequest::with(['pillar', 'assignee'])
            ->whereIn('status', ['brief_diajukan', 'proses', 'sedang_dikerjakan', 'revisi'])
            ->whereNotNull('deadline_at')
            ->whereBetween('deadline_at', [$now->copy()->subHours(12), $next48Hours])
            ->get()
            ->map(fn($r) => [
                'id' => $r->id,
                'title' => $r->title,
                'status' => $r->status,
                'deadline_at' => $r->deadline_at?->format('Y-m-d H:i:s'),
                'assignee' => $r->assignee?->name,
            ]);

        $kolMeetings = KolMeeting::with('kol')
            ->where('status', 'scheduled')
            ->whereNotNull('meeting_date')
            ->whereBetween('meeting_date', [$now->copy()->subHours(2), $next48Hours])
            ->get()
            ->map(fn($m) => [
                'id' => $m->id,
                'title' => $m->title,
                'kol_name' => $m->kol?->name,
                'platform_type' => $m->platform_type,
                'meeting_date' => $m->meeting_date?->format('Y-m-d H:i:s'),
                'location_or_link' => $m->location_or_link,
            ]);

        return [
            'upcoming_posts' => $posts,
            'upcoming_deadlines' => $deadlines,
            'upcoming_kol_meetings' => $kolMeetings,
            'counts' => [
                'posts' => $posts->count(),
                'deadlines' => $deadlines->count(),
                'kol_meetings' => $kolMeetings->count(),
                'total' => $posts->count() + $deadlines->count() + $kolMeetings->count(),
            ],
        ];
    }

    protected function resolveRecipientsForPost(ContentRequest $req): array
    {
        $users = [];
        if (!empty($req->assigned_to)) {
            $u = User::find($req->assigned_to);
            if ($u) $users[$u->id] = $u;
        }
        if (!empty($req->created_by)) {
            $u = User::find($req->created_by);
            if ($u) $users[$u->id] = $u;
        }

        $analysts = User::whereHas('roles', fn($q) => $q->whereIn('name', ['social_media_analyst', 'admin', 'super_admin']))->take(5)->get();
        foreach ($analysts as $u) {
            $users[$u->id] = $u;
        }

        return array_values($users);
    }

    protected function resolveRecipientsForProduction(ContentRequest $req): array
    {
        $users = [];
        if (!empty($req->assigned_to)) {
            $u = User::find($req->assigned_to);
            if ($u) $users[$u->id] = $u;
        }

        $prodTeam = User::whereHas('roles', fn($q) => $q->whereIn('name', ['production_team', 'admin', 'super_admin']))->take(8)->get();
        foreach ($prodTeam as $u) {
            $users[$u->id] = $u;
        }

        return array_values($users);
    }

    protected function resolveRecipientsForKol(KolMeeting $meet): array
    {
        $users = [];
        if (!empty($meet->created_by)) {
            $u = User::find($meet->created_by);
            if ($u) $users[$u->id] = $u;
        }

        $team = User::whereHas('roles', fn($q) => $q->whereIn('name', ['social_media_analyst', 'admin', 'super_admin']))->take(8)->get();
        foreach ($team as $u) {
            $users[$u->id] = $u;
        }

        return array_values($users);
    }
}
