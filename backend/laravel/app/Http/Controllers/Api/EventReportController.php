<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\EventReport;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class EventReportController extends Controller
{
    /**
     * Submit or update post-event report (Tahap 2: Laporan Setelah Event).
     */
    public function storeOrUpdate(Request $request, $eventId): JsonResponse
    {
        $event = Event::findOrFail($eventId);

        $validated = $request->validate([
            'actual_participants' => ['required', 'integer', 'min:0'],
            'valid_leads' => ['required', 'integer', 'min:0'],
            'actual_team_cost' => ['required', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string'],
            'attendance_doc' => ['nullable', 'file', 'mimes:pdf,jpg,png,webp,xlsx,csv', 'max:10240'],
            'documentation_doc' => ['nullable', 'file', 'mimes:pdf,jpg,png,webp,zip', 'max:15360'],
        ]);

        $attendancePath = $event->report?->attendance_doc_path;
        if ($request->hasFile('attendance_doc')) {
            if ($attendancePath && Storage::disk('public')->exists($attendancePath)) {
                Storage::disk('public')->delete($attendancePath);
            }
            $attendancePath = $request->file('attendance_doc')->store('events/attendance', 'public');
        }

        $documentationPath = $event->report?->documentation_doc_path;
        if ($request->hasFile('documentation_doc')) {
            if ($documentationPath && Storage::disk('public')->exists($documentationPath)) {
                Storage::disk('public')->delete($documentationPath);
            }
            $documentationPath = $request->file('documentation_doc')->store('events/documentation', 'public');
        }

        $report = EventReport::updateOrCreate(
            ['event_id' => $event->id],
            [
                'actual_participants' => $validated['actual_participants'],
                'valid_leads' => $validated['valid_leads'],
                'actual_team_cost' => $validated['actual_team_cost'],
                'attendance_doc_path' => $attendancePath,
                'documentation_doc_path' => $documentationPath,
                'notes' => $validated['notes'] ?? null,
            ]
        );

        // Jika event dimodifikasi setelah diverifikasi, kembalikan status ke belum diperiksa
        $event->resetVerificationIfModifiedAfterVerification();

        return response()->json([
            'status' => 'success',
            'message' => "Laporan pasca-event [{$event->code}] berhasil disimpan.",
            'data' => $report,
        ]);
    }
}
