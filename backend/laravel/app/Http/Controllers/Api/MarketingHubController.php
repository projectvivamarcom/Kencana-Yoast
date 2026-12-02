<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SeoSetting;
use App\Services\CookieConsentService;
use App\Services\GoogleAnalyticsService;
use App\Services\GoogleSearchConsoleService;
use App\Services\MetaAdsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\File;

class MarketingHubController extends Controller
{
    public function __construct(
        protected CookieConsentService $cookieConsentService,
        protected GoogleAnalyticsService $gaService,
        protected GoogleSearchConsoleService $gscService,
        protected MetaAdsService $metaAdsService
    ) {}

    /**
     * Public endpoint to mirror client-side Meta Pixel / conversion events.
     */
    public function storePixelEvent(Request $request): JsonResponse
    {
        $request->validate([
            'event_name' => ['required', 'string', 'max:50'],
            'content_name' => ['nullable', 'string', 'max:255'],
            'content_category' => ['nullable', 'string', 'max:100'],
            'content_id' => ['nullable', 'string', 'max:120'],
            'path' => ['nullable', 'string', 'max:255'],
            'referrer' => ['nullable', 'string', 'max:500'],
            'utm_source' => ['nullable', 'string', 'max:100'],
            'utm_medium' => ['nullable', 'string', 'max:100'],
            'utm_campaign' => ['nullable', 'string', 'max:150'],
            'query_string' => ['nullable', 'string', 'max:500'],
        ]);

        $result = $this->metaAdsService->recordPixelEvent($request);

        return response()->json([
            'status' => 'success',
            'data' => $result,
        ]);
    }

    /**
     * Unified Marketing & Analytics Hub overview for Admin.
     */
    public function overview(Request $request): JsonResponse
    {
        $period = (string) $request->query('period', '30d');
        if (!in_array($period, ['7d', '14d', '30d'], true)) {
            $period = '30d';
        }

        $consentSummary = $this->cookieConsentService->getAnalyticsSummary($period);
        $acceptProfile = $this->metaAdsService->getAcceptAudienceProfile($period);

        $gaReport = $this->gaService->getAnalyticsReport($period);
        $gaDemographics = $this->gaService->getAudienceDemographics($period);
        $gaReport['demographics'] = $gaDemographics;

        $gscReport = $this->gscService->getSearchReport($period);
        $metaReport = $this->metaAdsService->getMetaReport($period);

        return response()->json([
            'status' => 'success',
            'data' => [
                'period' => $period,
                'integration_status' => [
                    'cookie_consent_live' => true,
                    'pixel_mirror_live' => true,
                    'ga4_configured' => $this->gaService->isConfigured(),
                    'ga4_property_id' => $this->gaService->getPropertyId(),
                    'ga4_measurement_id' => SeoSetting::getValue('google_analytics_id') ?: 'G-7BMXTL20L6',
                    'gtm_id' => SeoSetting::getValue('google_tag_manager_id') ?: 'GTM-T2WBP736',
                    'google_ads_id' => SeoSetting::getValue('google_ads_id') ?: 'AW-574466501',
                    'gsc_configured' => $this->gscService->isConfigured(),
                    'gsc_site_url' => $this->gscService->getSiteUrl(),
                    'google_service_account' => $this->gaService->getMaskedClientEmail(),
                    'meta_pixel_id' => $this->metaAdsService->getPixelId(),
                    'meta_graph_configured' => $this->metaAdsService->isGraphConfigured(),
                    'meta_ad_account_id' => $this->metaAdsService->getAdAccountId(),
                ],
                'consent_audience' => [
                    'summary' => $consentSummary,
                    'profile' => $acceptProfile,
                ],
                'ga4' => $gaReport,
                'gsc' => $gscReport,
                'meta' => $metaReport,
            ],
        ]);
    }

    /**
     * Get integration settings (never returning raw private keys or secret access tokens).
     */
    public function getSettings(): JsonResponse
    {
        $hasDefaultSaFile = File::exists(storage_path('app/analytics/service-account.json'));
        $hasDbSaJson = !empty(SeoSetting::getValue('ga_service_account_json'));
        $hasMetaToken = !empty($this->metaAdsService->getAccessToken());

        return response()->json([
            'status' => 'success',
            'data' => [
                'google_analytics_id' => SeoSetting::getValue('google_analytics_id', 'G-7BMXTL20L6'),
                'ga_property_id' => SeoSetting::getValue('ga_property_id', ''),
                'google_tag_manager_id' => SeoSetting::getValue('google_tag_manager_id', 'GTM-T2WBP736'),
                'google_ads_id' => SeoSetting::getValue('google_ads_id', 'AW-574466501'),
                'google_site_verification' => SeoSetting::getValue('google_site_verification', ''),
                'gsc_site_url' => SeoSetting::getValue('gsc_site_url', ''),
                'meta_pixel_id' => SeoSetting::getValue('meta_pixel_id', '623854014991132'),
                'meta_ad_account_id' => SeoSetting::getValue('meta_ad_account_id', ''),
                'has_service_account' => $this->gaService->hasCredentials(),
                'service_account_source' => $hasDefaultSaFile ? 'file' : ($hasDbSaJson ? 'database' : 'none'),
                'masked_service_account' => $this->gaService->getMaskedClientEmail(),
                'has_meta_access_token' => $hasMetaToken,
            ],
        ]);
    }

    /**
     * Save GA4, GSC, and Meta API credentials/settings securely.
     */
    public function updateSettings(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'google_analytics_id' => ['nullable', 'string', 'max:64'],
            'ga_property_id' => ['nullable', 'string', 'max:64'],
            'google_tag_manager_id' => ['nullable', 'string', 'max:64'],
            'google_ads_id' => ['nullable', 'string', 'max:64'],
            'google_site_verification' => ['nullable', 'string', 'max:255'],
            'gsc_site_url' => ['nullable', 'string', 'max:255'],
            'ga_service_account_json' => ['nullable', 'string'],
            'meta_pixel_id' => ['nullable', 'string', 'max:64'],
            'meta_ad_account_id' => ['nullable', 'string', 'max:64'],
            'meta_access_token' => ['nullable', 'string', 'max:512'],
        ]);

        // Validate Service Account JSON if provided
        if (!empty($validated['ga_service_account_json'])) {
            $parsed = json_decode($validated['ga_service_account_json'], true);
            if (!is_array($parsed) || empty($parsed['client_email']) || empty($parsed['private_key'])) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Format Service Account JSON tidak valid. Pastikan berisi client_email dan private_key.',
                ], 422);
            }
        }

        $googleKeys = [
            'google_analytics_id',
            'ga_property_id',
            'google_tag_manager_id',
            'google_ads_id',
            'google_site_verification',
            'gsc_site_url',
        ];
        foreach ($googleKeys as $key) {
            if (array_key_exists($key, $validated)) {
                SeoSetting::updateOrCreate(
                    ['key' => $key],
                    ['value' => trim((string) ($validated[$key] ?? '')), 'group' => 'google']
                );
            }
        }

        if (!empty($validated['ga_service_account_json'])) {
            SeoSetting::updateOrCreate(
                ['key' => 'ga_service_account_json'],
                ['value' => trim($validated['ga_service_account_json']), 'group' => 'google_secret']
            );
        }

        $metaKeys = ['meta_pixel_id', 'meta_ad_account_id'];
        foreach ($metaKeys as $key) {
            if (array_key_exists($key, $validated)) {
                $val = trim((string) ($validated[$key] ?? ''));
                if ($key === 'meta_ad_account_id') {
                    $val = preg_replace('/^act_/', '', $val);
                }
                SeoSetting::updateOrCreate(
                    ['key' => $key],
                    ['value' => $val, 'group' => 'social']
                );
            }
        }

        if (!empty($validated['meta_access_token'])) {
            SeoSetting::updateOrCreate(
                ['key' => 'meta_access_token'],
                ['value' => trim($validated['meta_access_token']), 'group' => 'social_secret']
            );
        }

        // Refresh GA configuration and clear marketing hub report caches for standard periods
        $this->gaService->refreshConfiguration();
        $propId = $this->gaService->getPropertyId();
        $siteUrl = $this->gscService->getSiteUrl();
        $adAccId = $this->metaAdsService->getAdAccountId();
        foreach (['7d', '14d', '30d'] as $p) {
            if ($propId) {
                Cache::forget("ga4_report_{$propId}_{$p}");
                Cache::forget("ga4_demographics_{$propId}_{$p}");
            }
            if ($siteUrl) {
                Cache::forget('gsc_report_' . md5($siteUrl . '|' . $p));
            }
        }
        if ($adAccId) {
            foreach (['last_7d', 'last_14d', 'last_30d'] as $preset) {
                Cache::forget('meta_graph_' . md5($adAccId . '|' . $preset));
            }
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Pengaturan integrasi Marketing & Analytics berhasil disimpan.',
        ]);
    }
}
