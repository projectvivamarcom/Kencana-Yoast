<?php

namespace Tests\Feature;

use App\Models\BudgetAnnualBudget;
use App\Models\BudgetCategory;
use App\Models\BudgetInvoice;
use App\Models\BudgetPayment;
use App\Models\BudgetProgram;
use App\Models\BudgetTaxRule;
use App\Models\User;
use App\Services\BudgetMarketingService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class BudgetMarketingQaTest extends TestCase
{
    use RefreshDatabase;

    private BudgetMarketingService $service;

    protected function setUp(): void
    {
        parent::setUp();
        $this->service = app(BudgetMarketingService::class);
    }

    private function seedMaster(int $year = 2026, float $approved = 120000000): array
    {
        $cat = BudgetCategory::create([
            'category_id' => 'ATL',
            'category_name' => 'Above The Line',
            'subcategory_id' => 'ATL-01',
            'subcategory_name' => 'Iklan Televisi',
            'status' => 'Aktif',
        ]);

        $prog = BudgetProgram::create([
            'program_id' => 'PRG-ATL-01-1',
            'name' => 'Test Program TV',
            'subcategory_id' => 'ATL-01',
            'pic' => 'QA Tester',
            'status' => 'Aktif',
        ]);

        $monthly = round($approved / 12, 2);
        $budget = BudgetAnnualBudget::create([
            'budget_id' => "BDG-{$year}-0001",
            'year' => $year,
            'program_id' => $prog->id,
            'budget_plan' => $approved,
            'budget_approved' => $approved,
            'plan_m01' => $monthly, 'plan_m02' => $monthly, 'plan_m03' => $monthly,
            'plan_m04' => $monthly, 'plan_m05' => $monthly, 'plan_m06' => $monthly,
            'plan_m07' => $monthly, 'plan_m08' => $monthly, 'plan_m09' => $monthly,
            'plan_m10' => $monthly, 'plan_m11' => $monthly, 'plan_m12' => $monthly,
        ]);

        $rule = BudgetTaxRule::create([
            'rule_id' => 'RMS-QA',
            'name' => 'PPN 11% + PPh 2%',
            'is_ppn_included' => false,
            'dpp_factor' => 1.0,
            'ppn_rate' => 11.0,
            'pph_rate' => 2.0,
            'status' => 'Aktif',
        ]);

        return compact('cat', 'prog', 'budget', 'rule');
    }

    public function test_scenario_1_and_2_tax_and_extra_cost_calculation(): void
    {
        $m = $this->seedMaster(2026, 120000000);

        // Scenario 2: Nominal Pokok 10jt, Biaya Tambahan 1jt -> Approved 11jt, DPP 10jt, PPN 1.1jt, PPh 200rb -> Tagihan Bersih 11.9jt
        $calc = $this->service->calculateTax($m['rule'], 10000000, 1000000);

        $this->assertEquals(11000000.0, $calc['approved_amount']);
        $this->assertEquals(10000000.0, $calc['dpp']);
        $this->assertEquals(1100000.0, $calc['ppn']);
        $this->assertEquals(200000.0, $calc['pph']);
        $this->assertEquals(11900000.0, $calc['bill_amount']);
    }

    public function test_scenario_3_partial_payment_and_overpayment_prevention(): void
    {
        $m = $this->seedMaster(2026, 120000000);
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $inv = BudgetInvoice::create([
            'invoice_id' => 'INV-QA-001',
            'budget_id' => $m['budget']->id,
            'vendor_name' => 'PT QA Vendor',
            'invoice_number' => 'INV/QA/001',
            'invoice_date' => '2026-01-10',
            'due_date' => '2026-02-10',
            'initial_amount' => 11000000,
            'extra_cost' => 1000000,
            'dpp' => 10000000,
            'ppn' => 1100000,
            'pph' => 200000,
            'bill_amount' => 11900000,
            'paid_amount' => 0,
            'status' => 'Unpaid',
        ]);

        // First payment: 5,000,000
        $res1 = $this->postJson('/api/v1/admin/budget/payments', [
            'invoice_id' => $inv->id,
            'payment_date' => '2026-01-15',
            'payment_type' => 'DP',
            'amount' => 5000000,
        ]);
        $res1->assertStatus(201);

        // Second payment: 3,000,000
        $res2 = $this->postJson('/api/v1/admin/budget/payments', [
            'invoice_id' => $inv->id,
            'payment_date' => '2026-01-20',
            'payment_type' => 'Termin',
            'amount' => 3000000,
        ]);
        $res2->assertStatus(201);

        $inv->refresh();
        $this->assertEquals(8000000.0, (float)$inv->paid_amount);
        $this->assertEquals('Partially Paid', $inv->status);

        // Attempt overpayment: 4,000,000 (exceeds remaining 3,900,000)
        $resOver = $this->postJson('/api/v1/admin/budget/payments', [
            'invoice_id' => $inv->id,
            'payment_date' => '2026-01-25',
            'payment_type' => 'Pelunasan',
            'amount' => 4000000,
        ]);
        $resOver->assertStatus(422);

        // Pay exact remaining: 3,900,000
        $resFinal = $this->postJson('/api/v1/admin/budget/payments', [
            'invoice_id' => $inv->id,
            'payment_date' => '2026-01-26',
            'payment_type' => 'Pelunasan',
            'amount' => 3900000,
        ]);
        $resFinal->assertStatus(201);

        $inv->refresh();
        $this->assertEquals(11900000.0, (float)$inv->paid_amount);
        $this->assertEquals('Paid', $inv->status);
    }

    public function test_scenario_4_cross_month_and_scenario_5_cross_year_allocation(): void
    {
        // Scenario 4: 16 Jan 2026 - 15 Feb 2026 (16 days in Jan, 15 days in Feb, total 31 days)
        $split1 = $this->service->splitPeriodByMonth('2026-01-16', '2026-02-15');
        $this->assertEqualsWithDelta(16000000.0, 31000000.0 * $split1['2026-1'], 0.01);
        $this->assertEqualsWithDelta(15000000.0, 31000000.0 * $split1['2026-2'], 0.01);

        // Scenario 5: 22 Dec 2026 - 10 Jan 2027 (10 days in Dec 2026, 10 days in Jan 2027, total 20 days)
        $split2 = $this->service->splitPeriodByMonth('2026-12-22', '2027-01-10');
        $this->assertEqualsWithDelta(10000000.0, 20000000.0 * $split2['2026-12'], 0.01);
        $this->assertEqualsWithDelta(10000000.0, 20000000.0 * $split2['2027-1'], 0.01);

        // Quarter labels
        $this->assertEquals('Q1 2026', $this->service->generateQuarterLabel('2026-01-16', '2026-02-15'));
        $this->assertEquals('Q1-Q2 2026', $this->service->generateQuarterLabel('2026-03-20', '2026-04-10'));
        $this->assertEquals('Q4 2026 - Q1 2027', $this->service->generateQuarterLabel('2026-12-22', '2027-01-10'));
    }

    public function test_security_unauthenticated_and_public_dashboard_data_exposure(): void
    {
        $this->seedMaster(2026, 120000000);

        // Unauthenticated admin endpoint must return 401
        $this->getJson('/api/v1/admin/budget/invoices')->assertStatus(401);

        // Public dashboard must return 200 and not expose sensitive fields
        $pub = $this->getJson('/api/v1/public/budget/dashboard?year=2026');
        $pub->assertStatus(200);
        $content = $pub->getContent();
        $this->assertStringNotContainsString('account_number', $content);
        $this->assertStringNotContainsString('bank_name', $content);
        $this->assertStringNotContainsString('faktur_number', $content);
    }
}
