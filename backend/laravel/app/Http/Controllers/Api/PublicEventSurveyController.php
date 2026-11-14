<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\Respondent;
use App\Models\SurveyResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PublicEventSurveyController extends Controller
{
    /**
     * Get event summary for public survey page.
     */
    public function show(string $token): JsonResponse
    {
        $event = Event::where('survey_token', $token)->first();

        if (!$event) {
            return response()->json([
                'status' => 'error',
                'message' => 'Tautan survei tidak valid atau telah kedaluwarsa.',
            ], 404);
        }

        return response()->json([
            'status' => 'success',
            'data' => [
                'token' => $token,
                'code' => $event->code,
                'name' => $event->name,
                'type_label' => $event->type->label(),
                'event_date_formatted' => $event->event_date->format('d/m/Y'),
                'location' => $event->location,
            ],
        ]);
    }

    /**
     * Submit public attendee survey response.
     */
    public function store(Request $request, string $token): JsonResponse
    {
        $event = Event::where('survey_token', $token)->first();

        if (!$event) {
            return response()->json([
                'status' => 'error',
                'message' => 'Tautan survei tidak valid atau event tidak ditemukan.',
            ], 404);
        }

        $validated = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'name' => ['nullable', 'string', 'max:255'],
            'organization' => ['required', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'unaided_brand_recall' => ['nullable', 'string', 'max:255'],
            'audience_relevance' => ['required', 'boolean'],
            'is_customer_or_partner' => ['required', 'boolean'],
            'relationship_score' => ['required', 'integer', 'between:1,5'],
            'awareness_before' => ['required', 'integer', 'between:1,5'],
            'awareness_after' => ['required', 'integer', 'between:1,5'],
        ]);

        $email = strtolower(trim($validated['email']));

        // 1. Save or update respondent identity in isolated table
        Respondent::updateOrCreate(
            ['email' => $email],
            [
                'name' => $validated['name'] ?? null,
                'organization' => $validated['organization'],
                'phone' => $validated['phone'] ?? null,
            ]
        );

        // 2. Hash email for survey deduplication (PDF Manual Rule)
        $emailHash = SurveyResponse::hashEmail($email);

        $alreadyCounted = SurveyResponse::where('event_id', $event->id)
            ->where('email_hash', $emailHash)
            ->where('counted', true)
            ->exists();

        $counted = !$alreadyCounted;

        // 3. Anomaly detection: rapid submission within 15 seconds
        $anomalyFlags = null;
        $recentSubmission = SurveyResponse::where('event_id', $event->id)
            ->where('email_hash', $emailHash)
            ->where('submitted_at', '>=', now()->subSeconds(15))
            ->exists();

        if ($recentSubmission) {
            $anomalyFlags = [
                'rapid_submission' => true,
                'note' => 'Pengisian berulang dalam jeda waktu sangat singkat',
            ];
        }

        // Check brand recall text (INSTRUMEN RECALL_V2)
        $recallText = $validated['unaided_brand_recall'] ?? '';
        $isKencana = (bool) preg_match('/\b(kencana|kencana\s*truss|pt\s*kencana)\b/i', $recallText);

        // 4. Save response (anonymized answers)
        $surveyResponse = SurveyResponse::create([
            'event_id' => $event->id,
            'email_hash' => $emailHash,
            'counted' => $counted,
            'answers' => [
                'unaided_brand_recall' => $recallText,
                'brand_recalled_kencana' => $isKencana,
                'audience_relevance' => (bool) $validated['audience_relevance'],
                'is_customer_or_partner' => (bool) $validated['is_customer_or_partner'],
                'relationship_score' => (int) $validated['relationship_score'],
                'awareness_before' => (int) $validated['awareness_before'],
                'awareness_after' => (int) $validated['awareness_after'],
                'awareness_uplift' => (int) $validated['awareness_after'] - (int) $validated['awareness_before'],
            ],
            'anomaly_flags' => $anomalyFlags,
            'submitted_at' => now(),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Terima kasih telah mengisi survei evaluasi event Kencana!',
            'data' => [
                'event_name' => $event->name,
                'counted' => $counted,
            ],
        ], 201);
    }
}
