<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EventDirectorDecisionController extends Controller
{
    /**
     * Record Director Decision (Keputusan & Catatan Direksi).
     */
    public function decision(Request $request, $eventId): JsonResponse
    {
        $event = Event::findOrFail($eventId);

        $validated = $request->validate([
            'director_decision' => ['required', 'string', 'max:255'],
            'director_note' => ['nullable', 'string', 'max:2000'],
        ]);

        $event->update([
            'director_decision' => $validated['director_decision'],
            'director_note' => $validated['director_note'] ?? null,
            'decision_stale_flag' => false,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => "Keputusan Direksi untuk event [{$event->code}] berhasil dicatat.",
            'data' => [
                'director_decision' => $event->director_decision,
                'director_note' => $event->director_note,
            ],
        ]);
    }
}
