<?php

namespace Tests\Feature;

use App\Models\MicanChatSession;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class MicanGuestChatTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\RolePermissionSeeder::class);
    }

    public function test_guest_chat_is_tracked_and_upgraded_on_login_safely(): void
    {
        $sessionId = 'mican-guest-test-001';

        // 1. Greeting-only payload without user messages is ignored
        $this->postJson('/api/v1/public/mican-chat/sync', [
            'session_id' => $sessionId,
            'messages' => [
                ['role' => 'assistant', 'content' => 'Halo Kak!'],
            ],
        ])->assertStatus(200)
          ->assertJsonPath('status', 'ignored');

        $this->assertEquals(0, MicanChatSession::count());

        // 2. Guest chat with user message is saved with user_id = null and no IP/UA leak
        $res1 = $this->postJson('/api/v1/public/mican-chat/sync', [
            'session_id' => $sessionId,
            'messages' => [
                ['role' => 'assistant', 'content' => 'Halo Kak!'],
                ['role' => 'user', 'content' => 'Berapa harga baja ringan?'],
                ['role' => 'assistant', 'content' => 'Harga bervariasi sesuai ketebalan BMT.'],
            ],
        ]);

        $res1->assertStatus(200)
            ->assertJsonPath('status', 'success')
            ->assertJsonPath('data.session_id', $sessionId)
            ->assertJsonPath('data.message_count', 3)
            ->assertJsonMissing(['ip_address'])
            ->assertJsonMissing(['user_agent']);

        $session = MicanChatSession::where('session_id', $sessionId)->first();
        $this->assertNotNull($session);
        $this->assertNull($session->user_id);
        $this->assertEquals(3, $session->message_count);

        // 3. Guest can continue updating the same guest session
        $this->postJson('/api/v1/public/mican-chat/sync', [
            'session_id' => $sessionId,
            'messages' => [
                ['role' => 'assistant', 'content' => 'Halo Kak!'],
                ['role' => 'user', 'content' => 'Berapa harga baja ringan?'],
                ['role' => 'assistant', 'content' => 'Harga bervariasi sesuai ketebalan BMT.'],
                ['role' => 'user', 'content' => 'Apakah ada cabang Surabaya?'],
            ],
        ])->assertStatus(200)
          ->assertJsonPath('data.message_count', 4);

        // 4. Separate guest session stays unauthenticated for admin visibility check
        $this->postJson('/api/v1/public/mican-chat/sync', [
            'session_id' => 'mican-guest-test-002',
            'messages' => [
                ['role' => 'user', 'content' => 'Tanya genteng metal'],
            ],
        ])->assertStatus(200);

        // 5. Member logs in and syncs the first session -> upgrades user_id cleanly
        $member = User::create([
            'name' => 'Member Test',
            'username' => 'membertest',
            'email' => 'member@example.com',
            'password' => Hash::make('password123'),
        ]);
        Sanctum::actingAs($member);

        $this->postJson('/api/v1/member/mican-chat/sync', [
            'session_id' => $sessionId,
            'messages' => [
                ['role' => 'assistant', 'content' => 'Halo Kak!'],
                ['role' => 'user', 'content' => 'Berapa harga baja ringan?'],
                ['role' => 'assistant', 'content' => 'Harga bervariasi sesuai ketebalan BMT.'],
                ['role' => 'user', 'content' => 'Apakah ada cabang Surabaya?'],
            ],
        ])->assertStatus(200)
          ->assertJsonPath('data.user_id', $member->id);

        // 6. Unauthenticated guest endpoint cannot overwrite a session now owned by a member
        auth()->forgetGuards();
        $this->postJson('/api/v1/public/mican-chat/sync', [
            'session_id' => $sessionId,
            'messages' => [
                ['role' => 'user', 'content' => 'Attempt overwrite'],
            ],
        ])->assertStatus(403);

        // 7. Admin endpoint lists both guest and member sessions with accurate stats & hidden IP
        $writer = User::where('email', 'writer@example.com')->firstOrFail();
        Sanctum::actingAs($writer);
        $adminList = $this->getJson('/api/v1/admin/mican-chats');
        $adminList->assertStatus(200)
            ->assertJsonPath('meta.total', 2)
            ->assertJsonPath('stats.total', 2)
            ->assertJsonPath('stats.member', 1)
            ->assertJsonPath('stats.guest', 1)
            ->assertJsonMissing(['ip_address']);

        // 8. Admin filter by type=member and type=guest
        $this->getJson('/api/v1/admin/mican-chats?type=member')
            ->assertStatus(200)
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.user.email', 'member@example.com');

        $this->getJson('/api/v1/admin/mican-chats?type=guest')
            ->assertStatus(200)
            ->assertJsonPath('meta.total', 1)
            ->assertJsonPath('data.0.session_id', 'mican-guest-test-002');
    }

    public function test_guest_chat_resolves_city_from_public_ip_and_hides_ip_in_admin(): void
    {
        Cache::flush();
        Http::fake([
            'ip-api.com/*' => Http::response([
                'status' => 'success',
                'country' => 'Indonesia',
                'countryCode' => 'ID',
                'regionName' => 'East Java',
                'city' => 'Surabaya',
            ], 200),
        ]);

        // Guest sync with public IP header resolves and stores city
        $this->withHeaders(['CF-Connecting-IP' => '182.2.44.232'])
            ->postJson('/api/v1/public/mican-chat/sync', [
                'session_id' => 'mican-geo-test-001',
                'messages' => [
                    ['role' => 'user', 'content' => 'Lokasi cabang Surabaya di mana?'],
                ],
            ])->assertStatus(200);

        $geoSession = MicanChatSession::where('session_id', 'mican-geo-test-001')->firstOrFail();
        $this->assertEquals('182.2.44.232', $geoSession->ip_address);
        $this->assertEquals('Surabaya', $geoSession->city);
        $this->assertEquals('East Java', $geoSession->region);
        $this->assertEquals('ID', $geoSession->country_code);

        // Legacy session without city is lazily backfilled in adminIndex without exposing IP
        $legacy = MicanChatSession::create([
            'user_id' => null,
            'session_id' => 'mican-geo-legacy-002',
            'messages' => [['role' => 'user', 'content' => 'Halo']],
            'message_count' => 1,
            'last_message' => 'Halo',
            'ip_address' => '103.51.234.125',
        ]);

        $writer = User::where('email', 'writer@example.com')->firstOrFail();
        Sanctum::actingAs($writer);

        $res = $this->getJson('/api/v1/admin/mican-chats?search=Surabaya');
        $res->assertStatus(200)
            ->assertJsonPath('data.0.city', 'Surabaya')
            ->assertJsonMissing(['ip_address']);

        $this->getJson("/api/v1/admin/mican-chats/{$legacy->id}")
            ->assertStatus(200)
            ->assertJsonPath('data.city', 'Surabaya')
            ->assertJsonMissing(['ip_address']);
    }
}
