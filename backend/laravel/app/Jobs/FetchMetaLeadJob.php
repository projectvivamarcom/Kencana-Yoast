<?php

namespace App\Jobs;

use App\Models\MetaLeadIntegrationLog;
use App\Services\LeadIngestionService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class FetchMetaLeadJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 5;
    public int $timeout = 30;

    /**
     * Exponential backoff in seconds.
     *
     * @return array<int, int>
     */
    public function backoff(): array
    {
        return [10, 30, 60, 180, 300];
    }

    public function __construct(
        public readonly string $leadgenId,
        public readonly ?string $pageId = null,
        public readonly ?string $formId = null,
        public readonly ?string $adId = null,
        public readonly ?int $createdTime = null,
        public readonly ?int $logId = null
    ) {}

    public function handle(LeadIngestionService $ingestionService): void
    {
        $log = $this->logId ? MetaLeadIntegrationLog::find($this->logId) : null;
        if ($log) {
            $log->update([
                'processing_status' => MetaLeadIntegrationLog::STATUS_PROCESSING,
                'retry_count' => max(0, $this->attempts() - 1),
            ]);
        }

        $accessToken = config('services.meta_leads.page_access_token');
        if (empty($accessToken)) {
            $this->markPermanentFailure($log, 'META_PAGE_ACCESS_TOKEN is not configured.', 500);
            $this->fail(new \RuntimeException('META_PAGE_ACCESS_TOKEN is not configured.'));
            return;
        }

        $version = config('services.meta_leads.graph_api_version', 'v21.0');
        $timeout = (int) config('services.meta_leads.graph_api_timeout', 15);
        $url = "https://graph.facebook.com/{$version}/{$this->leadgenId}";

        try {
            $response = Http::timeout($timeout)
                ->acceptJson()
                ->get($url, [
                    'access_token' => $accessToken,
                    'fields' => 'id,created_time,form_id,ad_id,field_data',
                ]);
        } catch (ConnectionException $e) {
            $this->markTransientFailure($log, 'Graph API connection timeout/error.', 504);
            throw $e;
        }

        $status = $response->status();
        if ($response->failed()) {
            $errorPayload = $response->json('error', []);
            $errorCode = $errorPayload['code'] ?? null;
            $errorMsg = $this->sanitizeErrorMessage((string) ($errorPayload['message'] ?? $response->body()));

            // Rate limit (429 or Meta error codes 4, 17, 32, 613) or 5xx => transient, retry
            if ($status === 429 || $status >= 500 || in_array($errorCode, [4, 17, 32, 613], true)) {
                $this->markTransientFailure($log, "Transient Graph API error ({$status}): {$errorMsg}", $status);
                throw new \RuntimeException("Transient Graph API error ({$status}): {$errorMsg}");
            }

            // Auth/permission/invalid ID (400, 401, 403, 404, OAuthException 190/10/200) => permanent
            $this->markPermanentFailure($log, "Permanent Graph API error ({$status}): {$errorMsg}", $status);
            $this->fail(new \RuntimeException("Permanent Graph API error ({$status}): {$errorMsg}"));
            return;
        }

        $payload = $response->json();
        $mapped = $this->mapGraphPayload($payload);

        $result = $ingestionService->ingest($mapped);

        if ($log) {
            $log->update([
                'processing_status' => $result['status'] === 'duplicate'
                    ? MetaLeadIntegrationLog::STATUS_DUPLICATE
                    : MetaLeadIntegrationLog::STATUS_SUCCESS,
                'http_response_code' => 200,
                'error_message' => null,
                'processed_at' => now(),
            ]);
        }
    }

    public function failed(Throwable $exception): void
    {
        $log = $this->logId ? MetaLeadIntegrationLog::find($this->logId) : null;
        if ($log && !in_array($log->processing_status, [
            MetaLeadIntegrationLog::STATUS_SUCCESS,
            MetaLeadIntegrationLog::STATUS_DUPLICATE,
        ], true)) {
            $log->update([
                'processing_status' => MetaLeadIntegrationLog::STATUS_FAILED,
                'error_message' => $this->sanitizeErrorMessage($exception->getMessage()),
                'processed_at' => now(),
            ]);
        }

        Log::error('FetchMetaLeadJob failed permanently', [
            'leadgen_id' => $this->leadgenId,
            'log_id' => $this->logId,
            'error' => $this->sanitizeErrorMessage($exception->getMessage()),
        ]);
    }

    private function mapGraphPayload(array $payload): array
    {
        $fields = [];
        $customNotes = [];

        foreach (($payload['field_data'] ?? []) as $item) {
            $key = strtolower(trim((string) ($item['name'] ?? '')));
            $values = $item['values'] ?? [];
            $value = is_array($values) ? trim((string) ($values[0] ?? '')) : trim((string) $values);

            if ($key === '' || $value === '') {
                continue;
            }

            $fields[$key] = $value;

            if (!in_array($key, ['full_name', 'first_name', 'last_name', 'email', 'phone_number', 'city', 'company_name'], true)) {
                $customNotes[] = "{$key}: {$value}";
            }
        }

        $fullName = $fields['full_name']
            ?? trim(($fields['first_name'] ?? '') . ' ' . ($fields['last_name'] ?? ''));

        if ($fullName === '') {
            $fullName = 'Meta Lead #' . $this->leadgenId;
        }

        $need = $fields['company_name'] ?? null;
        $notes = !empty($customNotes) ? implode(' | ', $customNotes) : null;

        return [
            'leadgen_id' => (string) ($payload['id'] ?? $this->leadgenId),
            'page_id' => $this->pageId,
            'form_id' => (string) ($payload['form_id'] ?? $this->formId ?? ''),
            'ad_id' => (string) ($payload['ad_id'] ?? $this->adId ?? ''),
            'name' => $fullName,
            'phone' => $fields['phone_number'] ?? null,
            'email' => $fields['email'] ?? null,
            'city' => $fields['city'] ?? null,
            'need' => $need,
            'notes' => $notes,
            'integration_source' => MetaLeadIntegrationLog::SOURCE_META_WEBHOOK,
            'external_created_at' => $payload['created_time'] ?? $this->createdTime,
            'raw_payload' => $payload,
        ];
    }

    private function markTransientFailure(?MetaLeadIntegrationLog $log, string $message, int $code): void
    {
        if ($log) {
            $log->update([
                'processing_status' => MetaLeadIntegrationLog::STATUS_PENDING_RETRY,
                'http_response_code' => $code,
                'error_message' => $this->sanitizeErrorMessage($message),
            ]);
        }
    }

    private function markPermanentFailure(?MetaLeadIntegrationLog $log, string $message, int $code): void
    {
        if ($log) {
            $log->update([
                'processing_status' => MetaLeadIntegrationLog::STATUS_REQUIRES_REVIEW,
                'http_response_code' => $code,
                'error_message' => $this->sanitizeErrorMessage($message),
                'processed_at' => now(),
            ]);
        }
    }

    private function sanitizeErrorMessage(string $message): string
    {
        $sanitized = preg_replace('/access_token=[^&\s]+/i', 'access_token=[REDACTED]', $message);
        return mb_substr((string) $sanitized, 0, 500);
    }
}
