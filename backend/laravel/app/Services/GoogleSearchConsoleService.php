<?php

namespace App\Services;

use App\Models\SeoSetting;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class GoogleSearchConsoleService
{
    public function __construct(
        protected GoogleAnalyticsService $gaService
    ) {}

    public function getSiteUrl(): ?string
    {
        $siteUrl = env('GSC_SITE_URL') ?: SeoSetting::getValue('gsc_site_url');
        $siteUrl = trim((string) $siteUrl);
        return $siteUrl !== '' ? $siteUrl : null;
    }

    public function isConfigured(): bool
    {
        return !empty($this->getSiteUrl()) && $this->gaService->hasCredentials();
    }

    /**
     * Fetch Search Console performance report (summary, daily trend, top queries, top pages, devices).
     */
    public function getSearchReport(string $period = '30d'): array
    {
        $siteUrl = $this->getSiteUrl();

        if (!$this->isConfigured() || !$siteUrl) {
            return [
                'configured' => false,
                'is_live' => false,
                'site_url' => $siteUrl,
                'service_account' => $this->gaService->getMaskedClientEmail(),
                'period' => $period,
                'message' => 'Google Search Console belum dikonfigurasi. Isi GSC Site URL dan Service Account JSON di tab Pengaturan Integrasi.',
                'summary' => [
                    'clicks' => 0,
                    'impressions' => 0,
                    'ctr' => 0.0,
                    'position' => 0.0,
                ],
                'daily_trend' => [],
                'top_queries' => [],
                'top_pages' => [],
                'devices' => [],
            ];
        }

        $token = $this->gaService->getAccessTokenForScope('https://www.googleapis.com/auth/webmasters.readonly');
        if (!$token) {
            return [
                'configured' => true,
                'is_live' => false,
                'site_url' => $siteUrl,
                'service_account' => $this->gaService->getMaskedClientEmail(),
                'period' => $period,
                'message' => 'Gagal autentikasi ke Google Search Console API. Pastikan Service Account JSON valid.',
                'summary' => ['clicks' => 0, 'impressions' => 0, 'ctr' => 0.0, 'position' => 0.0],
                'daily_trend' => [],
                'top_queries' => [],
                'top_pages' => [],
                'devices' => [],
            ];
        }

        $cacheKey = 'gsc_report_' . md5($siteUrl . '|' . $period);
        return Cache::remember($cacheKey, 900, function () use ($token, $siteUrl, $period) {
            $days = $period === '7d' ? 7 : ($period === '14d' ? 14 : 30);
            $endDate = Carbon::yesterday()->format('Y-m-d');
            $startDate = Carbon::yesterday()->subDays(max(1, $days - 1))->format('Y-m-d');

            $dateRows = $this->querySearchAnalytics($token, $siteUrl, [
                'startDate' => $startDate,
                'endDate' => $endDate,
                'dimensions' => ['date'],
                'rowLimit' => 60,
            ]);

            if (isset($dateRows['_error'])) {
                return [
                    'configured' => true,
                    'is_live' => false,
                    'site_url' => $siteUrl,
                    'service_account' => $this->gaService->getMaskedClientEmail(),
                    'period' => $period,
                    'message' => 'GSC API Error: ' . $dateRows['_error'],
                    'summary' => ['clicks' => 0, 'impressions' => 0, 'ctr' => 0.0, 'position' => 0.0],
                    'daily_trend' => [],
                    'top_queries' => [],
                    'top_pages' => [],
                    'devices' => [],
                ];
            }

            $queryRows = $this->querySearchAnalytics($token, $siteUrl, [
                'startDate' => $startDate,
                'endDate' => $endDate,
                'dimensions' => ['query'],
                'rowLimit' => 20,
            ]);

            $pageRows = $this->querySearchAnalytics($token, $siteUrl, [
                'startDate' => $startDate,
                'endDate' => $endDate,
                'dimensions' => ['page'],
                'rowLimit' => 15,
            ]);

            $deviceRows = $this->querySearchAnalytics($token, $siteUrl, [
                'startDate' => $startDate,
                'endDate' => $endDate,
                'dimensions' => ['device'],
                'rowLimit' => 5,
            ]);

            $totalClicks = 0;
            $totalImpressions = 0;
            $weightedPos = 0.0;
            $dailyTrend = [];

            foreach ($dateRows['rows'] ?? [] as $row) {
                $clicks = (int) ($row['clicks'] ?? 0);
                $impressions = (int) ($row['impressions'] ?? 0);
                $ctr = round(((float) ($row['ctr'] ?? 0)) * 100, 2);
                $pos = round((float) ($row['position'] ?? 0), 1);
                $rawDate = $row['keys'][0] ?? '';

                $label = $rawDate;
                try {
                    $label = Carbon::parse($rawDate)->locale('id')->isoFormat('D MMM');
                } catch (\Throwable $e) {
                    // keep rawDate
                }

                $dailyTrend[] = [
                    'date' => $rawDate,
                    'label' => $label,
                    'clicks' => $clicks,
                    'impressions' => $impressions,
                    'ctr' => $ctr,
                    'position' => $pos,
                ];

                $totalClicks += $clicks;
                $totalImpressions += $impressions;
                $weightedPos += $pos * max(1, $impressions);
            }

            $avgCtr = $totalImpressions > 0 ? round(($totalClicks / $totalImpressions) * 100, 2) : 0.0;
            $avgPos = $totalImpressions > 0 ? round($weightedPos / $totalImpressions, 1) : 0.0;

            $topQueries = array_map(fn ($r) => [
                'query' => $r['keys'][0] ?? '-',
                'clicks' => (int) ($r['clicks'] ?? 0),
                'impressions' => (int) ($r['impressions'] ?? 0),
                'ctr' => round(((float) ($r['ctr'] ?? 0)) * 100, 2),
                'position' => round((float) ($r['position'] ?? 0), 1),
            ], $queryRows['rows'] ?? []);

            $topPages = array_map(fn ($r) => [
                'page' => $r['keys'][0] ?? '/',
                'clicks' => (int) ($r['clicks'] ?? 0),
                'impressions' => (int) ($r['impressions'] ?? 0),
                'ctr' => round(((float) ($r['ctr'] ?? 0)) * 100, 2),
                'position' => round((float) ($r['position'] ?? 0), 1),
            ], $pageRows['rows'] ?? []);

            $devices = array_map(fn ($r) => [
                'device' => ucfirst(strtolower($r['keys'][0] ?? 'desktop')),
                'clicks' => (int) ($r['clicks'] ?? 0),
                'impressions' => (int) ($r['impressions'] ?? 0),
                'ctr' => round(((float) ($r['ctr'] ?? 0)) * 100, 2),
                'position' => round((float) ($r['position'] ?? 0), 1),
            ], $deviceRows['rows'] ?? []);

            return [
                'configured' => true,
                'is_live' => true,
                'site_url' => $siteUrl,
                'service_account' => $this->gaService->getMaskedClientEmail(),
                'period' => $period,
                'message' => 'Data real-time terhubung ke Google Search Console API.',
                'summary' => [
                    'clicks' => $totalClicks,
                    'impressions' => $totalImpressions,
                    'ctr' => $avgCtr,
                    'position' => $avgPos,
                ],
                'daily_trend' => $dailyTrend,
                'top_queries' => $topQueries,
                'top_pages' => $topPages,
                'devices' => $devices,
            ];
        });
    }

    protected function querySearchAnalytics(string $token, string $siteUrl, array $payload): array
    {
        $encodedSite = rawurlencode($siteUrl);
        $url = "https://www.googleapis.com/webmasters/v3/sites/{$encodedSite}/searchAnalytics/query";

        try {
            $response = Http::withToken($token)->timeout(20)->post($url, $payload);
            if ($response->successful()) {
                return $response->json() ?: [];
            }

            $errMsg = $response->json('error.message') ?: ('HTTP ' . $response->status());
            Log::warning('GSC API error: ' . $response->body());
            return ['_error' => $errMsg];
        } catch (\Throwable $e) {
            Log::error('GSC API exception: ' . $e->getMessage());
            return ['_error' => $e->getMessage()];
        }
    }
}
