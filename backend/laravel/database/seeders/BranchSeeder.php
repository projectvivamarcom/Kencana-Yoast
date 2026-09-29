<?php

namespace Database\Seeders;

use App\Models\Branch;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;

class BranchSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $jsonPath = __DIR__ . '/branches_source.json';
        if (!File::exists($jsonPath)) {
            $this->command->error("File branches_source.json tidak ditemukan di {$jsonPath}");
            return;
        }

        $branchesData = json_decode(File::get($jsonPath), true);
        if (!is_array($branchesData)) {
            $this->command->error("Data branches_source.json tidak valid");
            return;
        }

        $count = 0;
        foreach ($branchesData as $b) {
            $code = sprintf('KMB-%03d', $b['id'] ?? ($count + 1));
            $isPusat = stripos($b['name'] ?? '', 'Pusat') !== false || stripos($b['type'] ?? '', 'Pusat') !== false;

            Branch::updateOrCreate(
                ['id' => $b['id']],
                [
                    'code' => $code,
                    'name' => $b['name'] ?? 'Cabang Kencana',
                    'type' => $b['type'] ?? 'Cabang KMB',
                    'region' => $b['region'] ?? 'Jawa',
                    'province' => $b['state'] ?? null,
                    'city' => $b['city'] ?? '',
                    'district' => null,
                    'postal_code' => $b['postalCode'] ?? null,
                    'address' => $b['address'] ?? '',
                    'latitude' => $b['lat'],
                    'longitude' => $b['lng'],
                    'phone' => $b['phone'] ?? null,
                    'whatsapp' => preg_replace('/[^0-9]/', '', explode(',', $b['phone'] ?? '')[0] ?? ''),
                    'email' => 'customercare@kencana.org',
                    'google_maps_url' => $b['googleMapsUrl'] ?? null,
                    'operating_hours' => 'Senin - Jumat: 08.00 - 16.30 WIB, Sabtu: 08.00 - 13.00 WIB',
                    'pic_name' => 'Kepala Cabang ' . ($b['city'] ?? ''),
                    'pic_phone' => null,
                    'facilities' => [
                        'Gudang Ready Stock',
                        'Armada Pengiriman',
                        'Konsultasi Teknis Baja Ringan',
                        'Pelayanan Pemesanan Proyek'
                    ],
                    'is_active' => true,
                    'is_headquarters' => $isPusat,
                    'sort_order' => $b['id'] ?? 0,
                    'notes' => 'Titik jaringan resmi PT Kencana Maju Bersama',
                ]
            );
            $count++;
        }

        $this->command->info("Berhasil mengimpor {$count} cabang Kencana ke database.");
    }
}

