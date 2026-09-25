<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class WordPressUserSeeder extends Seeder
{
    /**
     * Run the WordPress database seeds.
     */
    public function run(): void
    {
        $usersFile = __DIR__ . '/data/wpaj_users.sql';
        $metaFile = __DIR__ . '/data/wpaj_usermeta.sql';

        if (!file_exists($usersFile) || !file_exists($metaFile)) {
            $this->command?->warn("File wpaj_users.sql atau wpaj_usermeta.sql tidak ditemukan di database/seeders/data/");
            return;
        }

        $this->command?->info("Membaca dan memproses metadata WordPress (wpaj_usermeta.sql)...");

        // 1. Parse Usermeta to get phone, names, and capabilities
        $userMetas = [];
        $fp = fopen($metaFile, 'r');
        if ($fp) {
            while (($line = fgets($fp)) !== false) {
                $line = trim($line);
                if (preg_match("/^\(\d+,\s*(\d+),\s*'([^']+)',\s*(.*)\)[,;]?$/", $line, $m)) {
                    $userId = (int)$m[1];
                    $key = $m[2];
                    $valRaw = $m[3];

                    if (preg_match("/^'((?:[^'\\\\]|\\\\.)*)'$/", $valRaw, $vm)) {
                        $val = stripcslashes($vm[1]);
                    } else {
                        $val = $valRaw;
                    }

                    if (!isset($userMetas[$userId])) {
                        $userMetas[$userId] = [];
                    }
                    $userMetas[$userId][$key] = $val;
                }
            }
            fclose($fp);
        }

        // 2. Ensure roles exist
        $memberRole = Role::firstOrCreate(
            ['name' => 'member'],
            ['label' => 'Member User', 'description' => 'Pengguna terdaftar Member Area Kencana']
        );
        $adminRole = Role::where('name', 'admin')->first();
        $hrRole = Role::where('name', 'hr')->first();

        $this->command?->info("Membaca dan mengimpor akun pengguna (wpaj_users.sql)...");

        $importedCount = 0;
        $updatedCount = 0;
        $phoneCount = 0;

        $fp = fopen($usersFile, 'r');
        if ($fp) {
            DB::beginTransaction();
            try {
                while (($line = fgets($fp)) !== false) {
                    $line = trim($line);
                    // Match row: (ID, 'user_login', 'user_pass', 'user_nicename', 'user_email', 'user_url', 'user_registered', 'user_activation_key', user_status, 'display_name')
                    if (preg_match("/^\((\d+),\s*'([^']*)',\s*'([^']*)',\s*'([^']*)',\s*'([^']*)',\s*'([^']*)',\s*'([^']*)',\s*'([^']*)',\s*(\d+),\s*'((?:[^'\\\\]|\\\\.)*)'\)[,;]?$/", $line, $m)) {
                        $wpId = (int)$m[1];
                        $login = $m[2];
                        $pass = $m[3];
                        $email = strtolower(trim($m[5]));
                        $registered = $m[7];
                        $displayName = stripcslashes($m[10]);

                        $meta = $userMetas[$wpId] ?? [];
                        $phone = $meta['nomor_telepon_kencana'] ?? null;
                        if (!empty($phone)) {
                            $phoneCount++;
                        }

                        $firstName = $meta['first_name'] ?? '';
                        $lastName = $meta['last_name'] ?? '';
                        $fullName = trim($firstName . ' ' . $lastName);
                        if (empty($fullName)) {
                            $fullName = !empty($displayName) ? $displayName : $login;
                        }

                        // Determine role from capabilities
                        $assignedRole = $memberRole;
                        $caps = $meta['wpaj_capabilities'] ?? '';
                        if (str_contains($caps, 'administrator') && $adminRole) {
                            $assignedRole = $adminRole;
                        } elseif (str_contains($caps, '"hr"') && $hrRole) {
                            $assignedRole = $hrRole;
                        }

                        // Check if user exists by wp_id, email, or username
                        $user = User::where('wp_id', $wpId)
                            ->orWhere('email', $email)
                            ->orWhere('username', $login)
                            ->first();

                        if ($user) {
                            // Update existing record
                            $user->update([
                                'wp_id' => $wpId,
                                'username' => $login,
                                'name' => $fullName,
                                'email' => $email,
                                'phone' => $phone ?? $user->phone,
                                'password' => $pass, // Retains existing hash for transparent password_verify
                            ]);
                            $updatedCount++;
                        } else {
                            // Create new record
                            $user = User::create([
                                'wp_id' => $wpId,
                                'name' => $fullName,
                                'username' => $login,
                                'email' => $email,
                                'phone' => $phone,
                                'password' => $pass,
                                'email_verified_at' => now(),
                                'created_at' => $registered,
                                'updated_at' => now(),
                            ]);
                            $importedCount++;
                        }

                        // Assign role if not assigned
                        if (!$user->roles()->where('roles.id', $assignedRole->id)->exists()) {
                            $user->roles()->syncWithoutDetaching([$assignedRole->id]);
                        }
                    }
                }
                DB::commit();
            } catch (\Throwable $e) {
                DB::rollBack();
                $this->command?->error("Gagal mengimpor pengguna: " . $e->getMessage());
                Log::error("WordPressUserSeeder Error: " . $e->getMessage(), ['trace' => $e->getTraceAsString()]);
                throw $e;
            }
            fclose($fp);
        }

        $this->command?->info("==================================================");
        $this->command?->info("SELESAI! Hasil Sinkronisasi Pengguna WordPress:");
        $this->command?->info("- Pengguna Baru Diimpor: {$importedCount}");
        $this->command?->info("- Pengguna Diperbarui: {$updatedCount}");
        $this->command?->info("- Pengguna dengan Nomor Telepon: {$phoneCount}");
        $this->command?->info("==================================================");
    }
}
