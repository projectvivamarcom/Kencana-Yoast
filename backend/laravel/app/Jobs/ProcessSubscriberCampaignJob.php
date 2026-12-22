<?php

namespace App\Jobs;

use App\Models\SubscriberCampaign;
use App\Services\SubscriberCampaignService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class ProcessSubscriberCampaignJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 1;

    public int $timeout = 600;

    public function __construct(
        public readonly int $campaignId
    ) {}

    public function handle(SubscriberCampaignService $campaignService): void
    {
        $campaign = SubscriberCampaign::find($this->campaignId);
        if (!$campaign) {
            return;
        }

        $campaignService->processCampaign($campaign);
    }
}
