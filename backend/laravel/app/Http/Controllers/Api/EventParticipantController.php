<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\EventParticipant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\StreamedResponse;

class EventParticipantController extends Controller
{
    public function index(Request $request, int $eventId): JsonResponse
    {
        $event = Event::findOrFail($eventId);

        $query = EventParticipant::where('event_id', $event->id);

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhere('company', 'like', "%{$search}%")
                    ->orWhere('qr_token', 'like', "%{$search}%");
            });
        }

        $status = $request->query('status', 'all');
        if ($status === 'checked_in') {
            $query->whereNotNull('checked_in_at');
        } elseif ($status === 'pending') {
            $query->whereNull('checked_in_at');
        }

        $participants = $query->orderByDesc('checked_in_at')
            ->orderBy('name')
            ->get();

        $total = EventParticipant::where('event_id', $event->id)->count();
        $checkedIn = EventParticipant::where('event_id', $event->id)->whereNotNull('checked_in_at')->count();

        return response()->json([
            'status' => 'success',
            'data' => [
                'participants' => $participants,
                'summary' => [
                    'total' => $total,
                    'checked_in' => $checkedIn,
                    'pending' => max(0, $total - $checkedIn),
                    'target_participants' => $event->target_participants ?? 0,
                ],
            ],
        ]);
    }

    public function store(Request $request, int $eventId): JsonResponse
    {
        $event = Event::findOrFail($eventId);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'company' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $participant = EventParticipant::create([
            'event_id' => $event->id,
            ...$validated,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Peserta berhasil ditambahkan.',
            'data' => $participant,
        ], 201);
    }

    public function bulkStore(Request $request, int $eventId): JsonResponse
    {
        $event = Event::findOrFail($eventId);

        $validated = $request->validate([
            'participants' => ['required', 'array', 'min:1', 'max:500'],
            'participants.*.name' => ['required', 'string', 'max:255'],
            'participants.*.email' => ['nullable', 'email', 'max:255'],
            'participants.*.phone' => ['nullable', 'string', 'max:50'],
            'participants.*.company' => ['nullable', 'string', 'max:255'],
            'participants.*.notes' => ['nullable', 'string', 'max:500'],
        ]);

        $created = DB::transaction(function () use ($event, $validated) {
            $items = [];
            foreach ($validated['participants'] as $row) {
                $items[] = EventParticipant::create([
                    'event_id' => $event->id,
                    'name' => $row['name'],
                    'email' => $row['email'] ?? null,
                    'phone' => $row['phone'] ?? null,
                    'company' => $row['company'] ?? null,
                    'notes' => $row['notes'] ?? null,
                ]);
            }
            return $items;
        });

        return response()->json([
            'status' => 'success',
            'message' => count($created) . ' peserta berhasil diimpor.',
            'data' => $created,
        ], 201);
    }

    public function checkIn(Request $request, int $eventId): JsonResponse
    {
        $event = Event::findOrFail($eventId);

        $validated = $request->validate([
            'qr_token' => ['nullable', 'string'],
            'participant_id' => ['nullable', 'integer'],
        ]);

        if (empty($validated['qr_token']) && empty($validated['participant_id'])) {
            return response()->json([
                'status' => 'error',
                'message' => 'qr_token atau participant_id wajib diisi.',
            ], 422);
        }

        $query = EventParticipant::where('event_id', $event->id);
        if (!empty($validated['qr_token'])) {
            $query->where('qr_token', trim($validated['qr_token']));
        } else {
            $query->where('id', $validated['participant_id']);
        }

        $participant = $query->first();

        if (!$participant) {
            return response()->json([
                'status' => 'error',
                'message' => 'Peserta tidak ditemukan untuk event ini.',
            ], 404);
        }

        if ($participant->checked_in_at !== null) {
            return response()->json([
                'status' => 'success',
                'already_checked_in' => true,
                'message' => "{$participant->name} sudah melakukan check-in sebelumnya.",
                'data' => $participant,
            ]);
        }

        $participant->update([
            'checked_in_at' => now(),
            'checked_in_by' => $request->user()?->id,
        ]);

        return response()->json([
            'status' => 'success',
            'already_checked_in' => false,
            'message' => "Check-in berhasil untuk {$participant->name}.",
            'data' => $participant->fresh(),
        ]);
    }

    public function undoCheckIn(int $eventId, int $participantId): JsonResponse
    {
        $participant = EventParticipant::where('event_id', $eventId)
            ->where('id', $participantId)
            ->firstOrFail();

        $participant->update([
            'checked_in_at' => null,
            'checked_in_by' => null,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => "Check-in {$participant->name} dibatalkan.",
            'data' => $participant->fresh(),
        ]);
    }

    public function destroy(int $eventId, int $participantId): JsonResponse
    {
        $participant = EventParticipant::where('event_id', $eventId)
            ->where('id', $participantId)
            ->firstOrFail();

        $participant->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Peserta berhasil dihapus.',
        ]);
    }

    public function export(int $eventId): StreamedResponse
    {
        $event = Event::findOrFail($eventId);
        $participants = EventParticipant::where('event_id', $event->id)
            ->orderBy('name')
            ->get();

        $filename = 'absensi-' . ($event->slug ?: $event->id) . '-' . now()->format('Ymd-His') . '.xls';

        return response()->streamDownload(function () use ($event, $participants) {
            echo "\xEF\xBB\xBF";
            echo '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">';
            echo '<head><meta charset="UTF-8"><style>';
            echo 'table { border-collapse: collapse; font-family: Calibri, Arial, sans-serif; font-size: 11pt; }';
            echo 'th, td { border: 1px solid #cbd5e1; padding: 6px 10px; text-align: left; vertical-align: middle; }';
            echo 'th { background-color: #1e293b; color: #ffffff; font-weight: bold; }';
            echo '.title { font-size: 13pt; font-weight: bold; border: none; padding: 4px 0; }';
            echo '.center { text-align: center; }';
            echo '.text { mso-number-format:"\@"; }';
            echo '</style></head><body>';
            echo '<table>';
            echo '<tr><td colspan="8" class="title">Rekap Absensi Event: ' . e($event->name ?? ('Event #' . $event->id)) . '</td></tr>';
            echo '<tr><td colspan="8" style="border:none; padding-bottom:8px;">Diekspor pada: ' . now()->format('d/m/Y H:i') . '</td></tr>';
            echo '<thead><tr>';
            echo '<th style="width:45px;" class="center">No</th>';
            echo '<th style="width:200px;">Nama</th>';
            echo '<th style="width:140px;">No. HP</th>';
            echo '<th style="width:200px;">Perusahaan/Instansi</th>';
            echo '<th style="width:260px;">QR Token</th>';
            echo '<th style="width:110px;" class="center">Status</th>';
            echo '<th style="width:160px;" class="center">Waktu Check-in</th>';
            echo '<th style="width:220px;">Catatan</th>';
            echo '</tr></thead><tbody>';

            foreach ($participants as $index => $p) {
                $status = $p->checked_in_at ? 'Hadir' : 'Belum Hadir';
                $checkedIn = $p->checked_in_at ? $p->checked_in_at->format('d/m/Y H:i:s') : '-';
                echo '<tr>';
                echo '<td class="center">' . ($index + 1) . '</td>';
                echo '<td>' . e($p->name) . '</td>';
                echo '<td class="text">' . e($p->phone ?: '-') . '</td>';
                echo '<td>' . e($p->company ?: '-') . '</td>';
                echo '<td class="text">' . e($p->qr_token) . '</td>';
                echo '<td class="center">' . $status . '</td>';
                echo '<td class="center">' . $checkedIn . '</td>';
                echo '<td>' . e($p->notes ?: '-') . '</td>';
                echo '</tr>';
            }

            echo '</tbody></table></body></html>';
        }, $filename, [
            'Content-Type' => 'application/vnd.ms-excel; charset=UTF-8',
        ]);
    }

    public function publicShow(string $identifier): JsonResponse
    {
        $event = Event::where('slug', $identifier)
            ->when(is_numeric($identifier), fn ($q) => $q->orWhere('id', (int) $identifier))
            ->firstOrFail();

        return response()->json([
            'status' => 'success',
            'data' => [
                'id' => $event->id,
                'name' => $event->name,
                'slug' => $event->slug,
                'event_date' => $event->event_date,
                'location' => $event->location,
            ],
        ]);
    }

    public function publicCheckIn(Request $request, string $identifier): JsonResponse
    {
        $event = Event::where('slug', $identifier)
            ->when(is_numeric($identifier), fn ($q) => $q->orWhere('id', (int) $identifier))
            ->firstOrFail();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'phone' => ['required', 'string', 'max:50'],
            'email' => ['nullable', 'email', 'max:255'],
            'company' => ['nullable', 'string', 'max:255'],
            'notes' => ['nullable', 'string', 'max:500'],
        ]);

        $participant = EventParticipant::create([
            'event_id' => $event->id,
            'name' => $validated['name'],
            'phone' => $validated['phone'] ?? null,
            'email' => $validated['email'] ?? null,
            'company' => $validated['company'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'checked_in_at' => now(),
        ]);

        $this->syncParticipantToCrmLead($event, $participant);

        return response()->json([
            'status' => 'success',
            'message' => "Selamat datang, {$participant->name}! Kehadiran Anda telah tercatat.",
            'data' => $participant,
        ], 201);
    }

    /**
     * Sinkronkan peserta absensi event ke tabel crm_leads & crm_events
     * agar langsung masuk antrean telemarketing dan dashboard Event.
     */
    private function syncParticipantToCrmLead(Event $event, EventParticipant $participant): void
    {
        try {
            $db = \Illuminate\Support\Facades\DB::class;
            $normalized = preg_replace('/\D+/', '', (string) $participant->phone);
            if ($normalized === '') {
                return;
            }
            if (str_starts_with($normalized, '0')) {
                $normalized = '62' . substr($normalized, 1);
            }

            $eventName = trim((string) ($event->title ?? $event->name ?? ('Event #' . $event->id)));
            $crmEvent = $db::table('crm_events')->where('name', $eventName)->first();
            $crmEventId = $crmEvent
                ? (int) $crmEvent->id
                : (int) $db::table('crm_events')->insertGetId([
                    'name' => $eventName,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

            $crmSource = $db::table('crm_sources')->where('name', 'Event')->first();
            $crmSourceId = $crmSource
                ? (int) $crmSource->id
                : (int) $db::table('crm_sources')->insertGetId([
                    'name' => 'Event',
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);

            $existingLead = $db::table('crm_leads')->where('phone_normalized', $normalized)->first();
            if ($existingLead) {
                $updates = ['updated_at' => now()];
                if (empty($existingLead->event_id)) {
                    $updates['event_id'] = $crmEventId;
                }
                if (empty($existingLead->source_id)) {
                    $updates['source_id'] = $crmSourceId;
                }
                $db::table('crm_leads')->where('id', $existingLead->id)->update($updates);
                return;
            }

            $nextId = ((int) $db::table('crm_leads')->max('id')) + 1;
            $db::table('crm_leads')->insert([
                'lead_code' => 'LEAD-' . str_pad((string) $nextId, 6, '0', STR_PAD_LEFT),
                'phone_normalized' => $normalized,
                'name' => mb_substr((string) $participant->name, 0, 150),
                'location' => !empty($participant->company) ? mb_substr((string) $participant->company, 0, 150) : null,
                'need' => !empty($participant->notes) ? $participant->notes : ('Absensi Event: ' . $eventName),
                'source_id' => $crmSourceId,
                'event_id' => $crmEventId,
                'status' => 'Follow Up',
                'entry_date' => now()->toDateString(),
                'next_follow_up_at' => now()->toDateString(),
                'order_count' => 0,
                'is_finished' => false,
                'is_invalid' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('Failed syncing event participant to CRM lead: ' . $e->getMessage());
        }
    }
}
