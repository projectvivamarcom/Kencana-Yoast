<?php

namespace App\Console\Commands;

use App\Services\SocmedReminderService;
use Illuminate\Console\Command;

class SendSocmedReminders extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'socmed:send-reminders {--dry-run : Check reminders without saving or sending}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Send automatic reminders for approaching posting deadlines, production deadlines, and KOL meetings';

    /**
     * Execute the console command.
     */
    public function handle(SocmedReminderService $service): int
    {
        $dryRun = (bool) $this->option('dry-run');

        $this->info($dryRun ? 'Checking upcoming socmed reminders (DRY RUN)...' : 'Checking and sending upcoming socmed reminders...');

        $result = $service->checkAndSendReminders($dryRun);

        $this->table(
            ['Kategori Pengingat', 'Jumlah'],
            [
                ['Mendekati Jadwal Posting (planned_post_at)', $result['posting_reminders']],
                ['Mendekati Deadline Produksi (deadline_at)', $result['production_reminders']],
                ['Jadwal Meeting KOL Mendatang', $result['kol_meeting_reminders']],
                ['Notifikasi Lonceng In-App Dibuat', $result['notifications_created']],
                ['Email Terkirim', $result['emails_sent']],
            ]
        );

        $this->info('Socmed reminders check finished.');

        return Command::SUCCESS;
    }
}
