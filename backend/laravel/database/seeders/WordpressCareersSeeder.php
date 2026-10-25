<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\JobPosting;
use App\Models\CareerApplication;
use Illuminate\Support\Str;

class WordpressCareersSeeder extends Seeder
{
    public function run(): void
    {
        $jsonPath = database_path('seeders/data/wordpress_careers.json');
        if (!file_exists($jsonPath)) {
            $this->command->error("File {$jsonPath} not found!");
            return;
        }

        $data = json_decode(file_get_contents($jsonPath), true);
        if (!$data) {
            $this->command->error("Invalid JSON data!");
            return;
        }

        $this->command->info("Starting migration of WordPress jobs and applications...");

        // 1. Seed / Sync Jobs
        $wpJobIdToNewId = [];

        foreach ($data['jobs'] as $job) {
            $cleanTitle = trim(html_entity_decode(strip_tags($job['title'])));
            if (empty($cleanTitle)) continue;

            $slug = Str::slug($cleanTitle);
            
            // Check if job exists by slug or title
            $existingJob = JobPosting::where('slug', $slug)
                ->orWhere('title', $cleanTitle)
                ->first();

            if (!$existingJob) {
                $newJob = JobPosting::create([
                    'title' => $cleanTitle,
                    'slug' => $slug,
                    'department' => $this->inferDepartment($cleanTitle),
                    'location' => $this->inferLocation($cleanTitle, $job['description']),
                    'type' => 'full_time',
                    'description' => $job['description'],
                    'status' => $job['status'] ?? 'closed',
                    'created_at' => $job['created_at'],
                    'updated_at' => $job['updated_at'],
                ]);
                $wpJobIdToNewId[$job['wp_post_id']] = $newJob->id;
            } else {
                $wpJobIdToNewId[$job['wp_post_id']] = $existingJob->id;
            }
        }

        // 2. Also seed current default career positions (Branch Managers, etc) if not exists
        $this->seedDefaultModernJobs();

        // 3. Seed 541 Applications
        $importedCount = 0;
        $skippedCount = 0;

        DB::beginTransaction();
        try {
            foreach ($data['applications'] as $app) {
                // Deduplicate check by email + job_title + created_at
                $exists = CareerApplication::where('email', $app['email'])
                    ->where('job_title', $app['job_title'])
                    ->where('created_at', $app['created_at'])
                    ->exists();

                if ($exists) {
                    $skippedCount++;
                    continue;
                }

                $matchedJobPostingId = null;
                if (!empty($app['job_id']) && isset($wpJobIdToNewId[$app['job_id']])) {
                    $matchedJobPostingId = $wpJobIdToNewId[$app['job_id']];
                } else {
                    // Try to match by job_title
                    $matchedJob = JobPosting::where('title', 'like', "%{$app['job_title']}%")->first();
                    if ($matchedJob) {
                        $matchedJobPostingId = $matchedJob->id;
                    }
                }

                CareerApplication::create([
                    'user_id' => null,
                    'job_posting_id' => $matchedJobPostingId,
                    'career_profile_id' => null,
                    'source' => 'legacy_wordpress',
                    'job_id' => $app['job_id'],
                    'job_title' => $app['job_title'] ?: 'Posisi Umum',
                    'full_name' => $app['full_name'] ?: 'Pelamar Tanpa Nama',
                    'email' => $app['email'] ?: 'no-email@kencana.id',
                    'phone' => $app['phone'] ?: '-',
                    'bio' => $app['bio'],
                    'cv_path' => $app['cv_path'],
                    'cv_filename' => $app['cv_filename'],
                    'status' => 'pending',
                    'created_at' => $app['created_at'],
                    'updated_at' => $app['updated_at'],
                ]);

                $importedCount++;

                // Increment job applicants_count
                if ($matchedJobPostingId) {
                    JobPosting::where('id', $matchedJobPostingId)->increment('applicants_count');
                }
            }

            DB::commit();
            $this->command->info("Successfully imported {$importedCount} WordPress applications (Skipped duplicate: {$skippedCount}).");
        } catch (\Exception $e) {
            DB::rollBack();
            $this->command->error("Failed to import applications: " . $e->getMessage());
        }
    }

    private function inferDepartment(string $title): string
    {
        $t = strtolower($title);
        if (str_contains($t, 'manager') || str_contains($t, 'kepala cabang')) return 'Branch Management & Sales';
        if (str_contains($t, 'graphic') || str_contains($t, 'desain') || str_contains($t, 'media') || str_contains($t, 'marketing')) return 'Marketing & Creative';
        if (str_contains($t, 'receptionist') || str_contains($t, 'admin') || str_contains($t, 'sekretaris')) return 'General Administration';
        if (str_contains($t, 'finance') || str_contains($t, 'akunting') || str_contains($t, 'pajak')) return 'Finance & Accounting';
        if (str_contains($t, 'it') || str_contains($t, 'programmer') || str_contains($t, 'web')) return 'Information Technology';
        if (str_contains($t, 'operator') || str_contains($t, 'produksi') || str_contains($t, 'gudang')) return 'Operations & Warehouse';
        return 'General Department';
    }

    private function inferLocation(string $title, ?string $desc): string
    {
        $text = strtolower($title . ' ' . ($desc ?? ''));
        $cities = [
            'surabaya' => 'Surabaya',
            'jakarta' => 'Jakarta',
            'gorontalo' => 'Gorontalo',
            'palangkaraya' => 'Palangkaraya',
            'sukabumi' => 'Sukabumi',
            'garut' => 'Garut',
            'kupang' => 'Kupang',
            'semarang' => 'Semarang',
            'bandung' => 'Bandung',
            'medan' => 'Medan',
            'makassar' => 'Makassar',
            'balikpapan' => 'Balikpapan',
            'manado' => 'Manado',
            'yogyakarta' => 'Yogyakarta',
            'malang' => 'Malang',
            'denpasar' => 'Denpasar'
        ];

        foreach ($cities as $needle => $name) {
            if (str_contains($text, $needle)) return $name;
        }

        return 'Surabaya (Head Office)';
    }

    private function seedDefaultModernJobs(): void
    {
        $modernJobs = [
            [
                'title' => 'BRANCH MANAGER AREA GORONTALO',
                'slug' => 'branch-manager-area-gorontalo',
                'department' => 'Branch Management & Sales',
                'location' => 'Gorontalo',
                'type' => 'full_time',
                'education_level' => 'S1 Semua Jurusan',
                'experience_level' => 'Minimal 5 Tahun',
                'salary_range' => 'Kompetitif',
                'deadline' => now()->addDays(30)->toDateString(),
                'status' => 'open',
                'description' => 'Bertanggung jawab memimpin operasional cabang Kencana di area Gorontalo untuk mencapai target penjualan, distribusi, dan manajemen tim operasional.',
                'requirements' => json_encode([
                    'Kepala Cabang penempatan Gorontalo',
                    'Kandidat harus memiliki setidaknya Gelar Sarjana di bidang apapun',
                    'Setidaknya memiliki 5 tahun pengalaman sebagai Sales Manager atau Branch Manager terutama di bidang Bahan Bangunan atau FMCG',
                    'Memiliki kinerja dan kepribadian yang baik dan berintegrasi',
                    'Bersedia untuk bekerja di bawah tekanan dan target',
                    'Memiliki kemampuan Analisa data, Komunikasi dan Leadership yang baik',
                    'Terbiasa mengelola data menggunakan Microsoft Excel',
                    'Memahami pola penjualan dan distribusi di area kerja',
                    'Bersedia untuk melakukan perjalanan dinas',
                    'Diutamakan domisili Gorontalo dan sekitarnya'
                ]),
                'responsibilities' => json_encode([
                    'Menyusun strategi penetrasi pasar baja ringan di wilayah Gorontalo dan sekitarnya',
                    'Memimpin dan membina seluruh personil cabang baik tim sales maupun logistik/pergudangan',
                    'Memastikan target omzet dan pertumbuhan cabang tercapai secara konsisten',
                    'Membangun hubungan kemitraan yang kuat dengan toko bangunan, kontraktor, dan aplikator lokal'
                ]),
                'benefits' => json_encode([
                    'Gaji Pokok & Insentif Kinerja Cabang',
                    'BPJS Kesehatan & Ketenagakerjaan',
                    'Tunjangan Operasional & Kendaraan Dinas',
                    'Jenjang Karir Terbuka di Jaringan 65+ Cabang Nasional'
                ]),
                'views_count' => 142
            ],
            [
                'title' => 'BRANCH MANAGER AREA PALANGKARAYA',
                'slug' => 'branch-manager-area-palangkaraya',
                'department' => 'Branch Management & Sales',
                'location' => 'Palangkaraya',
                'type' => 'full_time',
                'education_level' => 'S1 Semua Jurusan',
                'experience_level' => 'Minimal 5 Tahun',
                'salary_range' => 'Kompetitif',
                'deadline' => now()->addDays(25)->toDateString(),
                'status' => 'open',
                'description' => 'Memimpin kantor cabang Kencana di Palangkaraya untuk memperluas pasar baja ringan SNI dan mengelola tim penjualan serta logistik daerah.',
                'requirements' => json_encode([
                    'Kepala Cabang penempatan Palangkaraya',
                    'Kandidat harus memiliki setidaknya Gelar Sarjana di bidang apapun',
                    'Setidaknya memiliki 5 tahun pengalaman sebagai Sales Manager atau Branch Manager terutama di bidang Bahan Bangunan atau FMCG',
                    'Memiliki kinerja dan kepribadian yang baik dan berintegrasi',
                    'Bersedia untuk bekerja di bawah tekanan dan target',
                    'Diutamakan domisili Palangkaraya dan sekitarnya'
                ]),
                'responsibilities' => json_encode([
                    'Mencapai target sales cabang Palangkaraya',
                    'Mengontrol manajemen gudang dan distribusi produk',
                    'Melakukan coaching rutin kepada tim sales lapangan'
                ]),
                'benefits' => json_encode([
                    'Paket Remunerasi Kompetitif',
                    'BPJS Ketenagakerjaan & Kesehatan',
                    'Fasilitas Operasional Cabang'
                ]),
                'views_count' => 98
            ],
            [
                'title' => 'BRANCH MANAGER AREA SUKABUMI',
                'slug' => 'branch-manager-area-sukabumi',
                'department' => 'Branch Management & Sales',
                'location' => 'Sukabumi',
                'type' => 'full_time',
                'education_level' => 'S1 Semua Jurusan',
                'experience_level' => 'Minimal 5 Tahun',
                'salary_range' => 'Kompetitif',
                'deadline' => now()->addDays(20)->toDateString(),
                'status' => 'open',
                'description' => 'Memimpin operasional cabang Sukabumi dan sekitarnya untuk distribusi produk genteng metal dan rangka atap baja ringan Kencana.',
                'requirements' => json_encode([
                    'Kepala Cabang penempatan Sukabumi',
                    'Pendidikan S1 bidang apa saja',
                    'Pengalaman manajerial sales material bangunan/FMCG minimal 5 tahun',
                    'Domisili Sukabumi/Jawa Barat'
                ]),
                'responsibilities' => json_encode([
                    'Penetrasi distributor dan depo bangunan area Sukabumi',
                    'Supervisi operasional dan stok gudang',
                    'Reporting performa ke Regional Manager'
                ]),
                'benefits' => json_encode([
                    'Gaji Pokok + Bonus Prestasi',
                    'BPJS Lengkap',
                    'Tunjangan Hari Raya'
                ]),
                'views_count' => 115
            ],
            [
                'title' => 'BRANCH MANAGER AREA GARUT',
                'slug' => 'branch-manager-area-garut',
                'department' => 'Branch Management & Sales',
                'location' => 'Garut',
                'type' => 'full_time',
                'education_level' => 'S1 Semua Jurusan',
                'experience_level' => 'Minimal 5 Tahun',
                'salary_range' => 'Kompetitif',
                'deadline' => now()->addDays(15)->toDateString(),
                'status' => 'open',
                'description' => 'Memimpin tim sales retail dan institusi di wilayah Garut dan sekitarnya.',
                'requirements' => json_encode([
                    'Pendidikan minimal S1',
                    'Pengalaman Branch Manager / Sales Manager min. 5 tahun',
                    'Memahami pasar distribusi Garut dan Priangan Timur'
                ]),
                'responsibilities' => json_encode([
                    'Ekspansi jaringan toko baja ringan Kencana',
                    'Mengelola ketersediaan armada dan ketepatan pengiriman'
                ]),
                'benefits' => json_encode([
                    'Gaji Pokok & Insentif Menarik',
                    'BPJS Kesehatan & Ketenagakerjaan'
                ]),
                'views_count' => 76
            ],
            [
                'title' => 'BRANCH MANAGER AREA KUPANG',
                'slug' => 'branch-manager-area-kupang',
                'department' => 'Branch Management & Sales',
                'location' => 'Kupang',
                'type' => 'full_time',
                'education_level' => 'S1 Semua Jurusan',
                'experience_level' => 'Minimal 5 Tahun',
                'salary_range' => 'Kompetitif',
                'deadline' => now()->addDays(35)->toDateString(),
                'status' => 'open',
                'description' => 'Memimpin ekspansi cabang Kencana untuk kepulauan NTT yang berpusat di kota Kupang.',
                'requirements' => json_encode([
                    'S1 semua jurusan',
                    'Pengalaman Sales Manager / Branch Manager minimal 5 tahun',
                    'Diutamakan domisili Kupang dan sekitarnya'
                ]),
                'responsibilities' => json_encode([
                    'Pengembangan pasar proyek infrastruktur & toko retail di NTT',
                    'Koordinasi rantai pasok dari pabrik Surabaya ke pelabuhan Kupang'
                ]),
                'benefits' => json_encode([
                    'Tunjangan Penempatan Daerah',
                    'Asuransi Kesehatan Lengkap',
                    'Bonus Tahunan'
                ]),
                'views_count' => 84
            ]
        ];

        foreach ($modernJobs as $jobData) {
            JobPosting::updateOrCreate(
                ['slug' => $jobData['slug']],
                $jobData
            );
        }
    }
}

