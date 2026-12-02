<?php

namespace App\Services;

use App\Models\CookieConsentLog;
use App\Models\MarketingPixelEvent;
use App\Models\SeoSetting;
use App\Models\WebsiteVisitLog;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Laravel\Sanctum\PersonalAccessToken;

class MetaAdsService
{
    public function __construct(
        protected VisitorTrackerService $trackerService
    ) {}

    public function getPixelId(): string
    {
        $id = trim((string) (SeoSetting::getValue('meta_pixel_id') ?: env('META_PIXEL_ID', '623854014991132')));
        return $id !== '' ? $id : '623854014991132';
    }

    public function getAdAccountId(): ?string
    {
        $raw = trim((string) (env('META_AD_ACCOUNT_ID') ?: SeoSetting::getValue('meta_ad_account_id')));
        if ($raw === '') {
            return null;
        }
        return preg_replace('/^act_/', '', $raw);
    }

    public function getAccessToken(): ?string
    {
        $token = trim((string) (env('META_ACCESS_TOKEN') ?: SeoSetting::getValue('meta_access_token')));
        return $token !== '' ? $token : null;
    }

    public function isGraphConfigured(): bool
    {
        return !empty($this->getAdAccountId()) && !empty($this->getAccessToken());
    }

    /**
     * Mirror a client-side Meta Pixel / conversion event into internal database.
     */
    public function recordPixelEvent(Request $request): array
    {
        $userAgent = (string) $request->header('User-Agent', '');
        if ($this->trackerService->isBot($userAgent)) {
            return ['status' => 'ignored', 'reason' => 'bot'];
        }

        $eventName = trim((string) $request->input('event_name', ''));
        $allowedEvents = ['PageView', 'ViewContent', 'Lead', 'Contact', 'Search', 'InitiateCheckout'];
        if (!in_array($eventName, $allowedEvents, true)) {
            return ['status' => 'ignored', 'reason' => 'unsupported_event'];
        }

        $ip = $request->ip() ?: '127.0.0.1';
        $deviceId = trim((string) $request->input('device_id', ''));
        if ($deviceId === '' || strlen($deviceId) < 8) {
            $deviceId = hash('sha256', $ip . '|' . $userAgent);
        } else {
            $deviceId = Str::limit($deviceId, 64, '');
        }

        $rawPath = trim((string) $request->input('path', '/'));
        $parsedPath = parse_url($rawPath, PHP_URL_PATH) ?: '/';
        $path = Str::limit('/' . ltrim($parsedPath, '/'), 255, '');

        // Short throttle for identical rapid bursts (2s)
        $throttleKey = 'pixel_mirror_' . md5($deviceId . '|' . $eventName . '|' . $path);
        if (Cache::has($throttleKey)) {
            return ['status' => 'throttled'];
        }
        Cache::put($throttleKey, 1, 2);

        $referrer = trim((string) $request->input('referrer', $request->header('referer', '')));
        $utmSource = trim((string) $request->input('utm_source', ''));
        $utmMedium = trim((string) $request->input('utm_medium', ''));
        $utmCampaign = trim((string) $request->input('utm_campaign', ''));

        $channel = $this->resolveChannel($referrer, $utmSource, $utmMedium, (string) $request->input('query_string', ''));

        $userId = null;
        $token = $request->bearerToken();
        if (!empty($token)) {
            try {
                $pat = PersonalAccessToken::findToken($token);
                if ($pat && $pat->tokenable) {
                    $userId = $pat->tokenable->id ?? null;
                }
            } catch (\Throwable $e) {
                // ignore
            }
        }

        $row = MarketingPixelEvent::create([
            'device_id' => $deviceId,
            'user_id' => $userId,
            'event_name' => $eventName,
            'content_name' => $request->filled('content_name') ? Str::limit(trim((string) $request->input('content_name')), 255, '') : null,
            'content_category' => $request->filled('content_category') ? Str::limit(trim((string) $request->input('content_category')), 100, '') : null,
            'content_id' => $request->filled('content_id') ? Str::limit(trim((string) $request->input('content_id')), 120, '') : null,
            'path' => $path,
            'referrer' => $referrer !== '' ? Str::limit($referrer, 500, '') : null,
            'channel' => $channel,
            'utm_source' => $utmSource !== '' ? Str::limit($utmSource, 100, '') : null,
            'utm_medium' => $utmMedium !== '' ? Str::limit($utmMedium, 100, '') : null,
            'utm_campaign' => $utmCampaign !== '' ? Str::limit($utmCampaign, 150, '') : null,
            'device_category' => $this->trackerService->detectDeviceCategory($userAgent),
            'browser' => $this->trackerService->detectBrowser($userAgent),
            'os' => $this->trackerService->detectOs($userAgent),
            'consent_status' => 'accepted',
            'occurred_at' => now(),
        ]);

        return [
            'status' => 'recorded',
            'id' => $row->id,
            'event_name' => $row->event_name,
        ];
    }

    /**
     * Internal live audience behavior report for visitors who accepted cookies.
     */
    public function getAcceptAudienceProfile(string $period = '30d'): array
    {
        $days = $period === '7d' ? 7 : ($period === '14d' ? 14 : 30);
        $startDate = Carbon::today()->subDays(max(0, $days - 1))->startOfDay();

        if (!Schema::hasTable('cookie_consent_logs')) {
            return [
                'accepted_devices' => 0,
                'channels' => [],
                'top_pages' => [],
                'top_products' => [],
                'devices' => [],
                'browsers' => [],
                'utm_campaigns' => [],
            ];
        }

        $acceptedDeviceIds = CookieConsentLog::where('consented_at', '>=', $startDate)
            ->where('status', 'accepted')
            ->distinct()
            ->pluck('device_id');

        $deviceBreakdown = CookieConsentLog::where('consented_at', '>=', $startDate)
            ->where('status', 'accepted')
            ->select('device_category', DB::raw('COUNT(DISTINCT device_id) as total'))
            ->groupBy('device_category')
            ->get()
            ->map(fn ($r) => ['label' => ucfirst($r->device_category ?: 'desktop'), 'count' => (int) $r->total])
            ->values();

        $browserBreakdown = CookieConsentLog::where('consented_at', '>=', $startDate)
            ->where('status', 'accepted')
            ->select('browser', DB::raw('COUNT(DISTINCT device_id) as total'))
            ->groupBy('browser')
            ->orderByDesc('total')
            ->limit(6)
            ->get()
            ->map(fn ($r) => ['label' => $r->browser ?: 'Other', 'count' => (int) $r->total])
            ->values();

        $channels = collect();
        $topPages = collect();

        if ($acceptedDeviceIds->isNotEmpty() && Schema::hasTable('website_visit_logs')) {
            $channels = WebsiteVisitLog::where('visited_at', '>=', $startDate)
                ->whereIn('device_id', $acceptedDeviceIds)
                ->select('channel', DB::raw('COUNT(DISTINCT device_id) as users'), DB::raw('COUNT(id) as visits'))
                ->groupBy('channel')
                ->orderByDesc('visits')
                ->get()
                ->map(fn ($r) => [
                    'channel' => $r->channel ?: 'Direct',
                    'users' => (int) $r->users,
                    'visits' => (int) $r->visits,
                ]);

            $topPages = WebsiteVisitLog::where('visited_at', '>=', $startDate)
                ->whereIn('device_id', $acceptedDeviceIds)
                ->select('path', DB::raw('MAX(title) as title'), DB::raw('COUNT(id) as views'), DB::raw('COUNT(DISTINCT device_id) as users'))
                ->groupBy('path')
                ->orderByDesc('views')
                ->limit(10)
                ->get()
                ->map(fn ($r) => [
                    'path' => $r->path,
                    'title' => $r->title ?: $r->path,
                    'views' => (int) $r->views,
                    'users' => (int) $r->users,
                ]);
        }

        $topProducts = collect();
        $utmCampaigns = collect();
        if (Schema::hasTable('marketing_pixel_events')) {
            $pixelQuery = MarketingPixelEvent::where('occurred_at', '>=', $startDate);
            if ($acceptedDeviceIds->isNotEmpty()) {
                $pixelQuery->whereIn('device_id', $acceptedDeviceIds);
            }

            $topProducts = (clone $pixelQuery)
                ->where('event_name', 'ViewContent')
                ->whereNotNull('content_name')
                ->select('content_name', 'content_category', DB::raw('COUNT(*) as views'), DB::raw('COUNT(DISTINCT device_id) as users'))
                ->groupBy('content_name', 'content_category')
                ->orderByDesc('views')
                ->limit(10)
                ->get()
                ->map(fn ($r) => [
                    'product' => $r->content_name,
                    'category' => $r->content_category ?: 'Produk Kencana',
                    'views' => (int) $r->views,
                    'users' => (int) $r->users,
                ]);

            $utmCampaigns = MarketingPixelEvent::where('occurred_at', '>=', $startDate)
                ->whereNotNull('utm_source')
                ->select(
                    'utm_source',
                    'utm_medium',
                    'utm_campaign',
                    DB::raw('COUNT(*) as events'),
                    DB::raw("SUM(CASE WHEN event_name IN ('Lead','Contact') THEN 1 ELSE 0 END) as conversions")
                )
                ->groupBy('utm_source', 'utm_medium', 'utm_campaign')
                ->orderByDesc('events')
                ->limit(10)
                ->get();
        }

        return [
            'accepted_devices' => $acceptedDeviceIds->count(),
            'channels' => $channels->values(),
            'top_pages' => $topPages->values(),
            'top_products' => $topProducts->values(),
            'devices' => $deviceBreakdown,
            'browsers' => $browserBreakdown,
            'utm_campaigns' => $utmCampaigns->values(),
        ];
    }

    /**
     * Combined Meta Pixel mirror + optional live Meta Graph API Insights.
     */
    public function getMetaReport(string $period = '30d'): array
    {
        $days = $period === '7d' ? 7 : ($period === '14d' ? 14 : 30);
        $startDate = Carbon::today()->subDays(max(0, $days - 1))->startOfDay();
        $pixelId = $this->getPixelId();
        $adAccountId = $this->getAdAccountId();

        // 1. Live Internal Pixel Mirror
        $funnel = [
            'PageView' => 0,
            'ViewContent' => 0,
            'Lead' => 0,
            'Contact' => 0,
        ];
        $dailyTrend = [];
        $topProducts = [];
        $recentEvents = [];

        if (Schema::hasTable('marketing_pixel_events')) {
            $counts = MarketingPixelEvent::where('occurred_at', '>=', $startDate)
                ->select('event_name', DB::raw('COUNT(*) as total'))
                ->groupBy('event_name')
                ->pluck('total', 'event_name');

            foreach (array_keys($funnel) as $ev) {
                $funnel[$ev] = (int) ($counts[$ev] ?? 0);
            }

            $rawTrend = MarketingPixelEvent::where('occurred_at', '>=', $startDate)
                ->selectRaw("DATE(occurred_at) as date, SUM(CASE WHEN event_name = 'PageView' THEN 1 ELSE 0 END) as pageviews, SUM(CASE WHEN event_name = 'ViewContent' THEN 1 ELSE 0 END) as view_contents, SUM(CASE WHEN event_name IN ('Lead','Contact') THEN 1 ELSE 0 END) as conversions")
                ->groupBy(DB::raw('DATE(occurred_at)'))
                ->orderBy('date', 'ASC')
                ->get()
                ->keyBy('date');

            for ($i = $days - 1; $i >= 0; $i--) {
                $dt = Carbon::today()->subDays($i);
                $dateStr = $dt->format('Y-m-d');
                $dailyTrend[] = [
                    'date' => $dateStr,
                    'label' => $dt->locale('id')->isoFormat('D MMM'),
                    'pageviews' => isset($rawTrend[$dateStr]) ? (int) $rawTrend[$dateStr]->pageviews : 0,
                    'view_contents' => isset($rawTrend[$dateStr]) ? (int) $rawTrend[$dateStr]->view_contents : 0,
                    'conversions' => isset($rawTrend[$dateStr]) ? (int) $rawTrend[$dateStr]->conversions : 0,
                ];
            }

            $topProducts = MarketingPixelEvent::where('occurred_at', '>=', $startDate)
                ->whereIn('event_name', ['ViewContent', 'Lead', 'Contact'])
                ->whereNotNull('content_name')
                ->select(
                    'content_name',
                    'content_category',
                    DB::raw("SUM(CASE WHEN event_name = 'ViewContent' THEN 1 ELSE 0 END) as views"),
                    DB::raw("SUM(CASE WHEN event_name IN ('Lead','Contact') THEN 1 ELSE 0 END) as leads")
                )
                ->groupBy('content_name', 'content_category')
                ->orderByDesc('views')
                ->limit(10)
                ->get()
                ->map(fn ($r) => [
                    'content_name' => $r->content_name,
                    'content_category' => $r->content_category ?: 'Umum',
                    'views' => (int) $r->views,
                    'leads' => (int) $r->leads,
                ])
                ->values();

            $recentEvents = MarketingPixelEvent::where('occurred_at', '>=', $startDate)
                ->orderByDesc('occurred_at')
                ->orderByDesc('id')
                ->limit(25)
                ->get()
                ->map(fn (MarketingPixelEvent $ev) => [
                    'id' => $ev->id,
                    'event_name' => $ev->event_name,
                    'content_name' => $ev->content_name,
                    'content_category' => $ev->content_category,
                    'path' => $ev->path,
                    'channel' => $ev->channel,
                    'utm_source' => $ev->utm_source,
                    'utm_campaign' => $ev->utm_campaign,
                    'device_category' => $ev->device_category,
                    'browser' => $ev->browser,
                    'device_id' => $ev->device_id,
                    'occurred_at' => $ev->occurred_at?->toIso8601String(),
                ])
                ->values();
        }

        // 2. Optional Meta Graph / Marketing API (when Access Token + Ad Account ID are configured)
        $graphData = $this->fetchMetaGraphInsights($period, $adAccountId);

        return [
            'pixel_id' => $pixelId,
            'ad_account_id' => $adAccountId,
            'graph_configured' => $this->isGraphConfigured(),
            'internal_mirror' => [
                'is_live' => true,
                'funnel' => $funnel,
                'total_events' => array_sum($funnel),
                'daily_trend' => $dailyTrend,
                'top_products' => $topProducts,
                'recent_events' => $recentEvents,
            ],
            'graph_api' => $graphData,
        ];
    }

    protected function fetchMetaGraphInsights(string $period, ?string $adAccountId): array
    {
        $token = $this->getAccessToken();
        if (!$token || !$adAccountId) {
            return [
                'is_live' => false,
                'message' => 'Meta Access Token atau Ad Account ID belum diatur. Saat ini menampilkan data live dari Mirror Event Pixel internal website.',
                'summary' => null,
                'campaigns' => [],
                'demographics' => ['ages_genders' => [], 'regions' => []],
            ];
        }

        $datePreset = $period === '7d' ? 'last_7d' : ($period === '14d' ? 'last_14d' : 'last_30d');
        $cacheKey = 'meta_graph_' . md5($adAccountId . '|' . $datePreset);

        return Cache::remember($cacheKey, 900, function () use ($token, $adAccountId, $datePreset) {
            $baseUrl = 'https://graph.facebook.com/v21.0';
            try {
                $summaryRes = Http::timeout(20)->get("{$baseUrl}/act_{$adAccountId}/insights", [
                    'access_token' => $token,
                    'date_preset' => $datePreset,
                    'fields' => 'impressions,reach,clicks,spend,ctr,cpc,actions',
                ]);

                if (!$summaryRes->successful()) {
                    $err = $summaryRes->json('error.message') ?: ('HTTP ' . $summaryRes->status());
                    Log::warning('Meta Graph API summary error: ' . $summaryRes->body());
                    return [
                        'is_live' => false,
                        'message' => 'Meta Graph API Error: ' . $err,
                        'summary' => null,
                        'campaigns' => [],
                        'demographics' => ['ages_genders' => [], 'regions' => []],
                    ];
                }

                $rawSum = $summaryRes->json('data.0') ?: [];
                $leadActions = 0;
                foreach ($rawSum['actions'] ?? [] as $act) {
                    if (in_array($act['action_type'] ?? '', ['lead', 'onsite_conversion.lead_grouped', 'contact_total'], true)) {
                        $leadActions += (int) ($act['value'] ?? 0);
                    }
                }

                $summary = [
                    'impressions' => (int) ($rawSum['impressions'] ?? 0),
                    'reach' => (int) ($rawSum['reach'] ?? 0),
                    'clicks' => (int) ($rawSum['clicks'] ?? 0),
                    'spend' => (float) ($rawSum['spend'] ?? 0),
                    'ctr' => round((float) ($rawSum['ctr'] ?? 0), 2),
                    'cpc' => round((float) ($rawSum['cpc'] ?? 0), 0),
                    'leads' => $leadActions,
                ];

                $ageGenderRes = Http::timeout(20)->get("{$baseUrl}/act_{$adAccountId}/insights", [
                    'access_token' => $token,
                    'date_preset' => $datePreset,
                    'breakdowns' => 'age,gender',
                    'fields' => 'impressions,reach,clicks,spend',
                    'limit' => 25,
                ]);

                $regionRes = Http::timeout(20)->get("{$baseUrl}/act_{$adAccountId}/insights", [
                    'access_token' => $token,
                    'date_preset' => $datePreset,
                    'breakdowns' => 'region',
                    'fields' => 'impressions,reach,clicks,spend',
                    'limit' => 15,
                ]);

                $campaignRes = Http::timeout(20)->get("{$baseUrl}/act_{$adAccountId}/campaigns", [
                    'access_token' => $token,
                    'fields' => "name,status,objective,insights.date_preset({$datePreset}){impressions,reach,clicks,spend,ctr}",
                    'limit' => 15,
                ]);

                $agesGenders = array_map(fn ($r) => [
                    'age' => $r['age'] ?? '-',
                    'gender' => $r['gender'] ?? '-',
                    'impressions' => (int) ($r['impressions'] ?? 0),
                    'reach' => (int) ($r['reach'] ?? 0),
                    'clicks' => (int) ($r['clicks'] ?? 0),
                    'spend' => (float) ($r['spend'] ?? 0),
                ], $ageGenderRes->successful() ? ($ageGenderRes->json('data') ?: []) : []);

                $regions = array_map(fn ($r) => [
                    'region' => $r['region'] ?? '-',
                    'impressions' => (int) ($r['impressions'] ?? 0),
                    'reach' => (int) ($r['reach'] ?? 0),
                    'clicks' => (int) ($r['clicks'] ?? 0),
                    'spend' => (float) ($r['spend'] ?? 0),
                ], $regionRes->successful() ? ($regionRes->json('data') ?: []) : []);

                $campaigns = array_map(function ($c) {
                    $ins = $c['insights']['data'][0] ?? [];
                    return [
                        'id' => $c['id'] ?? '',
                        'name' => $c['name'] ?? '-',
                        'status' => $c['status'] ?? '-',
                        'objective' => $c['objective'] ?? '-',
                        'impressions' => (int) ($ins['impressions'] ?? 0),
                        'reach' => (int) ($ins['reach'] ?? 0),
                        'clicks' => (int) ($ins['clicks'] ?? 0),
                        'spend' => (float) ($ins['spend'] ?? 0),
                        'ctr' => round((float) ($ins['ctr'] ?? 0), 2),
                    ];
                }, $campaignRes->successful() ? ($campaignRes->json('data') ?: []) : []);

                return [
                    'is_live' => true,
                    'message' => 'Terhubung langsung ke Meta Marketing / Graph API.',
                    'summary' => $summary,
                    'campaigns' => $campaigns,
                    'demographics' => [
                        'ages_genders' => $agesGenders,
                        'regions' => $regions,
                    ],
                ];
            } catch (\Throwable $e) {
                Log::error('Meta Graph API exception: ' . $e->getMessage());
                return [
                    'is_live' => false,
                    'message' => 'Meta Graph API gagal dihubungi: ' . $e->getMessage(),
                    'summary' => null,
                    'campaigns' => [],
                    'demographics' => ['ages_genders' => [], 'regions' => []],
                ];
            }
        });
    }

    protected function resolveChannel(?string $referrer, string $utmSource, string $utmMedium, string $queryString): string
    {
        if ($utmSource !== '') {
            if (preg_match('/cpc|ppc|paid|ads|fbads|igads/i', $utmMedium . ' ' . $utmSource)) {
                return 'Paid Ads (' . ucfirst($utmSource) . ')';
            }
            if (preg_match('/facebook|fb|instagram|ig|tiktok|youtube|whatsapp|wa/i', $utmSource)) {
                return 'Social (' . ucfirst($utmSource) . ')';
            }
            return 'UTM: ' . ucfirst($utmSource);
        }

        if (str_contains($queryString, 'fbclid=')) {
            return 'Meta / Facebook Ads';
        }
        if (str_contains($queryString, 'gclid=')) {
            return 'Google Ads';
        }

        return $this->trackerService->detectChannel($referrer);
    }
}
