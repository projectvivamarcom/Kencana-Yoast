<?php

namespace App\Http\Controllers\Api;

use App\Enums\Goal;
use App\Http\Controllers\Controller;
use App\Models\Event;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class EventMarketingLinkController extends Controller
{
    /**
     * List events for marketing links and QR table (Sheet 08 equivalent).
     */
    public function index(Request $request): JsonResponse
    {
        $query = Event::with('branch');

        if ($request->filled('search')) {
            $search = trim($request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->where('code', 'like', "%{$search}%")
                  ->orWhere('name', 'like', "%{$search}%");
            });
        }

        if ($request->filled('branch_id')) {
            $query->where('branch_id', $request->input('branch_id'));
        }

        $perPage = (int) $request->input('per_page', 15);

        $events = $query->latest('event_date')
            ->paginate($perPage)
            ->through(function (Event $event) {
                $frontendWebsiteUrl = config('app.frontend_url', 'http://localhost:3000');
                $surveyUrl = rtrim($frontendWebsiteUrl, '/') . "/event/survei/{$event->survey_token}";

                return [
                    'id' => $event->id,
                    'code' => $event->code,
                    'name' => $event->name,
                    'branch_name' => $event->branch?->name ?? '-',
                    'event_date_formatted' => $event->event_date->format('d/m/Y'),
                    'goal' => $event->goal->value,
                    'goal_label' => $event->goal->label(),
                    'survey_token' => $event->survey_token,
                    'survey_url' => $surveyUrl,
                    'responses_count' => $event->surveyResponses()->count(),
                    'counted_responses_count' => $event->surveyResponses()->where('counted', true)->count(),
                ];
            });

        return response()->json([
            'status' => 'success',
            'data' => $events,
        ]);
    }

    /**
     * Get survey responses list as JSON for Excel export & analysis.
     */
    public function getSurveyResponses($id): JsonResponse
    {
        $event = Event::with('branch')->findOrFail($id);
        $responses = $event->surveyResponses()->latest()->get();

        $data = $responses->map(function ($resp) {
            $ans = $resp->answers ?? [];
            $before = isset($ans['awareness_before']) ? (int) $ans['awareness_before'] : null;
            $after = isset($ans['awareness_after']) ? (int) $ans['awareness_after'] : null;
            $uplift = ($before !== null && $after !== null) ? ($after - $before) : null;

            return [
                'id' => $resp->id,
                'submitted_at' => $resp->created_at ? $resp->created_at->format('d/m/Y H:i:s') : '-',
                'counted' => (bool) $resp->counted,
                'status_validasi' => $resp->counted ? 'Valid (Dihitung)' : 'Duplikat / Tidak Dihitung',
                'unaided_brand_recall' => $ans['unaided_brand_recall'] ?? '-',
                'brand_recalled_kencana' => !empty($ans['brand_recalled_kencana']) ? 'Ya' : 'Tidak',
                'audience_relevance' => isset($ans['audience_relevance']) ? ($ans['audience_relevance'] ? 'Sesuai' : 'Tidak Sesuai') : '-',
                'is_customer_or_partner' => isset($ans['is_customer_or_partner']) ? ($ans['is_customer_or_partner'] ? 'Ya (Pelanggan/Mitra)' : 'Bukan') : '-',
                'relationship_score' => $ans['relationship_score'] ?? '-',
                'awareness_before' => $before ?? '-',
                'awareness_after' => $after ?? '-',
                'awareness_uplift' => $uplift !== null ? ($uplift >= 0 ? "+{$uplift}" : "{$uplift}") : '-',
                'anomaly_note' => !empty($resp->anomaly_flags['note']) ? $resp->anomaly_flags['note'] : '-',
            ];
        });

        $totalResponses = $responses->count();
        $validResponses = $responses->where('counted', true)->count();
        $targetAudienceCount = $responses->where('counted', true)->filter(function ($r) {
            return !empty($r->answers['audience_relevance']);
        })->count();
        $relevancePct = $validResponses > 0 ? round(($targetAudienceCount / $validResponses) * 100, 1) : 0;

        return response()->json([
            'status' => 'success',
            'data' => [
                'event' => [
                    'id' => $event->id,
                    'code' => $event->code,
                    'name' => $event->name,
                    'branch' => $event->branch?->name ?? '-',
                    'event_date' => $event->event_date ? $event->event_date->format('d/m/Y') : '-',
                    'goal' => $event->goal?->label() ?? '-',
                    'total_responses' => $totalResponses,
                    'valid_responses' => $validResponses,
                    'duplicate_responses' => $totalResponses - $validResponses,
                    'relevance_pct' => $relevancePct,
                ],
                'responses' => $data,
            ],
        ]);
    }

    /**
     * Export raw survey responses for market research to CSV with UTF-8 BOM.
     */
    public function exportSurveyResponses($id): StreamedResponse
    {
        $event = Event::findOrFail($id);
        $responses = $event->surveyResponses()->latest()->get();
        $filename = "respon_survei_{$event->code}_" . date('Ymd_His') . '.csv';

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
            'Pragma' => 'no-cache',
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0',
        ];

        return response()->stream(function () use ($responses, $event) {
            $handle = fopen('php://output', 'w');
            fprintf($handle, chr(0xEF).chr(0xBB).chr(0xBF));

            fputcsv($handle, [
                'ID Respon',
                'Kode Event',
                'Nama Event',
                'Waktu Submit',
                'Status Validasi (Counted)',
                'Spontaneous Brand Recall (Unaided)',
                'Relevansi Audiens (Targeted)',
                'Status Kemitraan (Customer/Partner)',
                'Skor Kemitraan (1-5)',
                'Pemahaman Sebelum Acara (1-5)',
                'Pemahaman Sesudah Acara (1-5)',
                'Uplift Pemahaman',
            ]);

            foreach ($responses as $resp) {
                $ans = $resp->answers ?? [];
                $before = isset($ans['awareness_before']) ? (int) $ans['awareness_before'] : null;
                $after = isset($ans['awareness_after']) ? (int) $ans['awareness_after'] : null;
                $uplift = ($before !== null && $after !== null) ? ($after - $before) : null;

                fputcsv($handle, [
                    $resp->id,
                    $event->code,
                    $event->name,
                    $resp->created_at->format('Y-m-d H:i:s'),
                    $resp->counted ? 'Valid (Dihitung)' : 'Duplikat / Tidak Dihitung',
                    $ans['unaided_brand_recall'] ?? '-',
                    isset($ans['audience_relevance']) ? ($ans['audience_relevance'] ? 'Sesuai' : 'Tidak') : '-',
                    isset($ans['is_customer_or_partner']) ? ($ans['is_customer_or_partner'] ? 'Ya' : 'Bukan') : '-',
                    $ans['relationship_score'] ?? '-',
                    $before ?? '-',
                    $after ?? '-',
                    $uplift !== null ? ($uplift >= 0 ? "+{$uplift}" : "{$uplift}") : '-',
                ]);
            }

            fclose($handle);
        }, 200, $headers);
    }
}
