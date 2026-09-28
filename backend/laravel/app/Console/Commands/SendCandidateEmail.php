<?php

namespace App\Console\Commands;

use App\Mail\CandidateNotificationMail;
use App\Models\CareerEmailLog;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class SendCandidateEmail extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'careers:send-candidate-email {logId}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Dispatch a candidate notification email in the background';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $logId = $this->argument('logId');
        $log = CareerEmailLog::find($logId);

        if (!$log) {
            $this->error("CareerEmailLog ID {$logId} not found.");
            return self::FAILURE;
        }

        try {
            Mail::to($log->recipient_email)->send(
                new CandidateNotificationMail(
                    emailSubject: $log->subject,
                    emailBody: $log->body,
                    replyToEmail: $log->sender_email,
                    senderName: $log->sender_name ?: 'HRD PT Kencana Maju Bersama',
                    recipientName: $log->recipient_name ?: 'Kandidat'
                )
            );

            $log->update(['sent_at' => now()]);
            $this->info("Email successfully sent to {$log->recipient_email}");
            return self::SUCCESS;
        } catch (\Throwable $e) {
            Log::error("Failed to send candidate email (Log ID: {$logId}): " . $e->getMessage(), [
                'exception' => $e,
            ]);
            $this->error("Failed to send email: " . $e->getMessage());
            return self::FAILURE;
        }
    }
}
