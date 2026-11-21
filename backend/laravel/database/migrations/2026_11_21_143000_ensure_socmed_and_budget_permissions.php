<?php

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        $permissions = [
            // Sosial Media (Socmed)
            ['name' => 'socmed.view', 'group' => 'socmed', 'description' => 'Melihat daftar rencana konten dan request produksi'],
            ['name' => 'socmed.manage', 'group' => 'socmed', 'description' => 'Membuat, mengedit content plan, menandai posting, dan master data sosmed'],
            ['name' => 'socmed.production', 'group' => 'socmed', 'description' => 'Mengerjakan request, mengubah status produksi, revisi, dan upload hasil'],
            ['name' => 'socmed.analytics', 'group' => 'socmed', 'description' => 'Melihat insight performa konten 7 hari dan analitik akun'],
            ['name' => 'socmed.endorsement', 'group' => 'socmed', 'description' => 'Mengelola modul Paid/Endorsement KOL, screening, SOW/MOU, dan pembayaran'],
            ['name' => 'socmed.calendar', 'group' => 'socmed', 'description' => 'Mengelola kalender konten, bank ide, dan catatan bulanan'],

            // Budget Marketing
            ['name' => 'budget.view', 'group' => 'budget', 'description' => 'Melihat dashboard monitoring dan laporan budget marketing'],
            ['name' => 'budget.master', 'group' => 'budget', 'description' => 'Mengelola master divisi, sub divisi, program, dan rumus pajak'],
            ['name' => 'budget.plan', 'group' => 'budget', 'description' => 'Mengelola dan mendistribusikan budget tahunan per program'],
            ['name' => 'budget.request', 'group' => 'budget', 'description' => 'Membuat pengajuan kegiatan marketing'],
            ['name' => 'budget.approve', 'group' => 'budget', 'description' => 'Menyetujui atau menolak pengajuan kegiatan marketing'],
            ['name' => 'budget.invoice', 'group' => 'budget', 'description' => 'Menginput invoice vendor dan mengunggah dokumen tagihan'],
            ['name' => 'budget.payment', 'group' => 'budget', 'description' => 'Mencatat pembayaran termin/lunas dan bukti potong pajak'],
            ['name' => 'budget.export', 'group' => 'budget', 'description' => 'Mengekspor laporan rekapitulasi budget ke Excel'],

            // Events
            ['name' => 'events.view', 'group' => 'events', 'description' => 'Melihat data dan dashboard evaluasi event'],
            ['name' => 'events.create', 'group' => 'events', 'description' => 'Mengajukan proposal event baru'],
            ['name' => 'events.report', 'group' => 'events', 'description' => 'Mengisi laporan realisasi pasca-event'],
            ['name' => 'events.sales_update', 'group' => 'events', 'description' => 'Mengisi pembaruan omzet H+90'],
            ['name' => 'events.verify', 'group' => 'events', 'description' => 'Memverifikasi kelayakan data event (Marketing)'],
            ['name' => 'events.decision', 'group' => 'events', 'description' => 'Mengambil dan mencatat keputusan akhir Direksi'],
            ['name' => 'events.manage', 'group' => 'events', 'description' => 'Mengelola seluruh siklus event, export & QR survei'],
        ];

        $allCreatedIds = [];
        foreach ($permissions as $p) {
            $perm = Permission::updateOrCreate(
                ['name' => $p['name']],
                ['group' => $p['group'], 'description' => $p['description']]
            );
            $allCreatedIds[] = $perm->id;
        }

        // Hubungkan semua izin ke Super Admin
        $superAdmin = Role::where('name', 'super_admin')->first();
        if ($superAdmin) {
            $superAdmin->permissions()->syncWithoutDetaching($allCreatedIds);
        }

        // Pastikan role social_media_analyst dan production_team terdaftar
        $socmedPermIds = Permission::where('group', 'socmed')->pluck('id')->toArray();
        $analystRole = Role::firstOrCreate(
            ['name' => 'social_media_analyst'],
            [
                'label' => 'Social Media Analyst',
                'description' => 'Mengelola content planning, tracking insight 7 hari, analitik akun, modul endorsement KOL, dan master data'
            ]
        );
        $analystRole->permissions()->syncWithoutDetaching($socmedPermIds);

        $prodPermIds = Permission::whereIn('name', ['socmed.view', 'socmed.production'])->pluck('id')->toArray();
        $prodRole = Role::firstOrCreate(
            ['name' => 'production_team'],
            [
                'label' => 'Tim Produksi (Visualitator)',
                'description' => 'Melihat brief request konten, mengubah status produksi, revisi, dan mengunggah hasil karya'
            ]
        );
        $prodRole->permissions()->syncWithoutDetaching($prodPermIds);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // No-op to preserve permissions
    }
};
