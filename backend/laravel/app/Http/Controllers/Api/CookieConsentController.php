<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CookieConsentLog;
use App\Services\CookieConsentService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Schema;

class CookieConsentController extends Controller
{
    public function __construct(
        protected CookieConsentService $cookieConsentService
    ) {}

    /**
     * Record a public visitor's cookie consent click (accepted, custom, or declined).
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'status' => ['required', 'string', 'in:accepted,declined,custom'],
            'preferences' => ['nullable', 'array'],
            'preferences.essential' => ['nullable', 'boolean'],
            'preferences.analytics' => ['nullable', 'boolean'],
            'preferences.marketing' => ['nullable', 'boolean'],
            'device_id' => ['nullable', 'string', 'max:64'],
            'path' => ['nullable', 'string', 'max:255'],
            'locale' => ['nullable', 'string', 'max:10'],
        ]);

        $result = $this->cookieConsentService->recordConsent($request);

        return response()->json([
            'status' => 'success',
            'data' => $result,
        ]);
    }

    /**
     * Paginated & filterable cookie consent logs for Admin Dashboard.
     */
    public function index(Request $request): JsonResponse
    {
        $period = (string) $request->query('period', '30d');
        $summary = $this->cookieConsentService->getAnalyticsSummary($period);

        if (!Schema::hasTable('cookie_consent_logs')) {
            return response()->json([
                'status' => 'success',
                'data' => [
                    'summary' => $summary,
                    'logs' => [],
                    'pagination' => [
                        'current_page' => 1,
                        'last_page' => 1,
                        'per_page' => 20,
                        'total' => 0,
                    ],
                ],
            ]);
        }

        $days = match ($period) {
            '1d', 'today' => 1,
            '7d' => 7,
            '14d' => 14,
            '1y', '365d' => 365,
            default => 30,
        };
        $startDate = Carbon::today()->subDays(max(0, $days - 1))->startOfDay();

        $query = CookieConsentLog::where('consented_at', '>=', $startDate);

        if ($request->filled('status') && in_array($request->input('status'), ['accepted', 'declined', 'custom'], true)) {
            $query->where('status', $request->input('status'));
        }

        if ($request->filled('search')) {
            $search = trim((string) $request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->where('device_id', 'like', "%{$search}%")
                  ->orWhere('visitor_name', 'like', "%{$search}%")
                  ->orWhere('visitor_email', 'like', "%{$search}%")
                  ->orWhere('path', 'like', "%{$search}%")
                  ->orWhere('ip_address', 'like', "%{$search}%")
                  ->orWhere('browser', 'like', "%{$search}%");
            });
        }

        $perPage = max(5, min(100, (int) $request->input('per_page', 15)));
        $paginated = $query->orderByDesc('consented_at')->orderByDesc('id')->paginate($perPage);

        $logs = collect($paginated->items())
            ->map(fn (CookieConsentLog $item) => $this->cookieConsentService->serializeLog($item))
            ->values();

        return response()->json([
            'status' => 'success',
            'data' => [
                'summary' => $summary,
                'logs' => $logs,
                'pagination' => [
                    'current_page' => $paginated->currentPage(),
                    'last_page' => $paginated->lastPage(),
                    'per_page' => $paginated->perPage(),
                    'total' => $paginated->total(),
                ],
            ],
        ]);
    }
}
