<?php

namespace App\Services;

use App\Models\CookieConsentLog;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Laravel\Sanctum\PersonalAccessToken;

class CookieConsentService
{
    public function __construct(
        protected VisitorTrackerService $trackerService
    ) {}

    /**
     * Record a visitor's cookie consent choice (accepted / custom / declined).
     */
    public function recordConsent(Request $request): array
    {
        $userAgent = (string) $request->header('User-Agent', '');
        if ($this->trackerService->isBot($userAgent)) {
            return ['status' => 'ignored', 'reason' => 'bot'];
        }

        $choice = strtolower(trim((string) $request->input('status', '')));
        if (!in_array($choice, ['accepted', 'declined', 'custom'], true)) {
            return ['status' => 'ignored', 'reason' => 'invalid_status'];
        }

        $rawPrefs = $request->input('preferences');
        $preferences = match ($choice) {
            'accepted' => ['essential' => true, 'analytics' => true, 'marketing' => true],
            'declined' => ['essential' => true, 'analytics' => false, 'marketing' => false],
            default => [
                'essential' => true,
                'analytics' => filter_var(is_array($rawPrefs) ? ($rawPrefs['analytics'] ?? false) : false, FILTER_VALIDATE_BOOLEAN),
                'marketing' => filter_var(is_array($rawPrefs) ? ($rawPrefs['marketing'] ?? false) : false, FILTER_VALIDATE_BOOLEAN),
            ],
        };

        // Normalize pure all-on / all-off custom submissions into accepted / declined
        if ($choice === 'custom') {
            if ($preferences['analytics'] && $preferences['marketing']) {
                $choice = 'accepted';
            } elseif (!$preferences['analytics'] && !$preferences['marketing']) {
                $choice = 'declined';
            }
        }

        $ip = $request->ip() ?: '127.0.0.1';
        $ipHash = hash('sha256', $ip . '|' . config('app.key', 'kencana-salt'));

        $deviceId = trim((string) $request->input('device_id', ''));
        if ($deviceId === '' || strlen($deviceId) < 8) {
            $deviceId = 'kv_ip_' . substr($ipHash, 0, 24);
        } else {
            $deviceId = Str::limit($deviceId, 64, '');
        }

        // Prevent rapid accidental double-click within 3 seconds for the same action
        $throttleKey = 'cookie_consent_throttle_' . md5($deviceId . '|' . $choice);
        if (Cache::has($throttleKey)) {
            return ['status' => 'throttled', 'choice' => $choice];
        }
        Cache::put($throttleKey, 1, 3);

        $rawPath = trim((string) $request->input('path', '/'));
        $parsedPath = parse_url($rawPath, PHP_URL_PATH) ?: '/';
        $path = Str::limit('/' . ltrim($parsedPath, '/'), 255, '');

        $locale = strtolower(trim((string) $request->input('locale', 'id')));
        if (!in_array($locale, ['id', 'en'], true)) {
            $locale = 'id';
        }

        // Attach logged-in member/user identity if present
        $userId = null;
        $visitorName = null;
        $visitorEmail = null;
        $token = $request->bearerToken();
        if (!empty($token)) {
            try {
                $pat = PersonalAccessToken::findToken($token);
                if ($pat && $pat->tokenable) {
                    $userId = $pat->tokenable->id ?? null;
                    $visitorName = $pat->tokenable->name ?? null;
                    $visitorEmail = $pat->tokenable->email ?? null;
                }
            } catch (\Throwable $e) {
                // Continue anonymously if token lookup fails
            }
        }

        $payload = [
            'user_id' => $userId,
            'visitor_name' => $visitorName ? Str::limit($visitorName, 120, '') : null,
            'visitor_email' => $visitorEmail ? Str::limit($visitorEmail, 160, '') : null,
            'device_id' => $deviceId,
            'status' => $choice,
            'locale' => $locale,
            'path' => $path,
            'device_category' => $this->trackerService->detectDeviceCategory($userAgent),
            'browser' => $this->trackerService->detectBrowser($userAgent),
            'os' => $this->trackerService->detectOs($userAgent),
            'ip_address' => Str::limit($ip, 45, ''),
            'ip_hash' => $ipHash,
            'consented_at' => now(),
        ];

        if (Schema::hasColumn('cookie_consent_logs', 'preferences')) {
            $payload['preferences'] = $preferences;
        }

        $log = CookieConsentLog::create($payload);

        return [
            'status' => 'recorded',
            'id' => $log->id,
            'choice' => $log->status,
            'preferences' => $preferences,
            'device_id' => $log->device_id,
        ];
    }

    /**
     * Build aggregated cookie consent metrics and recent logs for the Admin Dashboard.
     */
    public function getAnalyticsSummary(string $period = '30d'): array
    {
        if (!Schema::hasTable('cookie_consent_logs')) {
            return $this->emptySummary($period);
        }

        $days = match ($period) {
            '1d', 'today' => 1,
            '7d' => 7,
            '14d' => 14,
            '1y', '365d' => 365,
            default => 30,
        };
        $startDate = Carbon::today()->subDays(max(0, $days - 1))->startOfDay();

        $baseQuery = CookieConsentLog::where('consented_at', '>=', $startDate);

        $acceptedCount = (clone $baseQuery)->where('status', 'accepted')->count();
        $customCount = (clone $baseQuery)->where('status', 'custom')->count();
        $declinedCount = (clone $baseQuery)->where('status', 'declined')->count();
        $totalEvents = $acceptedCount + $customCount + $declinedCount;

        $uniqueVisitors = (clone $baseQuery)->distinct('device_id')->count('device_id');
        $uniqueAccepted = (clone $baseQuery)->where('status', 'accepted')->distinct('device_id')->count('device_id');
        $uniqueCustom = (clone $baseQuery)->where('status', 'custom')->distinct('device_id')->count('device_id');
        $uniqueDeclined = (clone $baseQuery)->where('status', 'declined')->distinct('device_id')->count('device_id');

        $acceptRate = $totalEvents > 0 ? round(($acceptedCount / $totalEvents) * 100, 1) : 0.0;
        $declineRate = $totalEvents > 0 ? round(($declinedCount / $totalEvents) * 100, 1) : 0.0;

        // Daily trend for accepted vs custom vs declined
        $rawDaily = (clone $baseQuery)
            ->selectRaw("DATE(consented_at) as date, SUM(CASE WHEN status = 'accepted' THEN 1 ELSE 0 END) as accepted, SUM(CASE WHEN status = 'custom' THEN 1 ELSE 0 END) as custom, SUM(CASE WHEN status = 'declined' THEN 1 ELSE 0 END) as declined")
            ->groupBy(DB::raw('DATE(consented_at)'))
            ->orderBy('date', 'ASC')
            ->get()
            ->keyBy('date');

        $dailyTrend = [];
        for ($i = $days - 1; $i >= 0; $i--) {
            $dt = Carbon::today()->subDays($i);
            $dateStr = $dt->format('Y-m-d');
            $dailyTrend[] = [
                'date' => $dateStr,
                'label' => $dt->locale('id')->isoFormat('D MMM'),
                'accepted' => isset($rawDaily[$dateStr]) ? (int) $rawDaily[$dateStr]->accepted : 0,
                'custom' => isset($rawDaily[$dateStr]) ? (int) $rawDaily[$dateStr]->custom : 0,
                'declined' => isset($rawDaily[$dateStr]) ? (int) $rawDaily[$dateStr]->declined : 0,
            ];
        }

        // Breakdown by locale
        $localeCounts = (clone $baseQuery)
            ->select('locale', 'status', DB::raw('COUNT(*) as total'))
            ->groupBy('locale', 'status')
            ->get();

        $byLocale = [
            'id' => ['accepted' => 0, 'custom' => 0, 'declined' => 0],
            'en' => ['accepted' => 0, 'custom' => 0, 'declined' => 0],
        ];
        foreach ($localeCounts as $row) {
            $loc = in_array($row->locale, ['id', 'en'], true) ? $row->locale : 'id';
            if (in_array($row->status, ['accepted', 'custom', 'declined'], true)) {
                $byLocale[$loc][$row->status] += (int) $row->total;
            }
        }

        $recentLogs = (clone $baseQuery)
            ->orderByDesc('consented_at')
            ->orderByDesc('id')
            ->limit(25)
            ->get()
            ->map(fn (CookieConsentLog $item) => $this->serializeLog($item))
            ->values();

        return [
            'period' => $period,
            'total_events' => $totalEvents,
            'accepted_count' => $acceptedCount,
            'custom_count' => $customCount,
            'declined_count' => $declinedCount,
            'unique_visitors' => $uniqueVisitors,
            'unique_accepted' => $uniqueAccepted,
            'unique_custom' => $uniqueCustom,
            'unique_declined' => $uniqueDeclined,
            'accept_rate' => $acceptRate,
            'decline_rate' => $declineRate,
            'by_locale' => $byLocale,
            'daily_trend' => $dailyTrend,
            'recent_logs' => $recentLogs,
        ];
    }

    public function serializeLog(CookieConsentLog $item): array
    {
        return [
            'id' => $item->id,
            'user_id' => $item->user_id,
            'visitor_name' => $item->visitor_name,
            'visitor_email' => $item->visitor_email,
            'is_member' => $item->user_id !== null,
            'device_id' => $item->device_id,
            'status' => $item->status,
            'preferences' => $item->preferences,
            'locale' => $item->locale,
            'path' => $item->path,
            'device_category' => $item->device_category,
            'browser' => $item->browser,
            'os' => $item->os,
            'ip_address' => $item->ip_address,
            'consented_at' => $item->consented_at?->toIso8601String(),
        ];
    }

    private function emptySummary(string $period): array
    {
        return [
            'period' => $period,
            'total_events' => 0,
            'accepted_count' => 0,
            'custom_count' => 0,
            'declined_count' => 0,
            'unique_visitors' => 0,
            'unique_accepted' => 0,
            'unique_custom' => 0,
            'unique_declined' => 0,
            'accept_rate' => 0.0,
            'decline_rate' => 0.0,
            'by_locale' => [
                'id' => ['accepted' => 0, 'custom' => 0, 'declined' => 0],
                'en' => ['accepted' => 0, 'custom' => 0, 'declined' => 0],
            ],
            'daily_trend' => [],
            'recent_logs' => [],
        ];
    }
}
