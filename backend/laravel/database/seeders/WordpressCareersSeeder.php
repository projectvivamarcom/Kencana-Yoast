<?php

namespace Database\Seeders;

use App\Models\CareerApplication;
use App\Models\CareerProfile;
use App\Models\JobPosting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class WordpressCareersSeeder extends Seeder
{
    /**
     * Run the database seeds for WordPress Career ATS data.
     */
    public function run(): void
    {
        $jsonPath = database_path('seeders/data/wordpress_careers.json');
        if (!File::exists($jsonPath)) {
            $this->command->error("File wordpress_careers.json not found at: {$jsonPath}");
            return;
        }

        $raw = File::get($jsonPath);
        $data = json_decode($raw, true);

        if (!$data || (!isset($data['jobs']) && !isset($data['applications']))) {
            $this->command->error("Invalid or empty wordpress_careers.json");
            return;
        }

        $this->command->info("Seeding WordPress Careers & ATS data...");

        // 1. Seed Job Postings
        $jobsMap = []; // wp_post_id => JobPosting ID
        $jobsByTitle = []; // normalized title => JobPosting ID

        if (!empty($data['jobs'])) {
            foreach ($data['jobs'] as $j) {
                $title = trim($j['title'] ?? 'Posisi Terbuka');
                $slug = Str::slug($title);
                
                // Determine location
                $location = 'Surabaya';
                if (preg_match('/area\s+([a-zA-Z\s]+)/i', $title, $m)) {
                    $location = trim($m[1]);
                } elseif (preg_match('/\(([a-zA-Z\s]+)\)/i', $title, $m)) {
                    $location = trim($m[1]);
                } elseif (!empty($j['description']) && preg_match('/Penempatan:\s*<\/strong>\s*([^<\r\n]+)/i', $j['description'], $m)) {
                    $location = trim(str_replace(['Kantor Cabang', 'Kantor Pusat –', 'Kantor Pusat -'], '', $m[1]));
                }

                // Determine department
                $dept = 'Operasional';
                $tLower = strtolower($title);
                if (str_contains($tLower, 'branch manager')) {
                    $dept = 'Branch Management & Sales';
                } elseif (str_contains($tLower, 'sales')) {
                    $dept = 'Sales & Marketing';
                } elseif (str_contains($tLower, 'admin gudang') || str_contains($tLower, 'gudang')) {
                    $dept = 'Logistik & Gudang';
                } elseif (str_contains($tLower, 'receptionist') || str_contains($tLower, 'administrasi')) {
                    $dept = 'Administrasi & Umum';
                } elseif (str_contains($tLower, 'keuangan') || str_contains($tLower, 'finance')) {
                    $dept = 'Keuangan & Akuntansi';
                } elseif (str_contains($tLower, 'desain') || str_contains($tLower, 'design')) {
                    $dept = 'Kreatif & Desain';
                }

                // Parse requirements and responsibilities from HTML
                $requirements = [];
                $responsibilities = [];
                if (!empty($j['description'])) {
                    if (preg_match('/Kualifikasi:.*?<ol[^>]*>(.*?)<\/ol>/is', $j['description'], $mReq)) {
                        preg_match_all('/<li[^>]*>(.*?)<\/li>/is', $mReq[1], $lis);
                        foreach ($lis[1] as $li) {
                            $cleanLi = trim(html_entity_decode(strip_tags($li)));
                            if ($cleanLi) $requirements[] = $cleanLi;
                        }
                    }
                    if (preg_match('/Tanggung Jawab.*?:.*?<ul[^>]*>(.*?)<\/ul>/is', $j['description'], $mResp)) {
                        preg_match_all('/<li[^>]*>(.*?)<\/li>/is', $mResp[1], $lis);
                        foreach ($lis[1] as $li) {
                            $cleanLi = trim(html_entity_decode(strip_tags($li)));
                            if ($cleanLi) $responsibilities[] = $cleanLi;
                        }
                    }
                }

                $status = in_array($j['status'] ?? '', ['open', 'draft', 'closed']) ? $j['status'] : 'open';

                // Ensure unique slug
                $existingSlug = JobPosting::where('slug', $slug)->where('title', '!=', $title)->first();
                if ($existingSlug) {
                    $slug .= '-' . ($j['wp_post_id'] ?? rand(100, 999));
                }

                $jobPosting = JobPosting::updateOrCreate(
                    ['title' => $title],
                    [
                        'slug'             => $slug,
                        'department'       => $dept,
                        'location'         => $location,
                        'type'             => 'full_time',
                        'description'      => $j['description'] ?? null,
                        'requirements'     => !empty($requirements) ? json_encode($requirements, JSON_UNESCAPED_UNICODE) : null,
                        'responsibilities' => !empty($responsibilities) ? json_encode($responsibilities, JSON_UNESCAPED_UNICODE) : null,
                        'status'           => $status,
                        'deadline'         => $status === 'open' ? now()->addMonths(2)->toDateString() : null,
                        'created_at'       => $j['created_at'] ?? now(),
                        'updated_at'       => $j['updated_at'] ?? now(),
                    ]
                );

                if (!empty($j['wp_post_id'])) {
                    $jobsMap[$j['wp_post_id']] = $jobPosting->id;
                }
                $jobsByTitle[strtolower($title)] = $jobPosting->id;
            }
            $this->command->info("Seeded " . count($data['jobs']) . " job postings.");
        }

        // 2. Seed Applications
        if (!empty($data['applications'])) {
            $userEmailMap = User::pluck('id', 'email')->toArray();
            $userProfileMap = CareerProfile::pluck('id', 'user_id')->toArray();
            $seededApps = 0;

            foreach ($data['applications'] as $app) {
                $email = trim($app['email'] ?? '');
                $jobTitle = trim($app['job_title'] ?? 'Lamaran Karir');
                if (!$email) continue;

                $jobPostingId = null;
                if (!empty($app['job_id']) && isset($jobsMap[$app['job_id']])) {
                    $jobPostingId = $jobsMap[$app['job_id']];
                } elseif (isset($jobsByTitle[strtolower($jobTitle)])) {
                    $jobPostingId = $jobsByTitle[strtolower($jobTitle)];
                }

                // Check if user account exists with this email
                $userId = $userEmailMap[$email] ?? null;
                $careerProfileId = $userId ? ($userProfileMap[$userId] ?? null) : null;

                $status = $app['status'] ?? 'pending';
                if (!in_array($status, ['pending', 'reviewed', 'interview', 'offering', 'accepted', 'rejected'])) {
                    $status = 'pending';
                }

                CareerApplication::updateOrCreate(
                    [
                        'email'      => $email,
                        'job_title'  => $jobTitle,
                        'created_at' => $app['created_at'] ?? now(),
                    ],
                    [
                        'user_id'           => $userId,
                        'job_posting_id'    => $jobPostingId,
                        'career_profile_id' => $careerProfileId,
                        'job_id'            => $app['job_id'] ?? null,
                        'full_name'         => trim($app['full_name'] ?? 'Pelamar'),
                        'phone'             => trim($app['phone'] ?? ''),
                        'bio'               => $app['bio'] ?? null,
                        'cv_path'           => $app['cv_path'] ?? null,
                        'cv_filename'       => $app['cv_filename'] ?? null,
                        'status'            => $status,
                        'source'            => $app['source'] ?? 'legacy_wordpress',
                        'updated_at'        => $app['updated_at'] ?? now(),
                    ]
                );
                $seededApps++;
            }

            // Sync applicants_count for each job posting
            foreach (JobPosting::all() as $jp) {
                $jp->update([
                    'applicants_count' => CareerApplication::where('job_posting_id', $jp->id)->count(),
                ]);
            }

            $this->command->info("Seeded {$seededApps} career applications.");
        }
    }
}
