<?php

namespace App\Services;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class GeoIpService
{
    /**
     * Resolve the real public client IP from the request.
     */
    public function resolveClientIp(?Request $request = null, ?string $fallbackIp = null): ?string
    {
        $request = $request ?? request();

        if ($request) {
            // Check Cloudflare header
            $cfIp = $request->header('CF-Connecting-IP');
            if ($cfIp && $this->isValidPublicIp($cfIp)) {
                return trim($cfIp);
            }

            // Check X-Forwarded-For header
            $forwarded = $request->header('X-Forwarded-For');
            if ($forwarded) {
                $ips = explode(',', $forwarded);
                foreach ($ips as $ip) {
                    $trimmed = trim($ip);
                    if ($this->isValidPublicIp($trimmed)) {
                        return $trimmed;
                    }
                }
            }

            // Check standard request IP
            $reqIp = $request->ip();
            if ($reqIp && $this->isValidPublicIp($reqIp)) {
                return $reqIp;
            }
        }

        if ($fallbackIp && $this->isValidPublicIp($fallbackIp)) {
            return $fallbackIp;
        }

        // Return request IP (could be 127.0.0.1 in dev) or fallback
        return $request ? $request->ip() : $fallbackIp;
    }

    /**
     * Determine if an IP is a valid public IP address (not private/reserved/localhost).
     */
    public function isValidPublicIp(?string $ip): bool
    {
        if (empty($ip)) {
            return false;
        }

        return filter_var(
            $ip,
            FILTER_VALIDATE_IP,
            FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE
        ) !== false;
    }

    /**
     * Lookup geolocation info for an IP address.
     * Cached for 30 days.
     *
     * @param string|null $ip
     * @return array{city: ?string, region: ?string, country: ?string, country_code: ?string}
     */
    public function lookup(?string $ip): array
    {
        $emptyResult = [
            'city' => null,
            'region' => null,
            'country' => null,
            'country_code' => null,
        ];

        if (empty($ip) || !$this->isValidPublicIp($ip)) {
            return $emptyResult;
        }

        $cacheKey = 'geoip_' . md5($ip);

        return Cache::remember($cacheKey, now()->addDays(30), function () use ($ip, $emptyResult) {
            try {
                // Primary provider: ip-api.com
                $response = Http::timeout(3)
                    ->acceptJson()
                    ->get("http://ip-api.com/json/{$ip}?fields=status,message,country,countryCode,regionName,city");

                if ($response->successful()) {
                    $data = $response->json();
                    if (($data['status'] ?? '') === 'success') {
                        return [
                            'city' => !empty($data['city']) ? trim($data['city']) : null,
                            'region' => !empty($data['regionName']) ? trim($data['regionName']) : null,
                            'country' => !empty($data['country']) ? trim($data['country']) : null,
                            'country_code' => !empty($data['countryCode']) ? strtoupper(trim($data['countryCode'])) : null,
                        ];
                    }
                }
            } catch (\Throwable $e) {
                Log::warning("GeoIpService lookup error for IP {$ip}: " . $e->getMessage());
            }

            // Fallback provider: ipapi.co
            try {
                $fallbackResponse = Http::timeout(3)
                    ->acceptJson()
                    ->get("https://ipapi.co/{$ip}/json/");

                if ($fallbackResponse->successful()) {
                    $fbData = $fallbackResponse->json();
                    if (empty($fbData['error'])) {
                        return [
                            'city' => !empty($fbData['city']) ? trim($fbData['city']) : null,
                            'region' => !empty($fbData['region']) ? trim($fbData['region']) : null,
                            'country' => !empty($fbData['country_name']) ? trim($fbData['country_name']) : null,
                            'country_code' => !empty($fbData['country_code']) ? strtoupper(trim($fbData['country_code'])) : null,
                        ];
                    }
                }
            } catch (\Throwable $e) {
                // Ignore fallback failure silently
            }

            return $emptyResult;
        });
    }
}
