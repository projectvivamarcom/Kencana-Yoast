<?php

namespace App\Console\Commands;

use App\Models\ContentPost;
use App\Services\SocmedInsightTrackerService;
use Carbon\Carbon;
use Illuminate\Console\Command;

class TrackSocmedInsightsCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'socmed:track-insights';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Menjalankan pelacakan otomatis insight posting 7x24 jam dan mengunci snapshot final saat masa tracking berakhir';

    /**
     * Execute the console command.
     */
    public function handle(SocmedInsightTrackerService $trackerService): int
    {
        $this->info('Memulai pelacakan insight posting aktif...');

        $activePosts = ContentPost::where('tracking_status', 'active')
            ->where('is_locked', false)
            ->get();

        $processed = 0;
        $finalized = 0;

        foreach ($activePosts as $post) {
            $now = Carbon::now();
            $endAt = Carbon::parse($post->tracking_end_at);

            // Jika waktu sekarang sudah melewati batas tepat 7x24 jam (tracking_end_at)
            if ($now >= $endAt) {
                $this->info("Post ID #{$post->id} mencapai batas akhir 7 hari ({$endAt->toDateTimeString()} UTC). Mengambil snapshot final...");
                $trackerService->captureSnapshot($post, true);
                $finalized++;
            } else {
                // Ambil snapshot berkala
                $lastSnapshot = $post->snapshots()->latest('captured_at')->first();
                $shouldCapture = false;

                if (!$lastSnapshot) {
                    $shouldCapture = true;
                } else {
                    $hoursSincePosted = Carbon::parse($post->posted_at)->diffInHours($now);
                    $hoursSinceLastSnap = Carbon::parse($lastSnapshot->captured_at)->diffInHours($now);

                    // 24 jam pertama: ambil tiap 1 jam
                    if ($hoursSincePosted <= 24 && $hoursSinceLastSnap >= 1) {
                        $shouldCapture = true;
                    }
                    // Hari ke-2 sampai ke-7: ambil tiap 6 jam
                    elseif ($hoursSincePosted > 24 && $hoursSinceLastSnap >= 6) {
                        $shouldCapture = true;
                    }
                }

                if ($shouldCapture) {
                    $this->info("Post ID #{$post->id}: Mengambil snapshot berkala...");
                    $trackerService->captureSnapshot($post, false);
                    $processed++;
                }
            }
        }

        $this->info("Pelacakan selesai. Diproses berkala: {$processed}, Snapshot final & dikunci: {$finalized}.");
        return Command::SUCCESS;
    }
}
