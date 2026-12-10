<?php

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        $permissions = [
            ['name' => 'nmcc.branch.dashboard.view', 'group' => 'nmcc', 'description' => 'Melihat Dashboard PIC Cabang / Ketua Cabang'],
            ['name' => 'nmcc.branch.pnt.submit',     'group' => 'nmcc', 'description' => 'Mengajukan PNT Baru & Revisualisasi PNT dari Cabang'],
            ['name' => 'nmcc.branch.event.view',     'group' => 'nmcc', 'description' => 'Melihat daftar pengajuan Event Cabang'],
            ['name' => 'nmcc.branch.event.submit',   'group' => 'nmcc', 'description' => 'Mengajukan Event dari Cabang'],
            ['name' => 'nmcc.branch.event.approve',  'group' => 'nmcc', 'description' => 'Verifikasi, revisi, dan persetujuan pengajuan Event Cabang'],
            ['name' => 'nmcc.complaints.manage',     'group' => 'nmcc', 'description' => 'Mencatat dan mengelola komplain toko PNT'],
        ];

        foreach ($permissions as $p) {
            Permission::updateOrCreate(
                ['name' => $p['name']],
                ['group' => $p['group'], 'description' => $p['description']]
            );
        }

        $allNmccPerms = Permission::where('group', 'nmcc')->get()->keyBy('name');

        // Role: PIC Cabang / Ketua Cabang
        $picCabang = Role::updateOrCreate(
            ['name' => 'nmcc_pic_cabang'],
            [
                'label'       => 'PIC Cabang / Ketua Cabang (NMCC)',
                'description' => 'Mengajukan PNT Baru, Revisualisasi PNT, dan Event Cabang serta memantau status pengajuan cabangnya.',
            ]
        );

        $picCabangPermIds = collect([
            'nmcc.branch.dashboard.view',
            'nmcc.branch.pnt.submit',
            'nmcc.branch.event.view',
            'nmcc.branch.event.submit',
            'nmcc.pnt.view',
            'nmcc.complaints.manage',
            'nmcc.notifications.view',
        ])->map(fn($n) => $allNmccPerms->get($n)?->id)->filter()->values()->all();

        $picCabang->permissions()->sync($picCabangPermIds);

        // Also grant new permissions to Marketing roles & Super Admin
        $adminRoles = ['nmcc_manager_marketing', 'nmcc_supervisor_marketing', 'nmcc_marketing_pic', 'super_admin'];
        foreach ($adminRoles as $roleName) {
            $role = Role::where('name', $roleName)->first();
            if ($role) {
                $role->permissions()->syncWithoutDetaching(
                    collect([
                        'nmcc.branch.dashboard.view',
                        'nmcc.branch.pnt.submit',
                        'nmcc.branch.event.view',
                        'nmcc.branch.event.submit',
                        'nmcc.branch.event.approve',
                        'nmcc.complaints.manage',
                    ])->map(fn($n) => $allNmccPerms->get($n)?->id)->filter()->values()->all()
                );
            }
        }
    }

    public function down(): void
    {
        //
    }
};
