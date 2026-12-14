<?php

namespace Tests\Feature;

use App\Models\Branch;
use App\Models\ContentRequest;
use App\Models\HrContactEmail;
use App\Models\HrContactPhone;
use App\Models\HrDesignRequest;
use App\Models\HrJobTemplate;
use App\Models\Role;
use App\Models\SocmedNotification;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class HrRequestAndProductionQueueTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\RolePermissionSeeder::class);
    }

    private function makeUser(string $roleName, string $username, string $division = 'Umum'): User
    {
        $role = Role::firstOrCreate(['name' => $roleName], ['label' => ucfirst($roleName)]);
        $user = User::create([
            'name' => ucfirst($username),
            'username' => $username,
            'email' => "{$username}@example.com",
            'division' => $division,
            'password' => Hash::make('password123'),
        ]);
        $user->roles()->sync([$role->id]);
        \App\Support\HrRequestPermissions::sync();
        return $user->fresh();
    }

    public function test_hr_can_manage_templates_submit_loker_and_id_card_and_snapshot_is_immutable(): void
    {
        $hr = $this->makeUser('hr', 'hr_user', 'HR');
        $branch = Branch::create(['code' => 'SBY', 'name' => 'Surabaya Pusat', 'city' => 'Surabaya', 'region' => 'Jawa', 'address' => 'Jl. Raya Surabaya', 'latitude' => -7.2575, 'longitude' => 112.7521, 'is_active' => true]);
        $email = HrContactEmail::create(['label' => 'HRD SBY', 'email' => 'hrd.sby@kencana.id']);
        $phone = HrContactPhone::create(['label' => 'WA HRD', 'phone' => '081234567890']);

        Sanctum::actingAs($hr);

        // 1. Add Template
        $tplRes = $this->postJson('/api/v1/admin/hr-requests/templates', [
            'name' => 'Sales',
            'position_title' => 'Sales',
            'qualifications' => "• Pendidikan minimal SMA/SMK.\n• Berorientasi pada target.",
        ])->assertCreated();
        $tplId = $tplRes->json('data.id');

        // 2. Submit Design Loker
        $lokerRes = $this->postJson('/api/v1/admin/hr-requests', [
            'request_type' => 'design_loker',
            'branch_id' => $branch->id,
            'contact_email_id' => $email->id,
            'contact_phone_id' => $phone->id,
            'template_id' => $tplId,
            'position_title' => 'Sales',
            'qualifications' => "• Pendidikan minimal SMA/SMK.\n• Berorientasi pada target.",
        ])->assertCreated();

        $lokerId = $lokerRes->json('data.id');
        $this->assertStringStartsWith('HR-', $lokerRes->json('data.request_code'));
        $this->assertEquals('pending', $lokerRes->json('data.status'));

        // 3. Update template must NOT mutate existing request
        $this->putJson("/api/v1/admin/hr-requests/templates/{$tplId}", [
            'position_title' => 'Senior Sales Executive',
            'qualifications' => '• Minimal S1',
        ])->assertOk();

        $this->assertDatabaseHas('hr_design_requests', [
            'id' => $lokerId,
            'position_title' => 'Sales',
        ]);

        // 4. Submit Design ID Card (separate form structure)
        \Illuminate\Support\Facades\Storage::fake('public');
        $this->post('/api/v1/admin/hr-requests', [
            'request_type' => 'design_id_card',
            'full_name' => 'Budi Santoso',
            'nip' => '12345',
            'reason' => 'Karyawan baru',
            'photo' => \Illuminate\Http\UploadedFile::fake()->image('foto.jpg'),
        ], ['Accept' => 'application/json'])->assertCreated()
          ->assertJsonPath('data.request_type', 'design_id_card')
          ->assertJsonPath('data.details.nip', '12345');
    }

    public function test_non_hr_cannot_create_hr_request(): void
    {
        $requester = $this->makeUser('content_requester', 'div_sales', 'Sales');
        Sanctum::actingAs($requester);

        $this->postJson('/api/v1/admin/hr-requests', [
            'request_type' => 'design_id_card',
            'full_name' => 'Test', 'nip' => '1', 'reason' => 'x',
        ])->assertStatus(403);
    }

    public function test_production_queue_integrates_hr_request_and_content_request_with_full_workflow(): void
    {
        $hr = $this->makeUser('hr', 'hr_2', 'HR');
        $divUser = $this->makeUser('content_requester', 'div_mkt', 'Marketing');
        $prod = $this->makeUser('production_team', 'prod_1', 'Produksi');

        $hrReq = HrDesignRequest::create([
            'request_code' => 'HR-202612-0001',
            'request_type' => 'design_id_card',
            'division' => 'HR',
            'details' => ['full_name' => 'Siti', 'nip' => '999', 'reason' => 'Hilang'],
            'status' => 'pending',
            'created_by' => $hr->id,
        ]);

        $contentReq = ContentRequest::create([
            'content_type' => 'organik',
            'source' => 'request_divisi',
            'division' => 'Marketing',
            'platform' => 'instagram',
            'title' => 'Promo Akhir Tahun',
            'brief' => 'Buat poster promo',
            'objective' => 'Awareness',
            'format' => 'Feed Poster',
            'deadline_at' => now()->addDays(3),
            'status' => 'request_baru',
            'created_by' => $divUser->id,
        ]);

        Sanctum::actingAs($prod);

        // Unified queue shows both
        $queue = $this->getJson('/api/v1/admin/production/queue')->assertOk();
        $sources = collect($queue->json('data.data'))->pluck('source')->all();
        $this->assertContains('hr_request', $sources);
        $this->assertContains('content_request', $sources);

        // Take HR Request
        $this->postJson("/api/v1/admin/hr-requests/{$hrReq->id}/take")->assertOk()
            ->assertJsonPath('data.status', 'in_progress');

        // PIC terkunci: user produksi lain tidak bisa menimpa
        $prod2 = $this->makeUser('production_team', 'prod_2', 'Produksi');
        Sanctum::actingAs($prod2);
        $this->postJson("/api/v1/admin/hr-requests/{$hrReq->id}/take")->assertStatus(409);
        $this->assertEquals($prod->id, $hrReq->fresh()->assigned_to);
        Sanctum::actingAs($prod);

        // Revision requires note
        $this->postJson("/api/v1/admin/hr-requests/{$hrReq->id}/status", [
            'status' => 'revision',
        ])->assertStatus(422);

        $this->postJson("/api/v1/admin/hr-requests/{$hrReq->id}/status", [
            'status' => 'revision',
            'note' => 'Perbaiki ukuran foto',
        ])->assertOk()->assertJsonPath('data.status', 'revision');

        // Completed requires result_link
        $this->postJson("/api/v1/admin/hr-requests/{$hrReq->id}/status", [
            'status' => 'completed',
        ])->assertStatus(422);

        $this->postJson("/api/v1/admin/hr-requests/{$hrReq->id}/status", [
            'status' => 'completed',
            'result_link' => 'https://drive.google.com/file/d/abc/view',
        ])->assertOk()
          ->assertJsonPath('data.status', 'completed')
          ->assertJsonPath('data.result_link', 'https://drive.google.com/file/d/abc/view');

        // HR received notifications
        $this->assertTrue(SocmedNotification::where('user_id', $hr->id)->exists());
        $this->assertNotNull($contentReq->id);
    }
}
