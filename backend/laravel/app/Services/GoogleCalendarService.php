<?php

namespace App\Services;

use Carbon\Carbon;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class GoogleCalendarService
{
    public function isConfigured(): bool
    {
        return (bool) config('google.calendar_enabled')
            && !empty(config('google.client_id'))
            && !empty(config('google.client_secret'))
            && !empty(config('google.refresh_token'));
    }

    /**
     * Exchange refresh_token for a short-lived OAuth2 access_token.
     */
    protected function getAccessToken(): ?string
    {
        $response = Http::asForm()->post('https://oauth2.googleapis.com/token', [
            'client_id' => config('google.client_id'),
            'client_secret' => config('google.client_secret'),
            'refresh_token' => config('google.refresh_token'),
            'grant_type' => 'refresh_token',
        ]);

        if (!$response->successful()) {
            Log::warning('GoogleCalendarService: failed to refresh access token', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);
            return null;
        }

        return $response->json('access_token');
    }

    /**
     * Create a Google Calendar event with an auto-generated Google Meet link.
     *
     * @return array{event_id: string, html_link: ?string, meet_link: ?string}|null
     */
    public function createMeetingEvent(array $data): ?array
    {
        if (!$this->isConfigured()) {
            return null;
        }

        $accessToken = $this->getAccessToken();
        if (!$accessToken) {
            return null;
        }

        $start = Carbon::parse($data['scheduled_at'], 'Asia/Jakarta');
        $durationMinutes = max(15, (int) ($data['duration_minutes'] ?? 45));
        $end = $start->copy()->addMinutes($durationMinutes);

        $calendarId = urlencode((string) config('google.calendar_id', 'primary'));
        $url = "https://www.googleapis.com/calendar/v3/calendars/{$calendarId}/events?conferenceDataVersion=1";

        $payload = [
            'summary' => $data['title'] ?? 'Meeting KOL Endorsement',
            'description' => $data['description'] ?? '',
            'start' => [
                'dateTime' => $start->toIso8601String(),
                'timeZone' => 'Asia/Jakarta',
            ],
            'end' => [
                'dateTime' => $end->toIso8601String(),
                'timeZone' => 'Asia/Jakarta',
            ],
            'conferenceData' => [
                'createRequest' => [
                    'requestId' => (string) Str::uuid(),
                    'conferenceSolutionKey' => [
                        'type' => 'hangoutsMeet',
                    ],
                ],
            ],
        ];

        $response = Http::withToken($accessToken)->post($url, $payload);

        if (!$response->successful()) {
            Log::warning('GoogleCalendarService: failed to create event', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);
            return null;
        }

        $json = $response->json();

        return [
            'event_id' => $json['id'] ?? '',
            'html_link' => $json['htmlLink'] ?? null,
            'meet_link' => $json['hangoutsMeetLink'] ?? ($json['conferenceData']['entryPoints'][0]['uri'] ?? null),
        ];
    }
}
