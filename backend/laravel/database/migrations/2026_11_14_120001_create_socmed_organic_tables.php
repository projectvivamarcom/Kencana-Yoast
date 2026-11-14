<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // 1. Akun Platform Sosial Media Resmi Perusahaan
        Schema::create('platform_accounts', function (Blueprint $table) {
            $table->id();
            $table->string('platform'); // instagram, tiktok, youtube
            $table->string('account_name'); // e.g. Kencana Official
            $table->string('account_handle'); // e.g. @kencana.id
            $table->string('external_id')->nullable();
            $table->text('access_token')->nullable();
            $table->dateTime('token_expires_at')->nullable();
            $table->string('avatar_url')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 2. Kategori Content Pillar
        Schema::create('content_pillars', function (Blueprint $table) {
            $table->id();
            $table->string('name'); // Interaksi, Edukasi, Informasi, Promosi, Inspirasi
            $table->string('code')->unique();
            $table->text('description')->nullable();
            $table->integer('target_quota')->default(3); // Quota bulanan sesuai panduan Excel
            $table->string('color', 20)->default('#E30613');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 3. Request Konten (Organik & Paid)
        Schema::create('content_requests', function (Blueprint $table) {
            $table->id();
            $table->string('content_type')->default('organik'); // organik / paid
            $table->string('title');
            $table->string('platform'); // instagram / tiktok / youtube
            $table->foreignId('pillar_id')->nullable()->constrained('content_pillars')->nullOnDelete();
            $table->string('target_product')->nullable(); // Baja Ringan, Genteng Klasik, Dekoratif, dll
            $table->text('objective'); // Objective / tujuan konten
            $table->string('format'); // Reels, Motion, Feed, Stories, TikTok Video, YouTube Video, Shorts
            $table->longText('brief');
            $table->dateTime('deadline_at');
            $table->dateTime('planned_post_at')->nullable();
            $table->string('priority')->default('normal'); // low, normal, high, urgent
            $table->string('status')->default('request_baru'); // request_baru, proses, selesai, revisi, ready_to_post, dijadwalkan, sudah_diposting, tracking_selesai, dibatalkan
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->foreignId('assigned_to')->nullable()->constrained('users')->nullOnDelete(); // PIC Produksi
            $table->text('result_link')->nullable(); // Link Drive atau storage hasil produksi
            $table->string('result_file_path')->nullable();
            $table->text('caption')->nullable();
            $table->string('headline')->nullable(); // Untuk brief cover
            $table->string('subheadline')->nullable();
            $table->text('cover_ref_url')->nullable();
            $table->timestamps();
        });

        // 4. Link Referensi Konten (Multi URL)
        Schema::create('content_references', function (Blueprint $table) {
            $table->id();
            $table->foreignId('request_id')->constrained('content_requests')->cascadeOnDelete();
            $table->text('url');
            $table->string('note')->nullable();
            $table->timestamps();
        });

        // 5. Activity Log Perubahan Status & Komentar Revisi
        Schema::create('content_status_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('request_id')->constrained('content_requests')->cascadeOnDelete();
            $table->string('from_status');
            $table->string('to_status');
            $table->foreignId('changed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('note')->nullable(); // Wajib terisi jika status = revisi
            $table->dateTime('changed_at');
            $table->timestamps();
        });

        // 6. Data Konten yang Sudah Diposting & Tracker 7 Hari
        Schema::create('content_posts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('request_id')->unique()->constrained('content_requests')->cascadeOnDelete();
            $table->foreignId('account_id')->nullable()->constrained('platform_accounts')->nullOnDelete();
            $table->string('platform');
            $table->text('post_url');
            $table->string('external_post_id')->nullable();
            $table->dateTime('posted_at'); // Waktu posting (UTC)
            $table->dateTime('tracking_start_at'); // Sama dengan posted_at
            $table->dateTime('tracking_end_at'); // Tepat posted_at + 7 hari (7x24 jam)
            $table->string('tracking_status')->default('active'); // active, completed, failed, not_found
            $table->dateTime('final_snapshot_at')->nullable();
            $table->boolean('is_locked')->default(false); // Terkunci permanen setelah 7 hari
            $table->timestamps();
        });

        // 7. Snapshot Metrik Insight Berkala & Final
        Schema::create('post_insight_snapshots', function (Blueprint $table) {
            $table->id();
            $table->foreignId('post_id')->constrained('content_posts')->cascadeOnDelete();
            $table->dateTime('captured_at');
            $table->unsignedBigInteger('views')->default(0);
            $table->unsignedBigInteger('reach')->default(0);
            $table->unsignedBigInteger('likes')->default(0);
            $table->unsignedBigInteger('comments')->default(0);
            $table->unsignedBigInteger('shares')->default(0);
            $table->unsignedBigInteger('saves')->default(0);
            $table->unsignedBigInteger('watch_time')->default(0); // dalam detik
            $table->json('extra_json')->nullable(); // followers vs non_followers, skip_rate, usia, subscribers_gained
            $table->boolean('is_final')->default(false);
            $table->timestamps();
        });

        // 8. Snapshot Akun Harian
        Schema::create('account_snapshots', function (Blueprint $table) {
            $table->id();
            $table->foreignId('account_id')->constrained('platform_accounts')->cascadeOnDelete();
            $table->date('snapshot_date');
            $table->unsignedBigInteger('followers')->default(0);
            $table->unsignedBigInteger('total_posts')->default(0);
            $table->unsignedBigInteger('total_views')->default(0);
            $table->json('extra_json')->nullable(); // profile_visit, reach, account_engaged, evaluations, action_plan
            $table->timestamps();

            $table->unique(['account_id', 'snapshot_date']);
        });

        // 9. Bank Ide Konten (Tips & Trik)
        Schema::create('content_ideas', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('idea');
            $table->text('reference_urls')->nullable();
            $table->string('target_product')->nullable();
            $table->string('status')->default('baru'); // baru, dipakai
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        // 10. Catatan Bulanan (To-do, Timetable, Kolaborasi)
        Schema::create('monthly_notes', function (Blueprint $table) {
            $table->id();
            $table->string('month', 10); // Format YYYY-MM
            $table->string('type')->default('to-do'); // to-do, timetable, collab
            $table->string('title');
            $table->dateTime('due_date')->nullable();
            $table->boolean('is_done')->default(false);
            $table->text('notes')->nullable();
            $table->timestamps();
        });

        // 11. In-App Notifications untuk Sosmed
        Schema::create('socmed_notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('title');
            $table->text('message');
            $table->string('type')->default('info'); // info, warning, success, alert
            $table->string('link')->nullable();
            $table->boolean('is_read')->default(false);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('socmed_notifications');
        Schema::dropIfExists('monthly_notes');
        Schema::dropIfExists('content_ideas');
        Schema::dropIfExists('account_snapshots');
        Schema::dropIfExists('post_insight_snapshots');
        Schema::dropIfExists('content_posts');
        Schema::dropIfExists('content_status_logs');
        Schema::dropIfExists('content_references');
        Schema::dropIfExists('content_requests');
        Schema::dropIfExists('content_pillars');
        Schema::dropIfExists('platform_accounts');
    }
};
