<?php

namespace App\Services;

use App\Mail\SubscriberBroadcastMail;
use App\Models\Subscriber;
use App\Models\SubscriberCampaign;
use App\Models\SubscriberCampaignLog;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

class SubscriberCampaignService
{
    /**
     * Process a specific campaign immediately
     */
    public function processCampaign(SubscriberCampaign $campaign): bool
    {
        // Atomically claim the campaign so concurrent scheduler/polling requests cannot double-send
        $claimed = SubscriberCampaign::where('id', $campaign->id)
            ->whereNotIn('status', ['sending', 'sent', 'cancelled'])
            ->update([
                'status' => 'sending',
                'started_at' => now(),
            ]);

        if ($claimed === 0) {
            return false;
        }

        $campaign->refresh();

        try {
            // Determine recipients
            if ($campaign->target_type === 'selected' && is_array($campaign->target_ids) && count($campaign->target_ids) > 0) {
                $subscribers = Subscriber::whereIn('id', $campaign->target_ids)
                    ->where('status', 'subscribed')
                    ->get();
            } else {
                $subscribers = Subscriber::where('status', 'subscribed')->get();
            }

            $totalRecipients = $subscribers->count();
            $campaign->update(['total_recipients' => $totalRecipients]);

            if ($totalRecipients === 0) {
                $campaign->update([
                    'status' => 'sent',
                    'completed_at' => now(),
                    'total_sent' => 0,
                    'total_failed' => 0,
                    'error_log' => 'Tidak ada subscriber berstatus aktif untuk dikirimkan email.'
                ]);
                return true;
            }

            $sentCount = 0;
            $failedCount = 0;

            foreach ($subscribers as $subscriber) {
                try {
                    $unsubscribeUrl = url('/api/v1/public/newsletter/unsubscribe?email=' . urlencode($subscriber->email));

                    Mail::to($subscriber->email)->send(
                        new SubscriberBroadcastMail(
                            campaign: $campaign,
                            recipientEmail: $subscriber->email,
                            unsubscribeUrl: $unsubscribeUrl
                        )
                    );

                    SubscriberCampaignLog::create([
                        'campaign_id' => $campaign->id,
                        'subscriber_id' => $subscriber->id,
                        'email' => $subscriber->email,
                        'status' => 'sent',
                        'sent_at' => now(),
                    ]);

                    $sentCount++;
                } catch (Throwable $e) {
                    $failedCount++;
                    Log::error("Gagal mengirim email campaign ID {$campaign->id} ke {$subscriber->email}: " . $e->getMessage());

                    SubscriberCampaignLog::create([
                        'campaign_id' => $campaign->id,
                        'subscriber_id' => $subscriber->id,
                        'email' => $subscriber->email,
                        'status' => 'failed',
                        'error_message' => substr($e->getMessage(), 0, 500),
                        'sent_at' => null,
                    ]);
                }
            }

            $finalStatus = ($sentCount > 0 || $failedCount === 0) ? 'sent' : 'failed';

            $campaign->update([
                'status' => $finalStatus,
                'total_sent' => $sentCount,
                'total_failed' => $failedCount,
                'completed_at' => now(),
            ]);

            return true;
        } catch (Throwable $e) {
            Log::error("Fatal error processing campaign ID {$campaign->id}: " . $e->getMessage(), [
                'exception' => $e
            ]);

            $campaign->update([
                'status' => 'failed',
                'error_log' => $e->getMessage(),
                'completed_at' => now(),
            ]);

            return false;
        }
    }

    /**
     * Process all scheduled campaigns that are due (scheduled_at <= now())
     */
    public function processDueCampaigns(): int
    {
        $dueCampaigns = SubscriberCampaign::dueForSending()->get();
        $processed = 0;

        foreach ($dueCampaigns as $campaign) {
            if ($this->processCampaign($campaign)) {
                $processed++;
            }
        }

        return $processed;
    }

    /**
     * Send a single test email to the specified address
     */
    public function sendTestEmail(SubscriberCampaign $campaign, string $testEmail): void
    {
        $unsubscribeUrl = url('/api/v1/public/newsletter/unsubscribe?email=' . urlencode($testEmail));

        Mail::to($testEmail)->send(
            new SubscriberBroadcastMail(
                campaign: $campaign,
                recipientEmail: $testEmail,
                unsubscribeUrl: $unsubscribeUrl
            )
        );
    }
}

