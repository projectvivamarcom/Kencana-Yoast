<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('kol_meetings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('kol_id')->nullable()->constrained('kol_profiles')->cascadeOnDelete();
            $table->foreignId('endorsement_id')->nullable()->constrained('endorsement_plans')->nullOnDelete();
            $table->string('title'); // Agenda / Topik meeting (misal: "Briefing Campaign & Negosiasi Rate")
            $table->dateTime('meeting_date');
            $table->integer('duration_minutes')->default(45);
            $table->string('platform_type')->default('online'); // online (GMeet/Zoom) atau offline (Kantor/Cafe)
            $table->text('location_or_link')->nullable(); // URL link GMeet / Lokasi tatap muka
            $table->string('status')->default('scheduled'); // scheduled, completed, rescheduled, cancelled
            $table->text('internal_attendees')->nullable(); // Tim Kencana (Analyst, Brand Manager, dll)
            $table->text('external_attendees')->nullable(); // Selebgram & Manajer
            $table->longText('notes')->nullable(); // Minutes of Meeting (MoM) & Ringkasan Diskusi
            $table->text('action_items')->nullable(); // Poin tindak lanjut
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        // Modifikasi tabel contracts agar fleksibel: tambahkan kol_id dan buat endorsement_id nullable
        Schema::table('contracts', function (Blueprint $table) {
            $table->foreignId('kol_id')->nullable()->after('endorsement_id')->constrained('kol_profiles')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('contracts', function (Blueprint $table) {
            $table->dropForeign(['kol_id']);
            $table->dropColumn('kol_id');
        });

        Schema::dropIfExists('kol_meetings');
    }
};
