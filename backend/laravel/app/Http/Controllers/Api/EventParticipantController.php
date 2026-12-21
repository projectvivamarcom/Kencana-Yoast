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

        $filename = 'absensi-' . ($event->slug ?: $event->id) . '-' . now()->format('Ymd-His') . '.csv';

        return response()->streamDownload(function () use ($participants) {
            $handle = fopen('php://output', 'w');
            fputcsv($handle, ['ID', 'Nama', 'Email', 'No. HP', 'Perusahaan/Instansi', 'QR Token', 'Status', 'Waktu Check-in', 'Catatan']);

            foreach ($participants as $p) {
                fputcsv($handle, [
                    $p->id,
                    $p->name,
                    $p->email ?? '',
                    $p->phone ?? '',
                    $p->company ?? '',
                    $p->qr_token,
                    $p->checked_in_at ? 'Hadir' : 'Belum Hadir',
                    $p->checked_in_at ? $p->checked_in_at->format('Y-m-d H:i:s') : '',
                    $p->notes ?? '',
                ]);
            }

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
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

        return response()->json([
            'status' => 'success',
            'message' => "Selamat datang, {$participant->name}! Kehadiran Anda telah tercatat.",
            'data' => $participant,
        ], 201);
    }
}
