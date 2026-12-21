<?php

namespace App\Services;

use App\Models\MetaLeadIntegrationLog;
use Carbon\Carbon;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * Shared Lead Ingestion Service for Meta Lead Ads (Webhook + Graph API)
 * and Google Sheets fallback. Enforces idempotency, deduplication, and
 * preserves existing CRM telemarketing state (PIC, status, notes, history).
 */
class LeadIngestionService
{
    public const DEFAULT_SOURCE_NAME = 'Digital Marketing';
    public const DEFAULT_STATUS = 'Follow Up';

    /**
     * Ingest a normalized lead payload into crm_leads.
     *
     * @param array $data Normalized lead fields:
     *   - leadgen_id (?string)
     *   - page_id (?string)
     *   - form_id (?string)
     *   - ad_id (?string)
     *   - name (string)
     *   - phone (?string)
     *   - email (?string)
     *   - city (?string)
     *   - need (?string)
     *   - notes (?string)
     *   - integration_source (string: 'Meta Webhook' | 'Google Sheets')
     *   - external_created_at (?string|Carbon)
     *   - raw_payload (?array)
     *   - external_hash (?string)
     * @return array{status: string, lead_id: ?int, lead_code: ?string, reconciled: bool}
     */
    public function ingest(array $data): array
    {
        $leadgenId = $this->cleanString($data['leadgen_id'] ?? null);
        $pageId = $this->cleanString($data['page_id'] ?? null);
        $formId = $this->cleanString($data['form_id'] ?? null);
        $adId = $this->cleanString($data['ad_id'] ?? null);
        $integrationSource = $this->cleanString($data['integration_source'] ?? null)
            ?? MetaLeadIntegrationLog::SOURCE_META_WEBHOOK;

        $name = $this->cleanString($data['name'] ?? null) ?? 'Meta Lead';
        $phoneRaw = $this->cleanString($data['phone'] ?? null);
        $phoneNormalized = $this->normalizePhone($phoneRaw);
        $email = $this->cleanString($data['email'] ?? null);
        $city = $this->cleanString($data['city'] ?? null);
        $need = $this->cleanString($data['need'] ?? null);
        $sourceName = $this->cleanString($data['source_name'] ?? null);
        $notes = $this->cleanString($data['notes'] ?? null);

        $externalCreatedAt = $this->parseTimestamp($data['external_created_at'] ?? null);
        $externalHash = $this->cleanString($data['external_hash'] ?? null)
            ?? $this->computeExternalHash($formId, $phoneNormalized, $email, $externalCreatedAt);

        $rawPayload = $data['raw_payload'] ?? null;
        if (is_array($rawPayload)) {
            $rawPayloadJson = json_encode($rawPayload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        } else {
            $rawPayloadJson = null;
        }

        try {
            return DB::transaction(function () use (
                $leadgenId,
                $pageId,
                $formId,
                $adId,
                $integrationSource,
                $name,
                $phoneRaw,
                $phoneNormalized,
                $email,
                $city,
                $need,
                $sourceName,
                $notes,
                $externalCreatedAt,
                $externalHash,
                $rawPayloadJson
            ) {
                // 1. Primary deduplication by leadgen_id
                if ($leadgenId !== null) {
                    $existing = DB::table('crm_leads')->where('leadgen_id', $leadgenId)->first();
                    if ($existing) {
                        return [
                            'status' => 'duplicate',
                            'lead_id' => (int) $existing->id,
                            'lead_code' => $existing->lead_code,
                            'reconciled' => false,
                        ];
                    }
                }

                // 2. Secondary deduplication by deterministic external_hash
                if ($externalHash !== null) {
                    $existingByHash = DB::table('crm_leads')->where('external_hash', $externalHash)->first();
                    if ($existingByHash) {
                        $reconciled = $this->reconcileExistingLead($existingByHash, $leadgenId, $pageId, $formId, $adId);
                        return [
                            'status' => 'duplicate',
                            'lead_id' => (int) $existingByHash->id,
                            'lead_code' => $existingByHash->lead_code,
                            'reconciled' => $reconciled,
                        ];
                    }
                }

                // 3. Respect unique phone_normalized constraint in crm_leads without overwriting CRM state
                if ($phoneNormalized !== null) {
                    $existingByPhone = DB::table('crm_leads')->where('phone_normalized', $phoneNormalized)->first();
                    if ($existingByPhone) {
                        // Safe reconciliation only if unambiguous (same form_id and missing leadgen_id)
                        $reconciled = false;
                        if (
                            $leadgenId !== null
                            && $existingByPhone->leadgen_id === null
                            && $formId !== null
                            && $existingByPhone->form_id === $formId
                        ) {
                            $reconciled = $this->reconcileExistingLead($existingByPhone, $leadgenId, $pageId, $formId, $adId);
                        }

                        return [
                            'status' => 'duplicate',
                            'lead_id' => (int) $existingByPhone->id,
                            'lead_code' => $existingByPhone->lead_code,
                            'reconciled' => $reconciled,
                        ];
                    }
                }

                // 4. Resolve Digital Marketing source_id
                $sourceId = $this->resolveDigitalMarketingSourceId($sourceName);
                $nextId = (int) (DB::table('crm_leads')->max('id') ?? 0) + 1;
                $leadCode = 'LEAD-' . str_pad((string) $nextId, 6, '0', STR_PAD_LEFT);
                $now = now();

                $leadId = DB::table('crm_leads')->insertGetId([
                    'lead_code' => $leadCode,
                    'leadgen_id' => $leadgenId,
                    'page_id' => $pageId,
                    'form_id' => $formId,
                    'ad_id' => $adId,
                    'phone_raw' => $phoneRaw,
                    'phone_normalized' => $phoneNormalized,
                    'email' => $email,
                    'name' => mb_substr($name, 0, 150),
                    'location' => $city ? mb_substr($city, 0, 150) : null,
                    'need' => $need ? mb_substr($need, 0, 255) : null,
                    'source_id' => $sourceId,
                    'integration_source' => $integrationSource,
                    'external_hash' => $externalHash,
                    'pic_id' => null,
                    'status' => self::DEFAULT_STATUS,
                    'entry_date' => $externalCreatedAt ?? $now,
                    'external_created_at' => $externalCreatedAt,
                    'synced_at' => $now,
                    'order_count' => 0,
                    'is_finished' => false,
                    'is_invalid' => false,
                    'needs_completion' => $phoneNormalized === null,
                    'notes' => $notes,
                    'raw_payload' => $rawPayloadJson,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);

                DB::table('crm_audit_logs')->insert([
                    'user_id' => null,
                    'action' => 'LEAD_INGESTED',
                    'entity' => 'crm_leads',
                    'entity_id' => (string) $leadId,
                    'detail' => json_encode([
                        'integration_source' => $integrationSource,
                        'leadgen_id' => $leadgenId,
                        'form_id' => $formId,
                    ]),
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);

                return [
                    'status' => 'created',
                    'lead_id' => (int) $leadId,
                    'lead_code' => $leadCode,
                    'reconciled' => false,
                ];
            });
        } catch (QueryException $e) {
            // Handle concurrent unique constraint race safely
            if ($leadgenId !== null) {
                $existing = DB::table('crm_leads')->where('leadgen_id', $leadgenId)->first();
                if ($existing) {
                    return [
                        'status' => 'duplicate',
                        'lead_id' => (int) $existing->id,
                        'lead_code' => $existing->lead_code,
                        'reconciled' => false,
                    ];
                }
            }
            Log::error('LeadIngestionService QueryException', [
                'message' => $e->getMessage(),
                'leadgen_id' => $leadgenId,
            ]);
            throw $e;
        }
    }

    /**
     * Safely backfill Meta IDs onto an existing fallback lead without overwriting CRM fields.
     */
    private function reconcileExistingLead(
        object $existing,
        ?string $leadgenId,
        ?string $pageId,
        ?string $formId,
        ?string $adId
    ): bool {
        $updates = [];
        if ($leadgenId !== null && $existing->leadgen_id === null) {
            $updates['leadgen_id'] = $leadgenId;
        }
        if ($pageId !== null && $existing->page_id === null) {
            $updates['page_id'] = $pageId;
        }
        if ($formId !== null && $existing->form_id === null) {
            $updates['form_id'] = $formId;
        }
        if ($adId !== null && $existing->ad_id === null) {
            $updates['ad_id'] = $adId;
        }

        if (empty($updates)) {
            return false;
        }

        $updates['synced_at'] = now();
        $updates['updated_at'] = now();
        DB::table('crm_leads')->where('id', $existing->id)->update($updates);

        return true;
    }

    private function resolveDigitalMarketingSourceId(?string $sourceName = null): int
    {
        $targetName = $sourceName !== null && $sourceName !== ''
            ? mb_substr($sourceName, 0, 100)
            : self::DEFAULT_SOURCE_NAME;

        $source = DB::table('crm_sources')->where('name', $targetName)->first();
        if ($source) {
            return (int) $source->id;
        }

        return (int) DB::table('crm_sources')->insertGetId([
            'name' => $targetName,
            'category' => 'DIGITAL_MARKETING',
            'is_active' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function normalizePhone(?string $raw): ?string
    {
        if ($raw === null) {
            return null;
        }
        $digits = preg_replace('/\D+/', '', $raw);
        if ($digits === null || $digits === '') {
            return null;
        }
        if (str_starts_with($digits, '0')) {
            $digits = '62' . substr($digits, 1);
        }
        return $digits;
    }

    public function computeExternalHash(
        ?string $formId,
        ?string $phoneNormalized,
        ?string $email,
        ?Carbon $externalCreatedAt
    ): ?string {
        if ($phoneNormalized === null && $email === null) {
            return null;
        }
        $parts = [
            $formId ?? '',
            $phoneNormalized ?? '',
            strtolower($email ?? ''),
            $externalCreatedAt ? $externalCreatedAt->toIso8601String() : '',
        ];
        return hash('sha256', implode('|', $parts));
    }

    private function parseTimestamp(mixed $value): ?Carbon
    {
        if ($value === null || $value === '') {
            return null;
        }
        try {
            if (is_numeric($value)) {
                return Carbon::createFromTimestamp((int) $value);
            }
            return Carbon::parse((string) $value);
        } catch (\Throwable) {
            return null;
        }
    }

    private function cleanString(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }
        $trimmed = trim((string) $value);
        return $trimmed === '' ? null : $trimmed;
    }
}
