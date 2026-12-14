<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class InstagramGraphService
{
    private string $baseUrl = 'https://graph.facebook.com/v21.0';
    private string $accessToken;
    private string $defaultIgId;

    public function __construct()
    {
        $this->accessToken = (string) env('INSTAGRAM_ACCESS_TOKEN', '');
        $this->defaultIgId = (string) env('INSTAGRAM_BUSINESS_ACCOUNT_ID', '');
    }

    private function client()
    {
        return Http::withOptions(['verify' => !app()->environment('local')]);
    }

    /**
     * Ambil profil akun Instagram Business (username, followers, media_count, profile_picture_url).
     */
    public function getProfile(?string $igId = null): array
    {
        $id = $igId ?: $this->defaultIgId;
        $response = $this->client()->get("{$this->baseUrl}/{$id}", [
            'fields' => 'id,username,name,followers_count,follows_count,media_count,profile_picture_url',
            'access_token' => $this->accessToken,
        ]);

        if ($response->failed()) {
            Log::error('InstagramGraphService getProfile failed', ['body' => $response->json()]);
            throw new \RuntimeException($response->json('error.message', 'Gagal mengambil profil Instagram.'));
        }

        return $response->json();
    }

    /**
     * Ambil daftar media/postingan terbaru dari Instagram Business.
     */
    public function getMedia(?string $igId = null, int $limit = 10): array
    {
        $id = $igId ?: $this->defaultIgId;
        $response = $this->client()->get("{$this->baseUrl}/{$id}/media", [
            'fields' => 'id,caption,media_type,media_url,permalink,timestamp,like_count,comments_count',
            'limit' => $limit,
            'access_token' => $this->accessToken,
        ]);

        if ($response->failed()) {
            Log::error('InstagramGraphService getMedia failed', ['body' => $response->json()]);
            throw new \RuntimeException($response->json('error.message', 'Gagal mengambil media Instagram.'));
        }

        return $response->json('data', []);
    }

    /**
     * Ambil insight harian akun (reach, profile_views).
     */
    public function getAccountInsights(?string $igId = null): array
    {
        $id = $igId ?: $this->defaultIgId;
        $response = $this->client()->get("{$this->baseUrl}/{$id}/insights", [
            'metric' => 'reach,profile_views',
            'period' => 'day',
            'access_token' => $this->accessToken,
        ]);

        if ($response->failed()) {
            Log::warning('InstagramGraphService getAccountInsights failed', ['body' => $response->json()]);
            return [];
        }

        return $response->json('data', []);
    }

    /**
     * Ambil total views/impressions dari postingan terbaru akun Instagram Business.
     */
    public function getRecentMediaViews(?string $igId = null, int $limit = 50): int
    {
        $id = $igId ?: $this->defaultIgId;
        $response = $this->client()->get("{$this->baseUrl}/{$id}/media", [
            'fields' => 'id,insights.metric(views,impressions)',
            'limit' => $limit,
            'access_token' => $this->accessToken,
        ]);

        if ($response->failed()) {
            Log::warning('InstagramGraphService getRecentMediaViews failed', ['body' => $response->json()]);
            return 0;
        }

        $totalViews = 0;
        foreach ($response->json('data', []) as $media) {
            $insights = collect($media['insights']['data'] ?? [])->mapWithKeys(
                fn($item) => [$item['name'] => (int) ($item['values'][0]['value'] ?? 0)]
            );
            $totalViews += $insights['views'] ?? $insights['impressions'] ?? 0;
        }

        return $totalViews;
    }

    /**
     * Cari Instagram Media ID numerik berdasarkan shortcode dari post_url.
     */
    public function findMediaIdByUrl(string $postUrl, ?string $igId = null): ?string
    {
        if (!preg_match('#instagram\.com/(?:p|reel|tv)/([A-Za-z0-9_-]+)#i', $postUrl, $matches)) {
            return null;
        }
        $shortcode = $matches[1];

        $ids = $igId
            ? [$igId]
            : array_values(array_filter(array_map('trim', explode(',', (string) (env('INSTAGRAM_BUSINESS_ACCOUNT_IDS') ?: $this->defaultIgId)))));

        foreach ($ids as $id) {
            $response = $this->client()->get("{$this->baseUrl}/{$id}/media", [
                'fields' => 'id,permalink',
                'limit' => 50,
                'access_token' => $this->accessToken,
            ]);

            if ($response->failed()) {
                continue;
            }

            foreach ($response->json('data', []) as $media) {
                if (!empty($media['permalink']) && str_contains($media['permalink'], $shortcode)) {
                    return (string) $media['id'];
                }
            }
        }

        return null;
    }
}
