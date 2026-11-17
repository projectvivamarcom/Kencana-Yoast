<?php

namespace Database\Seeders;

use App\Enums\EventType;
use App\Enums\Goal;
use App\Enums\VerificationStatus;
use App\Models\Branch;
use App\Models\Event;
use App\Models\EventReport;
use App\Models\SalesUpdate;
use App\Models\SurveyResponse;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

class EventDemoSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $admin = User::first();
        $surabaya = Branch::where('city', 'like', '%Surabaya%')->orWhere('name', 'like', '%Surabaya%')->first() ?? Branch::first();
        $jakarta = Branch::where('city', 'like', '%Jakarta%')->orWhere('name', 'like', '%Jakarta%')->first() ?? $surabaya;
        $bandung = Branch::where('city', 'like', '%Bandung%')->orWhere('name', 'like', '%Bandung%')->first() ?? $surabaya;
        $semarang = Branch::where('city', 'like', '%Semarang%')->orWhere('name', 'like', '%Semarang%')->first() ?? $surabaya;

        // 1. DEMO-001: Sales Lolos Layak (Sesuai Manual PDF)
        $event1 = Event::updateOrCreate(
            ['code' => 'DEMO-001'],
            [
                'name' => 'SIMULASI - DEMO 1 Sales (Gathering Toko Baja Ringan Surabaya)',
                'type' => EventType::GATHERING_INTERNAL,
                'event_date' => Carbon::now()->subDays(95)->format('Y-m-d'),
                'branch_id' => $surabaya?->id,
                'location' => 'Surabaya (PUSAT)',
                'pic_name' => 'Budi Santoso',
                'pic_user_id' => $admin?->id,
                'goal' => Goal::SALES,
                'theme_industry_fit' => 'ya',
                'can_introduce_product' => 'ya',
                'theme_product' => 'Kencana Truss Baja Ringan',
                'target_participants' => 50,
                'target_leads' => 15,
                'estimated_relevance_pct' => 80,
                'estimated_relevance_basis' => 'Peserta adalah pemilik toko baja ringan dan kontraktor rekanan aktif Kencana',
                'proposal_cost' => 10000000.00,
                'team_budget' => 2000000.00,
                'verification_status' => VerificationStatus::TERVERIFIKASI,
                'director_decision' => 'Disetujui untuk Diikuti Kembali',
                'director_note' => 'Hasil penjualan H+90 memuaskan melebihi 10x proposal. Direkomendasikan rutin.',
                'survey_token' => 'demo-token-001',
                'submitter_email' => 'admin@kencana.id',
            ]
        );

        EventReport::updateOrCreate(
            ['event_id' => $event1->id],
            [
                'actual_participants' => 60,
                'valid_leads' => 15,
                'actual_team_cost' => 1800000.00,
                'notes' => 'Acara gathering berjalan baik dan hemat biaya',
            ]
        );

        SalesUpdate::updateOrCreate(
            ['event_id' => $event1->id],
            [
                'revenue' => 150000000.00, // 15x proposal (>= 10x)
                'notes' => 'Closing transaksi toko rekanan melampaui target',
            ]
        );

        // 32 survey responses for DEMO-001 (threshold is 30)
        for ($i = 1; $i <= 32; $i++) {
            SurveyResponse::updateOrCreate(
                ['event_id' => $event1->id, 'email_hash' => hash('sha256', "demo1_user{$i}@kencana.id" . config('app.key'))],
                [
                    'counted' => true,
                    'answers' => [
                        'unaided_brand_recall' => ($i % 2 === 0 ? 'Kencana' : 'Kencana Truss'),
                        'brand_recalled_kencana' => true,
                        'audience_relevance' => true,
                        'is_customer_or_partner' => true,
                        'relationship_score' => 5,
                        'awareness_before' => 3,
                        'awareness_after' => 5,
                        'awareness_uplift' => 2,
                    ],
                ]
            );
        }

        // 2. DEMO-002: Awareness Lolos Layak (Sesuai Manual PDF)
        $event2 = Event::updateOrCreate(
            ['code' => 'DEMO-002'],
            [
                'name' => 'SIMULASI - DEMO 2 Relationship (Pameran Arsitek Bandung)',
                'type' => EventType::JOIN_EXTERNAL,
                'event_date' => Carbon::now()->subDays(20)->format('Y-m-d'),
                'branch_id' => $bandung?->id,
                'location' => 'Bandung',
                'pic_name' => 'Deden',
                'pic_user_id' => $admin?->id,
                'goal' => Goal::RELATIONSHIP,
                'theme_industry_fit' => 'ya',
                'can_introduce_product' => 'ya',
                'theme_product' => 'Kencana Hollow & Galvalum',
                'target_participants' => 30,
                'target_leads' => 10,
                'estimated_relevance_pct' => 90,
                'estimated_relevance_basis' => 'Komunitas arsitek dan kontraktor regional Jawa Barat',
                'proposal_cost' => 15000000.00,
                'team_budget' => 3000000.00,
                'verification_status' => VerificationStatus::TERVERIFIKASI,
                'director_decision' => 'Disetujui untuk Diikuti Kembali',
                'director_note' => 'Kemitraan aplikator dan kontraktor semakin kuat.',
                'survey_token' => 'demo-token-002',
                'submitter_email' => 'admin@kencana.id',
            ]
        );

        EventReport::updateOrCreate(
            ['event_id' => $event2->id],
            [
                'actual_participants' => 25,
                'valid_leads' => 8,
                'actual_team_cost' => 2900000.00,
                'notes' => 'Hubungan mitra cabang bandung sangat solid',
            ]
        );

        for ($i = 1; $i <= 22; $i++) {
            SurveyResponse::updateOrCreate(
                ['event_id' => $event2->id, 'email_hash' => hash('sha256', "demo2_user{$i}@kencana.id" . config('app.key'))],
                [
                    'counted' => true,
                    'answers' => [
                        'unaided_brand_recall' => 'Kencana',
                        'brand_recalled_kencana' => true,
                        'audience_relevance' => true,
                        'is_customer_or_partner' => ($i <= 18),
                        'relationship_score' => ($i <= 15 ? 5 : 4),
                        'awareness_before' => 4,
                        'awareness_after' => 5,
                        'awareness_uplift' => 1,
                    ],
                ]
            );
        }

        // 3. DEMO-003: Awareness (Sesuai Manual PDF)
        $event3 = Event::updateOrCreate(
            ['code' => 'DEMO-003'],
            [
                'name' => 'SIMULASI - DEMO 3 Awareness (Indobuildtech Expo Jakarta)',
                'type' => EventType::JOIN_EXTERNAL,
                'event_date' => Carbon::now()->subDays(10)->format('Y-m-d'),
                'branch_id' => $jakarta?->id,
                'location' => 'Jakarta',
                'pic_name' => 'Hendra',
                'pic_user_id' => $admin?->id,
                'goal' => Goal::AWARENESS,
                'theme_industry_fit' => 'ya',
                'can_introduce_product' => 'ya',
                'theme_product' => 'Genteng Metal & Spandek Kencana',
                'target_participants' => 100,
                'target_leads' => 25,
                'estimated_relevance_pct' => 85,
                'estimated_relevance_basis' => 'Pengunjung expo bahan bangunan skala nasional',
                'proposal_cost' => 25000000.00,
                'team_budget' => 5000000.00,
                'verification_status' => VerificationStatus::TERVERIFIKASI,
                'survey_token' => 'demo-token-003',
                'submitter_email' => 'admin@kencana.id',
            ]
        );

        EventReport::updateOrCreate(
            ['event_id' => $event3->id],
            [
                'actual_participants' => 80,
                'valid_leads' => 25,
                'actual_team_cost' => 4800000.00,
                'notes' => 'Expo berhasil menjangkau banyak pengunjung baru',
            ]
        );

        for ($i = 1; $i <= 35; $i++) {
            $isKencana = ($i <= 23);
            SurveyResponse::updateOrCreate(
                ['event_id' => $event3->id, 'email_hash' => hash('sha256', "demo3_user{$i}@kencana.id" . config('app.key'))],
                [
                    'counted' => true,
                    'answers' => [
                        'unaided_brand_recall' => $isKencana ? 'Kencana' : 'Taso',
                        'brand_recalled_kencana' => $isKencana,
                        'audience_relevance' => ($i <= 31),
                        'is_customer_or_partner' => ($i <= 10),
                        'relationship_score' => 4,
                        'awareness_before' => 3,
                        'awareness_after' => ($i % 2 === 0 ? 4 : 5),
                        'awareness_uplift' => ($i % 2 === 0 ? 1 : 2),
                    ],
                ]
            );
        }

        // 4. DEMO-031: Menunggu H+90 & Belum Final (Halaman 2 PDF Manual)
        $event4 = Event::updateOrCreate(
            ['code' => 'DEMO-031'],
            [
                'name' => 'DEMO-031 — Gathering Customer Workflow Test',
                'type' => EventType::GATHERING_INTERNAL,
                'event_date' => Carbon::now()->subDays(25)->format('Y-m-d'),
                'branch_id' => $surabaya?->id,
                'location' => 'Surabaya (PUSAT)',
                'pic_name' => 'Budi Santoso',
                'pic_user_id' => $admin?->id,
                'goal' => Goal::SALES,
                'theme_industry_fit' => 'ya',
                'can_introduce_product' => 'ya',
                'theme_product' => 'Kencana Truss Baja Ringan',
                'target_participants' => 45,
                'target_leads' => 10,
                'estimated_relevance_pct' => 75,
                'estimated_relevance_basis' => 'Toko mitra binaan cabang Surabaya',
                'proposal_cost' => 1500000.00,
                'team_budget' => 500000.00,
                'verification_status' => VerificationStatus::BELUM_DIPERIKSA,
                'survey_token' => 'demo-token-031',
                'submitter_email' => 'admin@kencana.id',
            ]
        );

        EventReport::updateOrCreate(
            ['event_id' => $event4->id],
            [
                'actual_participants' => 45,
                'valid_leads' => 5,
                'actual_team_cost' => 500000.00,
                'notes' => 'Menunggu laporan omzet H+90 dan kecukupan survei',
            ]
        );
    }
}
