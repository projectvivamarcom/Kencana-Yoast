<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class RolePermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Define all granular permissions
        $permissionsList = [
            // Dashboard
            ['name' => 'dashboard.view', 'group' => 'dashboard', 'description' => 'Melihat halaman dashboard'],

            // Homepage
            ['name' => 'homepage.view', 'group' => 'homepage', 'description' => 'Melihat manajemen homepage'],
            ['name' => 'homepage.manage', 'group' => 'homepage', 'description' => 'Mengelola slider, banner, dan section homepage'],

            // About
            ['name' => 'about.view', 'group' => 'about', 'description' => 'Melihat profil perusahaan'],
            ['name' => 'about.manage', 'group' => 'about', 'description' => 'Mengelola profil, visi misi, dan sertifikasi'],

            // Products
            ['name' => 'products.view', 'group' => 'products', 'description' => 'Melihat katalog produk'],
            ['name' => 'products.create', 'group' => 'products', 'description' => 'Menambahkan produk baru'],
            ['name' => 'products.update', 'group' => 'products', 'description' => 'Mengubah data produk'],
            ['name' => 'products.delete', 'group' => 'products', 'description' => 'Menghapus produk'],

            // Articles
            ['name' => 'articles.view', 'group' => 'articles', 'description' => 'Melihat daftar artikel'],
            ['name' => 'articles.create', 'group' => 'articles', 'description' => 'Membuat artikel baru'],
            ['name' => 'articles.update', 'group' => 'articles', 'description' => 'Mengedit artikel'],
            ['name' => 'articles.delete', 'group' => 'articles', 'description' => 'Menghapus artikel'],

            // Careers
            ['name' => 'careers.view', 'group' => 'careers', 'description' => 'Melihat daftar lowongan kerja'],
            ['name' => 'careers.create', 'group' => 'careers', 'description' => 'Membuat lowongan karir baru'],
            ['name' => 'careers.update', 'group' => 'careers', 'description' => 'Mengedit lowongan karir'],
            ['name' => 'careers.delete', 'group' => 'careers', 'description' => 'Menghapus lowongan karir'],

            // Branches
            ['name' => 'branches.view', 'group' => 'branches', 'description' => 'Melihat daftar cabang'],
            ['name' => 'branches.create', 'group' => 'branches', 'description' => 'Menambahkan cabang baru'],
            ['name' => 'branches.update', 'group' => 'branches', 'description' => 'Mengedit cabang'],
            ['name' => 'branches.delete', 'group' => 'branches', 'description' => 'Menghapus cabang'],

            // FAQ
            ['name' => 'faq.view', 'group' => 'faq', 'description' => 'Melihat daftar tanya jawab FAQ'],
            ['name' => 'faq.create', 'group' => 'faq', 'description' => 'Menambahkan FAQ baru'],
            ['name' => 'faq.update', 'group' => 'faq', 'description' => 'Mengedit FAQ'],
            ['name' => 'faq.delete', 'group' => 'faq', 'description' => 'Menghapus FAQ'],

            // Catalog
            ['name' => 'catalog.view', 'group' => 'catalog', 'description' => 'Melihat e-katalog brosur'],
            ['name' => 'catalog.create', 'group' => 'catalog', 'description' => 'Mengunggah brosur katalog PDF'],
            ['name' => 'catalog.update', 'group' => 'catalog', 'description' => 'Mengubah file/info katalog'],
            ['name' => 'catalog.delete', 'group' => 'catalog', 'description' => 'Menghapus katalog'],

            // Media
            ['name' => 'media.view', 'group' => 'media', 'description' => 'Melihat media library'],
            ['name' => 'media.create', 'group' => 'media', 'description' => 'Mengunggah gambar/media baru'],
            ['name' => 'media.update', 'group' => 'media', 'description' => 'Mengedit metadata media'],
            ['name' => 'media.delete', 'group' => 'media', 'description' => 'Menghapus file media'],

            // Settings
            ['name' => 'settings.view', 'group' => 'settings', 'description' => 'Melihat pengaturan sistem website'],
            ['name' => 'settings.update', 'group' => 'settings', 'description' => 'Mengubah pengaturan website'],

            // Analytics & SEO
            ['name' => 'analytics.view', 'group' => 'analytics', 'description' => 'Melihat analitik kunjungan'],
            ['name' => 'seo.analyze', 'group' => 'seo', 'description' => 'Menggunakan Kencana SEO Engine Analyzer'],

            // Subscribers / Newsletter
            ['name' => 'subscribers.view', 'group' => 'subscribers', 'description' => 'Melihat daftar pelanggan newsletter'],
            ['name' => 'subscribers.export', 'group' => 'subscribers', 'description' => 'Mengekspor daftar pelanggan newsletter ke CSV'],
            ['name' => 'subscribers.update', 'group' => 'subscribers', 'description' => 'Mengubah status langganan newsletter'],
            ['name' => 'subscribers.delete', 'group' => 'subscribers', 'description' => 'Menghapus data pelanggan newsletter'],

            // Estimations & Leads (Kalkulator)
            ['name' => 'estimations.view', 'group' => 'estimations', 'description' => 'Melihat daftar leads & kalkulasi estimasi'],
            ['name' => 'estimations.manage', 'group' => 'estimations', 'description' => 'Mengelola status dan rincian leads estimasi'],
            ['name' => 'estimations.delete', 'group' => 'estimations', 'description' => 'Menghapus data riwayat estimasi'],

            // CRM Telemarketing, Digital Marketing & Event
            ['name' => 'crm.view', 'group' => 'crm', 'description' => 'Melihat antrean & daftar leads CRM'],
            ['name' => 'crm.leads.manage', 'group' => 'crm', 'description' => 'Mencatat call, order, dan mengubah status lead CRM'],
            ['name' => 'crm.kpi.view_own', 'group' => 'crm', 'description' => 'Melihat KPI & insentif milik sendiri (per PIC)'],
            ['name' => 'crm.kpi.view_all', 'group' => 'crm', 'description' => 'Melihat KPI & insentif seluruh tim telemarketing'],
            ['name' => 'crm.settings.manage', 'group' => 'crm', 'description' => 'Mengelola pengaturan target & parameter CRM'],

            // Users & Roles Management
            ['name' => 'users.view', 'group' => 'users', 'description' => 'Melihat daftar pengguna dan hak akses peran'],
            ['name' => 'users.manage', 'group' => 'users', 'description' => 'Membuat, mengedit, dan menghapus pengguna serta peran'],

            // Event Marketing Management & Evaluation
            ['name' => 'events.view', 'group' => 'events', 'description' => 'Melihat data dan dashboard evaluasi event'],
            ['name' => 'events.create', 'group' => 'events', 'description' => 'Mengajukan proposal event baru'],
            ['name' => 'events.report', 'group' => 'events', 'description' => 'Mengisi laporan realisasi pasca-event'],
            ['name' => 'events.sales_update', 'group' => 'events', 'description' => 'Mengisi pembaruan omzet H+90'],
            ['name' => 'events.verify', 'group' => 'events', 'description' => 'Memverifikasi kelayakan data event (Marketing)'],
            ['name' => 'events.decision', 'group' => 'events', 'description' => 'Mengambil dan mencatat keputusan akhir Direksi'],
            ['name' => 'events.manage', 'group' => 'events', 'description' => 'Mengelola seluruh siklus event, export & QR survei'],

            // Social Media Marketing & Analytics
            ['name' => 'socmed.view', 'group' => 'socmed', 'description' => 'Melihat daftar rencana konten dan request produksi'],
            ['name' => 'socmed.manage', 'group' => 'socmed', 'description' => 'Membuat, mengedit content plan, menandai posting, dan master data sosmed'],
            ['name' => 'socmed.production', 'group' => 'socmed', 'description' => 'Mengerjakan request, mengubah status produksi, revisi, dan upload hasil'],
            ['name' => 'socmed.analytics', 'group' => 'socmed', 'description' => 'Melihat insight performa konten 7 hari dan analitik akun'],
            ['name' => 'socmed.endorsement', 'group' => 'socmed', 'description' => 'Mengelola modul Paid/Endorsement KOL, screening, SOW/MOU, dan pembayaran'],
            ['name' => 'socmed.calendar', 'group' => 'socmed', 'description' => 'Mengelola kalender konten, bank ide, dan catatan bulanan'],

            // Budget Marketing Management
            ['name' => 'budget.view', 'group' => 'budget', 'description' => 'Melihat dashboard monitoring dan laporan budget marketing'],
            ['name' => 'budget.master', 'group' => 'budget', 'description' => 'Mengelola master divisi, sub divisi, program, dan rumus pajak'],
            ['name' => 'budget.plan', 'group' => 'budget', 'description' => 'Mengelola dan mendistribusikan budget tahunan per program'],
            ['name' => 'budget.request', 'group' => 'budget', 'description' => 'Membuat pengajuan kegiatan marketing'],
            ['name' => 'budget.approve', 'group' => 'budget', 'description' => 'Menyetujui atau menolak pengajuan kegiatan marketing'],
            ['name' => 'budget.invoice', 'group' => 'budget', 'description' => 'Menginput invoice vendor dan mengunggah dokumen tagihan'],
            ['name' => 'budget.payment', 'group' => 'budget', 'description' => 'Mencatat pembayaran termin/lunas dan bukti potong pajak'],
            ['name' => 'budget.export', 'group' => 'budget', 'description' => 'Mengekspor laporan rekapitulasi budget ke Excel'],
        ];

        // Create or update permissions
        $createdPermissions = [];
        foreach ($permissionsList as $perm) {
            $createdPermissions[$perm['name']] = Permission::updateOrCreate(
                ['name' => $perm['name']],
                ['group' => $perm['group'], 'description' => $perm['description']]
            );
        }

        // 2. Create Roles
        $superAdminRole = Role::updateOrCreate(
            ['name' => 'super_admin'],
            ['label' => 'Super Admin', 'description' => 'Akses penuh ke seluruh Admin Website Kencana dan Event Marketing']
        );

        $adminRole = Role::updateOrCreate(
            ['name' => 'admin'],
            ['label' => 'Admin', 'description' => 'Mengelola konten website KECUALI Artikel dan Karir']
        );

        $contentWriterRole = Role::updateOrCreate(
            ['name' => 'content_writer'],
            ['label' => 'Content Writer', 'description' => 'Hanya mengelola Artikel dan analisis Kencana SEO']
        );

        $hrRole = Role::updateOrCreate(
            ['name' => 'hr'],
            ['label' => 'HR', 'description' => 'Hanya mengelola lowongan Karir & rekrutmen']
        );

        $memberRole = Role::updateOrCreate(
            ['name' => 'member'],
            ['label' => 'Member User', 'description' => 'Pengguna terdaftar Member Area Kencana']
        );

        $telemarketingRole = Role::updateOrCreate(
            ['name' => 'telemarketing'],
            ['label' => 'Telemarketing', 'description' => 'Hanya mengelola Leads Estimasi (Kalkulator) dan melihat Dashboard']
        );

        $eventPicRole = Role::updateOrCreate(
            ['name' => 'event_pic'],
            ['label' => 'PIC / Kepala Cabang', 'description' => 'Mengajukan event, melapor realisasi, dan update omzet cabang']
        );

        $eventMarketingRole = Role::updateOrCreate(
            ['name' => 'event_marketing'],
            ['label' => 'Staf Event Marketing', 'description' => 'Khusus mengelola seluruh operasional event, verifikasi kelayakan, dan QR survei peserta']
        );

        $eventDireksiRole = Role::updateOrCreate(
            ['name' => 'event_direksi'],
            ['label' => 'Direksi', 'description' => 'Meninjau dashboard evaluasi dan memberikan keputusan akhir event']
        );

        $staffEvent1Role = Role::updateOrCreate(
            ['name' => 'staff_event_1'],
            ['label' => 'Staff Event 1 (Barat)', 'description' => 'Mengajukan dan mengelola event area Indonesia Barat']
        );

        $staffEvent2Role = Role::updateOrCreate(
            ['name' => 'staff_event_2'],
            ['label' => 'Staff Event 2 (Timur)', 'description' => 'Mengajukan dan mengelola event area Indonesia Timur']
        );

        // 3. Assign Default Permissions to Roles (syncWithoutDetaching agar permission tambahan via UI tidak tertimpa)

        // Super Admin gets all permissions
        $superAdminRole->permissions()->syncWithoutDetaching(
            collect($createdPermissions)->pluck('id')->toArray()
        );

        // Admin gets all EXCEPT articles.* and careers.*
        $adminPermissions = collect($createdPermissions)
            ->reject(fn($perm, $name) => str_starts_with($name, 'articles.') || str_starts_with($name, 'careers.'))
            ->pluck('id')
            ->toArray();
        $adminRole->permissions()->syncWithoutDetaching($adminPermissions);

        // Content Writer gets dashboard, articles.*, seo.analyze, and media view/create/update/delete
        $writerPermissions = collect($createdPermissions)
            ->filter(fn($perm, $name) => in_array($name, [
                'dashboard.view',
                'articles.view',
                'articles.create',
                'articles.update',
                'articles.delete',
                'media.view',
                'media.create',
                'media.update',
                'media.delete',
                'seo.analyze',
            ]))
            ->pluck('id')
            ->toArray();
        $contentWriterRole->permissions()->syncWithoutDetaching($writerPermissions);

        // HR gets dashboard and careers.*
        $hrPermissions = collect($createdPermissions)
            ->filter(fn($perm, $name) => in_array($name, [
                'dashboard.view',
                'careers.view',
                'careers.create',
                'careers.update',
                'careers.delete',
            ]))
            ->pluck('id')
            ->toArray();
        $hrRole->permissions()->syncWithoutDetaching($hrPermissions);

        // Staff Event 1 (Barat) & Staff Event 2 (Timur)
        $staffEventPermissions = collect($createdPermissions)
            ->filter(fn($perm, $name) => in_array($name, [
                'events.view',
                'events.create',
                'events.report',
                'events.sales_update',
                'events.manage',
            ]))
            ->pluck('id')
            ->toArray();
        $staffEvent1Role->permissions()->sync($staffEventPermissions);
        $staffEvent2Role->permissions()->sync($staffEventPermissions);

        // Telemarketing gets dashboard and estimations.*
        $telemarketingPermissions = collect($createdPermissions)
            ->filter(fn($perm, $name) => in_array($name, [
                'dashboard.view',
                'estimations.view',
                'estimations.manage',
            ]))
            ->pluck('id')
            ->toArray();
        $telemarketingRole->permissions()->syncWithoutDetaching($telemarketingPermissions);

        // Event PIC gets events.view, events.create, events.report, events.sales_update
        $eventPicPermissions = collect($createdPermissions)
            ->filter(fn($perm, $name) => in_array($name, [
                'events.view',
                'events.create',
                'events.report',
                'events.sales_update',
            ]))
            ->pluck('id')
            ->toArray();
        $eventPicRole->permissions()->syncWithoutDetaching($eventPicPermissions);

        // Staf Event Marketing gets events.* and media upload for documents
        $eventMarketingPermissions = collect($createdPermissions)
            ->filter(fn($perm, $name) => in_array($name, [
                'events.view',
                'events.create',
                'events.report',
                'events.sales_update',
                'events.verify',
                'events.manage',
                'media.view',
                'media.create',
            ]))
            ->pluck('id')
            ->toArray();
        $eventMarketingRole->permissions()->syncWithoutDetaching($eventMarketingPermissions);

        // Event Direksi gets events.view, events.decision
        $eventDireksiPermissions = collect($createdPermissions)
            ->filter(fn($perm, $name) => in_array($name, [
                'events.view',
                'events.decision',
            ]))
            ->pluck('id')
            ->toArray();
        $eventDireksiRole->permissions()->syncWithoutDetaching($eventDireksiPermissions);

        // 4. Assign Production Roles to Official Users
        $adminKmb = User::where('email', 'vivakencana.marcom@gmail.com')->first();
        if ($adminKmb) {
            $adminKmb->roles()->syncWithoutDetaching([$superAdminRole->id]);
        }

        $adminHrga = User::where('email', 'kmbrekrutmen@gmail.com')->first();
        if ($adminHrga) {
            $adminHrga->roles()->syncWithoutDetaching([$hrRole->id]);
        }

        // 5. Ensure Default Admin User exists
        $adminUser = User::where('email', 'admin@example.com')->first();
        if (!$adminUser) {
            $adminUser = User::create([
                'name' => 'Admin Kencana',
                'username' => 'admin',
                'email' => 'admin@example.com',
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ]);
        } else {
            if (empty($adminUser->username)) {
                $adminUser->update(['username' => 'admin']);
            }
        }
        $adminUser->roles()->syncWithoutDetaching([$adminRole->id]);

        // 6. Ensure Content Writer User exists
        $writerUser = User::where('email', 'writer@example.com')->first();
        if (!$writerUser) {
            $writerUser = User::create([
                'name' => 'Content Writer Kencana',
                'username' => 'writer',
                'email' => 'writer@example.com',
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ]);
        } else {
            if (empty($writerUser->username)) {
                $writerUser->update(['username' => 'writer']);
            }
        }
        $writerUser->roles()->syncWithoutDetaching([$contentWriterRole->id]);

        // 7. Ensure Event Users exist (Direksi, Marketing, PIC Cabang)
        $direksiUser = User::firstOrCreate(
            ['email' => 'direksi@kencana.id'],
            [
                'name' => 'Direksi Kencana',
                'username' => 'direksi',
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ]
        );
        $direksiUser->roles()->syncWithoutDetaching([$eventDireksiRole->id]);

        $marketingEventUser = User::firstOrCreate(
            ['email' => 'marketing@kencana.id'],
            [
                'name' => 'Marketing Kencana',
                'username' => 'marketing',
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ]
        );
        // Akun Marketing Pusat terafiliasi dengan Super Admin
        $marketingEventUser->roles()->sync([$superAdminRole->id]);

        // Staf Khusus Operasional Event Marketing (seperti telemarketing & content writer)
        $staffEventUser = User::firstOrCreate(
            ['email' => 'staff.event@kencana.id'],
            [
                'name' => 'Staf Event Marketing',
                'username' => 'staff.event',
                'password' => Hash::make('password123'),
                'email_verified_at' => now(),
            ]
        );
        $staffEventUser->roles()->sync([$eventMarketingRole->id]);

        $surabayaBranch = \App\Models\Branch::where('city', 'like', '%Surabaya%')
            ->orWhere('name', 'like', '%Surabaya%')
            ->first();

        $picSurabaya = User::firstOrCreate(
            ['email' => 'pic.surabaya@kencana.id'],
            [
                'name' => 'PIC Surabaya',
                'username' => 'pic.surabaya',
                'password' => Hash::make('password123'),
                'branch_id' => $surabayaBranch?->id,
                'email_verified_at' => now(),
            ]
        );
        $picSurabaya->roles()->syncWithoutDetaching([$eventPicRole->id]);
        if ($surabayaBranch && empty($picSurabaya->branch_id)) {
            $picSurabaya->update(['branch_id' => $surabayaBranch->id]);
        }

        // HR Request & Antrean Produksi permissions
        \App\Support\HrRequestPermissions::sync();
    }
}
