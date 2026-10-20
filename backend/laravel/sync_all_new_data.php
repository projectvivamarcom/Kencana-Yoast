<?php

require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Article;
use App\Models\User;
use App\Models\Role;
use App\Models\Subscriber;
use App\Models\JobPosting;
use App\Models\CareerApplication;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;

echo "========================================================\n";
echo "   KENCANA CMS: SYNCHRONIZATION FROM WORDPRESS DUMP     \n";
echo "========================================================\n\n";

DB::beginTransaction();

try {
    // -------------------------------------------------------------
    // 1. SYNC SUBSCRIBERS
    // -------------------------------------------------------------
    echo "[1/4] Synchronizing Subscribers...\n";
    $subJsonPath = 'C:/Users/VIVA MARCOM/.gemini/antigravity/brain/edab2378-1245-4079-b342-f697d5b8ac7a/scratch/extracted_subscribers.json';
    if (!File::exists($subJsonPath)) {
        throw new Exception("File {$subJsonPath} not found!");
    }
    $subs = json_decode(File::get($subJsonPath), true);
    $newSubsCount = 0;
    $updatedSubsCount = 0;

    foreach ($subs as $s) {
        $email = strtolower(trim($s['email']));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) continue;

        $existing = Subscriber::where('email', $email)->first();
        if ($existing) {
            $existing->update([
                'status' => 'subscribed',
                'source_url' => $s['referer'] ?? $existing->source_url,
                'ip_address' => $s['user_ip'] ?? $existing->ip_address,
                'user_agent' => $s['user_agent'] ?? $existing->user_agent,
            ]);
            $updatedSubsCount++;
        } else {
            Subscriber::create([
                'email' => $email,
                'status' => 'subscribed',
                'source_url' => $s['referer'] ?? null,
                'ip_address' => $s['user_ip'] ?? null,
                'user_agent' => $s['user_agent'] ?? null,
                'created_at' => $s['created_at'] ?? now(),
                'updated_at' => $s['created_at'] ?? now(),
            ]);
            $newSubsCount++;
        }
    }
    echo "  -> Added {$newSubsCount} new subscribers, updated {$updatedSubsCount} subscribers.\n";
    echo "  -> Total Subscribers in DB: " . Subscriber::count() . "\n\n";


    // -------------------------------------------------------------
    // 2. SYNC USERS
    // -------------------------------------------------------------
    echo "[2/4] Synchronizing Users (Members & Admins)...\n";
    $usersJsonPath = 'C:/Users/VIVA MARCOM/.gemini/antigravity/brain/edab2378-1245-4079-b342-f697d5b8ac7a/scratch/all_wp_users.json';
    if (!File::exists($usersJsonPath)) {
        throw new Exception("File {$usersJsonPath} not found!");
    }
    $usersData = json_decode(File::get($usersJsonPath), true);
    $newUsersCount = 0;
    $updatedUsersCount = 0;
    $memberRole = Role::where('name', 'member')->first();
    $adminRole = Role::where('name', 'admin')->first();

    foreach ($usersData as $u) {
        $email = strtolower(trim($u['email']));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) continue;

        $user = User::where('email', $email)->orWhere('wp_id', $u['id'])->first();
        $name = !empty($u['display_name']) ? $u['display_name'] : $u['login'];
        $phone = $u['meta']['billing_phone'] ?? ($u['meta']['phone'] ?? null);

        if ($user) {
            // Keep existing password if already set and non-empty, otherwise use WP pass
            $updateData = [
                'wp_id' => $u['id'],
                'username' => $user->username ?: $u['login'],
            ];
            if (empty($user->phone) && $phone) {
                $updateData['phone'] = $phone;
            }
            $user->update($updateData);
            $updatedUsersCount++;
        } else {
            $user = User::create([
                'name' => $name,
                'email' => $email,
                'username' => $u['login'],
                'phone' => $phone,
                'password' => $u['pass'], // Supported by AuthController ($wp$2y$ auto-rehashing)
                'wp_id' => $u['id'],
                'created_at' => $u['registered'] ?? now(),
                'updated_at' => $u['registered'] ?? now(),
            ]);
            $newUsersCount++;
        }

        // Ensure roles
        if ($user->roles()->count() === 0) {
            $cap = $u['meta']['wpaj_capabilities'] ?? '';
            if (str_contains($cap, 'administrator') && $adminRole) {
                $user->roles()->attach($adminRole->id);
            } elseif ($memberRole) {
                $user->roles()->attach($memberRole->id);
            }
        }
    }
    echo "  -> Added {$newUsersCount} new users, updated {$updatedUsersCount} users.\n";
    echo "  -> Total Users in DB: " . User::count() . "\n\n";


    // -------------------------------------------------------------
    // 3. SYNC ARTICLES (7 NEW ARTICLES + YOAST METADATA)
    // -------------------------------------------------------------
    echo "[3/4] Synchronizing Articles (Berita & Yoast SEO)...\n";
    $artJsonPath = 'C:/Users/VIVA MARCOM/.gemini/antigravity/brain/edab2378-1245-4079-b342-f697d5b8ac7a/scratch/new_articles_full.json';
    if (!File::exists($artJsonPath)) {
        throw new Exception("File {$artJsonPath} not found!");
    }
    $articles = json_decode(File::get($artJsonPath), true);
    $newArtCount = 0;
    $updatedArtCount = 0;

    foreach ($articles as $a) {
        $slug = $a['slug'];
        $existing = Article::where('slug', $slug)->orWhere('wp_id', $a['wp_id'])->first();

        $articlePayload = [
            'wp_id' => $a['wp_id'],
            'title' => $a['title'],
            'slug' => $slug,
            'excerpt' => $a['excerpt'],
            'content' => $a['content'],
            'author' => 'KENCANA Admin',
            'category' => $a['category'],
            'image' => $a['image'],
            'read_time' => $a['read_time'],
            'published_at' => $a['published_at'],
            'date_published' => $a['published_at'],
            'status' => 'published',
            // Yoast SEO
            'seo_title' => $a['seo_title'],
            'meta_description' => $a['meta_description'],
            'canonical_url' => $a['canonical_url'],
            'focus_keyword' => $a['focus_keyword'],
            'seo_score' => $a['seo_score'],
            'readability_score' => $a['readability_score'],
            'og_image' => $a['og_image'],
            'twitter_image' => $a['twitter_image'],
            'robots_index' => 'index',
            'robots_follow' => 'follow',
        ];

        if ($existing) {
            $existing->update($articlePayload);
            $updatedArtCount++;
        } else {
            Article::create($articlePayload);
            $newArtCount++;
        }
    }
    echo "  -> Added {$newArtCount} new articles, updated {$updatedArtCount} articles.\n";
    echo "  -> Total Articles in DB: " . Article::count() . "\n\n";


    // -------------------------------------------------------------
    // 4. SYNC CAREER APPLICATIONS (ATS)
    // -------------------------------------------------------------
    echo "[4/4] Synchronizing Career Applications...\n";
    $jobSurabaya = JobPosting::where('title', 'like', '%NATIONAL SALES PROJECT MANAGER%')->first();
    $jobId = $jobSurabaya ? $jobSurabaya->id : 12;

    $newApplications = [
        [
            'wp_post_id' => 109649,
            'job_id' => '104452',
            'job_posting_id' => $jobId,
            'job_title' => 'NATIONAL SALES PROJECT MANAGER (SURABAYA)',
            'full_name' => 'Karjanto Lestiadi',
            'email' => 'fit.karjanto@yahoo.com',
            'phone' => '+62 822 3396 8966',
            'bio' => "Professional sales manager with over 12 years of managerial experience across international companies (Sony Ericsson, Motorola, VSM Germany, TP-Link, Ariston) with strong leadership in building materials and industrial projects.",
            'cv_path' => 'https://kencanaindonesia.co.id/wp-content/uploads/awsm-job-openings/2026/10/7c07b6dc30a07053fa78224f02afb29a7837f3c52d63c276a34c2d849b8de9b1.pdf',
            'cv_filename' => '7c07b6dc30a07053fa78224f02afb29a7837f3c52d63c276a34c2d849b8de9b1.pdf',
            'status' => 'pending',
            'source' => 'legacy_wordpress',
            'created_at' => '2026-10-10 16:45:57',
            'updated_at' => '2026-10-10 16:45:57',
        ],
        [
            'wp_post_id' => 109678,
            'job_id' => '104452',
            'job_posting_id' => $jobId,
            'job_title' => 'NATIONAL SALES PROJECT MANAGER (SURABAYA)',
            'full_name' => 'Ahnad Kemal Riadana',
            'email' => 'dana_ssmlg@yahoo.com',
            'phone' => '082132728595',
            'bio' => "Profesional berpengalaman di bidang General Management, Sales & Marketing, Business Development, dan Operational Management di Industri Building Material dan FMCG lebih dari 15 tahun.",
            'cv_path' => 'https://kencanaindonesia.co.id/wp-content/uploads/awsm-job-openings/2026/10/52895bf6d556c1e0e6eaafa1925b9ba6835f4fc21fb472bb19c9f0dc6df393ec.pdf',
            'cv_filename' => '52895bf6d556c1e0e6eaafa1925b9ba6835f4fc21fb472bb19c9f0dc6df393ec.pdf',
            'status' => 'pending',
            'source' => 'legacy_wordpress',
            'created_at' => '2026-10-17 11:58:27',
            'updated_at' => '2026-10-17 11:58:27',
        ]
    ];

    $newAppsCount = 0;
    foreach ($newApplications as $app) {
        $existing = CareerApplication::where('email', $app['email'])
            ->where('job_title', $app['job_title'])
            ->first();

        // Find linked user if exists
        $linkedUser = User::where('email', $app['email'])->first();
        if ($linkedUser) {
            $app['user_id'] = $linkedUser->id;
        }

        if ($existing) {
            $existing->update($app);
        } else {
            CareerApplication::create($app);
            $newAppsCount++;
        }
    }
    echo "  -> Added {$newAppsCount} new career applications.\n";
    echo "  -> Total Career Applications in DB: " . CareerApplication::count() . "\n\n";

    DB::commit();
    echo "========================================================\n";
    echo "  SUCCESS: DATABASE SYNCHRONIZATION COMPLETED!         \n";
    echo "========================================================\n";

} catch (Exception $e) {
    DB::rollBack();
    echo "\n[ERROR] Synchronization failed: " . $e->getMessage() . "\n";
    echo $e->getTraceAsString() . "\n";
    exit(1);
}

