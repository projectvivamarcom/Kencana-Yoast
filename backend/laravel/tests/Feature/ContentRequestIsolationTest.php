<?php

namespace Tests\Feature;

use App\Models\ContentRequest;
use App\Models\Role;
use App\Models\SocmedNotification;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ContentRequestIsolationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\RolePermissionSeeder::class);
    }

    public function test_content_requester_is_isolated_per_account_and_can_download_own_result(): void
    {
        Storage::fake('public');

        $requesterRole = Role::firstOrCreate(
            ['name' => 'content_requester'],
            ['label' => 'Pemohon Konten (Lintas Divisi)']
        );

        $analystRole = Role::where('name', 'social_media_analyst')->firstOrFail();

        // Two different accounts in the SAME division ('Sales & Marketing')
        $userA = User::create([
            'name' => 'Requester A',
            'username' => 'req_a',
            'email' => 'reqa@example.com',
            'division' => 'Sales & Marketing',
            'password' => Hash::make('password123'),
        ]);
        $userA->roles()->sync([$requesterRole->id]);

        $userB = User::create([
            'name' => 'Requester B',
            'username' => 'req_b',
            'email' => 'reqb@example.com',
            'division' => 'Sales & Marketing',
            'password' => Hash::make('password123'),
        ]);
        $userB->roles()->sync([$requesterRole->id]);

        $analyst = User::create([
            'name' => 'Sosmed Analyst',
            'username' => 'analyst_socmed',
            'email' => 'analyst@example.com',
            'password' => Hash::make('password123'),
        ]);
        $analyst->roles()->sync([$analystRole->id]);

        // Analyst creates internal planning item
        Sanctum::actingAs($analyst);
        $planningRes = $this->postJson('/api/v1/admin/socmed/requests', [
            'content_type' => 'organik',
            'platform' => 'instagram',
            'title' => 'Internal Planning Post',
            'brief' => 'Internal brief',
            'objective' => 'Branding',
            'format' => 'Reels',
            'deadline_at' => now()->addDays(5)->format('Y-m-d'),
        ]);
        $planningRes->assertStatus(201)
            ->assertJsonPath('data.source', 'planning_internal');

        // User A submits a division request (even if attempting to spoof division/source)
        Sanctum::actingAs($userA);
        $reqARes = $this->postJson('/api/v1/admin/socmed/requests', [
            'content_type' => 'paid',
            'source' => 'planning_internal',
            'division' => 'HR & People',
            'platform' => 'instagram',
            'title' => 'Promo Sales A',
            'brief' => 'Brief Sales A',
            'objective' => 'Sales',
            'format' => 'Reels',
            'deadline_at' => now()->addDays(7)->format('Y-m-d'),
        ]);
        $reqARes->assertStatus(201)
            ->assertJsonPath('data.source', 'request_divisi')
            ->assertJsonPath('data.division', 'Sales & Marketing')
            ->assertJsonPath('data.content_type', 'organik');
        $reqAId = $reqARes->json('data.id');

        // User B submits own request in same division
        Sanctum::actingAs($userB);
        $reqBRes = $this->postJson('/api/v1/admin/socmed/requests', [
            'content_type' => 'organik',
            'platform' => 'tiktok',
            'title' => 'Promo Sales B',
            'brief' => 'Brief Sales B',
            'objective' => 'Sales',
            'format' => 'TikTok Video',
            'deadline_at' => now()->addDays(7)->format('Y-m-d'),
        ]);
        $reqBRes->assertStatus(201);
        $reqBId = $reqBRes->json('data.id');

        // User B list MUST only show User B's request (not User A's, not internal planning)
        $listB = $this->getJson('/api/v1/admin/socmed/requests');
        $listB->assertStatus(200);
        $idsB = collect($listB->json('data.data'))->pluck('id')->all();
        $this->assertEquals([$reqBId], $idsB);

        // User B cannot view, update, delete, or download User A's request
        $this->getJson("/api/v1/admin/socmed/requests/{$reqAId}")->assertStatus(403);
        $this->putJson("/api/v1/admin/socmed/requests/{$reqAId}", ['title' => 'Hacked'])->assertStatus(403);
        $this->deleteJson("/api/v1/admin/socmed/requests/{$reqAId}")->assertStatus(403);
        $this->get("/api/v1/admin/socmed/requests/{$reqAId}/download-result")->assertStatus(403);
        $this->postJson("/api/v1/admin/socmed/requests/{$reqAId}/upload-result", ['result_link' => 'https://example.com'])->assertStatus(403);
        $this->postJson("/api/v1/admin/socmed/requests/{$reqAId}/assign", ['assigned_to' => $userB->id])->assertStatus(403);

        // Calendar endpoint also strictly scoped per account
        $calB = $this->getJson('/api/v1/admin/socmed/calendar?start=' . now()->subDay()->format('Y-m-d') . '&end=' . now()->addDays(15)->format('Y-m-d'));
        $calB->assertStatus(200);
        $calReqIds = collect($calB->json('data'))->pluck('request_id')->filter()->unique()->values()->all();
        $this->assertEquals([$reqBId], $calReqIds);

        // Analyst sees all 3 requests and can filter by source=request_divisi
        Sanctum::actingAs($analyst);
        $analystDivOnly = $this->getJson('/api/v1/admin/socmed/requests?source=request_divisi');
        $analystDivOnly->assertStatus(200);
        $divIds = collect($analystDivOnly->json('data.data'))->pluck('id')->all();
        $this->assertContains($reqAId, $divIds);
        $this->assertContains($reqBId, $divIds);
        $this->assertCount(2, $divIds);

        // Analyst uploads a file result for Request A -> User A receives notification and can download it
        $file = UploadedFile::fake()->create('hasil-video-a.mp4', 100, 'video/mp4');
        $uploadRes = $this->post("/api/v1/admin/socmed/requests/{$reqAId}/upload-result", [
            'result_file' => $file,
            'result_link' => 'https://drive.google.com/example-a',
        ]);
        $uploadRes->assertStatus(200);

        $this->assertTrue(
            SocmedNotification::where('user_id', $userA->id)
                ->where('title', 'Hasil Konten Siap Diambil')
                ->exists()
        );

        // User A can filter has_result=1 and download their own file
        Sanctum::actingAs($userA);
        $readyA = $this->getJson('/api/v1/admin/socmed/requests?has_result=1');
        $readyA->assertStatus(200);
        $this->assertEquals([$reqAId], collect($readyA->json('data.data'))->pluck('id')->all());

        $dlRes = $this->get("/api/v1/admin/socmed/requests/{$reqAId}/download-result");
        $dlRes->assertStatus(200);
        $this->assertStringContainsString('attachment', (string) $dlRes->headers->get('content-disposition'));
    }
}
