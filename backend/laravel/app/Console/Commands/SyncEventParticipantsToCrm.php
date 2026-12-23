<?php

namespace App\Console\Commands;

use App\Models\EventParticipant;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class SyncEventParticipantsToCrm extends Command
{
    protected $signature = 'crm:sync-event-participants';
    protected $description = 'Sinkronkan data peserta absensi event sebelumnya ke crm_leads dan crm_events';

    public function handle(): int
    {
        $participants = EventParticipant::with('event')->whereNotNull('phone')->get();
        $inserted = 0;
        $updated = 0;
        $skipped = 0;

        $crmSource = DB::table('crm_sources')->where('name', 'Event')->first();
        $crmSourceId = $crmSource
            ? (int) $crmSource->id
            : (int) DB::table('crm_sources')->insertGetId([
                'name' => 'Event',
                'created_at' => now(),
                'updated_at' => now(),
            ]);

        $eventCache = [];

        foreach ($participants as $participant) {
            $normalized = preg_replace('/\D+/', '', (string) $participant->phone);
            if ($normalized === '') {
                $skipped++;
                continue;
            }
            if (str_starts_with($normalized, '0')) {
                $normalized = '62' . substr($normalized, 1);
            }

            $event = $participant->event;
            $eventName = trim((string) ($event?->title ?? $event?->name ?? ('Event #' . $participant->event_id)));

            if (!isset($eventCache[$eventName])) {
                $crmEvent = DB::table('crm_events')->where('name', $eventName)->first();
                $eventCache[$eventName] = $crmEvent
                    ? (int) $crmEvent->id
                    : (int) DB::table('crm_events')->insertGetId([
                        'name' => $eventName,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
            }
            $crmEventId = $eventCache[$eventName];

            $existingLead = DB::table('crm_leads')->where('phone_normalized', $normalized)->first();
            if ($existingLead) {
                $updates = [];
                if (empty($existingLead->event_id)) {
                    $updates['event_id'] = $crmEventId;
                }
                if (empty($existingLead->source_id)) {
                    $updates['source_id'] = $crmSourceId;
                }
                if (!empty($updates)) {
                    $updates['updated_at'] = now();
                    DB::table('crm_leads')->where('id', $existingLead->id)->update($updates);
                    $updated++;
                } else {
                    $skipped++;
                }
                continue;
            }

            $nextId = ((int) DB::table('crm_leads')->max('id')) + 1;
            $entryDate = $participant->checked_in_at
                ? $participant->checked_in_at->toDateString()
                : ($participant->created_at ? $participant->created_at->toDateString() : now()->toDateString());

            DB::table('crm_leads')->insert([
                'lead_code' => 'LEAD-' . str_pad((string) $nextId, 6, '0', STR_PAD_LEFT),
                'phone_normalized' => $normalized,
                'name' => mb_substr((string) $participant->name, 0, 150),
                'location' => !empty($participant->company) ? mb_substr((string) $participant->company, 0, 150) : null,
                'need' => !empty($participant->notes) ? $participant->notes : ('Absensi Event: ' . $eventName),
                'source_id' => $crmSourceId,
                'event_id' => $crmEventId,
                'status' => 'Follow Up',
                'entry_date' => $entryDate,
                'next_follow_up_at' => now()->toDateString(),
                'order_count' => 0,
                'is_finished' => false,
                'is_invalid' => false,
                'created_at' => $participant->created_at ?? now(),
                'updated_at' => now(),
            ]);
            $inserted++;
        }

        $this->info("Selesai: {$inserted} lead baru ditambahkan, {$updated} lead diperbarui, {$skipped} dilewati.");
        return self::SUCCESS;
    }
}
