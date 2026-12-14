<?php

namespace App\Support;

use App\Models\Permission;
use App\Models\Role;

/**
 * Registrasi permission modul HR Request & Antrean Produksi.
 * Dipanggil dari migration dan RolePermissionSeeder agar idempotent.
 */
class HrRequestPermissions
{
    public const CREATE = 'hr_request.create';   // HR mengajukan request desain
    public const VIEW = 'hr_request.view';       // Melihat riwayat HR Request
    public const MASTER = 'hr_request.master';   // Kelola template, email, telepon
    public const PRODUCTION = 'production.manage'; // Tim produksi mengelola antrean pekerjaan

    public static function sync(): void
    {
        $defs = [
            self::CREATE => 'Mengajukan HR Request (Design Loker / Design ID Card)',
            self::VIEW => 'Melihat riwayat & status HR Request',
            self::MASTER => 'Mengelola template jabatan, email, dan nomor telepon HR Request',
            self::PRODUCTION => 'Mengelola antrean pekerjaan Tim Produksi (HR Request & Request Konten)',
        ];

        $perms = [];
        foreach ($defs as $name => $desc) {
            $perms[$name] = Permission::updateOrCreate(
                ['name' => $name],
                ['group' => $name === self::PRODUCTION ? 'production' : 'hr_request', 'description' => $desc]
            )->id;
        }

        $map = [
            'super_admin' => array_keys($defs),
            'admin' => array_keys($defs),
            'hr' => [self::CREATE, self::VIEW, self::MASTER],
            'production_team' => [self::VIEW, self::PRODUCTION],
            'social_media_analyst' => [self::VIEW, self::PRODUCTION],
        ];

        foreach ($map as $roleName => $names) {
            $role = Role::where('name', $roleName)->first();
            if ($role) {
                $role->permissions()->syncWithoutDetaching(array_map(fn ($n) => $perms[$n], $names));
            }
        }
    }
}
