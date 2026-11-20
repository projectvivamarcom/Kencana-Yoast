<?php

namespace App\Console\Commands;

use App\Models\Subscriber;
use App\Services\GeoIpService;
use Illuminate\Console\Command;

class PopulateSubscriberLocations extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'subscribers:populate-location {--force : Repopulate even if city is already set}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Populate city, region, and country for existing subscribers using their IP address';

    /**
     * Execute the console command.
     */
    public function handle(GeoIpService $geoIpService): int
    {
        $force = $this->option('force');

        $query = Subscriber::whereNotNull('ip_address');
        if (!$force) {
            $query->whereNull('city');
        }

        $subscribers = $query->get();
        $total = $subscribers->count();

        if ($total === 0) {
            $this->info('Tidak ada subscriber yang perlu diperbarui lokasinya.');
            return Command::SUCCESS;
        }

        $this->info("Memproses {$total} subscriber untuk pendeteksian lokasi...");
        $bar = $this->output->createProgressBar($total);
        $bar->start();

        $updated = 0;
        $skipped = 0;

        foreach ($subscribers as $subscriber) {
            $ip = $subscriber->ip_address;

            if (!$geoIpService->isValidPublicIp($ip)) {
                $skipped++;
                $bar->advance();
                continue;
            }

            $loc = $geoIpService->lookup($ip);

            if (!empty($loc['city']) || !empty($loc['country'])) {
                $subscriber->update([
                    'city' => $loc['city'] ?? null,
                    'region' => $loc['region'] ?? null,
                    'country' => $loc['country'] ?? null,
                    'country_code' => $loc['country_code'] ?? null,
                ]);
                $updated++;
            } else {
                $skipped++;
            }

            // Short pause to respect API rate limits (ip-api.com allows up to 45 req/min)
            usleep(150000); // 150ms
            $bar->advance();
        }

        $bar->finish();
        $this->newLine(2);

        $this->info("Selesai! Lokasi berhasil diperbarui: {$updated}, Dilewati (localhost/privat): {$skipped}.");

        return Command::SUCCESS;
    }
}
