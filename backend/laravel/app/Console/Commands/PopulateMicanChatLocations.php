<?php

namespace App\Console\Commands;

use App\Models\MicanChatSession;
use App\Services\GeoIpService;
use Illuminate\Console\Command;

class PopulateMicanChatLocations extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'mican:populate-location {--force : Repopulate even if city is already set}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Populate city, region, and country for existing MiCan chat sessions using their IP address';

    /**
     * Execute the console command.
     */
    public function handle(GeoIpService $geoIpService): int
    {
        $force = $this->option('force');

        $query = MicanChatSession::whereNotNull('ip_address');
        if (!$force) {
            $query->whereNull('city');
        }

        $sessions = $query->get();
        $total = $sessions->count();

        if ($total === 0) {
            $this->info('Tidak ada sesi chat MiCan yang perlu diperbarui lokasinya.');
            return Command::SUCCESS;
        }

        $this->info("Memproses {$total} sesi chat MiCan untuk pendeteksian lokasi...");
        $bar = $this->output->createProgressBar($total);
        $bar->start();

        $updated = 0;
        $skipped = 0;

        foreach ($sessions as $session) {
            $ip = $session->ip_address;

            if (!$geoIpService->isValidPublicIp($ip)) {
                $skipped++;
                $bar->advance();
                continue;
            }

            $loc = $geoIpService->lookup($ip);

            if (!empty($loc['city']) || !empty($loc['country'])) {
                $session->update([
                    'city' => $loc['city'] ?? null,
                    'region' => $loc['region'] ?? null,
                    'country' => $loc['country'] ?? null,
                    'country_code' => $loc['country_code'] ?? null,
                ]);
                $updated++;
            } else {
                $skipped++;
            }

            // Respect external GeoIP rate limits
            usleep(150000);
            $bar->advance();
        }

        $bar->finish();
        $this->newLine(2);

        $this->info("Selesai! Lokasi sesi MiCan berhasil diperbarui: {$updated}, Dilewati (localhost/privat): {$skipped}.");

        return Command::SUCCESS;
    }
}
