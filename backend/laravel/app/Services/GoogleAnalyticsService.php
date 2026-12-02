<?php

namespace App\Services;

use App\Models\SeoSetting;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class GoogleAnalyticsService
{
    protected ?string $propertyId = null;
    protected ?array $credentials = null;

    public function __construct()
    {
        $this->resolveConfiguration();
    }

    /**
     * Resolve GA4 Property ID and Service Account Credentials from .env, storage, or DB.
     */
    protected function resolveConfiguration(): void
    {
        // 1. Resolve Property ID
        $propId = env('GA_PROPERTY_ID');
        if (!$propId) {
            $propId = SeoSetting::getValue('ga_property_id');
        }
        // Normalize: if user accidentally passes 'properties/123456', strip prefix
        if ($propId) {
            $this->propertyId = preg_replace('/^properties\//', '', trim((string) $propId));
        }

        // 2. Resolve Service Account JSON credentials
        $credsPath = env('GOOGLE_APPLICATION_CREDENTIALS');
        if (!$credsPath) {
            $defaultStoragePath = storage_path('app/analytics/service-account.json');
            if (File::exists($defaultStoragePath)) {
                $credsPath = $defaultStoragePath;
            }
        }

        if ($credsPath && File::exists($credsPath)) {
            $content = File::get($credsPath);
            $json = json_decode($content, true);
            if (is_array($json) && !empty($json['client_email']) && !empty($json['private_key'])) {
                $this->credentials = $json;
                return;
            }
        }

        // Alternative: Resolve from individual env variables
        $clientEmail = env('GA_SERVICE_ACCOUNT_CLIENT_EMAIL');
        $privateKey = env('GA_SERVICE_ACCOUNT_PRIVATE_KEY');

        if ($clientEmail && $privateKey) {
            $this->credentials = [
                'client_email' => $clientEmail,
                'private_key' => str_replace('\n', "\n", $privateKey),
            ];
            return;
        }

        // Alternative: Resolve from DB seo_settings if stored
        $dbCreds = SeoSetting::getValue('ga_service_account_json');
        if ($dbCreds) {
            $json = json_decode($dbCreds, true);
            if (is_array($json) && !empty($json['client_email']) && !empty($json['private_key'])) {
                $this->credentials = $json;
            }
        }
    }

    /**
     * Check if Google Analytics integration has valid credentials and property ID.
     */
    public function isConfigured(): bool
    {
        return !empty($this->propertyId) && !empty($this->credentials['client_email']) && !empty($this->credentials['private_key']);
    }

    /**
     * Get masked email for status indicator.
     */
    public function getMaskedClientEmail(): ?string
    {
        $email = $this->credentials['client_email'] ?? null;
        if (!$email) return null;
        $parts = explode('@', $email);
        if (count($parts) === 2) {
            $name = substr($parts[0], 0, 4) . '***';
            return $name . '@' . $parts[1];
        }
        return 'Configured';
    }

    public function hasCredentials(): bool
    {
        return !empty($this->credentials['client_email']) && !empty($this->credentials['private_key']);
    }

    /**
     * Refresh resolved credentials after settings update.
     */
    public function refreshConfiguration(): void
    {
        $this->propertyId = null;
        $this->credentials = null;
        $this->resolveConfiguration();
    }

    /**
     * Get current property ID.
     */
    public function getPropertyId(): ?string
    {
        return $this->propertyId;
    }

    /**
     * Fetch GA4 audience demographics & geographic breakdown when configured.
     */
    public function getAudienceDemographics(string $period = '30d'): array
    {
        if (!$this->isConfigured()) {
            return [
                'configured' => false,
                'cities' => [],
                'ages' => [],
                'genders' => [],
                'message' => 'GA4 Property ID atau Service Account belum dikonfigurasi.',
            ];
        }

        $token = $this->getAccessToken();
        if (!$token) {
            return [
                'configured' => false,
                'cities' => [],
                'ages' => [],
                'genders' => [],
                'message' => 'Gagal mendapatkan token autentikasi GA4.',
            ];
        }

        $cacheKey = "ga4_demographics_{$this->propertyId}_{$period}";
        return Cache::remember($cacheKey, 900, function () use ($token, $period) {
            $days = $period === '7d' ? 7 : ($period === '14d' ? 14 : 30);
            $startDate = "{$days}daysAgo";
            $endDate = 'today';

            $cityRes = $this->runReport($token, [
                'dateRanges' => [['startDate' => $startDate, 'endDate' => $endDate]],
                'dimensions' => [['name' => 'city']],
                'metrics' => [['name' => 'activeUsers']],
                'limit' => 8,
                'orderBys' => [['metric' => ['metricName' => 'activeUsers'], 'desc' => true]],
            ]);

            $ageRes = $this->runReport($token, [
                'dateRanges' => [['startDate' => $startDate, 'endDate' => $endDate]],
                'dimensions' => [['name' => 'userAgeBracket']],
                'metrics' => [['name' => 'activeUsers']],
                'orderBys' => [['dimension' => ['dimensionName' => 'userAgeBracket']]],
            ]);

            $genderRes = $this->runReport($token, [
                'dateRanges' => [['startDate' => $startDate, 'endDate' => $endDate]],
                'dimensions' => [['name' => 'userGender']],
                'metrics' => [['name' => 'activeUsers']],
            ]);

            $parseDimension = function (?array $report, string $fallbackLabel): array {
                $rows = $report['rows'] ?? [];
                $items = [];
                $total = 0;
                foreach ($rows as $r) {
                    $val = $r['dimensionValues'][0]['value'] ?? $fallbackLabel;
                    $users = (int) ($r['metricValues'][0]['value'] ?? 0);
                    if ($val === '(not set)' || $val === '') {
                        $val = 'Lainnya / Tidak Terdeteksi';
                    }
                    $items[] = ['label' => $val, 'users' => $users];
                    $total += $users;
                }
                return array_map(function ($it) use ($total) {
                    $it['percentage'] = $total > 0 ? round(($it['users'] / $total) * 100, 1) : 0.0;
                    return $it;
                }, $items);
            };

            return [
                'configured' => true,
                'cities' => $parseDimension($cityRes, 'Tidak Diketahui'),
                'ages' => $parseDimension($ageRes, 'Tidak Diketahui'),
                'genders' => $parseDimension($genderRes, 'Tidak Diketahui'),
                'message' => 'Data demografi GA4 berhasil dimuat (usia & gender memerlukan Google Signals aktif di GA4).',
            ];
        });
    }

    /**
     * Generate or fetch cached OAuth 2.0 Access Token using Service Account JWT for a given Google API scope.
     */
    public function getAccessTokenForScope(string $scope = 'https://www.googleapis.com/auth/analytics.readonly'): ?string
    {
        if (!$this->hasCredentials()) {
            return null;
        }

        $cacheKey = 'google_sa_oauth_' . md5($this->credentials['client_email'] . '|' . $scope);

        return Cache::remember($cacheKey, 3300, function () use ($scope) {
            try {
                $clientEmail = $this->credentials['client_email'];
                $privateKey = $this->credentials['private_key'];

                $now = time();
                $header = ['alg' => 'RS256', 'typ' => 'JWT'];
                $claims = [
                    'iss' => $clientEmail,
                    'scope' => $scope,
                    'aud' => 'https://oauth2.googleapis.com/token',
                    'exp' => $now + 3600,
                    'iat' => $now,
                ];

                $base64Header = $this->base64UrlEncode(json_encode($header));
                $base64Claims = $this->base64UrlEncode(json_encode($claims));
                $signatureInput = $base64Header . '.' . $base64Claims;

                $signature = '';
                $privateKeyResource = openssl_pkey_get_private($privateKey);
                if (!$privateKeyResource) {
                    Log::error('Google SA: Invalid private key format provided.');
                    return null;
                }

                $signed = openssl_sign($signatureInput, $signature, $privateKeyResource, OPENSSL_ALGO_SHA256);
                if (!$signed) {
                    Log::error('Google SA: Failed to sign OAuth JWT assertion.');
                    return null;
                }

                $jwt = $signatureInput . '.' . $this->base64UrlEncode($signature);

                $response = Http::asForm()->timeout(15)->post('https://oauth2.googleapis.com/token', [
                    'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
                    'assertion' => $jwt,
                ]);

                if ($response->successful()) {
                    return $response->json('access_token');
                }

                Log::error('Google SA: Failed to obtain access token: ' . $response->body());
                return null;
            } catch (\Throwable $e) {
                Log::error('Google SA: Token exchange exception: ' . $e->getMessage());
                return null;
            }
        });
    }

    /**
     * Generate or fetch cached OAuth 2.0 Access Token for GA4 Analytics Readonly.
     */
    protected function getAccessToken(): ?string
    {
        if (!$this->isConfigured()) {
            return null;
        }
        return $this->getAccessTokenForScope('https://www.googleapis.com/auth/analytics.readonly');
    }

    /**
     * Base64 URL safe encoding helper.
     */
    protected function base64UrlEncode(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    /**
     * Main method: Fetch analytics report (Daily trend, Top pages, Devices, Channels, Summary).
     */
    public function getAnalyticsReport(string $period = '30d'): array
    {
        if (!$this->isConfigured()) {
            return $this->getMockPreviewReport($period, 'Kredensial Google Analytics Service Account belum dikonfigurasi. Menampilkan data pratinjau (Preview Mode).');
        }

        $token = $this->getAccessToken();
        if (!$token) {
            return $this->getMockPreviewReport($period, 'Gagal melakukan autentikasi ke Google Analytics API. Periksa kembali Service Account JSON & hak akses.');
        }

        $cacheKey = "ga4_report_{$this->propertyId}_{$period}";
        return Cache::remember($cacheKey, 900, function () use ($token, $period) {
            try {
                $days = $period === '7d' ? 7 : ($period === '14d' ? 14 : 30);
                $startDate = "{$days}daysAgo";
                $endDate = 'today';

                // 1. Run Report: Daily Trend (Date, activeUsers, screenPageViews, sessions)
                $trendReport = $this->runReport($token, [
                    'dateRanges' => [['startDate' => $startDate, 'endDate' => $endDate]],
                    'dimensions' => [['name' => 'date']],
                    'metrics' => [
                        ['name' => 'activeUsers'],
                        ['name' => 'screenPageViews'],
                        ['name' => 'sessions'],
                    ],
                    'orderBys' => [
                        ['dimension' => ['dimensionName' => 'date', 'orderType' => 'ALPHANUMERIC']],
                    ],
                ]);

                // 2. Run Report: Top Pages (pagePath, pageTitle, screenPageViews, activeUsers)
                $pagesReport = $this->runReport($token, [
                    'dateRanges' => [['startDate' => $startDate, 'endDate' => $endDate]],
                    'dimensions' => [['name' => 'pagePath'], ['name' => 'pageTitle']],
                    'metrics' => [
                        ['name' => 'screenPageViews'],
                        ['name' => 'activeUsers'],
                    ],
                    'limit' => 7,
                    'orderBys' => [
                        ['metric' => ['metricName' => 'screenPageViews'], 'desc' => true],
                    ],
                ]);

                // 3. Run Report: Device Breakdown (deviceCategory, activeUsers)
                $deviceReport = $this->runReport($token, [
                    'dateRanges' => [['startDate' => $startDate, 'endDate' => $endDate]],
                    'dimensions' => [['name' => 'deviceCategory']],
                    'metrics' => [['name' => 'activeUsers']],
                ]);

                // 4. Run Report: Traffic Channels (sessionDefaultChannelGroup, sessions)
                $channelReport = $this->runReport($token, [
                    'dateRanges' => [['startDate' => $startDate, 'endDate' => $endDate]],
                    'dimensions' => [['name' => 'sessionDefaultChannelGroup']],
                    'metrics' => [['name' => 'sessions']],
                    'limit' => 5,
                    'orderBys' => [
                        ['metric' => ['metricName' => 'sessions'], 'desc' => true],
                    ],
                ]);

                return $this->formatRealReport($trendReport, $pagesReport, $deviceReport, $channelReport, $period);
            } catch (\Throwable $e) {
                Log::error('GA4: Fetch report error: ' . $e->getMessage());
                return $this->getMockPreviewReport($period, 'Terjadi kesalahan saat memanggil Google Analytics API: ' . $e->getMessage());
            }
        });
    }

    /**
     * Call Google Analytics Data API v1beta runReport endpoint.
     */
    protected function runReport(string $token, array $payload): ?array
    {
        $url = "https://analyticsdata.googleapis.com/v1beta/properties/{$this->propertyId}:runReport";

        $response = Http::withToken($token)
            ->timeout(20)
            ->post($url, $payload);

        if ($response->successful()) {
            return $response->json();
        }

        Log::warning('GA4: runReport warning response: ' . $response->body());
        return null;
    }

    /**
     * Format raw Google Analytics API data into clean frontend chart structures.
     */
    protected function formatRealReport(?array $trend, ?array $pages, ?array $devices, ?array $channels, string $period): array
    {
        $dailyTrend = [];
        $totalUsers = 0;
        $totalPages = 0;
        $totalSessions = 0;

        if (!empty($trend['rows'])) {
            foreach ($trend['rows'] as $row) {
                $rawDate = $row['dimensionValues'][0]['value'] ?? ''; // e.g. '20261101'
                $users = (int) ($row['metricValues'][0]['value'] ?? 0);
                $pageviews = (int) ($row['metricValues'][1]['value'] ?? 0);
                $sessions = (int) ($row['metricValues'][2]['value'] ?? 0);

                $formattedDate = $rawDate;
                if (strlen($rawDate) === 8) {
                    $dt = Carbon::createFromFormat('Ymd', $rawDate);
                    $formattedDate = $dt->locale('id')->isoFormat('D MMM');
                }

                $dailyTrend[] = [
                    'date' => $rawDate,
                    'label' => $formattedDate,
                    'users' => $users,
                    'pageviews' => $pageviews,
                    'sessions' => $sessions,
                ];

                $totalUsers += $users;
                $totalPages += $pageviews;
                $totalSessions += $sessions;
            }
        }

        // Top Pages
        $topPages = [];
        if (!empty($pages['rows'])) {
            foreach ($pages['rows'] as $row) {
                $path = $row['dimensionValues'][0]['value'] ?? '/';
                $title = $row['dimensionValues'][1]['value'] ?? 'Kencana';
                $views = (int) ($row['metricValues'][0]['value'] ?? 0);
                $users = (int) ($row['metricValues'][1]['value'] ?? 0);

                $topPages[] = [
                    'path' => $path,
                    'title' => $title,
                    'pageviews' => $views,
                    'users' => $users,
                ];
            }
        }

        // Devices
        $deviceBreakdown = ['mobile' => 0, 'desktop' => 0, 'tablet' => 0];
        $totalDeviceUsers = 0;
        if (!empty($devices['rows'])) {
            foreach ($devices['rows'] as $row) {
                $category = strtolower($row['dimensionValues'][0]['value'] ?? 'mobile');
                $users = (int) ($row['metricValues'][0]['value'] ?? 0);
                if (isset($deviceBreakdown[$category])) {
                    $deviceBreakdown[$category] += $users;
                } else {
                    $deviceBreakdown['desktop'] += $users;
                }
                $totalDeviceUsers += $users;
            }
        }

        $devicePercentages = [
            'mobile' => $totalDeviceUsers > 0 ? (int) round(($deviceBreakdown['mobile'] / $totalDeviceUsers) * 100) : 70,
            'desktop' => $totalDeviceUsers > 0 ? (int) round(($deviceBreakdown['desktop'] / $totalDeviceUsers) * 100) : 25,
            'tablet' => $totalDeviceUsers > 0 ? (int) round(($deviceBreakdown['tablet'] / $totalDeviceUsers) * 100) : 5,
        ];

        // Channels
        $trafficChannels = [];
        if (!empty($channels['rows'])) {
            foreach ($channels['rows'] as $row) {
                $channelName = $row['dimensionValues'][0]['value'] ?? 'Direct';
                $sessions = (int) ($row['metricValues'][0]['value'] ?? 0);
                $trafficChannels[] = [
                    'channel' => $channelName,
                    'sessions' => $sessions,
                    'percentage' => $totalSessions > 0 ? (int) round(($sessions / $totalSessions) * 100) : 0,
                ];
            }
        }

        return [
            'configured' => true,
            'is_live' => true,
            'period' => $period,
            'property_id' => $this->propertyId,
            'service_account' => $this->getMaskedClientEmail(),
            'message' => 'Data real-time terhubung ke Google Analytics 4.',
            'summary' => [
                'total_users' => $totalUsers,
                'pageviews' => $totalPages,
                'sessions' => $totalSessions,
                'avg_pages_per_session' => $totalSessions > 0 ? round($totalPages / $totalSessions, 1) : 0,
            ],
            'daily_trend' => $dailyTrend,
            'top_pages' => $topPages,
            'devices' => $devicePercentages,
            'channels' => $trafficChannels,
        ];
    }

    /**
     * Realistic mock preview report when credentials are not yet configured.
     */
    public function getMockPreviewReport(string $period = '30d', ?string $reasonMessage = null): array
    {
        $days = $period === '7d' ? 7 : ($period === '14d' ? 14 : 30);
        $dailyTrend = [];
        $totalUsers = 0;
        $totalPages = 0;
        $totalSessions = 0;

        // Generate realistic trend data for preview
        for ($i = $days - 1; $i >= 0; $i--) {
            $date = Carbon::now()->subDays($i);
            $dayOfWeek = $date->dayOfWeek;
            $isWeekend = in_array($dayOfWeek, [0, 6]);

            // Slight weekday vs weekend fluctuation
            $baseUsers = $isWeekend ? rand(180, 260) : rand(320, 520);
            $basePageviews = (int) round($baseUsers * (rand(21, 32) / 10));
            $baseSessions = (int) round($baseUsers * 1.15);

            $dailyTrend[] = [
                'date' => $date->format('Ymd'),
                'label' => $date->locale('id')->isoFormat('D MMM'),
                'users' => $baseUsers,
                'pageviews' => $basePageviews,
                'sessions' => $baseSessions,
            ];

            $totalUsers += $baseUsers;
            $totalPages += $basePageviews;
            $totalSessions += $baseSessions;
        }

        return [
            'configured' => false,
            'is_live' => false,
            'period' => $period,
            'property_id' => $this->propertyId,
            'service_account' => $this->getMaskedClientEmail(),
            'message' => $reasonMessage ?? 'Kredensial Google Analytics Data API belum diatur. Menampilkan data simulasi / preview.',
            'setup_instructions' => [
                'step_1' => 'Buat Service Account di Google Cloud Console (IAM & Admin) dan buat Kunci JSON (Key).',
                'step_2' => 'Buka Google Analytics 4 > Admin > Property Access Management, undang email Service Account tersebut dengan peran Viewer.',
                'step_3' => 'Salin file JSON ke: backend/laravel/storage/app/analytics/service-account.json (atau isi env GA_SERVICE_ACCOUNT_CLIENT_EMAIL & GA_SERVICE_ACCOUNT_PRIVATE_KEY).',
                'step_4' => 'Isi GA_PROPERTY_ID=<Property_ID_Anda> di file .env backend.',
            ],
            'summary' => [
                'total_users' => $totalUsers,
                'pageviews' => $totalPages,
                'sessions' => $totalSessions,
                'avg_pages_per_session' => $totalSessions > 0 ? round($totalPages / $totalSessions, 1) : 2.6,
            ],
            'daily_trend' => $dailyTrend,
            'top_pages' => [
                ['path' => '/', 'title' => 'Kencana - Ahlinya Baja Ringan Indonesia', 'pageviews' => (int) round($totalPages * 0.38), 'users' => (int) round($totalUsers * 0.42), 'percentage' => 38.0],
                ['path' => '/produk', 'title' => 'Katalog Produk Baja Ringan & Genteng Metal SNI', 'pageviews' => (int) round($totalPages * 0.22), 'users' => (int) round($totalUsers * 0.25), 'percentage' => 22.0],
                ['path' => '/estimasi', 'title' => 'Kalkulator Simulasi Estimasi Rangka Atap', 'pageviews' => (int) round($totalPages * 0.16), 'users' => (int) round($totalUsers * 0.18), 'percentage' => 16.0],
                ['path' => '/berita', 'title' => 'Edukasi & Panduan Konstruksi Baja Ringan Kencana', 'pageviews' => (int) round($totalPages * 0.11), 'users' => (int) round($totalUsers * 0.12), 'percentage' => 11.0],
                ['path' => '/karir', 'title' => 'Karir & Lowongan Kerja PT Kencana Maju Bersama', 'pageviews' => (int) round($totalPages * 0.08), 'users' => (int) round($totalUsers * 0.09), 'percentage' => 8.0],
                ['path' => '/distributor-kencana', 'title' => 'Lokasi Cabang & Distributor Resmi Kencana', 'pageviews' => (int) round($totalPages * 0.05), 'users' => (int) round($totalUsers * 0.06), 'percentage' => 5.0],
            ],
            'devices' => [
                'mobile' => 74,
                'desktop' => 22,
                'tablet' => 4,
            ],
            'channels' => [
                ['channel' => 'Organic Search', 'sessions' => (int) round($totalSessions * 0.58), 'percentage' => 58],
                ['channel' => 'Direct', 'sessions' => (int) round($totalSessions * 0.24), 'percentage' => 24],
                ['channel' => 'Social (Instagram/FB)', 'sessions' => (int) round($totalSessions * 0.11), 'percentage' => 11],
                ['channel' => 'Referral', 'sessions' => (int) round($totalSessions * 0.07), 'percentage' => 7],
            ],
        ];
    }
}

