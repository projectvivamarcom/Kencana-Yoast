<?php

namespace Database\Seeders;

use App\Enums\VerificationStatus;
use App\Models\Branch;
use App\Models\Event;
use App\Models\EventBudgetAccount;
use App\Models\EventBudgetTransaction;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class EventV2DemoSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::first();
        $userId = $user?->id ?? 1;
        $userName = $user?->name ?? 'Admin Kencana';

        $branches = Branch::all();
        if ($branches->isEmpty()) {
            $this->command?->warn('No branches found. Skipping EventV2DemoSeeder.');
            return;
        }

        $baratBranch = $branches->firstWhere('name', 'JAKARTA') ?? $branches->first();
        $timurBranch = $branches->firstWhere('name', 'SURABAYA') ?? $branches->last();

        $year = (int) date('Y'); // 2026

        // 1. Seed sample Events (multi-day & single-day)
        $sampleEvents = [
            [
                'code' => 'JKT-GATH-2612-01',
                'name' => 'Gathering Customer Kontraktor Jabodetabek',
                'type' => 'gathering_internal',
                'event_category' => 'Gathering Customer',
                'start_date' => "{$year}-12-03",
                'end_date' => "{$year}-12-05",
                'branch_id' => $baratBranch->id,
                'area' => 'Indonesia Barat',
                'pic_staff_code' => 'staff_event_1',
                'location' => 'Hotel Mulia Senayan, Jakarta',
                'pic_name' => 'Budi Santoso',
                'goal' => 'sales',
                'theme_product' => 'Kencana Truss & Hollow Galvanis',
                'target_participants' => 120,
                'target_leads' => 45,
                'proposal_cost' => 35000000,
                'benefit' => 'Meningkatkan loyalitas kontraktor tier-1 Jabodetabek dan menghasilkan pipeline proyek Q1 senilai Rp1,5 Miliar.',
                'verification_status' => VerificationStatus::TERVERIFIKASI->value,
            ],
            [
                'code' => 'SBY-EXHB-2612-01',
                'name' => 'IndoBuildTech Expo Surabaya 2026',
                'type' => 'join_external',
                'event_category' => 'Exhibition',
                'start_date' => "{$year}-12-10",
                'end_date' => "{$year}-12-13",
                'branch_id' => $timurBranch->id,
                'area' => 'Indonesia Timur',
                'pic_staff_code' => 'staff_event_2',
                'location' => 'Grand City Convex, Surabaya',
                'pic_name' => 'Rina Wijaya',
                'goal' => 'awareness',
                'theme_product' => 'Atap UPVC & Structural Decking',
                'target_participants' => 500,
                'target_leads' => 150,
                'proposal_cost' => 48000000,
                'benefit' => 'Memperluas brand awareness produk atap UPVC di Jawa Timur serta akuisisi 150+ leads developer & aplikator.',
                'verification_status' => VerificationStatus::TERVERIFIKASI->value,
            ],
            [
                'code' => 'JKT-SPON-2612-01',
                'name' => 'Sponsorship Seminar Arsitektur Nasional',
                'type' => 'join_external',
                'event_category' => 'Sponsorship',
                'start_date' => "{$year}-12-18",
                'end_date' => "{$year}-12-18",
                'branch_id' => $baratBranch->id,
                'area' => 'Indonesia Barat',
                'pic_staff_code' => 'staff_event_1',
                'location' => 'ICE BSD, Tangerang',
                'pic_name' => 'Andi Pratama',
                'goal' => 'relationship',
                'theme_product' => 'Kencana EcoSpan & Louvre',
                'target_participants' => 200,
                'target_leads' => 60,
                'proposal_cost' => 20000000,
                'benefit' => 'Menjalin kemitraan strategis dengan 200 arsitek dan konsultan perencana untuk spesifikasi material Kencana.',
                'verification_status' => VerificationStatus::BELUM_DIPERIKSA->value,
            ],
            [
                'code' => 'SBY-CSR-2612-01',
                'name' => 'CSR Renovasi Atap Sekolah Dasar Sidoarjo',
                'type' => 'gathering_internal',
                'event_category' => 'CSR',
                'start_date' => "{$year}-12-21",
                'end_date' => "{$year}-12-22",
                'branch_id' => $timurBranch->id,
                'area' => 'Indonesia Timur',
                'pic_staff_code' => 'staff_event_2',
                'location' => 'SDN 1 Sidoarjo, Jawa Timur',
                'pic_name' => 'Dewi Lestari',
                'goal' => 'awareness',
                'theme_product' => 'Atap Zincalume Kencana',
                'target_participants' => 80,
                'target_leads' => 10,
                'proposal_cost' => 15000000,
                'benefit' => 'Meningkatkan citra positif perusahaan di masyarakat sekitar pabrik dan liputan media lokal.',
                'verification_status' => VerificationStatus::TERVERIFIKASI->value,
            ],
        ];

        $createdEvents = [];
        foreach ($sampleEvents as $ev) {
            $event = Event::updateOrCreate(
                ['code' => $ev['code']],
                array_merge($ev, [
                    'slug' => Str::slug($ev['name']) . '-' . strtolower($ev['code']),
                    'event_date' => $ev['start_date'],
                    'pic_user_id' => $userId,
                    'theme_industry_fit' => 'ya',
                    'can_introduce_product' => 'ya',
                    'estimated_relevance_pct' => 85,
                    'estimated_relevance_basis' => $ev['benefit'],
                    'team_budget' => 0,
                    'submitter_email' => $user?->email ?? 'marketing@kencana.co.id',
                ])
            );
            $createdEvents[$ev['code']] = $event;
        }

        // 2. Seed Budget Accounts (2026 & 2027)
        $accBarat2026 = EventBudgetAccount::firstOrCreate(
            ['fiscal_year' => $year, 'staff_code' => 'staff_event_1'],
            [
                'area' => 'Indonesia Barat',
                'staff_name' => 'Staff Event 1 (Barat)',
                'initial_balance' => 0,
                'total_in' => 0,
                'total_out' => 0,
                'current_balance' => 0,
                'created_by' => $userId,
            ]
        );

        $accTimur2026 = EventBudgetAccount::firstOrCreate(
            ['fiscal_year' => $year, 'staff_code' => 'staff_event_2'],
            [
                'area' => 'Indonesia Timur',
                'staff_name' => 'Staff Event 2 (Timur)',
                'initial_balance' => 0,
                'total_in' => 0,
                'total_out' => 0,
                'current_balance' => 0,
                'created_by' => $userId,
            ]
        );

        // 2027 Accounts (example from spec: Rp100.000.000 each)
        $accBarat2027 = EventBudgetAccount::firstOrCreate(
            ['fiscal_year' => $year + 1, 'staff_code' => 'staff_event_1'],
            [
                'area' => 'Indonesia Barat',
                'staff_name' => 'Staff Event 1 (Barat)',
                'initial_balance' => 100000000,
                'total_in' => 0,
                'total_out' => 0,
                'current_balance' => 100000000,
                'created_by' => $userId,
            ]
        );

        $accTimur2027 = EventBudgetAccount::firstOrCreate(
            ['fiscal_year' => $year + 1, 'staff_code' => 'staff_event_2'],
            [
                'area' => 'Indonesia Timur',
                'staff_name' => 'Staff Event 2 (Timur)',
                'initial_balance' => 100000000,
                'total_in' => 0,
                'total_out' => 0,
                'current_balance' => 100000000,
                'created_by' => $userId,
            ]
        );

        // Seed transactions for 2026 if empty
        if (EventBudgetTransaction::where('fiscal_year', $year)->count() === 0) {
            // Barat: +100jt, -35jt = 65jt
            $accBarat2026->update([
                'total_in' => 100000000,
                'total_out' => 35000000,
                'current_balance' => 65000000,
            ]);

            EventBudgetTransaction::create([
                'transaction_code' => "TRX-{$year}-BARAT01",
                'account_id' => $accBarat2026->id,
                'fiscal_year' => $year,
                'staff_code' => 'staff_event_1',
                'type' => 'IN',
                'branch_name' => 'Indonesia Barat',
                'transaction_date' => "{$year}-11-01",
                'category' => 'Tambah Anggaran',
                'description' => 'Alokasi Anggaran Event Area Barat Q4',
                'amount' => 100000000,
                'balance_before' => 0,
                'balance_after' => 100000000,
                'created_by' => $userId,
                'created_by_name' => $userName,
            ]);

            EventBudgetTransaction::create([
                'transaction_code' => "OUT-{$year}-BARAT01",
                'account_id' => $accBarat2026->id,
                'fiscal_year' => $year,
                'staff_code' => 'staff_event_1',
                'type' => 'OUT',
                'event_id' => $createdEvents['JKT-GATH-2612-01']->id ?? null,
                'branch_name' => $baratBranch->name,
                'transaction_date' => "{$year}-12-03",
                'category' => 'Venue & Konsumsi',
                'description' => 'Pembayaran Venue & Konsumsi Gathering Customer Jabodetabek',
                'amount' => 35000000,
                'balance_before' => 100000000,
                'balance_after' => 65000000,
                'created_by' => $userId,
                'created_by_name' => $userName,
            ]);

            // Timur: +100jt, -48jt = 52jt
            $accTimur2026->update([
                'total_in' => 100000000,
                'total_out' => 48000000,
                'current_balance' => 52000000,
            ]);

            EventBudgetTransaction::create([
                'transaction_code' => "TRX-{$year}-TIMUR01",
                'account_id' => $accTimur2026->id,
                'fiscal_year' => $year,
                'staff_code' => 'staff_event_2',
                'type' => 'IN',
                'branch_name' => 'Indonesia Timur',
                'transaction_date' => "{$year}-11-02",
                'category' => 'Tambah Anggaran',
                'description' => 'Alokasi Anggaran Event Area Timur Q4',
                'amount' => 100000000,
                'balance_before' => 0,
                'balance_after' => 100000000,
                'created_by' => $userId,
                'created_by_name' => $userName,
            ]);

            EventBudgetTransaction::create([
                'transaction_code' => "OUT-{$year}-TIMUR01",
                'account_id' => $accTimur2026->id,
                'fiscal_year' => $year,
                'staff_code' => 'staff_event_2',
                'type' => 'OUT',
                'event_id' => $createdEvents['SBY-EXHB-2612-01']->id ?? null,
                'branch_name' => $timurBranch->name,
                'transaction_date' => "{$year}-12-10",
                'category' => 'Produksi Booth',
                'description' => 'Biaya Sewa Lahan & Produksi Booth IndoBuildTech Surabaya',
                'amount' => 48000000,
                'balance_before' => 100000000,
                'balance_after' => 52000000,
                'created_by' => $userId,
                'created_by_name' => $userName,
            ]);
        }
    }
}
