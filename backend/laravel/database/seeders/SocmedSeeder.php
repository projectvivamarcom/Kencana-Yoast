<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class SocmedSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Permissions untuk Social Media
        $permissions = [
            ['name' => 'socmed.view', 'group' => 'socmed', 'description' => 'Melihat daftar rencana konten dan request produksi'],
            ['name' => 'socmed.manage', 'group' => 'socmed', 'description' => 'Membuat, mengedit content plan, menandai posting, dan master data sosmed'],
            ['name' => 'socmed.production', 'group' => 'socmed', 'description' => 'Mengerjakan request, mengubah status produksi, revisi, dan upload hasil'],
            ['name' => 'socmed.analytics', 'group' => 'socmed', 'description' => 'Melihat insight performa konten 7 hari dan analitik akun'],
            ['name' => 'socmed.endorsement', 'group' => 'socmed', 'description' => 'Mengelola modul Paid/Endorsement KOL, screening, SOW/MOU, dan pembayaran'],
            ['name' => 'socmed.calendar', 'group' => 'socmed', 'description' => 'Mengelola kalender konten, bank ide, dan catatan bulanan'],
        ];

        $createdPerms = [];
        foreach ($permissions as $p) {
            $createdPerms[$p['name']] = Permission::updateOrCreate(
                ['name' => $p['name']],
                ['group' => $p['group'], 'description' => $p['description']]
            );
        }

        // 2. Roles: Social Media Analyst & Tim Produksi (Visualitator)
        $analystRole = Role::updateOrCreate(
            ['name' => 'social_media_analyst'],
            [
                'label' => 'Social Media Analyst',
                'description' => 'Mengelola content planning, tracking insight 7 hari, analitik akun, modul endorsement KOL, dan master data'
            ]
        );

        $productionRole = Role::updateOrCreate(
            ['name' => 'production_team'],
            [
                'label' => 'Tim Produksi (Visualitator)',
                'description' => 'Melihat brief request konten, mengubah status produksi, memberikan revisi, dan mengunggah hasil karya'
            ]
        );

        $superAdminRole = Role::where('name', 'super_admin')->first();

        // Super Admin gets all permissions
        if ($superAdminRole) {
            $superAdminRole->permissions()->syncWithoutDetaching(
                collect($createdPerms)->pluck('id')->toArray()
            );
        }

        // Analyst Permissions
        $analystRole->permissions()->syncWithoutDetaching(
            collect($createdPerms)->pluck('id')->toArray()
        );

        // Production Team Permissions (Hanya akses pengerjaan request konten)
        $prodPermIds = collect($createdPerms)
            ->filter(fn($p, $key) => in_array($key, ['socmed.view', 'socmed.production']))
            ->pluck('id')
            ->toArray();
        $productionRole->permissions()->syncWithoutDetaching($prodPermIds);

        // 3. Demo Users
        $analystUser = User::firstOrCreate(
            ['email' => 'analyst@kencana.id'],
            [
                'name' => 'Social Media Analyst',
                'username' => 'analyst',
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ]
        );
        $analystUser->roles()->syncWithoutDetaching([$analystRole->id]);

        $productionUser = User::firstOrCreate(
            ['email' => 'produksi@kencana.id'],
            [
                'name' => 'Visualitator / Tim Produksi',
                'username' => 'produksi',
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ]
        );
        $productionUser->roles()->syncWithoutDetaching([$productionRole->id]);

        // 4. Master Content Pillars (Sesuai Excel Kencana)
        $pillars = [
            ['name' => 'Interaksi', 'code' => 'interaksi', 'description' => 'Membangun kedekatan dengan audiens melalui polling, tanya jawab, kuis', 'target_quota' => 3, 'color' => '#3B82F6'],
            ['name' => 'Edukasi', 'code' => 'edukasi', 'description' => 'Edukasi keunggulan baja ringan SNI, tips konstruksi, cara ukur BMT', 'target_quota' => 5, 'color' => '#10B981'],
            ['name' => 'Informasi', 'code' => 'informasi', 'description' => 'Informasi jaringan cabang, sertifikasi SNI, profil PT Kencana Maju Bersama', 'target_quota' => 2, 'color' => '#F59E0B'],
            ['name' => 'Promosi', 'code' => 'promosi', 'description' => 'Katalog produk unggulan, genteng klasik, seng gelombang, promo berkala', 'target_quota' => 3, 'color' => '#EF4444'],
            ['name' => 'Inspirasi', 'code' => 'inspirasi', 'description' => 'Inspirasi desain rumah modern, arsitektur atap kokoh, estetika bangunan', 'target_quota' => 3, 'color' => '#8B5CF6'],
        ];

        foreach ($pillars as $pil) {
            DB::table('content_pillars')->updateOrInsert(
                ['code' => $pil['code']],
                [
                    'name' => $pil['name'],
                    'description' => $pil['description'],
                    'target_quota' => $pil['target_quota'],
                    'color' => $pil['color'],
                    'is_active' => true,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );
        }

        // 5. Akun Sosial Media Resmi Perusahaan
        $accounts = [
            [
                'platform' => 'instagram',
                'account_name' => 'Kencana Indonesia Official',
                'account_handle' => '@kencana.id',
                'external_id' => 'ig_1784140001',
                'avatar_url' => 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150',
                'is_active' => true,
            ],
            [
                'platform' => 'tiktok',
                'account_name' => 'Kencana Baja Ringan Official',
                'account_handle' => '@kencanaindonesia',
                'external_id' => 'tt_69910002',
                'avatar_url' => 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150',
                'is_active' => true,
            ],
            [
                'platform' => 'youtube',
                'account_name' => 'Kencana Maju Bersama Official',
                'account_handle' => '@KencanaMajuBersama',
                'external_id' => 'yt_UCkencana001',
                'avatar_url' => 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150',
                'is_active' => true,
            ],
        ];

        foreach ($accounts as $acc) {
            DB::table('platform_accounts')->updateOrInsert(
                ['account_handle' => $acc['account_handle']],
                [
                    'platform' => $acc['platform'],
                    'account_name' => $acc['account_name'],
                    'external_id' => $acc['external_id'],
                    'avatar_url' => $acc['avatar_url'],
                    'is_active' => $acc['is_active'],
                    'created_at' => now(),
                    'updated_at' => now(),
                ]
            );
        }

        // 6. Template SOW & MOU Default
        DB::table('contract_templates')->updateOrInsert(
            ['doc_type' => 'MOU'],
            [
                'name' => 'Template Standar Nota Kesepahaman (MOU) Endorsement KOL',
                'body_template' => "SURAT PERJANJIAN KERJA SAMA ENDORSEMENT (MOU)\nNomor: {doc_number}\n\nPada hari ini, {tanggal_hari_ini}, bertempat di Surabaya, telah disepakati kerja sama antara:\n1. PT KENCANA MAJU BERSAMA (Pihak Pertama)\n2. {nama_kol} / {username_kol} (Pihak Kedua)\n\nKedua belah pihak menyepakati hal-hal berikut:\n- Nilai Kontrak: Rp {nilai_kontrak}\n- Status Pajak: {status_pajak}\n- Deliverables: {daftar_deliverables}\n- Pihak Kedua wajib menayangkan konten sesuai timeline yang disepakati.\n- Konten tidak boleh mengandung unsur SARA atau merugikan reputasi brand.",
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]
        );

        DB::table('contract_templates')->updateOrInsert(
            ['doc_type' => 'SOW'],
            [
                'name' => 'Template Standar Statement of Work (SOW) Endorsement',
                'body_template' => "STATEMENT OF WORK (SOW)\nNomor Ref: {doc_number}\n\nRincian Pekerjaan Deliverables:\nKOL: {nama_kol} ({username_kol})\nProduk yang dipromosikan: {kategori_produk}\nDeliverables:\n{daftar_deliverables}\n\nKetentuan Teknis:\n1. Mention akun resmi: @kencana.id\n2. Hashtag wajib: #BajaRinganSNI #KencanaPilihanPasti #AtapKencana\n3. Maksimal revisi: 2 kali\n4. Konten dilarang dihapus minimal selama 6 bulan sejak tayang.",
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ]
        );

        // 7. Master KOL Profiles
        $kols = [
            [
                'name' => 'Mitrabangun Arsitektur',
                'username' => '@mitrabangun',
                'platform' => 'instagram',
                'profile_url' => 'https://instagram.com/mitrabangun',
                'category' => 'Arsitektur & Konstruksi',
                'contact' => '+6281234567890',
                'notes' => 'Spesialis bedah rumah dan edukasi struktur baja ringan kokoh.',
                'rating' => 4.9,
            ],
            [
                'name' => 'Asa Living Home',
                'username' => '@asaliving',
                'platform' => 'instagram',
                'profile_url' => 'https://instagram.com/asaliving',
                'category' => 'Home & Living',
                'contact' => 'asaliving.mgmt@gmail.com',
                'notes' => 'Audience ibu rumah tangga dan renovasi interior-eksterior.',
                'rating' => 4.7,
            ],
            [
                'name' => 'Irianto Tukang Ahli',
                'username' => '@irianto_diy',
                'platform' => 'tiktok',
                'profile_url' => 'https://tiktok.com/@irianto_diy',
                'category' => 'DIY & Tutorial Tukang',
                'contact' => '+6287899887766',
                'notes' => 'Tukang aplikator berpengalaman Surabaya. Biaya CPE sangat efisien (Rp 272).',
                'rating' => 4.8,
            ],
            [
                'name' => 'Dedy Bangun Rumah',
                'username' => '@dedy_arsitek',
                'platform' => 'youtube',
                'profile_url' => 'https://youtube.com/@dedy_arsitek',
                'category' => 'Arsitektur & Review Material',
                'contact' => 'business@dedyarsitek.com',
                'notes' => 'Video durasi panjang, review mendalam kekuatan profil baja ringan Kencana.',
                'rating' => 4.6,
            ],
        ];

        foreach ($kols as $kol) {
            DB::table('kol_profiles')->updateOrInsert(
                ['username' => $kol['username']],
                array_merge($kol, ['created_at' => now(), 'updated_at' => now()])
            );
        }

        // 8. Bank Ide Konten (Tips & Trik)
        $ideas = [
            [
                'title' => 'Cara Membedakan Baja Ringan SNI Asli vs Banci (BMT vs TCT)',
                'idea' => 'Video perbandingan mikro menggunakan mikrometer sekrup untuk mengukur ketebalan base metal thickness (BMT) baja ringan Kencana 0.75 mm asli vs merk tanpa sertifikasi.',
                'reference_urls' => "https://www.tiktok.com/@kontraktor_muda/video/12345\nhttps://www.instagram.com/reel/abc1234",
                'target_product' => 'Kencana Truss BMT 0.75',
                'status' => 'baru',
                'created_by' => $analystUser->id,
            ],
            [
                'title' => 'Tips Mencegah Atap Bocor Saat Musim Hujan dengan Genteng Klasik',
                'idea' => 'Carousel 5 slide infografis: sudut kemiringan atap ideal, overlapping genteng metal pasir yang tepat, dan pemilihan sekrup roofing anti karat.',
                'reference_urls' => "https://www.instagram.com/p/edukasi_atap_01",
                'target_product' => 'Genteng Metal Pasir Klasik',
                'status' => 'baru',
                'created_by' => $analystUser->id,
            ],
            [
                'title' => 'Vlog Kunjungan Pabrik: Uji Tarik Baja Ringan Kencana Berstandar SNI',
                'idea' => 'Shorts & Reels memperlihatkan mesin uji lab Kencana di Mojokerto / Surabaya dengan sertifikat uji tarik dan cap SNI timbul.',
                'reference_urls' => "https://www.youtube.com/shorts/lab_kencana",
                'target_product' => 'Struktur Baja Ringan SNI',
                'status' => 'dipakai',
                'created_by' => $analystUser->id,
            ],
        ];

        foreach ($ideas as $idea) {
            DB::table('content_ideas')->updateOrInsert(
                ['title' => $idea['title']],
                array_merge($idea, ['created_at' => now(), 'updated_at' => now()])
            );
        }

        // 9. Catatan Bulanan (To-do & Collab)
        $notes = [
            ['month' => date('Y-m'), 'type' => 'to-do', 'title' => 'Cek kuota bulanan content pillar (target Edukasi 5 konten)', 'is_done' => true],
            ['month' => date('Y-m'), 'type' => 'to-do', 'title' => 'Review draft MOU untuk KOL Mitrabangun', 'is_done' => false],
            ['month' => date('Y-m'), 'type' => 'timetable', 'title' => 'Produksi Video Reels Genteng Klasik', 'due_date' => now()->addDays(2), 'is_done' => false],
            ['month' => date('Y-m'), 'type' => 'collab', 'title' => 'Syuting Collab Post dengan Asa Living di Surabaya', 'due_date' => now()->addDays(5), 'is_done' => false],
        ];

        foreach ($notes as $note) {
            DB::table('monthly_notes')->updateOrInsert(
                ['title' => $note['title'], 'month' => $note['month']],
                array_merge($note, ['created_at' => now(), 'updated_at' => now()])
            );
        }

        // 10. Sample Content Request Organik & Posting Insight Tracker
        $edukasiPillar = DB::table('content_pillars')->where('code', 'edukasi')->first();
        $promosiPillar = DB::table('content_pillars')->where('code', 'promosi')->first();
        $igAccount = DB::table('platform_accounts')->where('platform', 'instagram')->first();

        // Sample 1: Content Request yang sedang dalam proses
        $req1Id = DB::table('content_requests')->insertGetId([
            'content_type' => 'organik',
            'title' => 'Tips Cek Cap SNI Asli pada Profil Baja Ringan',
            'platform' => 'instagram',
            'pillar_id' => $edukasiPillar?->id,
            'target_product' => 'Kencana Truss C75',
            'objective' => 'Meningkatkan awareness konsumen agar tidak tertipu baja ringan non-SNI',
            'format' => 'Reels',
            'brief' => "Tampilkan close up logo Kencana timbul dan cap SNI resmi pada baja ringan.\nVisualitator membuat transisi dinamis dengan audio trending.\nDurasi maksimal 45 detik.",
            'deadline_at' => now()->addDays(3),
            'planned_post_at' => now()->addDays(4),
            'priority' => 'high',
            'status' => 'proses',
            'created_by' => $analystUser->id,
            'assigned_to' => $productionUser->id,
            'caption' => "Jangan sampai tertipu baja ringan murah tapi bahaya! Pastikan ada cap SNI resmi Kencana.\n\n#KencanaBajaRingan #SNIPastiAman",
            'headline' => 'HATI-HATI BAJA RINGAN PALSU!',
            'subheadline' => 'Ini Cara Bedakan Cap SNI Kencana Asli',
            'created_at' => now()->subDays(2),
            'updated_at' => now()->subDays(1),
        ]);

        DB::table('content_status_logs')->insert([
            ['request_id' => $req1Id, 'from_status' => 'request_baru', 'to_status' => 'proses', 'changed_by' => $productionUser->id, 'note' => 'Pengerjaan brief dimulai oleh tim produksi', 'changed_at' => now()->subDay(), 'created_at' => now(), 'updated_at' => now()]
        ]);

        // Sample 2: Content Request yang SUDAH DIPOSTING dengan Tracker Insight 7 Hari
        $postedTime = now()->subDays(3); // Sudah jalan 3 hari dari 7 hari
        $req2Id = DB::table('content_requests')->insertGetId([
            'content_type' => 'organik',
            'title' => 'Bedah Genteng Klasik Kencana: Tahan Karat 20 Tahun',
            'platform' => 'instagram',
            'pillar_id' => $promosiPillar?->id,
            'target_product' => 'Genteng Klasik',
            'objective' => 'Mendorong konversi dan pembelian genteng metal pasir untuk proyek perumahan',
            'format' => 'Feed',
            'brief' => "Desain carousel 6 slide keunggulan genteng metal pasir Kencana.\nWarna brand merah dan putih profesional.",
            'deadline_at' => now()->subDays(4),
            'planned_post_at' => $postedTime,
            'priority' => 'normal',
            'status' => 'sudah_diposting',
            'created_by' => $analystUser->id,
            'assigned_to' => $productionUser->id,
            'result_link' => 'https://drive.google.com/drive/folders/kencana-genteng-klasik',
            'caption' => "Rumah impian butuh atap kokoh tanpa bocor bertahun-tahun. Genteng Klasik Kencana solusinya!\n\n#GentengKlasik #KencanaPilihanPasti",
            'created_at' => now()->subDays(7),
            'updated_at' => $postedTime,
        ]);

        $postId = DB::table('content_posts')->insertGetId([
            'request_id' => $req2Id,
            'account_id' => $igAccount?->id,
            'platform' => 'instagram',
            'post_url' => 'https://www.instagram.com/p/DB1234KencanaPost/',
            'external_post_id' => 'ig_post_998124',
            'posted_at' => $postedTime,
            'tracking_start_at' => $postedTime,
            'tracking_end_at' => (clone $postedTime)->addDays(7),
            'tracking_status' => 'active',
            'is_locked' => false,
            'created_at' => $postedTime,
            'updated_at' => now(),
        ]);

        // Snapshots harian selama 3 hari tracking
        $snapshots = [
            ['day' => 1, 'views' => 1420, 'reach' => 1250, 'likes' => 112, 'comments' => 18, 'shares' => 24, 'saves' => 31],
            ['day' => 2, 'views' => 3890, 'reach' => 3400, 'likes' => 320, 'comments' => 45, 'shares' => 78, 'saves' => 88],
            ['day' => 3, 'views' => 6450, 'reach' => 5600, 'likes' => 540, 'comments' => 82, 'shares' => 142, 'saves' => 165],
        ];

        foreach ($snapshots as $snap) {
            $snapTime = (clone $postedTime)->addDays($snap['day']);
            DB::table('post_insight_snapshots')->insert([
                'post_id' => $postId,
                'captured_at' => $snapTime,
                'views' => $snap['views'],
                'reach' => $snap['reach'],
                'likes' => $snap['likes'],
                'comments' => $snap['comments'],
                'shares' => $snap['shares'],
                'saves' => $snap['saves'],
                'watch_time' => $snap['views'] * 12,
                'extra_json' => json_encode([
                    'followers_views' => round($snap['views'] * 0.42),
                    'non_followers_views' => round($snap['views'] * 0.58),
                    'skip_rate' => 18.5,
                ]),
                'is_final' => false,
                'created_at' => $snapTime,
                'updated_at' => $snapTime,
            ]);
        }

        // Account snapshots (7 hari terakhir untuk Instagram Kencana)
        if ($igAccount) {
            $baseFollowers = 24850;
            for ($i = 7; $i >= 0; $i--) {
                $sDate = now()->subDays($i)->format('Y-m-d');
                $followers = $baseFollowers + ((7 - $i) * 35);
                DB::table('account_snapshots')->updateOrInsert(
                    ['account_id' => $igAccount->id, 'snapshot_date' => $sDate],
                    [
                        'followers' => $followers,
                        'total_posts' => 142 + (7 - $i),
                        'total_views' => 185000 + ((7 - $i) * 4500),
                        'extra_json' => json_encode([
                            'profile_visit' => 320 + ((7 - $i) * 25),
                            'reach' => 12500 + ((7 - $i) * 900),
                            'account_engaged' => 1420 + ((7 - $i) * 110),
                            'evaluation' => 'Peningkatan konsisten berkat konten edukasi SNI',
                            'action_plan' => 'Tambah frekuensi Reels dengan format tutorial',
                        ]),
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]
                );
            }
        }

        // 11. Sample Endorsement Plan & Screening (Modul Paid)
        $mitraKol = DB::table('kol_profiles')->where('username', '@mitrabangun')->first();
        if ($mitraKol) {
            $planId = DB::table('endorsement_plans')->insertGetId([
                'kol_id' => $mitraKol->id,
                'month' => date('Y-m'),
                'week' => 'Week 2',
                'product_category' => 'Baja Ringan',
                'kol_category' => 'Arsitektur',
                'objective' => 'Review kekuatan rangka atap Kencana Truss pada proyek renovasi di Surabaya',
                'compensation_type' => 'uang',
                'tax_status' => 'include',
                'rate' => 7500000,
                'pph_amount' => 187500, // 2.5% PPh
                'dpp' => 7312500,
                'net_to_kol' => 7312500,
                'brief' => 'Video Reels 60 detik + 3 IG Stories + 1x Collab Post dengan @kencana.id',
                'status' => 'acc',
                'created_at' => now()->subDays(5),
                'updated_at' => now()->subDays(1),
            ]);

            // Deliverables
            DB::table('endorsement_deliverables')->insert([
                ['endorsement_id' => $planId, 'platform' => 'instagram', 'format' => 'IG Reels Collab', 'qty' => 1, 'unit_price' => 5500000, 'created_at' => now(), 'updated_at' => now()],
                ['endorsement_id' => $planId, 'platform' => 'instagram', 'format' => 'IG Stories', 'qty' => 3, 'unit_price' => 2000000, 'created_at' => now(), 'updated_at' => now()],
            ]);

            // Screening KOL
            DB::table('kol_screenings')->insert([
                'endorsement_id' => $planId,
                'kol_id' => $mitraKol->id,
                'followers' => 185000,
                'avg_views' => 45000,
                'avg_likes' => 3200,
                'avg_comments' => 180,
                'avg_shares' => 420,
                'avg_saves' => 650,
                'er' => 9.89, // (3200+180+420+650)/45000 * 100%
                'est_cpe' => 1685.00, // rate / (avg_views * er) -> sangat murah dibanding benchmark Rp 3.200
                'benchmark_cpe' => 3200.00,
                'score' => 88,
                'recommendation' => 'layak',
                'decision' => 'layak',
                'decision_note' => 'Audiens 80% rentang 25-45 tahun (pemilik rumah & kontraktor). Sangat sesuai dengan target produk baja ringan Kencana.',
                'data_date' => now()->subDays(10)->format('Y-m-d'),
                'created_at' => now()->subDays(10),
                'updated_at' => now()->subDays(10),
            ]);

            // Contract Draft
            DB::table('contracts')->updateOrInsert(
                ['doc_number' => '001/MOU/XI/' . date('Y')],
                [
                    'endorsement_id' => $planId,
                    'kol_id' => $mitraKol->id,
                    'doc_type' => 'MOU',
                    'version' => 1,
                    'body_json' => json_encode([
                        'title' => 'Nota Kesepahaman Kemitraan Konten Digital Kencana x Budi Perkasa',
                        'pihak_pertama' => [
                            'nama_pt' => 'PT Kencana Maju Bersama',
                            'alamat' => 'Jl. Bubutan No. 127, Alun-Alun Contong, Bubutan, Surabaya',
                            'perwakilan' => 'David Santoso (Head of Marketing)',
                        ],
                        'pihak_kedua' => [
                            'nama' => $mitraKol->name,
                            'username' => $mitraKol->username,
                            'nik_npwp' => '3578012345678901 / 82.123.456.7-604.000',
                            'kontak' => $mitraKol->contact,
                            'alamat' => 'Surabaya, Jawa Timur',
                            'rekening' => $mitraKol->payment_account,
                        ],
                        'kampanye' => 'Edukasi Struktur Rangka Baja Ringan SNI Pasti Aman 2026',
                        'nilai_kontrak' => 7500000,
                        'status_pajak' => 'include',
                        'diterima_kol' => 7312500,
                        'deliverables' => [
                            ['format' => 'IG Reels Collab', 'platform' => 'Instagram', 'qty' => 1, 'unit_price' => 5500000, 'specs' => 'Durasi 60-90 detik, visual produk jelas, hook kuat di 3 detik pertama'],
                            ['format' => 'IG Stories', 'platform' => 'Instagram', 'qty' => 3, 'unit_price' => 2000000, 'specs' => '3 slide swipe up/sticker link ke web resmi Kencana'],
                        ],
                        'termin_pembayaran' => [
                            ['nama' => 'DP 50%', 'persen' => 50, 'nominal' => 3656250, 'syarat' => 'Setelah MOU & SOW disepakati dan ditandatangani'],
                            ['nama' => 'Pelunasan 50%', 'persen' => 50, 'nominal' => 3656250, 'syarat' => 'Setelah seluruh konten tayang dan insight 7 hari diserahkan'],
                        ],
                        'klausul_pasal' => [
                            [
                                'judul' => 'Pasal 1 - Ruang Lingkup & Kewajiban Pihak Kedua',
                                'poin' => [
                                    'Pihak Kedua wajib memproduksi dan menayangkan konten sesuai brief teknis yang disetujui.',
                                    'Wajib menyertakan hashtag resmi: #KencanaBajaRingan #SNIPastiAman #GentengKencana.',
                                    'Wajib menandai akun @kencana.id sebagai tag partner/kolaborator.',
                                    'Dilarang mempromosikan merek kompetitor sejenis dalam kurun waktu 30 hari sebelum dan sesudah tayang.',
                                ]
                            ],
                            [
                                'judul' => 'Pasal 2 - Ketentuan Revisi & Hak Cipta',
                                'poin' => [
                                    'Pihak Kedua memberikan hak revisi minor maksimal 2 (dua) kali sebelum materi ditayangkan.',
                                    'Pihak Pertama berhak menggunakan materi video dan foto untuk kebutuhan digital marketing dan periklanan non-komersial selama 1 tahun.',
                                    'Postingan di akun Pihak Kedua tidak boleh di-archive atau dihapus minimal selama 6 bulan sejak tanggal tayang.',
                                ]
                            ],
                            [
                                'judul' => 'Pasal 3 - Kerahasiaan & Pembatalan',
                                'poin' => [
                                    'Kedua belah pihak sepakat menjaga kerahasiaan rincian biaya dan materi internal sebelum tanggal tayang.',
                                    'Apabila Pihak Kedua membatalkan secara sepihak setelah DP dibayarkan, wajib mengembalikan 100% uang muka yang telah diterima.',
                                ]
                            ]
                        ],
                        'pic_internal' => 'Citra Lestari (Social Media Analyst)',
                        'tanggal_efektif' => now()->format('Y-m-d'),
                        'tanggal_selesai' => now()->addMonths(1)->format('Y-m-d'),
                    ]),
                    'status' => 'menunggu_ttd',
                    'created_by' => $analystUser->id,
                    'created_at' => now()->subDays(3),
                    'updated_at' => now()->subDays(1),
                ]
            );

            // Sample SOW
            DB::table('contracts')->updateOrInsert(
                ['doc_number' => '001/SOW/XI/' . date('Y')],
                [
                    'endorsement_id' => $planId,
                    'kol_id' => $mitraKol->id,
                    'doc_type' => 'SOW',
                    'version' => 1,
                    'body_json' => json_encode([
                        'title' => 'Scope of Work (SOW) Teknis Kampanye Q4 Kencana x Budi Perkasa',
                        'pihak_pertama' => [
                            'nama_pt' => 'PT Kencana Maju Bersama',
                            'alamat' => 'Surabaya, Jawa Timur',
                            'perwakilan' => 'David Santoso',
                        ],
                        'pihak_kedua' => [
                            'nama' => $mitraKol->name,
                            'username' => $mitraKol->username,
                            'kontak' => $mitraKol->contact,
                            'rekening' => $mitraKol->payment_account,
                        ],
                        'kampanye' => 'Kampanye Q4 Genteng Metal Pasir & Baja Ringan',
                        'nilai_kontrak' => 7500000,
                        'status_pajak' => 'include',
                        'deliverables' => [
                            ['format' => 'IG Reels Collab', 'platform' => 'Instagram', 'qty' => 1, 'unit_price' => 5500000, 'specs' => 'Review langsung di lokasi proyek renovasi rumah'],
                            ['format' => 'IG Stories', 'platform' => 'Instagram', 'qty' => 3, 'unit_price' => 2000000, 'specs' => 'Sticker interaktif polling & link website'],
                        ],
                        'termin_pembayaran' => [
                            ['nama' => 'DP 50%', 'persen' => 50, 'nominal' => 3656250, 'syarat' => 'Sign SOW'],
                            ['nama' => 'Pelunasan 50%', 'persen' => 50, 'nominal' => 3656250, 'syarat' => 'Post Tayang'],
                        ],
                        'klausul_pasal' => [
                            [
                                'judul' => 'Pasal 1 - Timeline & Deadline Produksi',
                                'poin' => [
                                    'Draft script & storyboard diserahkan maksimal H+3 setelah penandatanganan SOW.',
                                    'Draft video pertama dikirimkan H+5 untuk review.',
                                    'Feedback revisi diberikan maksimal 1x24 jam kerja.',
                                    'Penayangan wajib dilakukan sesuai kalender posting yang telah disepakati.',
                                ]
                            ]
                        ],
                        'pic_internal' => 'Citra Lestari',
                    ]),
                    'status' => 'draft',
                    'created_by' => $analystUser->id,
                    'created_at' => now()->subDays(2),
                    'updated_at' => now()->subDays(2),
                ]
            );

            // Sample Meetings
            DB::table('kol_meetings')->delete();
            DB::table('kol_meetings')->insert([
                [
                    'kol_id' => $mitraKol->id,
                    'endorsement_id' => $planId,
                    'title' => 'Briefing Detail Konten & Review Script Reels Kencana',
                    'meeting_date' => now()->addDays(2)->setHour(14)->setMinute(0)->format('Y-m-d H:i:s'),
                    'duration_minutes' => 45,
                    'platform_type' => 'online',
                    'location_or_link' => 'https://meet.google.com/kmb-budi-arsitek',
                    'status' => 'scheduled',
                    'internal_attendees' => 'Citra Lestari (Social Media Analyst), Budi Santoso (Videographer)',
                    'external_attendees' => 'Budi Perkasa (@budi_arsitek) & Sarah (Manajer KOL)',
                    'notes' => 'Agenda: Pembahasan outline script video Reels, sudut pengambilan gambar produk genteng metal, serta penegasan kata kunci SNI Pasti Aman.',
                    'action_items' => '1. Kirim sampel potongan genteng ke studio KOL; 2. Finalisasi script H-1 meeting.',
                    'created_by' => $analystUser->id,
                    'created_at' => now(),
                    'updated_at' => now(),
                ],
                [
                    'kol_id' => $mitraKol->id,
                    'endorsement_id' => $planId,
                    'title' => 'Kickoff Meeting & Negosiasi Rate Card 2026',
                    'meeting_date' => now()->subDays(7)->setHour(10)->setMinute(30)->format('Y-m-d H:i:s'),
                    'duration_minutes' => 60,
                    'platform_type' => 'online',
                    'location_or_link' => 'https://meet.google.com/zxc-vbnm-qwe',
                    'status' => 'completed',
                    'internal_attendees' => 'Citra Lestari, David Santoso',
                    'external_attendees' => 'Budi Perkasa, Sarah',
                    'notes' => 'Hasil Diskusi: KOL sepakat paket bundling Reels + 3 Stories seharga Rp 7.500.000 include PPh. Jadwal tayang direncanakan akhir bulan.',
                    'action_items' => 'Buat draft MOU dan kirimkan ke manajer KOL.',
                    'created_by' => $analystUser->id,
                    'created_at' => now()->subDays(8),
                    'updated_at' => now()->subDays(7),
                ],
            ]);
        }
    }
}
