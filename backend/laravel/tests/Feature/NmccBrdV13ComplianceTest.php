<?php

namespace Tests\Feature;

use App\Models\Branch;
use App\Models\NmccBudgetPlan;
use App\Models\NmccOohPlacement;
use App\Models\NmccPeriodLock;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class NmccBrdV13ComplianceTest extends TestCase
{
    use RefreshDatabase;

    private Branch $branchA;
    private Branch $branchB;
    private User $picUser;
    private User $supervisorUser;
    private User $managerUser;
    private User $managementUser;
    private User $itAdminUser;

    protected function setUp(): void
    {
        parent::setUp();

        $this->branchA = Branch::create([
            'code' => 'KNC-SBY',
            'name' => 'Kencana Surabaya',
            'address' => 'Jl. Rungkut Industri No. 1',
            'city' => 'Surabaya',
            'province' => 'Jawa Timur',
            'region' => 'Jawa',
            'latitude' => -7.2575,
            'longitude' => 112.7521,
            'is_active' => true,
        ]);

        $this->branchB = Branch::create([
            'code' => 'KNC-SMG',
            'name' => 'Kencana Semarang',
            'address' => 'Jl. Kaligawe Raya No. 2',
            'city' => 'Semarang',
            'province' => 'Jawa Tengah',
            'region' => 'Jawa',
            'latitude' => -6.9667,
            'longitude' => 110.4167,
            'is_active' => true,
        ]);

        $this->picUser = $this->createUserWithRole('nmcc_pic', 'pic@kencana.test');
        $this->supervisorUser = $this->createUserWithRole('nmcc_supervisor', 'spv@kencana.test');
        $this->managerUser = $this->createUserWithRole('nmcc_manager', 'mgr@kencana.test');
        $this->managementUser = $this->createUserWithRole('nmcc_management', 'direksi@kencana.test');
        $this->itAdminUser = $this->createUserWithRole('nmcc_super_admin', 'it@kencana.test');
    }

    private function createUserWithRole(string $roleName, string $email): User
    {
        $role = Role::where('name', $roleName)->firstOrFail();
        $user = User::create([
            'name' => strtoupper($roleName),
            'email' => $email,
            'password' => bcrypt('password123'),
        ]);
        $user->roles()->attach($role->id);
        return $user;
    }

    public function test_rbac_management_readonly_and_it_blocked_from_operational_writes(): void
    {
        $payload = [
            'branch_id' => $this->branchA->id,
            'location_name' => 'Billboard Jl Pemuda',
            'ooh_type' => 'Billboard',
            'ooh_sub_type' => 'billboard',
        ];

        // Management is strictly read-only (403)
        Sanctum::actingAs($this->managementUser);
        $this->postJson('/api/v1/nmcc/ooh', $payload)->assertStatus(403);
        $this->getJson('/api/v1/nmcc/dashboard')->assertStatus(200);

        // Super Admin IT cannot perform operational marketing input (403)
        Sanctum::actingAs($this->itAdminUser);
        $this->postJson('/api/v1/nmcc/ooh', $payload)->assertStatus(403);

        // Marketing PIC can input (201), but cannot approve/delete or lock period (403)
        Sanctum::actingAs($this->picUser);
        $res = $this->postJson('/api/v1/nmcc/ooh', $payload);
        $res->assertStatus(201);
        $this->postJson('/api/v1/nmcc/budget/period-locks/lock', ['year' => 2026, 'month' => 11])->assertStatus(403);

        // Manager Marketing can lock period (200)
        Sanctum::actingAs($this->managerUser);
        $this->postJson('/api/v1/nmcc/budget/period-locks/lock', ['year' => 2026, 'month' => 11])->assertStatus(200);
    }

    public function test_sales_result_import_validation_and_spend_vs_sales_formulas(): void
    {
        // Lock 2026-10 first
        NmccPeriodLock::create([
            'year' => 2026,
            'month' => 10,
            'period' => '2026-10',
            'is_locked' => true,
            'locked_by' => $this->managerUser->id,
            'locked_at' => now(),
        ]);

        // Create actual media spend: 50,000,000 in branchA + 20,000,000 unallocated national TV
        NmccBudgetPlan::create([
            'year' => 2026,
            'media_type' => 'ooh',
            'branch_id' => $this->branchA->id,
            'budget_approved' => 100000000,
            'budget_committed' => 30000000,
            'budget_actual' => 50000000,
        ]);
        NmccBudgetPlan::create([
            'year' => 2026,
            'media_type' => 'tv',
            'branch_id' => null,
            'budget_approved' => 40000000,
            'budget_committed' => 0,
            'budget_actual' => 20000000,
        ]);

        Sanctum::actingAs($this->picUser);
        $importRes = $this->postJson('/api/v1/nmcc/sales-results/import', [
            'file_name' => 'sales_2026_11.xlsx',
            'source_system' => 'ERP Finance',
            'pulled_at' => '2026-12-01 09:00:00',
            'rows' => [
                ['row_number' => 2, 'branch_code' => 'KNC-SBY', 'period' => '2026-11', 'tonnage' => 100, 'sales_value' => 1000000000],
                ['row_number' => 3, 'branch_code' => 'KNC-SMG', 'period' => '2026-11', 'tonnage' => 0, 'sales_value' => 0],
                ['row_number' => 4, 'branch_code' => 'UNKNOWN', 'period' => '2026-11', 'tonnage' => 10, 'sales_value' => 1000],
                ['row_number' => 5, 'branch_code' => 'KNC-SBY', 'period' => '2026-10', 'tonnage' => 50, 'sales_value' => 500000000], // locked!
                ['row_number' => 6, 'branch_code' => 'KNC-SBY', 'period' => '2026-11', 'tonnage' => -5, 'sales_value' => 1000000], // negative!
            ],
        ]);

        $importRes->assertStatus(200);
        $this->assertEquals(2, $importRes->json('data.imported_count'));
        $this->assertEquals(3, $importRes->json('data.rejected_count'));

        // Verify Spend vs Sales formulas
        $salesRes = $this->getJson('/api/v1/nmcc/sales-results?year=2026');
        $salesRes->assertStatus(200);

        $branches = collect($salesRes->json('data.spend_vs_sales.branches'));
        $sby = $branches->firstWhere('branch_code', 'KNC-SBY');
        $smg = $branches->firstWhere('branch_code', 'KNC-SMG');

        // SBY: 50M / 100 ton = 500,000; ratio = (50M / 1,000M) * 100 = 5%
        $this->assertEquals(500000.0, (float) $sby['cost_per_ton']);
        $this->assertEquals(5.0, (float) $sby['media_to_sales_ratio_pct']);

        // SMG: tonnage 0 & sales 0 -> null + 'tidak dapat dihitung'
        $this->assertNull($smg['cost_per_ton']);
        $this->assertEquals('tidak dapat dihitung', $smg['cost_per_ton_label']);

        // Unallocated national group = 20,000,000
        $unalloc = $salesRes->json('data.spend_vs_sales.national_unallocated_group');
        $this->assertEquals(20000000.0, (float) $unalloc['actual_media_rp']);
    }

    public function test_budget_formulas_contract_reapproval_and_master_store_single_id(): void
    {
        Sanctum::actingAs($this->picUser);

        // Create Master Toko once
        $storeRes = $this->postJson('/api/v1/nmcc/master/stores', [
            'branch_id' => $this->branchA->id,
            'store_name' => 'Toko Besi Maju Jaya',
            'owner_name' => 'Budi Santoso',
            'owner_phone' => '081234567890',
            'city' => 'Surabaya',
            'register_as_shop_sign_vendor' => true,
        ])->assertStatus(201);

        $storeId = $storeRes->json('data.id');

        // Link both PNT and Shop Sign to same single store ID
        $this->postJson('/api/v1/nmcc/pnt', [
            'branch_id' => $this->branchA->id,
            'store_id' => $storeId,
            'store_name' => 'Toko Besi Maju Jaya',
            'pnt_type' => 'neon_box',
            'status' => 'installed',
        ])->assertStatus(201);

        $this->postJson('/api/v1/nmcc/ooh', [
            'branch_id' => $this->branchA->id,
            'store_id' => $storeId,
            'location_name' => 'Toko Besi Maju Jaya',
            'ooh_type' => 'Neon Box',
            'ooh_sub_type' => 'shop_sign',
            'shop_sign_rental_cost' => 12000000,
            'status' => 'active',
        ])->assertStatus(201);

        // Management sees masked phone on Master Store
        Sanctum::actingAs($this->managementUser);
        $maskedList = $this->getJson('/api/v1/nmcc/master/stores')->json('data');
        $this->assertStringContainsString('****', $maskedList[0]['owner_phone']);

        // Evidence Matrix 4.9 flags incomplete docs ("Bukti Belum Lengkap")
        $docsRes = $this->getJson('/api/v1/nmcc/documents')->assertStatus(200);
        $this->assertGreaterThanOrEqual(2, $docsRes->json('data.matrix_evaluation.incomplete_records'));

        // Contract approve -> critical edit triggers requires_reapproval
        Sanctum::actingAs($this->picUser);
        $ctrRes = $this->postJson('/api/v1/nmcc/contracts', [
            'media_type' => 'ooh',
            'branch_id' => $this->branchA->id,
            'contract_title' => 'Kontrak Billboard SBY',
            'contract_value' => 100000000,
            'includes_ppn' => true,
            'contract_start' => '2026-11-01',
            'contract_end' => '2027-10-31',
        ])->assertStatus(201);

        $ctrId = $ctrRes->json('data.id');

        Sanctum::actingAs($this->managerUser);
        $this->postJson("/api/v1/nmcc/contracts/{$ctrId}/workflow", ['action' => 'approve'])->assertStatus(200);

        Sanctum::actingAs($this->picUser);
        $updRes = $this->putJson("/api/v1/nmcc/contracts/{$ctrId}", [
            'media_type' => 'ooh',
            'branch_id' => $this->branchA->id,
            'contract_title' => 'Kontrak Billboard SBY',
            'contract_value' => 125000000, // changed value after approval!
            'contract_start' => '2026-11-01',
            'contract_end' => '2027-10-31',
        ])->assertStatus(200);

        $this->assertTrue((bool) $updRes->json('data.requires_reapproval'));
        $this->assertEquals('pending_approval', $updRes->json('data.workflow_status'));

        // Coverage Kemendagri code + overlap
        $this->postJson('/api/v1/nmcc/mapping/coverage-areas', [
            'branch_id' => $this->branchA->id,
            'area_name' => 'Kota Surabaya',
            'area_type' => 'kota',
            'kemendagri_code' => '35.78',
        ])->assertStatus(200);

        $this->postJson('/api/v1/nmcc/mapping/coverage-areas', [
            'branch_id' => $this->branchB->id,
            'area_name' => 'Kota Surabaya Overlap',
            'area_type' => 'kota',
            'kemendagri_code' => '35.78',
        ])->assertStatus(200);

        $mapRes = $this->getJson('/api/v1/nmcc/mapping')->assertStatus(200);
        $firstMapped = collect($mapRes->json('data.branches'))->firstWhere('branch_id', $this->branchA->id);
        $this->assertEquals(2, $firstMapped['coverage_areas'][0]['overlap_count']);

        // Dashboard P0 vs P1 separation
        $dashRes = $this->getJson('/api/v1/nmcc/dashboard?year=2026')->assertStatus(200);
        $this->assertFalse((bool) $dashRes->json('data.p1_overview.active'));
    }
}
