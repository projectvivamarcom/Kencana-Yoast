<?php

namespace App\Http\Controllers\Api;

use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use App\Models\Event;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EventVerificationController extends Controller
{
    /**
     * Update marketing verification status (Verifikasi Marketing).
     */
    public function verify(Request $request, $eventId): JsonResponse
    {
        $event = Event::findOrFail($eventId);

        $validated = $request->validate([
            'verification_status' => ['required', 'string', 'in:terverifikasi,perlu_koreksi,belum_diperiksa'],
            'verification_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $event->update([
            'verification_status' => $validated['verification_status'],
            'verification_note' => $validated['verification_note'] ?? null,
            'decision_stale_flag' => false,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => "Status verifikasi event [{$event->code}] diperbarui menjadi: " . $event->verification_status->label(),
            'data' => [
                'verification_status' => $event->verification_status->value,
                'verification_status_label' => $event->verification_status->label(),
                'verification_note' => $event->verification_note,
            ],
        ]);
    }
}
