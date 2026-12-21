<?php

namespace App\Http\Controllers;

use App\Jobs\FetchMetaLeadJob;
use App\Models\MetaLeadIntegrationLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;
use Throwable;

class MetaLeadWebhookController extends Controller
{
    /**
     * GET /webhooks/meta-leads
     * Meta Webhook subscription verification.
     */
    public function verify(Request $request): Response
    {
        $mode = $request->query('hub_mode') ?? $request->query('hub.mode');
        $token = $request->query('hub_verify_token') ?? $request->query('hub.verify_token');
        $challenge = $request->query('hub_challenge') ?? $request->query('hub.challenge');

        $expectedToken = (string) config('services.meta_leads.verify_token', '');

        if (
            $mode === 'subscribe'
            && $expectedToken !== ''
            && is_string($token)
            && hash_equals($expectedToken, $token)
        ) {
            return response((string) $challenge, 200)
                ->header('Content-Type', 'text/plain');
        }

        return response('Forbidden', 403)
            ->header('Content-Type', 'text/plain');
    }

    /**
     * POST /webhooks/meta-leads
     * Receive Meta Leadgen webhook events, verify HMAC-SHA256 signature, and dispatch async job.
     */
    public function handle(Request $request): JsonResponse
    {
        if (!config('services.meta_leads.webhook_enabled', false)) {
            return response()->json(['error' => 'Meta webhook is disabled'], 503);
        }

        $appSecret = (string) config('services.meta_leads.app_secret', '');
        $signatureHeader = (string) $request->header('X-Hub-Signature-256', '');

        if ($appSecret === '' || !$this->isValidSignature($request->getContent(), $signatureHeader, $appSecret)) {
            return response()->json(['error' => 'Invalid signature'], 403);
        }

        $payload = $request->json()->all();
        if (($payload['object'] ?? null) !== 'page' || !is_array($payload['entry'] ?? null)) {
            return response()->json(['status' => 'ignored'], 200);
        }

        $allowedPageId = (string) config('services.meta_leads.page_id', '');
        $dispatched = 0;

        foreach ($payload['entry'] as $entry) {
            $entryPageId = (string) ($entry['id'] ?? '');
            if ($allowedPageId !== '' && $entryPageId !== '' && $entryPageId !== $allowedPageId) {
                continue;
            }

            foreach (($entry['changes'] ?? []) as $change) {
                if (($change['field'] ?? null) !== 'leadgen') {
                    continue;
                }

                $value = $change['value'] ?? [];
                $leadgenId = (string) ($value['leadgen_id'] ?? '');
                if ($leadgenId === '') {
                    continue;
                }

                $pageId = (string) ($value['page_id'] ?? $entryPageId);
                if ($allowedPageId !== '' && $pageId !== '' && $pageId !== $allowedPageId) {
                    continue;
                }

                $formId = isset($value['form_id']) ? (string) $value['form_id'] : null;
                $adId = isset($value['ad_id']) ? (string) $value['ad_id'] : null;
                $createdTime = isset($value['created_time']) ? (int) $value['created_time'] : null;

                $log = MetaLeadIntegrationLog::create([
                    'integration_source' => MetaLeadIntegrationLog::SOURCE_META_WEBHOOK,
                    'event_type' => 'leadgen',
                    'external_lead_id' => $leadgenId,
                    'page_id' => $pageId ?: null,
                    'form_id' => $formId,
                    'ad_id' => $adId,
                    'processing_status' => MetaLeadIntegrationLog::STATUS_RECEIVED,
                    'http_response_code' => 200,
                    'received_at' => now(),
                ]);

                try {
                    FetchMetaLeadJob::dispatch(
                        leadgenId: $leadgenId,
                        pageId: $pageId ?: null,
                        formId: $formId,
                        adId: $adId,
                        createdTime: $createdTime,
                        logId: $log->id
                    );
                    $dispatched++;
                } catch (Throwable $e) {
                    $log->update([
                        'processing_status' => MetaLeadIntegrationLog::STATUS_FAILED,
                        'http_response_code' => 500,
                        'error_message' => 'Queue dispatch failed: ' . mb_substr($e->getMessage(), 0, 300),
                        'processed_at' => now(),
                    ]);
                    Log::error('Failed to dispatch FetchMetaLeadJob', [
                        'leadgen_id' => $leadgenId,
                        'error' => $e->getMessage(),
                    ]);
                    return response()->json(['error' => 'Queue dispatch failed'], 500);
                }
            }
        }

        return response()->json([
            'status' => 'ok',
            'dispatched' => $dispatched,
        ], 200);
    }

    private function isValidSignature(string $rawBody, string $signatureHeader, string $appSecret): bool
    {
        if (!str_starts_with($signatureHeader, 'sha256=')) {
            return false;
        }
        $expected = 'sha256=' . hash_hmac('sha256', $rawBody, $appSecret);
        return hash_equals($expected, $signatureHeader);
    }
}
