<?php

namespace Database\Seeders;

use App\Models\BudgetAnnualBudget;
use App\Models\BudgetCategory;
use App\Models\BudgetInvoice;
use App\Models\BudgetPayment;
use App\Models\BudgetProgram;
use App\Models\BudgetRequest;
use App\Models\BudgetTaxRule;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class BudgetMarketingSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Roles & Permissions untuk Modul Budget Marketing
        $permissions = [
            ['name' => 'budget.view', 'group' => 'budget', 'description' => 'Melihat dashboard monitoring dan laporan budget marketing'],
            ['name' => 'budget.master', 'group' => 'budget', 'description' => 'Mengelola master divisi, sub divisi, program, dan rumus pajak'],
            ['name' => 'budget.plan', 'group' => 'budget', 'description' => 'Mengelola dan mendistribusikan budget tahunan per program'],
            ['name' => 'budget.request', 'group' => 'budget', 'description' => 'Membuat pengajuan kegiatan marketing'],
            ['name' => 'budget.approve', 'group' => 'budget', 'description' => 'Menyetujui atau menolak pengajuan kegiatan marketing'],
            ['name' => 'budget.invoice', 'group' => 'budget', 'description' => 'Menginput invoice vendor dan mengunggah dokumen tagihan'],
            ['name' => 'budget.payment', 'group' => 'budget', 'description' => 'Mencatat pembayaran termin/lunas dan bukti potong pajak'],
            ['name' => 'budget.export', 'group' => 'budget', 'description' => 'Mengekspor laporan rekapitulasi budget ke Excel'],
        ];

        $createdPerms = [];
        foreach ($permissions as $p) {
            $createdPerms[$p['name']] = Permission::updateOrCreate(
                ['name' => $p['name']],
                ['group' => $p['group'], 'description' => $p['description']]
            );
        }

        // Roles: budget_admin & branding
        $budgetAdminRole = Role::updateOrCreate(
            ['name' => 'budget_admin'],
            ['label' => 'Marketing Budget Admin', 'description' => 'Akses penuh operasional budget marketing, invoice, dan pembayaran']
        );

        $brandingRole = Role::updateOrCreate(
            ['name' => 'branding'],
            ['label' => 'Branding Staff', 'description' => 'Melihat dashboard, membuat pengajuan kegiatan, dan input invoice']
        );

        $superAdmin = Role::where('name', 'super_admin')->first();
        if ($superAdmin) {
            foreach ($createdPerms as $perm) {
                \Illuminate\Support\Facades\DB::table('role_permissions')->updateOrInsert([
                    'role_id' => $superAdmin->id,
                    'permission_id' => $perm->id,
                ]);
            }
        }

        // Assign all budget perms to budgetAdminRole
        foreach ($createdPerms as $perm) {
            \Illuminate\Support\Facades\DB::table('role_permissions')->updateOrInsert([
                'role_id' => $budgetAdminRole->id,
                'permission_id' => $perm->id,
            ]);
        }

        // Branding role: view, request, invoice
        $brandingPermNames = ['budget.view', 'budget.request', 'budget.invoice'];
        foreach ($brandingPermNames as $pName) {
            if (isset($createdPerms[$pName])) {
                \Illuminate\Support\Facades\DB::table('role_permissions')->updateOrInsert([
                    'role_id' => $brandingRole->id,
                    'permission_id' => $createdPerms[$pName]->id,
                ]);
            }
        }

        // Demo User Budget Admin
        $budgetAdminUser = User::firstOrCreate(
            ['email' => 'budget.admin@kencana.id'],
            [
                'name' => 'Marketing Budget Administrator',
                'username' => 'budget_admin',
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ]
        );
        $budgetAdminUser->roles()->syncWithoutDetaching([$budgetAdminRole->id]);

        // 2. Master Kategori & Subkategori (Divisi & Sub Divisi)
        $categoriesData = [
            // ATL (Above The Line)
            ['category_id' => 'ATL', 'category_name' => 'Above The Line', 'subcategory_id' => 'ATL-01', 'subcategory_name' => 'Iklan Televisi'],
            ['category_id' => 'ATL', 'category_name' => 'Above The Line', 'subcategory_id' => 'ATL-02', 'subcategory_name' => 'Placement Media'],
            ['category_id' => 'ATL', 'category_name' => 'Above The Line', 'subcategory_id' => 'ATL-03', 'subcategory_name' => 'Iklan Out Of Home'],
            ['category_id' => 'ATL', 'category_name' => 'Above The Line', 'subcategory_id' => 'ATL-04', 'subcategory_name' => 'Radio'],
            ['category_id' => 'ATL', 'category_name' => 'Above The Line', 'subcategory_id' => 'ATL-05', 'subcategory_name' => 'Sosial Media'],

            // BTL (Below The Line)
            ['category_id' => 'BTL', 'category_name' => 'Below The Line', 'subcategory_id' => 'BTL-01', 'subcategory_name' => 'CSR'],
            ['category_id' => 'BTL', 'category_name' => 'Below The Line', 'subcategory_id' => 'BTL-02', 'subcategory_name' => 'Event Internal'],
            ['category_id' => 'BTL', 'category_name' => 'Below The Line', 'subcategory_id' => 'BTL-03', 'subcategory_name' => 'Event Eksternal'],

            // OTH (Others)
            ['category_id' => 'OTH', 'category_name' => 'Others', 'subcategory_id' => 'OTH-01', 'subcategory_name' => 'POS Material'],
            ['category_id' => 'OTH', 'category_name' => 'Others', 'subcategory_id' => 'OTH-02', 'subcategory_name' => 'Marketing Assets'],
        ];

        foreach ($categoriesData as $c) {
            BudgetCategory::updateOrInsert(
                ['subcategory_id' => $c['subcategory_id']],
                [
                    'category_id' => $c['category_id'],
                    'category_name' => $c['category_name'],
                    'subcategory_name' => $c['subcategory_name'],
                    'status' => 'Aktif',
                    'updated_at' => now(),
                    'created_at' => now(),
                ]
            );
        }

        // 3. Master Program Kerja Standar Kencana
        $programsData = [
            ['program_id' => 'PRG-ATL-01-01', 'name' => 'Cakra Mahkota Kreasi (TV Commercial)', 'subcategory_id' => 'ATL-01', 'pic' => 'David Santoso', 'description' => 'Spot iklan TV nasional prime time'],
            ['program_id' => 'PRG-ATL-01-02', 'name' => 'JTV Jawa Timur Regional TV', 'subcategory_id' => 'ATL-01', 'pic' => 'David Santoso', 'description' => 'Iklan running text & sponsor berita'],
            ['program_id' => 'PRG-ATL-01-03', 'name' => 'Produksi Video TVC & Voice Over', 'subcategory_id' => 'ATL-01', 'pic' => 'Tim Branding', 'description' => 'Shooting & mastering audio visual TVC'],
            ['program_id' => 'PRG-ATL-02-01', 'name' => 'Synergy Media Placement', 'subcategory_id' => 'ATL-02', 'pic' => 'Anita W.', 'description' => 'Media online & portal berita nasional'],
            ['program_id' => 'PRG-ATL-02-02', 'name' => 'Konstruksi Media Majalah & Portal', 'subcategory_id' => 'ATL-02', 'pic' => 'Anita W.', 'description' => 'Artikel advertorial industri baja ringan'],
            ['program_id' => 'PRG-ATL-03-01', 'name' => 'Billboard Jalur Pantura & Bandara Juanda', 'subcategory_id' => 'ATL-03', 'pic' => 'Rian H.', 'description' => 'Sewa titik baliho strategis'],
            ['program_id' => 'PRG-ATL-04-01', 'name' => 'Spot Radio Suara Surabaya & Prambors', 'subcategory_id' => 'ATL-04', 'pic' => 'Citra L.', 'description' => 'Adlibs dan jingle radio jam berangkat kerja'],
            ['program_id' => 'PRG-ATL-05-01', 'name' => 'Meta & TikTok Ads Performance Campaign', 'subcategory_id' => 'ATL-05', 'pic' => 'Citra L.', 'description' => 'Paid traffic website & lead generation'],
            ['program_id' => 'PRG-BTL-01-01', 'name' => 'Kencana Peduli Tukang & Sertifikasi Aplikator', 'subcategory_id' => 'BTL-01', 'pic' => 'Eko S.', 'description' => 'Pelatihan pasang baja ringan ber-SNI'],
            ['program_id' => 'PRG-BTL-02-01', 'name' => 'Gathering Distributor & Mitra Nasional 2026', 'subcategory_id' => 'BTL-02', 'pic' => 'Eko S.', 'description' => 'Apresiasi mitra distributor terbaik'],
            ['program_id' => 'PRG-BTL-03-01', 'name' => 'Pameran Indobuildtech & Megabuild Surabaya', 'subcategory_id' => 'BTL-03', 'pic' => 'Eko S.', 'description' => 'Booth pameran arsitektur & material bangunan'],
            ['program_id' => 'PRG-OTH-01-01', 'name' => 'Spanduk, X-Banner & Neon Box Toko Baja', 'subcategory_id' => 'OTH-01', 'pic' => 'Maya P.', 'description' => 'Branding outlet ritel rekanan Kencana'],
            ['program_id' => 'PRG-OTH-02-01', 'name' => 'Katalog Produk, Merchandise & Kalender Korporat', 'subcategory_id' => 'OTH-02', 'pic' => 'Maya P.', 'description' => 'Pengadaan aset cetak marketing'],
        ];

        foreach ($programsData as $p) {
            BudgetProgram::updateOrInsert(
                ['program_id' => $p['program_id']],
                [
                    'name' => $p['name'],
                    'subcategory_id' => $p['subcategory_id'],
                    'pic' => $p['pic'],
                    'description' => $p['description'],
                    'status' => 'Aktif',
                    'updated_at' => now(),
                    'created_at' => now(),
                ]
            );
        }

        // 4. Master Rumus Pajak
        $taxRulesData = [
            [
                'rule_id' => 'RMS-PPN11-PPH23',
                'name' => 'PPN 11% (Exclude) & PPh 23 (2%)',
                'is_ppn_included' => false,
                'dpp_factor' => 1.0000,
                'ppn_rate' => 11.00,
                'pph_rate' => 2.00,
                'description' => 'Jasa agensi/periklanan badan usaha: DPP = Nominal, PPN 11%, PPh 23 dipotong 2%',
            ],
            [
                'rule_id' => 'RMS-PPN11-INCL-PPH23',
                'name' => 'PPN 11% (Include) & PPh 23 (2%)',
                'is_ppn_included' => true,
                'dpp_factor' => 1.0000,
                'ppn_rate' => 11.00,
                'pph_rate' => 2.00,
                'description' => 'Nominal tagihan sudah include PPN, PPh 23 dipotong 2%',
            ],
            [
                'rule_id' => 'RMS-NONPPN-PPH21',
                'name' => 'Non-PPN & PPh 21 (2.5%)',
                'is_ppn_included' => false,
                'dpp_factor' => 1.0000,
                'ppn_rate' => 0.00,
                'pph_rate' => 2.50,
                'description' => 'Jasa perorangan / freelancer / KOL ber-NPWP',
            ],
            [
                'rule_id' => 'RMS-PPN11-NONPPH',
                'name' => 'PPN 11% (Exclude) & Tanpa PPh',
                'is_ppn_included' => false,
                'dpp_factor' => 1.0000,
                'ppn_rate' => 11.00,
                'pph_rate' => 0.00,
                'description' => 'Pengadaan barang fisik non-jasa dengan faktur pajak',
            ],
            [
                'rule_id' => 'RMS-NONPAJAK',
                'name' => 'Non-Pajak (0%)',
                'is_ppn_included' => false,
                'dpp_factor' => 1.0000,
                'ppn_rate' => 0.00,
                'pph_rate' => 0.00,
                'description' => 'Pengeluaran kas kecil atau vendor non-PKP tanpa potongan pajak',
            ],
        ];

        foreach ($taxRulesData as $tr) {
            BudgetTaxRule::updateOrInsert(
                ['rule_id' => $tr['rule_id']],
                array_merge($tr, ['status' => 'Aktif', 'updated_at' => now(), 'created_at' => now()])
            );
        }

        // 5. Budget Tahunan 2026 & Distribusi 12 Bulan
        $currentYear = 2026;
        $budgetSeedMap = [
            'PRG-ATL-01-01' => 2500000000, // 2.5 M
            'PRG-ATL-01-02' => 2000000000, // 2.0 M
            'PRG-ATL-01-03' => 1500000000, // 1.5 M
            'PRG-ATL-02-01' => 2200000000, // 2.2 M
            'PRG-ATL-02-02' => 1800000000, // 1.8 M
            'PRG-ATL-03-01' => 2500000000, // 2.5 M
            'PRG-ATL-04-01' => 1500000000, // 1.5 M
            'PRG-ATL-05-01' => 2000000000, // 2.0 M
            'PRG-BTL-01-01' => 2500000000, // 2.5 M
            'PRG-BTL-02-01' => 2500000000, // 2.5 M
            'PRG-BTL-03-01' => 4000000000, // 4.0 M
            'PRG-OTH-01-01' => 3000000000, // 3.0 M
            'PRG-OTH-02-01' => 2000000000, // 2.0 M
        ];

        foreach ($budgetSeedMap as $prgCode => $approvedAmount) {
            $program = BudgetProgram::where('program_id', $prgCode)->first();
            if (!$program) continue;

            $perMonth = round($approvedAmount / 12, 2);
            $lastMonth = $approvedAmount - ($perMonth * 11);

            $budgetId = sprintf("BDG-%d-%s", $currentYear, str_replace(['PRG-', '-'], ['', ''], $prgCode));

            BudgetAnnualBudget::updateOrInsert(
                [
                    'year' => $currentYear,
                    'program_id' => $program->id,
                ],
                [
                    'budget_id' => $budgetId,
                    'budget_plan' => $approvedAmount,
                    'budget_approved' => $approvedAmount,
                    'distribution_type' => 'flat',
                    'plan_m01' => $perMonth,
                    'plan_m02' => $perMonth,
                    'plan_m03' => $perMonth,
                    'plan_m04' => $perMonth,
                    'plan_m05' => $perMonth,
                    'plan_m06' => $perMonth,
                    'plan_m07' => $perMonth,
                    'plan_m08' => $perMonth,
                    'plan_m09' => $perMonth,
                    'plan_m10' => $perMonth,
                    'plan_m11' => $perMonth,
                    'plan_m12' => $lastMonth,
                    'notes' => 'Alokasi budget tahun anggaran ' . $currentYear,
                    'created_by' => $budgetAdminUser->id,
                    'updated_at' => now(),
                    'created_at' => now(),
                ]
            );
        }

        // 6. Sample Pengajuan Kegiatan (Requests)
        $sampleBudget = BudgetAnnualBudget::first();
        if ($sampleBudget) {
            $req1 = BudgetRequest::updateOrInsert(
                ['request_id' => 'REQ-2026-0001'],
                [
                    'budget_id' => $sampleBudget->id,
                    'submission_date' => Carbon::parse('2026-01-10'),
                    'activity_name' => 'Penayangan TVC Kencana Baja Ringan Edisi Awal Tahun',
                    'vendor_plan' => 'PT Cakra Mahkota Kreasi',
                    'submission_amount' => 250000000,
                    'approved_amount' => 250000000,
                    'status' => 'Disetujui',
                    'approval_date' => Carbon::parse('2026-01-12'),
                    'approved_by' => $budgetAdminUser->id,
                    'purpose' => 'Brand awareness kuartal 1',
                    'benefit' => 'Jangkauan audiens 3.5 juta pemirsa TV nasional',
                    'target_kpi' => 'CTR 3.5% & brand recall',
                    'created_by' => $budgetAdminUser->id,
                    'updated_at' => now(),
                    'created_at' => now(),
                ]
            );

            // 7. Sample Invoices & Payments
            $taxRule = BudgetTaxRule::where('rule_id', 'RMS-PPN11-PPH23')->first();
            $inv1 = BudgetInvoice::updateOrInsert(
                ['invoice_id' => 'INV-2026-0001'],
                [
                    'budget_id' => $sampleBudget->id,
                    'request_id' => 1,
                    'tax_rule_id' => $taxRule?->id,
                    'vendor_name' => 'PT Cakra Mahkota Kreasi',
                    'invoice_number' => 'CMK/INV/2026/012',
                    'invoice_date' => Carbon::parse('2026-01-15'),
                    'due_date' => Carbon::parse('2026-02-15'),
                    'initial_amount' => 250000000,
                    'dpp' => 250000000,
                    'ppn' => 27500000, // 11%
                    'pph' => 5000000,  // 2%
                    'bill_amount' => 272500000, // DPP + PPN - PPH
                    'paid_amount' => 272500000,
                    'status' => 'Paid',
                    'faktur_number' => '010.002-26.12345678',
                    'activity_name' => 'Penayangan TVC Kencana Bulan Januari',
                    'period' => 'Januari 2026',
                    'branch' => 'Head Office Surabaya',
                    'created_by' => $budgetAdminUser->id,
                    'updated_at' => now(),
                    'created_at' => now(),
                ]
            );

            $invObj = BudgetInvoice::where('invoice_id', 'INV-2026-0001')->first();
            if ($invObj) {
                // Payment 1
                BudgetPayment::updateOrInsert(
                    ['payment_id' => 'PAY-2026-0001'],
                    [
                        'invoice_id' => $invObj->id,
                        'payment_date' => Carbon::parse('2026-01-20'),
                        'payment_type' => 'Full Payment',
                        'amount' => 272500000,
                        'receipt_number' => 'BCA-TRF-987654321',
                        'withholding_tax_number' => 'BUPOT-23-2026-001',
                        'notes' => 'Pembayaran lunas TVC Januari',
                        'created_by' => $budgetAdminUser->id,
                        'updated_at' => now(),
                        'created_at' => now(),
                    ]
                );
            }

            // Sample Invoice 2 (Partially Paid)
            BudgetInvoice::updateOrInsert(
                ['invoice_id' => 'INV-2026-0002'],
                [
                    'budget_id' => $sampleBudget->id,
                    'request_id' => null,
                    'tax_rule_id' => $taxRule?->id,
                    'vendor_name' => 'PT Media Nusantara Visual',
                    'invoice_number' => 'MNV/FEB/0091',
                    'invoice_date' => Carbon::parse('2026-02-05'),
                    'due_date' => Carbon::parse('2026-03-05'),
                    'initial_amount' => 100000000,
                    'dpp' => 100000000,
                    'ppn' => 11000000,
                    'pph' => 2000000,
                    'bill_amount' => 109000000,
                    'paid_amount' => 54500000,
                    'status' => 'Partially Paid',
                    'activity_name' => 'Produksi Material Iklan TVC Batch 2',
                    'period' => 'Februari 2026',
                    'created_by' => $budgetAdminUser->id,
                    'updated_at' => now(),
                    'created_at' => now(),
                ]
            );

            $invObj2 = BudgetInvoice::where('invoice_id', 'INV-2026-0002')->first();
            if ($invObj2) {
                BudgetPayment::updateOrInsert(
                    ['payment_id' => 'PAY-2026-0002'],
                    [
                        'invoice_id' => $invObj2->id,
                        'payment_date' => Carbon::parse('2026-02-10'),
                        'payment_type' => 'DP',
                        'amount' => 54500000,
                        'receipt_number' => 'BCA-DP-556677',
                        'notes' => 'DP 50% produksi',
                        'created_by' => $budgetAdminUser->id,
                        'updated_at' => now(),
                        'created_at' => now(),
                    ]
                );
            }
        }
    }
}
