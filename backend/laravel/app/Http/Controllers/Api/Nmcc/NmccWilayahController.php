<?php

namespace App\Http\Controllers\Api\Nmcc;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class NmccWilayahController extends Controller
{
    private const BASE_URL = 'https://www.emsifa.com/api-wilayah-indonesia/api';

    public function provinces(): JsonResponse
    {
        $data = Cache::remember('nmcc_wilayah_provinces', 86400 * 7, function () {
            try {
                $res = Http::timeout(8)->get(self::BASE_URL . '/provinces.json');
                if ($res->successful()) {
                    return $res->json();
                }
            } catch (\Throwable $e) {
                // fallback below
            }
            return $this->fallbackProvinces();
        });

        return response()->json(['data' => $data]);
    }

    public function regencies(string $provinceId): JsonResponse
    {
        $cleanId = preg_replace('/[^0-9]/', '', $provinceId);
        $data = Cache::remember("nmcc_wilayah_regencies_{$cleanId}", 86400 * 7, function () use ($cleanId) {
            try {
                $res = Http::timeout(8)->get(self::BASE_URL . "/regencies/{$cleanId}.json");
                if ($res->successful()) {
                    return $res->json();
                }
            } catch (\Throwable $e) {
            }
            return [];
        });

        return response()->json(['data' => $data]);
    }

    public function districts(string $regencyId): JsonResponse
    {
        $cleanId = preg_replace('/[^0-9]/', '', $regencyId);
        $data = Cache::remember("nmcc_wilayah_districts_{$cleanId}", 86400 * 7, function () use ($cleanId) {
            try {
                $res = Http::timeout(8)->get(self::BASE_URL . "/districts/{$cleanId}.json");
                if ($res->successful()) {
                    return $res->json();
                }
            } catch (\Throwable $e) {
            }
            return [];
        });

        return response()->json(['data' => $data]);
    }

    public function villages(string $districtId): JsonResponse
    {
        $cleanId = preg_replace('/[^0-9]/', '', $districtId);
        $data = Cache::remember("nmcc_wilayah_villages_{$cleanId}", 86400 * 7, function () use ($cleanId) {
            try {
                $res = Http::timeout(8)->get(self::BASE_URL . "/villages/{$cleanId}.json");
                if ($res->successful()) {
                    return $res->json();
                }
            } catch (\Throwable $e) {
            }
            return [];
        });

        return response()->json(['data' => $data]);
    }

    private function fallbackProvinces(): array
    {
        return [
            ['id' => '11', 'name' => 'ACEH'],
            ['id' => '12', 'name' => 'SUMATERA UTARA'],
            ['id' => '13', 'name' => 'SUMATERA BARAT'],
            ['id' => '14', 'name' => 'RIAU'],
            ['id' => '15', 'name' => 'JAMBI'],
            ['id' => '16', 'name' => 'SUMATERA SELATAN'],
            ['id' => '17', 'name' => 'BENGKULU'],
            ['id' => '18', 'name' => 'LAMPUNG'],
            ['id' => '19', 'name' => 'KEPULAUAN BANGKA BELITUNG'],
            ['id' => '21', 'name' => 'KEPULAUAN RIAU'],
            ['id' => '31', 'name' => 'DKI JAKARTA'],
            ['id' => '32', 'name' => 'JAWA BARAT'],
            ['id' => '33', 'name' => 'JAWA TENGAH'],
            ['id' => '34', 'name' => 'DI YOGYAKARTA'],
            ['id' => '35', 'name' => 'JAWA TIMUR'],
            ['id' => '36', 'name' => 'BANTEN'],
            ['id' => '51', 'name' => 'BALI'],
            ['id' => '52', 'name' => 'NUSA TENGGARA BARAT'],
            ['id' => '53', 'name' => 'NUSA TENGGARA TIMUR'],
            ['id' => '61', 'name' => 'KALIMANTAN BARAT'],
            ['id' => '62', 'name' => 'KALIMANTAN TENGAH'],
            ['id' => '63', 'name' => 'KALIMANTAN SELATAN'],
            ['id' => '64', 'name' => 'KALIMANTAN TIMUR'],
            ['id' => '65', 'name' => 'KALIMANTAN UTARA'],
            ['id' => '71', 'name' => 'SULAWESI UTARA'],
            ['id' => '72', 'name' => 'SULAWESI TENGAH'],
            ['id' => '73', 'name' => 'SULAWESI SELATAN'],
            ['id' => '74', 'name' => 'SULAWESI TENGGARA'],
            ['id' => '75', 'name' => 'GORONTALO'],
            ['id' => '76', 'name' => 'SULAWESI BARAT'],
            ['id' => '81', 'name' => 'MALUKU'],
            ['id' => '82', 'name' => 'MALUKU UTARA'],
            ['id' => '91', 'name' => 'PAPUA BARAT'],
            ['id' => '94', 'name' => 'PAPUA'],
        ];
    }
}
