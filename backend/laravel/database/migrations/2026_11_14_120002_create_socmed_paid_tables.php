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
        // 1. Profil Master KOL (Key Opinion Leader)
        Schema::create('kol_profiles', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('username'); // e.g. @mitrabangun
            $table->string('platform')->default('instagram'); // instagram, tiktok, youtube
            $table->text('profile_url')->nullable();
            $table->string('category')->nullable(); // Arsitektur, Home Living, DIY, Tutorial
            $table->string('contact')->nullable(); // WhatsApp / Email
            $table->text('payment_account')->nullable(); // Rekening Bank / NIK / NPWP terenkripsi
            $table->text('notes')->nullable();
            $table->decimal('rating', 3, 2)->default(5.0);
            $table->timestamps();
        });

        // 2. Rencana Kerja Sama Endorsement (Per Bulan & Minggu)
        Schema::create('endorsement_plans', function (Blueprint $table) {
            $table->id();
            $table->foreignId('request_id')->nullable()->constrained('content_requests')->nullOnDelete();
            $table->foreignId('kol_id')->constrained('kol_profiles')->cascadeOnDelete();
            $table->string('month', 10); // Format YYYY-MM (e.g. 2026-11)
            $table->string('week', 10)->default('Week 1'); // Week 1..4
            $table->string('product_category')->default('Baja Ringan'); // Baja Ringan, End User, Arsitektural
            $table->string('kol_category')->nullable();
            $table->text('objective');
            $table->string('compensation_type')->default('uang'); // uang, barter, campuran
            $table->string('tax_status')->default('include'); // include, exclude
            $table->decimal('rate', 15, 2)->default(0); // Nilai rate kontrak / total deliverables
            $table->decimal('pph_amount', 15, 2)->default(0); // Pph 2.5%
            $table->decimal('dpp', 15, 2)->default(0); // Dasar Pengenaan Pajak
            $table->decimal('net_to_kol', 15, 2)->default(0); // Diterima KOL
            $table->longText('brief')->nullable();
            $table->string('status')->default('rencana'); // rencana, screening, layak, mou_sow, acc, dibayar, tayang, selesai, dibatalkan
            $table->timestamps();
        });

        // 3. Rincian Deliverables per Endorsement
        Schema::create('endorsement_deliverables', function (Blueprint $table) {
            $table->id();
            $table->foreignId('endorsement_id')->constrained('endorsement_plans')->cascadeOnDelete();
            $table->string('platform'); // instagram, tiktok, youtube
            $table->string('format'); // IG Reels, TikTok Video, Collab Post, Story
            $table->integer('qty')->default(1);
            $table->decimal('unit_price', 15, 2)->default(0);
            $table->timestamps();
        });

        // 4. Screening KOL (Analisis Kelayakan & Algoritma Scoring)
        Schema::create('kol_screenings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('endorsement_id')->nullable()->constrained('endorsement_plans')->nullOnDelete();
            $table->foreignId('kol_id')->constrained('kol_profiles')->cascadeOnDelete();
            $table->unsignedBigInteger('followers')->default(0);
            $table->unsignedBigInteger('avg_views')->default(0);
            $table->unsignedBigInteger('avg_likes')->default(0);
            $table->unsignedBigInteger('avg_comments')->default(0);
            $table->unsignedBigInteger('avg_shares')->default(0);
            $table->unsignedBigInteger('avg_saves')->default(0);
            $table->decimal('er', 6, 2)->default(0); // Engagement Rate %
            $table->json('audience_json')->nullable(); // usia, lokasi, gender
            $table->decimal('est_cpe', 12, 2)->default(0); // Estimasi Biaya Per Engagement
            $table->decimal('benchmark_cpe', 12, 2)->default(3200); // Benchmark historis Kencana ~Rp 3.200
            $table->integer('score')->default(0); // 0 - 100
            $table->string('recommendation')->default('pertimbangkan'); // layak (>=70), pertimbangkan (50-69), tidak_layak (<50)
            $table->string('decision')->default('pertimbangkan'); // Keputusan manual analyst
            $table->text('decision_note')->nullable(); // Alasan jika berbeda dari rekomendasi skor
            $table->json('evidence_files')->nullable(); // Screenshot insight / media kit
            $table->date('data_date')->nullable();
            $table->timestamps();
        });

        // 5. Template Dokumen SOW & MOU
        Schema::create('contract_templates', function (Blueprint $table) {
            $table->id();
            $table->string('doc_type'); // MOU / SOW
            $table->string('name');
            $table->longText('body_template'); // Berisi placeholder seperti {nomor_dokumen}, {nama_kol}, dll
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        // 6. Kontrak SOW & MOU per Endorsement
        Schema::create('contracts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('endorsement_id')->constrained('endorsement_plans')->cascadeOnDelete();
            $table->string('doc_type'); // MOU / SOW
            $table->string('doc_number')->unique(); // e.g. 001/MOU/XI/2026
            $table->integer('version')->default(1);
            $table->json('body_json')->nullable(); // Data lengkap para pihak, klausul, dll
            $table->string('status')->default('draft'); // draft, menunggu_ttd, ditandatangani, dibatalkan
            $table->string('pdf_path')->nullable();
            $table->string('signed_file_path')->nullable();
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->dateTime('signed_at')->nullable();
            $table->timestamps();
        });

        // 7. Pembayaran Endorsement & Termin
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('endorsement_id')->constrained('endorsement_plans')->cascadeOnDelete();
            $table->decimal('amount', 15, 2);
            $table->string('payment_term')->default('Pelunasan'); // DP, Termin 1, Termin 2, Pelunasan
            $table->dateTime('paid_at')->nullable();
            $table->string('proof_path')->nullable(); // Upload bukti bayar
            $table->string('status')->default('belum_dibayar'); // belum_dibayar, dibayar, lunas
            $table->text('note')->nullable();
            $table->timestamps();
        });

        // 8. Insight Posting Paid (Dari Akun KOL Setelah Tayang)
        Schema::create('paid_post_insights', function (Blueprint $table) {
            $table->id();
            $table->foreignId('endorsement_id')->constrained('endorsement_plans')->cascadeOnDelete();
            $table->string('platform');
            $table->text('post_url');
            $table->dateTime('posted_at');
            $table->unsignedBigInteger('views')->default(0);
            $table->decimal('followers_pct', 5, 2)->default(0);
            $table->decimal('non_followers_pct', 5, 2)->default(0);
            $table->unsignedBigInteger('likes')->default(0);
            $table->unsignedBigInteger('comments')->default(0);
            $table->unsignedBigInteger('shares')->default(0);
            $table->unsignedBigInteger('reposts')->default(0);
            $table->unsignedBigInteger('saves')->default(0);
            $table->unsignedBigInteger('total_engagement')->default(0);
            $table->unsignedBigInteger('reach')->default(0);
            $table->decimal('cpe', 12, 2)->default(0); // Rate / Total Engagement
            $table->text('notes')->nullable();
            $table->json('evidence_files')->nullable(); // Screenshot bukti insight dari KOL
            $table->timestamps();
        });

        // 9. Evaluasi Impact bagi Perusahaan
        Schema::create('impact_evaluations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('endorsement_id')->unique()->constrained('endorsement_plans')->cascadeOnDelete();
            $table->bigInteger('followers_before')->default(0);
            $table->bigInteger('followers_after')->default(0);
            $table->bigInteger('profile_visit_delta')->default(0);
            $table->json('other_impact_json')->nullable(); // chat_lead, order, voucher_used
            $table->string('impact_level')->default('sedang'); // tinggi, sedang, rendah, tidak_ada
            $table->text('notes')->nullable();
            $table->string('recommendation')->default('kolaborasi_lagi'); // kolaborasi_lagi, evaluasi_ulang, stop
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('impact_evaluations');
        Schema::dropIfExists('paid_post_insights');
        Schema::dropIfExists('payments');
        Schema::dropIfExists('contracts');
        Schema::dropIfExists('contract_templates');
        Schema::dropIfExists('kol_screenings');
        Schema::dropIfExists('endorsement_deliverables');
        Schema::dropIfExists('endorsement_plans');
        Schema::dropIfExists('kol_profiles');
    }
};
