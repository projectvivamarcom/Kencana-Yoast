<?php

namespace Database\Seeders;

use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CrmSampleSeeder extends Seeder
{
    public function run(): void
    {
        $now = Carbon::now();

        // 1. Sources
        $sourceNames = [
            ['name' => 'Digital Marketing', 'category' => 'DIGITAL'],
            ['name' => 'Website', 'category' => 'DIGITAL'],
            ['name' => 'Organic', 'category' => 'DIGITAL'],
            ['name' => 'Sosmed', 'category' => 'DIGITAL'],
            ['name' => 'Event', 'category' => 'EVENT'],
            ['name' => 'Database Kencana', 'category' => 'DATABASE'],
        ];
        $sourceIds = [];
        foreach ($sourceNames as $s) {
            DB::table('crm_sources')->updateOrInsert(['name' => $s['name']], $s);
            $sourceIds[$s['name']] = DB::table('crm_sources')->where('name', $s['name'])->value('id');
        }

        // 2. Events
        $eventNames = [
            'PERSEBAYA VS PERSIB',
            'MPX INDO',
            'Connext Surabaya',
            'INT.SPIRE ITS',
            'INT.SPIRE 2026',
        ];
        $eventIds = [];
        foreach ($eventNames as $name) {
            DB::table('crm_events')->updateOrInsert(['name' => $name], ['name' => $name]);
            $eventIds[$name] = DB::table('crm_events')->where('name', $name)->value('id');
        }

        // 3. Sample Leads (subset from LAPORAN_DETAIL_PERFORMANCE_TELEMARKETING_2026.xlsx)
        $leads = [
            ['lead_code' => 'LEAD-000001', 'name' => 'Ummi', 'phone_raw' => '082227603719', 'phone_normalized' => '082227603719', 'location' => 'Situbondo', 'source' => 'Digital Marketing', 'event' => null, 'status' => 'Follow Up', 'next_fu' => $now->copy()->subDays(5), 'order_count' => 0],
            ['lead_code' => 'LEAD-000002', 'name' => 'Mundakir', 'phone_raw' => '083865623000', 'phone_normalized' => '083865623000', 'location' => 'Boyolali', 'source' => 'Digital Marketing', 'event' => null, 'status' => 'Follow Up', 'next_fu' => $now->copy()->subDays(2), 'order_count' => 0],
            ['lead_code' => 'LEAD-000003', 'name' => 'Kadek', 'phone_raw' => '081805460589', 'phone_normalized' => '081805460589', 'location' => 'Denpasar', 'source' => 'Digital Marketing', 'event' => null, 'status' => 'Follow Up', 'next_fu' => $now->copy(), 'order_count' => 0],
            ['lead_code' => 'LEAD-000004', 'name' => 'Kezia', 'phone_raw' => '082141404878', 'phone_normalized' => '082141404878', 'location' => 'Surabaya', 'source' => 'Digital Marketing', 'event' => null, 'status' => 'Follow Up', 'next_fu' => $now->copy(), 'order_count' => 0],
            ['lead_code' => 'LEAD-000005', 'name' => 'WIWIT', 'phone_raw' => '85727684338', 'phone_normalized' => '085727684338', 'location' => 'Surabaya', 'source' => 'Event', 'event' => 'PERSEBAYA VS PERSIB', 'status' => 'Follow Up', 'next_fu' => $now->copy()->addDays(10), 'order_count' => 0],
            ['lead_code' => 'LEAD-000006', 'name' => 'ZAENAL', 'phone_raw' => '8156882708', 'phone_normalized' => '08156882708', 'location' => 'Surabaya', 'source' => 'Event', 'event' => 'PERSEBAYA VS PERSIB', 'status' => 'Follow Up', 'next_fu' => $now->copy()->addDays(14), 'order_count' => 0],
            ['lead_code' => 'LEAD-000007', 'name' => 'Daniel', 'phone_raw' => '85749452989', 'phone_normalized' => '085749452989', 'location' => 'Surabaya', 'source' => 'Event', 'event' => 'MPX INDO', 'status' => 'Follow Up', 'next_fu' => $now->copy()->addDays(20), 'order_count' => 0],
            ['lead_code' => 'LEAD-000008', 'name' => 'Ayesha Maulida', 'phone_raw' => '081219564242', 'phone_normalized' => '081219564242', 'location' => 'ITS Surabaya', 'source' => 'Event', 'event' => 'INT.SPIRE ITS', 'status' => 'Follow Up', 'next_fu' => $now->copy()->addDays(30), 'order_count' => 0],
            ['lead_code' => 'LEAD-000009', 'name' => 'Pangky (Griyanggita)', 'phone_raw' => '08563318409', 'phone_normalized' => '08563318409', 'location' => 'Surabaya', 'source' => 'Event', 'event' => 'INT.SPIRE 2026', 'status' => 'Follow Up', 'next_fu' => $now->copy()->addDays(35), 'order_count' => 0],
            ['lead_code' => 'LEAD-000010', 'name' => 'Imam Husni Al Akbar', 'phone_raw' => '081515454526', 'phone_normalized' => '081515454526', 'location' => 'Surabaya', 'source' => 'Database Kencana', 'event' => null, 'status' => 'Order', 'next_fu' => $now->copy()->addMonths(3), 'order_count' => 2],
            ['lead_code' => 'LEAD-000011', 'name' => 'Maurit Simorangkir', 'phone_raw' => '085231934333', 'phone_normalized' => '085231934333', 'location' => 'Surabaya', 'source' => 'Organic', 'event' => null, 'status' => 'Order', 'next_fu' => $now->copy()->addMonths(3), 'order_count' => 1],
            ['lead_code' => 'LEAD-000012', 'name' => 'Iswahyudi Indra Kusuma', 'phone_raw' => '081227497222', 'phone_normalized' => '081227497222', 'location' => 'Yogyakarta', 'source' => 'Database Kencana', 'event' => null, 'status' => 'Order', 'next_fu' => $now->copy()->addMonths(3), 'order_count' => 1],
            ['lead_code' => 'LEAD-000013', 'name' => 'Sitapangi Nusa Bangun', 'phone_raw' => '082252920832', 'phone_normalized' => '082252920832', 'location' => 'Batang', 'source' => 'Digital Marketing', 'event' => null, 'status' => 'Order', 'next_fu' => $now->copy()->addMonths(3), 'order_count' => 1],
            ['lead_code' => 'LEAD-000014', 'name' => 'Sugiyanto', 'phone_raw' => '081359870296', 'phone_normalized' => '081359870296', 'location' => 'Kalimantan Selatan', 'source' => 'Database Kencana', 'event' => null, 'status' => 'Order', 'next_fu' => $now->copy()->addMonths(3), 'order_count' => 1],
        ];

        $leadIds = [];
        foreach ($leads as $l) {
            DB::table('crm_leads')->updateOrInsert(
                ['phone_normalized' => $l['phone_normalized']],
                [
                    'lead_code' => $l['lead_code'],
                    'phone_raw' => $l['phone_raw'],
                    'name' => $l['name'],
                    'location' => $l['location'],
                    'source_id' => $sourceIds[$l['source']] ?? null,
                    'event_id' => $l['event'] ? ($eventIds[$l['event']] ?? null) : null,
                    'pic_id' => 1,
                    'status' => $l['status'],
                    'next_follow_up_at' => $l['next_fu'],
                    'order_count' => $l['order_count'],
                ]
            );
            $leadIds[$l['lead_code']] = DB::table('crm_leads')->where('lead_code', $l['lead_code'])->value('id');
        }

        // 4. Sample Orders
        $orders = [
            ['lead_code' => 'LEAD-000010', 'sp_number' => '1104260807033', 'amount' => 2520300, 'need' => 'Ceiling (0.35) 50 lbr', 'source' => 'Database Kencana'],
            ['lead_code' => 'LEAD-000010', 'sp_number' => '1104260810044', 'amount' => 84600, 'need' => 'Hollow 4X4 (0.30) 2 btg', 'source' => 'Database Kencana'],
            ['lead_code' => 'LEAD-000011', 'sp_number' => '1104260401035', 'amount' => 20957800, 'need' => 'Kanal C75 & Reng TH30', 'source' => 'Organic'],
            ['lead_code' => 'LEAD-000012', 'sp_number' => '1104261116003', 'amount' => 181600000, 'need' => 'Kanal C75 (0.75) 2000 btg', 'source' => 'Database Kencana'],
            ['lead_code' => 'LEAD-000013', 'sp_number' => '1104261116078', 'amount' => 40325000, 'need' => 'Kanal C75 250 btg & Reng 300 btg', 'source' => 'Digital Marketing'],
            ['lead_code' => 'LEAD-000014', 'sp_number' => '1104261207032', 'amount' => 68692290, 'need' => 'Atap KR-5 (0.30) 204 lbr', 'source' => 'Database Kencana'],
        ];

        foreach ($orders as $o) {
            DB::table('crm_orders')->updateOrInsert(
                ['sp_number' => $o['sp_number']],
                [
                    'lead_id' => $leadIds[$o['lead_code']],
                    'order_date' => $now,
                    'amount' => $o['amount'],
                    'need' => $o['need'],
                    'pic_id' => 1,
                    'source_id' => $sourceIds[$o['source']] ?? null,
                ]
            );
        }

        // 5. Daily Call Activity
        DB::table('crm_daily_call_activities')->updateOrInsert(
            ['pic_id' => 1, 'date' => $now->toDateString()],
            ['call_count' => 45]
        );
    }
}
