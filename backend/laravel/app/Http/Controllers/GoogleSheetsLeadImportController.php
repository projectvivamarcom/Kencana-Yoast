<?php

namespace App\Http\Controllers;

use App\Models\MetaLeadIntegrationLog;
use App\Services\LeadIngestionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class GoogleSheetsLeadImportController extends Controller
{
    /**
     * POST /api/leads/import-sheet
     * Fallback endpoint for Google Apps Script to push Meta Leads from Google Sheets.
     */
    public function import(Request $request, LeadIngestionService $ingestionService): JsonResponse
    {
        if (!config('services.leads_sheet_import.enabled', false)) {
            return response()->json([
                'status' => 'disabled',
                'message' => 'Google Sheets lead import is currently disabled.',
            ], 503);
        }

        $expectedKey = (string) config('services.leads_sheet_import.api_key', '');
        $bearer = (string) $request->bearerToken();

        if ($expectedKey === '' || $bearer === '' || !hash_equals($expectedKey, $bearer)) {
            return response()->json([
                'status' => 'unauthorized',
                'message' => 'Invalid or missing Bearer token.',
            ], 401);
        }

        $validated = $request->validate([
            'leadgen_id' => ['nullable', 'string', 'max:100'],
            'page_id' => ['nullable', 'string', 'max:64'],
            'form_id' => ['nullable', 'string', 'max:64'],
            'ad_id' => ['nullable', 'string', 'max:64'],
            'full_name' => ['required', 'string', 'max:150'],
            'phone_number' => ['nullable', 'string', 'max:50'],
            'email' => ['nullable', 'email', 'max:150'],
            'city' => ['nullable', 'string', 'max:120'],
            'company_name' => ['nullable', 'string', 'max:180'],
            'source_name' => ['nullable', 'string', 'max:100'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'created_time' => ['nullable', 'string', 'max:64'],
            'raw_payload' => ['nullable', 'array'],
        ]);

        $log = MetaLeadIntegrationLog::create([
            'integration_source' => MetaLeadIntegrationLog::SOURCE_GOOGLE_SHEETS,
            'event_type' => 'sheet_row',
            'external_lead_id' => $validated['leadgen_id'] ?? null,
            'page_id' => $validated['page_id'] ?? config('services.meta_leads.page_id'),
            'form_id' => $validated['form_id'] ?? null,
            'ad_id' => $validated['ad_id'] ?? null,
            'processing_status' => MetaLeadIntegrationLog::STATUS_RECEIVED,
            'received_at' => now(),
        ]);

        $result = $ingestionService->ingest([
            'leadgen_id' => $validated['leadgen_id'] ?? null,
            'page_id' => $validated['page_id'] ?? config('services.meta_leads.page_id'),
            'form_id' => $validated['form_id'] ?? null,
            'ad_id' => $validated['ad_id'] ?? null,
            'name' => $validated['full_name'],
            'phone' => $validated['phone_number'] ?? null,
            'email' => $validated['email'] ?? null,
            'city' => $validated['city'] ?? null,
            'need' => $validated['company_name'] ?? null,
            'source_name' => $validated['source_name'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'integration_source' => MetaLeadIntegrationLog::SOURCE_GOOGLE_SHEETS,
            'external_created_at' => $validated['created_time'] ?? null,
            'raw_payload' => $validated['raw_payload'] ?? $validated,
        ]);

        $statusCode = $result['status'] === 'created' ? 201 : 200;
        $log->update([
            'processing_status' => $result['status'] === 'duplicate'
                ? MetaLeadIntegrationLog::STATUS_DUPLICATE
                : MetaLeadIntegrationLog::STATUS_SUCCESS,
            'http_response_code' => $statusCode,
            'processed_at' => now(),
        ]);

        return response()->json([
            'status' => $result['status'],
            'lead_id' => $result['lead_id'],
            'lead_code' => $result['lead_code'],
            'reconciled' => $result['reconciled'],
        ], $statusCode);
    }
}
