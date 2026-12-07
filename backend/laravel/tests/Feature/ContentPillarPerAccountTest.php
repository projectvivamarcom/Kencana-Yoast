<?php

namespace Tests\Feature;

use App\Models\ContentPillar;
use App\Models\PlatformAccount;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ContentPillarPerAccountTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\RolePermissionSeeder::class);
        $this->seed(\Database\Seeders\SocmedSeeder::class);
    }

    public function test_each_account_can_have_distinct_pillars_and_reuse_codes(): void
    {
        $analyst = User::where('email', 'analyst@kencana.id')->firstOrFail();
        Sanctum::actingAs($analyst);

        $accountA = PlatformAccount::create([
            'platform' => 'instagram',
            'account_name' => 'Kencana Official',
            'account_handle' => '@kencana.id',
            'is_active' => true,
        ]);

        $accountB = PlatformAccount::create([
            'platform' => 'instagram',
            'account_name' => 'Kencana Store',
            'account_handle' => '@kencanastore.indonesia',
            'is_active' => true,
        ]);

        $legacyGlobal = ContentPillar::create([
            'account_id' => null,
            'name' => 'Global Legacy',
            'code' => 'LEGACY',
            'target_quota' => 2,
            'color' => '#64748b',
            'is_active' => true,
        ]);

        // Account A creates EDU pillar
        $this->postJson('/api/v1/admin/socmed/pillars', [
            'account_id' => $accountA->id,
            'name' => 'Edukasi Baja Ringan',
            'code' => 'EDU',
            'target_quota' => 8,
            'color' => '#E30613',
        ])->assertStatus(201)
          ->assertJsonPath('data.account_id', $accountA->id);

        // Account B can also use code EDU with its own name & quota
        $this->postJson('/api/v1/admin/socmed/pillars', [
            'account_id' => $accountB->id,
            'name' => 'Promo & Katalog Toko',
            'code' => 'EDU',
            'target_quota' => 12,
            'color' => '#2563EB',
        ])->assertStatus(201)
          ->assertJsonPath('data.account_id', $accountB->id);

        // Duplicate code on the SAME account is rejected
        $this->postJson('/api/v1/admin/socmed/pillars', [
            'account_id' => $accountA->id,
            'name' => 'Edukasi Duplikat',
            'code' => 'EDU',
            'target_quota' => 5,
            'color' => '#000000',
        ])->assertStatus(422);

        // Listing for Account A returns only Account A's pillars
        $resA = $this->getJson("/api/v1/admin/socmed/pillars?account_id={$accountA->id}")
            ->assertStatus(200);
        $this->assertCount(1, $resA->json('data'));
        $this->assertEquals('Edukasi Baja Ringan', $resA->json('data.0.name'));

        // Listing for Account B returns only Account B's pillars
        $resB = $this->getJson("/api/v1/admin/socmed/pillars?account_id={$accountB->id}")
            ->assertStatus(200);
        $this->assertCount(1, $resB->json('data'));
        $this->assertEquals('Promo & Katalog Toko', $resB->json('data.0.name'));

        // Account C with no dedicated pillars falls back to global legacy pillars
        $accountC = PlatformAccount::create([
            'platform' => 'tiktok',
            'account_name' => 'Kencana TikTok',
            'account_handle' => '@kencana.tiktok',
            'is_active' => true,
        ]);
        $resC = $this->getJson("/api/v1/admin/socmed/pillars?account_id={$accountC->id}")
            ->assertStatus(200);
        $idsC = collect($resC->json('data'))->pluck('id')->all();
        $this->assertContains($legacyGlobal->id, $idsC);
        $this->assertEquals(
            ContentPillar::whereNull('account_id')->count(),
            count($idsC)
        );

        // Overview scoped to Account B shows Account B's pillar quota
        $ovB = $this->getJson("/api/v1/admin/socmed/overview?account_id={$accountB->id}")
            ->assertStatus(200);
        $this->assertCount(1, $ovB->json('data.pillars_quota'));
        $this->assertEquals('Promo & Katalog Toko', $ovB->json('data.pillars_quota.0.name'));
    }
}
