<?php

namespace App\Http\Controllers\Api;

use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Services\EventBudgetSync;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class EventVerificationController extends Controller
{
    /**
     * Update marketing verification status (Verifikasi Marketing).
     */
    public function verify(Request $request, $eventId): JsonResponse
    {
        $event = Event::findOrFail($eventId);

        $validated = $request->validate([
            'verification_status' => ['required', 'string', 'in:terverifikasi,perlu_koreksi,belum_diperiksa,approved,rejected,pending,Draft,Submitted,Review,Approved,Revision Required,Rejected,Preparation,Ready,In Progress,Completed,Evaluation,Closed,Cancelled'],
            'verification_note' => ['nullable', 'string', 'max:1000'],
        ]);

        $statusMap = [
            'approved' => 'terverifikasi',
            'rejected' => 'perlu_koreksi',
            'pending' => 'belum_diperiksa',
            'Approved' => 'terverifikasi',
            'Preparation' => 'terverifikasi',
            'Ready' => 'terverifikasi',
            'In Progress' => 'terverifikasi',
            'Completed' => 'terverifikasi',
            'Evaluation' => 'terverifikasi',
            'Closed' => 'terverifikasi',
            'Revision Required' => 'perlu_koreksi',
            'Rejected' => 'perlu_koreksi',
            'Cancelled' => 'perlu_koreksi',
            'Draft' => 'belum_diperiksa',
            'Submitted' => 'belum_diperiksa',
            'Review' => 'belum_diperiksa',
        ];
        $mappedStatus = $statusMap[$validated['verification_status']] ?? $validated['verification_status'];

        try {
            DB::transaction(function () use ($event, $mappedStatus, $validated, $request) {
                $update = [
                    'verification_status' => $mappedStatus,
                    'verification_note' => $validated['verification_note'] ?? null,
                    'director_decision' => $validated['verification_status'],
                    'decision_stale_flag' => false,
                ];

                // Jika di-Approve tanpa nominal disetujui, default-nya sama dengan nominal pengajuan.
                if ($validated['verification_status'] === 'Approved' && (float) $event->team_budget <= 0) {
                    $update['team_budget'] = (float) $event->proposal_cost;
                }

                $event->update($update);
                EventBudgetSync::sync($event->fresh('branch'), $request->user());
            });
        } catch (\DomainException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        $event->refresh();

        return response()->json([
            'status' => 'success',
            'message' => "Status verifikasi event [{$event->code}] diperbarui menjadi: " . $event->verification_status->label(),
            'data' => [
                'verification_status' => $event->verification_status->value,
                'verification_status_label' => $event->verification_status->label(),
                'verification_note' => $event->verification_note,
                'team_budget' => (float) $event->team_budget,
            ],
        ]);
    }
}
