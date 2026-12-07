<?php

namespace Tests\Feature;

use App\Models\CookieConsentLog;
use App\Services\CookieConsentService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CookieConsentPreferencesTest extends TestCase
{
    use RefreshDatabase;

    public function test_records_accepted_custom_and_normalized_declined_preferences(): void
    {
        $this->postJson('/api/v1/public/cookie-consent', [
            'status' => 'accepted',
            'device_id' => 'kv_test_device_001',
            'path' => '/',
            'locale' => 'id',
        ], ['User-Agent' => 'Mozilla/5.0 Chrome/120.0'])
            ->assertStatus(200)
            ->assertJsonPath('data.status', 'recorded')
            ->assertJsonPath('data.choice', 'accepted')
            ->assertJsonPath('data.preferences.essential', true)
            ->assertJsonPath('data.preferences.analytics', true)
            ->assertJsonPath('data.preferences.marketing', true);

        $this->postJson('/api/v1/public/cookie-consent', [
            'status' => 'custom',
            'preferences' => [
                'essential' => true,
                'analytics' => true,
                'marketing' => false,
            ],
            'device_id' => 'kv_test_device_002',
            'path' => '/produk',
            'locale' => 'en',
        ], ['User-Agent' => 'Mozilla/5.0 Chrome/120.0'])
            ->assertStatus(200)
            ->assertJsonPath('data.status', 'recorded')
            ->assertJsonPath('data.choice', 'custom')
            ->assertJsonPath('data.preferences.analytics', true)
            ->assertJsonPath('data.preferences.marketing', false);

        $this->postJson('/api/v1/public/cookie-consent', [
            'status' => 'custom',
            'preferences' => [
                'essential' => true,
                'analytics' => false,
                'marketing' => false,
            ],
            'device_id' => 'kv_test_device_003',
            'path' => '/kalkulator',
            'locale' => 'id',
        ], ['User-Agent' => 'Mozilla/5.0 Chrome/120.0'])
            ->assertStatus(200)
            ->assertJsonPath('data.status', 'recorded')
            ->assertJsonPath('data.choice', 'declined')
            ->assertJsonPath('data.preferences.analytics', false)
            ->assertJsonPath('data.preferences.marketing', false);

        $this->assertEquals(3, CookieConsentLog::count());

        $summary = app(CookieConsentService::class)->getAnalyticsSummary('30d');
        $this->assertEquals(3, $summary['total_events']);
        $this->assertEquals(1, $summary['accepted_count']);
        $this->assertEquals(1, $summary['custom_count']);
        $this->assertEquals(1, $summary['declined_count']);
    }
}
