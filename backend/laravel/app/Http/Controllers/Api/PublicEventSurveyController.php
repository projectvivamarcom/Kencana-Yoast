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
        $event = Event::where('slug', $token)->orWhere('survey_token', $token)->first();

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
                'slug' => $event->slug,
                'survey_token' => $event->survey_token,
                'survey_url' => $event->survey_url,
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
        $event = Event::where('slug', $token)->orWhere('survey_token', $token)->first();

        if (!$event) {
            return response()->json([
                'status' => 'error',
                'message' => 'Tautan survei tidak valid atau event tidak ditemukan.',
            ], 404);
        }

        $validated = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'name' => ['nullable', 'string', 'max:255'],
            'organization' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'unaided_brand_recall' => ['nullable', 'string', 'max:255'],
            'relationship_status' => ['nullable', 'string', 'max:255'],
            'occupation_category' => ['nullable', 'string', 'max:255'],
            'audience_relevance' => ['nullable', 'boolean'],
            'is_customer_or_partner' => ['nullable', 'boolean'],
            'relationship_score' => ['nullable', 'integer', 'between:1,5'],
            'awareness_before' => ['required', 'integer', 'between:1,5'],
            'awareness_after' => ['required', 'integer', 'between:1,5'],
            'most_interesting_product' => ['nullable', 'string', 'max:255'],
            'feedback' => ['nullable', 'string', 'max:1000'],
        ]);

        $email = strtolower(trim($validated['email']));
        $org = !empty($validated['organization']) ? trim($validated['organization']) : 'Pribadi/Umum';

        // 1. Save or update respondent identity in isolated table
        Respondent::updateOrCreate(
            ['email' => $email],
            [
                'name' => $validated['name'] ?? null,
                'organization' => $org,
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
        $recallText = trim($validated['unaided_brand_recall'] ?? '');
        $isKencana = (bool) preg_match('/\b(kencana|kencana\s*truss|pt\s*kencana)\b/i', $recallText);

        // Map Hubungan Kencana (Customer/partner vs Calon vs Belum)
        $relStatus = $validated['relationship_status'] ?? null;
        if ($relStatus !== null) {
            $isCustomerOrPartner = ($relStatus === 'Customer/partner saat ini');
        } else {
            $isCustomerOrPartner = (bool) ($validated['is_customer_or_partner'] ?? false);
        }

        // Map Kategori Pekerjaan / Instansi (Audience relevance)
        $occCategory = $validated['occupation_category'] ?? null;
        if ($occCategory !== null) {
            $audienceRelevance = ($occCategory !== 'Umum/lainnya');
        } else {
            $audienceRelevance = (bool) ($validated['audience_relevance'] ?? true);
        }

        // 4. Save response (anonymized answers + analytical tags)
        $surveyResponse = SurveyResponse::create([
            'event_id' => $event->id,
            'email_hash' => $emailHash,
            'counted' => $counted,
            'answers' => [
                'unaided_brand_recall' => $recallText,
                'brand_recalled_kencana' => $isKencana,
                'relationship_status' => $relStatus,
                'is_customer_or_partner' => $isCustomerOrPartner,
                'occupation_category' => $occCategory,
                'audience_relevance' => $audienceRelevance,
                'awareness_before' => (int) $validated['awareness_before'],
                'awareness_after' => (int) $validated['awareness_after'],
                'awareness_uplift' => (int) $validated['awareness_after'] - (int) $validated['awareness_before'],
                'most_interesting_product' => trim($validated['most_interesting_product'] ?? ''),
                'relationship_score' => isset($validated['relationship_score']) && $validated['relationship_score'] !== null ? (int) $validated['relationship_score'] : null,
                'feedback' => trim($validated['feedback'] ?? ''),
                'respondent_name' => $validated['name'] ?? null,
                'respondent_organization' => $org,
                'respondent_phone' => $validated['phone'] ?? null,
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
