<?php

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        $newPermissions = [
            // Document Management (P0)
            ['name' => 'nmcc.documents.view',    'group' => 'nmcc', 'description' => 'Melihat Document Management & Matriks Bukti Wajib NMCC'],
            ['name' => 'nmcc.documents.manage',  'group' => 'nmcc', 'description' => 'Mengunggah dokumen bukti media NMCC'],
            ['name' => 'nmcc.documents.verify',  'group' => 'nmcc', 'description' => 'Memverifikasi atau menolak bukti media (Supervisor Marketing)'],

            // Sales Result (P0 - Bagian 4.12)
            ['name' => 'nmcc.sales_result.view',   'group' => 'nmcc', 'description' => 'Melihat Sales Result & Spend vs Sales Result'],
            ['name' => 'nmcc.sales_result.import', 'group' => 'nmcc', 'description' => 'Mengimpor Excel Sales Result bulanan per cabang'],

            // Contracts & Audit & Approvals
            ['name' => 'nmcc.contracts.view',   'group' => 'nmcc', 'description' => 'Melihat data kontrak media NMCC'],
            ['name' => 'nmcc.audit.view',       'group' => 'nmcc', 'description' => 'Melihat Audit Trail aktivitas NMCC'],
            ['name' => 'nmcc.workflow.approve', 'group' => 'nmcc', 'description' => 'Menyetujui / menolak / mengunci periode NMCC (Manager Marketing)'],
            ['name' => 'nmcc.workflow.verify',  'group' => 'nmcc', 'description' => 'Memverifikasi bukti pelaksanaan media (Supervisor Marketing)'],

            // Users view/manage for IT
            ['name' => 'users.view',   'group' => 'users', 'description' => 'Melihat daftar pengguna dan hak akses peran'],
            ['name' => 'users.manage', 'group' => 'users', 'description' => 'Membuat, mengedit, dan menghapus pengguna serta peran'],
        ];

        foreach ($newPermissions as $p) {
            Permission::updateOrCreate(
                ['name' => $p['name']],
                ['group' => $p['group'], 'description' => $p['description']]
            );
        }

        $allNmccPerms = Permission::where('group', 'nmcc')->get()->keyBy('name');
        $userPerms = Permission::where('group', 'users')->get()->keyBy('name');

        // 1. Super Admin IT (Konfigurasi, akun, role, keamanan, backup — TIDAK mengubah data operasional media)
        $superAdminIt = Role::updateOrCreate(
            ['name' => 'nmcc_super_admin'],
            [
                'label'       => 'Super Admin IT (NMCC)',
                'description' => 'Konfigurasi sistem, akun, role, keamanan, backup, dan dukungan teknis. Tidak mengubah data operasional media.',
            ]
        );
        $itPermIds = collect([
            'nmcc.dashboard.view',
            'nmcc.mapping.view',
            'nmcc.ooh.view',
            'nmcc.tv.view',
            'nmcc.radio.view',
            'nmcc.portal.view',
            'nmcc.pnt.view',
            'nmcc.budget.view',
            'nmcc.contract.view',
            'nmcc.contracts.view',
            'nmcc.sales_result.view',
            'nmcc.documents.view',
            'nmcc.reports.view',
            'nmcc.master.view',
            'nmcc.audit.view',
            'nmcc.notifications.view',
        ])->map(fn($n) => $allNmccPerms->get($n)?->id)->filter()
            ->merge($userPerms->pluck('id'))
            ->values()
            ->all();
        $superAdminIt->permissions()->sync($itPermIds);

        // 2. Management / Direksi (Read-Only dashboard, peta, KPI, budget, dan laporan nasional)
        $management = Role::updateOrCreate(
            ['name' => 'nmcc_management'],
            [
                'label'       => 'Management / Direksi (NMCC)',
                'description' => 'Melihat executive dashboard, peta nasional, budget, Sales Result, dan laporan. Akses read-only.',
            ]
        );
        $mgmtPermIds = collect([
            'nmcc.dashboard.view',
            'nmcc.mapping.view',
            'nmcc.ooh.view',
            'nmcc.tv.view',
            'nmcc.radio.view',
            'nmcc.portal.view',
            'nmcc.pnt.view',
            'nmcc.budget.view',
            'nmcc.contract.view',
            'nmcc.contracts.view',
            'nmcc.sales_result.view',
            'nmcc.documents.view',
            'nmcc.pr.view',
            'nmcc.hijacking.view',
            'nmcc.evaluation.view',
            'nmcc.reports.view',
            'nmcc.reports.export',
            'nmcc.master.view',
            'nmcc.notifications.view',
        ])->map(fn($n) => $allNmccPerms->get($n)?->id)->filter()->values()->all();
        $management->permissions()->sync($mgmtPermIds);

        // 3. Manager Marketing (Lihat semua, approval di sistem, lock/unlock periode, kelola master, input bila PIC)
        $manager = Role::updateOrCreate(
            ['name' => 'nmcc_manager'],
            [
                'label'       => 'Manager Marketing (NMCC)',
                'description' => 'Melihat seluruh data, approval internal, penguncian periode Finance, master data, dan input bila PIC.',
            ]
        );
        $manager->permissions()->sync($allNmccPerms->pluck('id')->all());

        // 4. Supervisor Marketing (Verifikasi bukti dan data, koordinasi PIC, evaluasi)
        $supervisor = Role::updateOrCreate(
            ['name' => 'nmcc_supervisor'],
            [
                'label'       => 'Supervisor Marketing (NMCC)',
                'description' => 'Verifikasi bukti dan data pelaksanaan media, koordinasi PIC, serta evaluasi performa.',
            ]
        );
        $supPermIds = collect([
            'nmcc.dashboard.view',
            'nmcc.mapping.view',
            'nmcc.mapping.manage',
            'nmcc.ooh.view', 'nmcc.ooh.create', 'nmcc.ooh.update', 'nmcc.ooh.upload',
            'nmcc.tv.view', 'nmcc.tv.create', 'nmcc.tv.update', 'nmcc.tv.upload',
            'nmcc.radio.view', 'nmcc.radio.create', 'nmcc.radio.update', 'nmcc.radio.upload',
            'nmcc.portal.view', 'nmcc.portal.create', 'nmcc.portal.update',
            'nmcc.pnt.view', 'nmcc.pnt.create', 'nmcc.pnt.update', 'nmcc.pnt.upload', 'nmcc.pnt.approve',
            'nmcc.budget.view', 'nmcc.contract.view', 'nmcc.contracts.view',
            'nmcc.sales_result.view',
            'nmcc.documents.view', 'nmcc.documents.manage', 'nmcc.documents.verify',
            'nmcc.pr.view', 'nmcc.pr.manage',
            'nmcc.hijacking.view', 'nmcc.hijacking.create', 'nmcc.hijacking.update',
            'nmcc.evaluation.view', 'nmcc.evaluation.manage',
            'nmcc.reports.view', 'nmcc.reports.export',
            'nmcc.master.view',
            'nmcc.audit.view',
            'nmcc.workflow.verify',
            'nmcc.notifications.view',
        ])->map(fn($n) => $allNmccPerms->get($n)?->id)->filter()->values()->all();
        $supervisor->permissions()->sync($supPermIds);

        // 5. Marketing PIC / Admin (Input, update, upload bukti, import Sales Result, rekonsiliasi budget)
        $pic = Role::updateOrCreate(
            ['name' => 'nmcc_pic'],
            [
                'label'       => 'Marketing PIC / Admin (NMCC)',
                'description' => 'Input data media, update status pelaksanaan, upload bukti, dan import Sales Result bulanan.',
            ]
        );
        $picPermIds = collect([
            'nmcc.dashboard.view',
            'nmcc.mapping.view',
            'nmcc.mapping.manage',
            'nmcc.ooh.view', 'nmcc.ooh.create', 'nmcc.ooh.update', 'nmcc.ooh.upload',
            'nmcc.tv.view', 'nmcc.tv.create', 'nmcc.tv.update', 'nmcc.tv.upload',
            'nmcc.radio.view', 'nmcc.radio.create', 'nmcc.radio.update', 'nmcc.radio.upload',
            'nmcc.portal.view', 'nmcc.portal.create', 'nmcc.portal.update',
            'nmcc.pnt.view', 'nmcc.pnt.create', 'nmcc.pnt.update', 'nmcc.pnt.upload',
            'nmcc.budget.view', 'nmcc.budget.manage',
            'nmcc.contract.view', 'nmcc.contracts.view', 'nmcc.contract.manage',
            'nmcc.sales_result.view', 'nmcc.sales_result.import',
            'nmcc.documents.view', 'nmcc.documents.manage',
            'nmcc.pr.view', 'nmcc.pr.manage',
            'nmcc.hijacking.view', 'nmcc.hijacking.create', 'nmcc.hijacking.update',
            'nmcc.evaluation.view',
            'nmcc.reports.view', 'nmcc.reports.export',
            'nmcc.master.view',
            'nmcc.notifications.view',
        ])->map(fn($n) => $allNmccPerms->get($n)?->id)->filter()->values()->all();
        $pic->permissions()->sync($picPermIds);

        // Keep legacy nmcc_marketing & super_admin synced
        $legacyMarketing = Role::where('name', 'nmcc_marketing')->first();
        if ($legacyMarketing) {
            $legacyMarketing->permissions()->syncWithoutDetaching($allNmccPerms->pluck('id')->all());
        }
        $superAdmin = Role::where('name', 'super_admin')->first();
        if ($superAdmin) {
            $superAdmin->permissions()->syncWithoutDetaching($allNmccPerms->pluck('id')->all());
        }
    }

    public function down(): void
    {
        Role::whereIn('name', [
            'nmcc_super_admin',
            'nmcc_management',
            'nmcc_manager',
            'nmcc_supervisor',
            'nmcc_pic',
        ])->delete();
    }
};
