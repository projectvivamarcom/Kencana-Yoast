<?php

namespace App\Console\Commands;

use App\Services\EventReminderService;
use Illuminate\Console\Command;

class SendEventReminders extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'events:send-reminders {--dry-run : Check and display reminders without sending}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Send automatic Stage 2 (H+1 to H+7) and Stage 3 (H+85 to H+90) event reminders via in-app bell and email';

    /**
     * Execute the console command.
     */
    public function handle(EventReminderService $service): int
    {
        $dryRun = (bool) $this->option('dry-run');

        $this->info($dryRun ? 'Checking pending event reminders (DRY RUN)...' : 'Sending pending event reminders...');

        $result = $service->checkAndSendReminders($dryRun);

        $this->table(
            ['Metrik', 'Jumlah'],
            [
                ['Event Memenuhi Syarat Laporan (H+1 s/d H+7)', $result['report_reminders_eligible']],
                ['Event Memenuhi Syarat Omset Sales (H+85 s/d H+90)', $result['sales_reminders_eligible']],
                ['Notifikasi Lonceng In-App Dibuat', $result['notifications_created']],
                ['Email Terkirim', $result['emails_sent']],
            ]
        );

        $this->info('Event reminders process completed successfully.');

        return Command::SUCCESS;
    }
}
