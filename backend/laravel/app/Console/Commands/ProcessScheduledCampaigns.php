<?php

namespace App\Console\Commands;

use App\Services\SubscriberCampaignService;
use Illuminate\Console\Command;

class ProcessScheduledCampaigns extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'subscribers:process-campaigns';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Process and send all scheduled subscriber newsletter campaigns due for sending';

    /**
     * Execute the console command.
     */
    public function handle(SubscriberCampaignService $campaignService): int
    {
        $this->info('Checking for scheduled subscriber campaigns...');
        $count = $campaignService->processDueCampaigns();

        if ($count > 0) {
            $this->info("Successfully processed {$count} campaign(s).");
        } else {
            $this->comment('No pending scheduled campaigns due for sending.');
        }

        return self::SUCCESS;
    }
}

