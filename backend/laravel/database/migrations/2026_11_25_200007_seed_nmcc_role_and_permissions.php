<?php

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        $permissions = [
            // Dashboard
            ['name' => 'nmcc.dashboard.view',       'group' => 'nmcc', 'description' => 'Melihat Executive Dashboard NMCC nasional'],

            // Area Mapping
            ['name' => 'nmcc.mapping.view',          'group' => 'nmcc', 'description' => 'Melihat National Area Mapping'],
            ['name' => 'nmcc.mapping.manage',        'group' => 'nmcc', 'description' => 'Mengelola coverage area dan layer media peta'],

            // OOH
            ['name' => 'nmcc.ooh.view',              'group' => 'nmcc', 'description' => 'Melihat data OOH placement'],
            ['name' => 'nmcc.ooh.create',            'group' => 'nmcc', 'description' => 'Membuat record OOH baru'],
            ['name' => 'nmcc.ooh.update',            'group' => 'nmcc', 'description' => 'Mengupdate data OOH'],
            ['name' => 'nmcc.ooh.delete',            'group' => 'nmcc', 'description' => 'Menghapus record OOH'],
            ['name' => 'nmcc.ooh.upload',            'group' => 'nmcc', 'description' => 'Upload dokumen dan foto OOH'],

            // TV
            ['name' => 'nmcc.tv.view',               'group' => 'nmcc', 'description' => 'Melihat data TV record'],
            ['name' => 'nmcc.tv.create',             'group' => 'nmcc', 'description' => 'Membuat record TV baru'],
            ['name' => 'nmcc.tv.update',             'group' => 'nmcc', 'description' => 'Mengupdate data TV'],
            ['name' => 'nmcc.tv.delete',             'group' => 'nmcc', 'description' => 'Menghapus record TV'],
            ['name' => 'nmcc.tv.upload',             'group' => 'nmcc', 'description' => 'Upload bukti tayang TV'],

            // Radio
            ['name' => 'nmcc.radio.view',            'group' => 'nmcc', 'description' => 'Melihat data Radio record'],
            ['name' => 'nmcc.radio.create',          'group' => 'nmcc', 'description' => 'Membuat record Radio baru'],
            ['name' => 'nmcc.radio.update',          'group' => 'nmcc', 'description' => 'Mengupdate data Radio'],
            ['name' => 'nmcc.radio.delete',          'group' => 'nmcc', 'description' => 'Menghapus record Radio'],
            ['name' => 'nmcc.radio.upload',          'group' => 'nmcc', 'description' => 'Upload bukti siaran Radio'],

            // Portal / PR Online
            ['name' => 'nmcc.portal.view',           'group' => 'nmcc', 'description' => 'Melihat data Portal/Publikasi PR'],
            ['name' => 'nmcc.portal.create',         'group' => 'nmcc', 'description' => 'Membuat record Portal baru'],
            ['name' => 'nmcc.portal.update',         'group' => 'nmcc', 'description' => 'Mengupdate data Portal'],
            ['name' => 'nmcc.portal.delete',         'group' => 'nmcc', 'description' => 'Menghapus record Portal'],

            // PNT
            ['name' => 'nmcc.pnt.view',              'group' => 'nmcc', 'description' => 'Melihat data PNT'],
            ['name' => 'nmcc.pnt.create',            'group' => 'nmcc', 'description' => 'Membuat record PNT baru'],
            ['name' => 'nmcc.pnt.update',            'group' => 'nmcc', 'description' => 'Mengupdate data PNT'],
            ['name' => 'nmcc.pnt.delete',            'group' => 'nmcc', 'description' => 'Menghapus record PNT'],
            ['name' => 'nmcc.pnt.approve',           'group' => 'nmcc', 'description' => 'Approval workflow PNT (desain, produksi, QC)'],
            ['name' => 'nmcc.pnt.upload',            'group' => 'nmcc', 'description' => 'Upload dokumen dan foto PNT'],

            // Budget & Contract
            ['name' => 'nmcc.budget.view',           'group' => 'nmcc', 'description' => 'Melihat overview budget NMCC'],
            ['name' => 'nmcc.budget.manage',         'group' => 'nmcc', 'description' => 'Mengelola budget plan dan komitmen NMCC'],
            ['name' => 'nmcc.contract.view',         'group' => 'nmcc', 'description' => 'Melihat data kontrak media'],
            ['name' => 'nmcc.contract.manage',       'group' => 'nmcc', 'description' => 'Mengelola kontrak, PO, invoice NMCC'],

            // PR Management
            ['name' => 'nmcc.pr.view',               'group' => 'nmcc', 'description' => 'Melihat database media dan pitching PR'],
            ['name' => 'nmcc.pr.manage',             'group' => 'nmcc', 'description' => 'Mengelola media contacts dan PR pitching'],

            // Hijacking
            ['name' => 'nmcc.hijacking.view',        'group' => 'nmcc', 'description' => 'Melihat Hijacking Program'],
            ['name' => 'nmcc.hijacking.create',      'group' => 'nmcc', 'description' => 'Membuat program Hijacking baru'],
            ['name' => 'nmcc.hijacking.update',      'group' => 'nmcc', 'description' => 'Mengupdate program Hijacking'],
            ['name' => 'nmcc.hijacking.delete',      'group' => 'nmcc', 'description' => 'Menghapus program Hijacking'],
            ['name' => 'nmcc.hijacking.approve',     'group' => 'nmcc', 'description' => 'Menyetujui proposal Hijacking'],

            // Performance Evaluation
            ['name' => 'nmcc.evaluation.view',       'group' => 'nmcc', 'description' => 'Melihat evaluasi dan KPI media'],
            ['name' => 'nmcc.evaluation.manage',     'group' => 'nmcc', 'description' => 'Mengelola KPI target dan evaluasi media'],

            // Reports
            ['name' => 'nmcc.reports.view',          'group' => 'nmcc', 'description' => 'Melihat laporan NMCC'],
            ['name' => 'nmcc.reports.export',        'group' => 'nmcc', 'description' => 'Export laporan NMCC ke Excel/PDF'],

            // Master Data
            ['name' => 'nmcc.master.view',           'group' => 'nmcc', 'description' => 'Melihat master data NMCC (vendor, campaign, dll)'],
            ['name' => 'nmcc.master.manage',         'group' => 'nmcc', 'description' => 'Mengelola master data NMCC'],

            // Notifications
            ['name' => 'nmcc.notifications.view',    'group' => 'nmcc', 'description' => 'Menerima notifikasi NMCC (expiry, alert, approval)'],
        ];

        $allIds = [];
        foreach ($permissions as $p) {
            $perm = Permission::updateOrCreate(
                ['name' => $p['name']],
                ['group' => $p['group'], 'description' => $p['description']]
            );
            $allIds[] = $perm->id;
        }

        // Super Admin: dapat semua permission NMCC
        $superAdmin = Role::where('name', 'super_admin')->first();
        if ($superAdmin) {
            $superAdmin->permissions()->syncWithoutDetaching($allIds);
        }

        // Buat role nmcc_marketing dengan full access
        $nmccMarketing = Role::updateOrCreate(
            ['name' => 'nmcc_marketing'],
            [
                'label'       => 'Marketing NMCC',
                'description' => 'Tim Marketing Kencana National Media Control Center — full access semua modul NMCC',
            ]
        );
        $nmccMarketing->permissions()->syncWithoutDetaching($allIds);
    }

    public function down(): void
    {
        $role = Role::where('name', 'nmcc_marketing')->first();
        if ($role) {
            $role->permissions()->detach();
            $role->delete();
        }

        Permission::where('group', 'nmcc')->delete();
    }
};
