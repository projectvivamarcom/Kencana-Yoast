<?php

namespace Tests\Feature;

use App\Jobs\FetchMetaLeadJob;
use App\Models\MetaLeadIntegrationLog;
use App\Services\LeadIngestionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use Tests\TestCase;

class MetaLeadIntegrationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Config::set('services.meta_leads', [
            'webhook_enabled' => true,
            'app_id' => '1139240732149247',
            'app_secret' => 'test_app_secret',
            'business_id' => '142514360718780',
            'page_id' => '101008674974838',
            'page_access_token' => 'test_page_token',
            'verify_token' => 'test_verify_token',
            'graph_api_version' => 'v21.0',
            'graph_api_timeout' => 15,
        ]);

        Config::set('services.leads_sheet_import', [
            'enabled' => true,
            'api_key' => 'test_sheet_api_key',
        ]);
    }

    public function test_webhook_verification_succeeds_with_valid_token(): void
    {
        $response = $this->get('/webhooks/meta-leads?hub.mode=subscribe&hub.verify_token=test_verify_token&hub.challenge=123456789');

        $response->assertStatus(200);
        $this->assertSame('123456789', $response->getContent());
    }

    public function test_webhook_verification_fails_with_invalid_token(): void
    {
        $response = $this->get('/webhooks/meta-leads?hub.mode=subscribe&hub.verify_token=wrong_token&hub.challenge=123456789');

        $response->assertStatus(403);
    }

    public function test_webhook_post_rejects_missing_or_invalid_signature(): void
    {
        $payload = json_encode(['object' => 'page', 'entry' => []]);

        $this->call('POST', '/webhooks/meta-leads', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
        ], $payload)->assertStatus(403);

        $this->call('POST', '/webhooks/meta-leads', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_X_HUB_SIGNATURE_256' => 'sha256=invalid',
        ], $payload)->assertStatus(403);
    }

    public function test_webhook_post_dispatches_jobs_for_multiple_entries_and_changes(): void
    {
        Queue::fake();

        $payload = json_encode([
            'object' => 'page',
            'entry' => [
                [
                    'id' => '101008674974838',
                    'changes' => [
                        [
                            'field' => 'leadgen',
                            'value' => [
                                'leadgen_id' => 'lead_111',
                                'page_id' => '101008674974838',
                                'form_id' => 'form_1',
                                'ad_id' => 'ad_1',
                                'created_time' => 1766300000,
                            ],
                        ],
                        [
                            'field' => 'feed', // non-leadgen should be ignored
                            'value' => ['item' => 'post'],
                        ],
                    ],
                ],
                [
                    'id' => '999999999999', // different page_id should be ignored
                    'changes' => [
                        [
                            'field' => 'leadgen',
                            'value' => [
                                'leadgen_id' => 'lead_other_page',
                                'page_id' => '999999999999',
                            ],
                        ],
                    ],
                ],
            ],
        ]);

        $sig = 'sha256=' . hash_hmac('sha256', $payload, 'test_app_secret');

        $response = $this->call('POST', '/webhooks/meta-leads', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_X_HUB_SIGNATURE_256' => $sig,
        ], $payload);

        $response->assertStatus(200)
            ->assertJson(['status' => 'ok', 'dispatched' => 1]);

        Queue::assertPushed(FetchMetaLeadJob::class, function (FetchMetaLeadJob $job) {
            return $job->leadgenId === 'lead_111';
        });
        Queue::assertNotPushed(FetchMetaLeadJob::class, function (FetchMetaLeadJob $job) {
            return $job->leadgenId === 'lead_other_page';
        });
    }

    public function test_fetch_meta_lead_job_ingests_lead_and_maps_custom_fields(): void
    {
        Http::fake([
            'https://graph.facebook.com/v21.0/lead_222*' => Http::response([
                'id' => 'lead_222',
                'created_time' => '2026-12-21T02:00:00+0000',
                'form_id' => 'form_abc',
                'ad_id' => 'ad_xyz',
                'field_data' => [
                    ['name' => 'full_name', 'values' => ['Budi Santoso']],
                    ['name' => 'phone_number', 'values' => ['081234567890']],
                    ['name' => 'email', 'values' => ['budi@example.com']],
                    ['name' => 'city', 'values' => ['Surabaya']],
                    ['name' => 'kebutuhan_proyek', 'values' => ['Atap Spandek 200m']],
                ],
            ], 200),
        ]);

        $log = MetaLeadIntegrationLog::create([
            'integration_source' => MetaLeadIntegrationLog::SOURCE_META_WEBHOOK,
            'event_type' => 'leadgen',
            'external_lead_id' => 'lead_222',
            'processing_status' => MetaLeadIntegrationLog::STATUS_RECEIVED,
            'received_at' => now(),
        ]);

        $job = new FetchMetaLeadJob('lead_222', '101008674974838', 'form_abc', 'ad_xyz', null, $log->id);
        $job->handle(app(LeadIngestionService::class));

        $this->assertDatabaseHas('crm_leads', [
            'leadgen_id' => 'lead_222',
            'name' => 'Budi Santoso',
            'phone_normalized' => '6281234567890',
            'email' => 'budi@example.com',
            'location' => 'Surabaya',
            'integration_source' => 'Meta Webhook',
        ]);

        $log->refresh();
        $this->assertSame(MetaLeadIntegrationLog::STATUS_SUCCESS, $log->processing_status);
    }

    public function test_google_sheets_import_auth_feature_flag_and_deduplication(): void
    {
        // 1. Unauthorized without token
        $this->postJson('/api/leads/import-sheet', ['full_name' => 'Test'])
            ->assertStatus(401);

        // 2. Disabled feature flag
        Config::set('services.leads_sheet_import.enabled', false);
        $this->withToken('test_sheet_api_key')
            ->postJson('/api/leads/import-sheet', ['full_name' => 'Test'])
            ->assertStatus(503);

        // 3. Enabled & valid import
        Config::set('services.leads_sheet_import.enabled', true);
        $payload = [
            'leadgen_id' => 'lead_sheet_333',
            'form_id' => 'form_sheet_1',
            'full_name' => 'Siti Aminah',
            'phone_number' => '081998877665',
            'email' => 'siti@example.com',
            'city' => 'Sidoarjo',
        ];

        $this->withToken('test_sheet_api_key')
            ->postJson('/api/leads/import-sheet', $payload)
            ->assertStatus(201)
            ->assertJson(['status' => 'created']);

        // Simulate admin assigning PIC & updating status
        DB::table('crm_leads')->where('leadgen_id', 'lead_sheet_333')->update([
            'pic_id' => 99,
            'status' => 'Order',
            'notes' => 'Sudah deal dengan admin',
        ]);

        // 4. Duplicate import must not overwrite PIC/status/notes
        $this->withToken('test_sheet_api_key')
            ->postJson('/api/leads/import-sheet', $payload)
            ->assertStatus(200)
            ->assertJson(['status' => 'duplicate']);

        $this->assertDatabaseHas('crm_leads', [
            'leadgen_id' => 'lead_sheet_333',
            'pic_id' => 99,
            'status' => 'Order',
            'notes' => 'Sudah deal dengan admin',
        ]);
    }
}
