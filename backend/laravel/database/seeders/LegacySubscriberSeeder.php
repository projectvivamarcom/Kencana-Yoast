<?php

namespace Database\Seeders;

use App\Models\Subscriber;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;

class LegacySubscriberSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $filePath = database_path('seeders/data/legacy_subscribers.json');
        if (!File::exists($filePath)) {
            $this->command->error("File not found: {$filePath}");
            return;
        }

        $json = File::get($filePath);
        $data = json_decode($json, true);

        if (!$data || !is_array($data)) {
            $this->command->error("Invalid JSON data.");
            return;
        }

        $imported = 0;
        foreach ($data as $item) {
            $email = strtolower(trim($item['email'] ?? ''));
            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                continue;
            }

            Subscriber::updateOrCreate(
                ['email' => $email],
                [
                    'status' => 'subscribed',
                    'source_url' => $item['referer'] ?? null,
                    'ip_address' => $item['userIp'] ?? null,
                    'user_agent' => $item['userAgent'] ?? null,
                    'created_at' => $item['createdAt'] ?? now(),
                    'updated_at' => $item['updatedAt'] ?? now(),
                ]
            );
            $imported++;
        }

        $this->command->info("Successfully imported/synced {$imported} subscribers from WordPress backup.");
    }
}

