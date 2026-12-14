<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\SubscriberBroadcastMail;
use App\Mail\SubscriberWelcomeMail;
use App\Models\Subscriber;
use App\Models\SubscriberCampaign;
use Illuminate\Support\Facades\Mail;
use App\Services\GeoIpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Symfony\Component\HttpFoundation\StreamedResponse;

class SubscriberController extends Controller
{
    /**
     * Public endpoint: Subscribe to newsletter
     */
    public function subscribe(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'email' => ['required', 'string', 'email:rfc,filter', 'max:255'],
            'source_url' => ['nullable', 'string', 'max:500'],
        ], [
            'email.required' => 'Alamat email wajib diisi.',
            'email.email' => 'Format alamat email tidak valid.',
            'email.max' => 'Alamat email maksimal 255 karakter.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors()
            ], 422);
        }

        $email = strtolower(trim($request->input('email')));
        $subscriber = Subscriber::where('email', $email)->first();

        // Resolve real public client IP and geolocation
        $geoIpService = app(GeoIpService::class);
        $clientIp = $geoIpService->resolveClientIp($request);
        $location = $geoIpService->lookup($clientIp);

        if ($subscriber) {
            if ($subscriber->status === 'subscribed') {
                return response()->json([
                    'status' => 'already_subscribed',
                    'message' => 'Email ini sudah terdaftar sebagai penerima newsletter Kencana.',
                    'data' => $subscriber
                ], 200);
            } else {
                $updateData = [
                    'status' => 'subscribed',
                    'unsubscribed_at' => null,
                    'source_url' => $request->input('source_url', $subscriber->source_url),
                    'ip_address' => $clientIp ?? $request->ip(),
                    'user_agent' => $request->userAgent(),
                ];

                if (!empty($location['city'])) {
                    $updateData['city'] = $location['city'];
                    $updateData['region'] = $location['region'];
                    $updateData['country'] = $location['country'];
                    $updateData['country_code'] = $location['country_code'];
                }

                $subscriber->update($updateData);

                dispatch(function () use ($subscriber) {
                    try {
                        $welcomeCampaign = SubscriberCampaign::where('status', 'welcome_template')->latest()->first();
                        if ($welcomeCampaign) {
                            Mail::to($subscriber->email)->send(new SubscriberBroadcastMail($welcomeCampaign, $subscriber));
                        } else {
                            Mail::to($subscriber->email)->send(new SubscriberWelcomeMail($subscriber));
                        }
                    } catch (\Throwable $e) {
                        // Jangan gagalkan proses subscribe jika SMTP bermasalah
                    }
                })->afterResponse();

                return response()->json([
                    'status' => 'success',
                    'message' => 'Terima kasih! Anda telah berlangganan kembali newsletter Kencana.',
                    'data' => $subscriber
                ], 200);
            }
        }

        $subscriber = Subscriber::create([
            'email' => $email,
            'status' => 'subscribed',
            'source_url' => $request->input('source_url'),
            'ip_address' => $clientIp ?? $request->ip(),
            'city' => $location['city'] ?? null,
            'region' => $location['region'] ?? null,
            'country' => $location['country'] ?? null,
            'country_code' => $location['country_code'] ?? null,
            'user_agent' => $request->userAgent(),
        ]);

        dispatch(function () use ($subscriber) {
            try {
                Mail::to($subscriber->email)->send(new SubscriberWelcomeMail($subscriber));
            } catch (\Throwable $e) {
                // Jangan gagalkan proses subscribe jika SMTP bermasalah
            }
        })->afterResponse();

        return response()->json([
            'status' => 'success',
            'message' => 'Terima kasih! Email Anda berhasil didaftarkan untuk menerima newsletter penawaran terbaik Kencana.',
            'data' => $subscriber
        ], 201);
    }

    /**
     * Admin endpoint: List subscribers with pagination, search, and stats
     */
    public function index(Request $request): JsonResponse
    {
        $query = Subscriber::query();

        // 1. Search Query
        if ($request->filled('search')) {
            $search = trim($request->search);
            $query->where(function ($q) use ($search) {
                $q->where('email', 'like', "%{$search}%")
                  ->orWhere('source_url', 'like', "%{$search}%")
                  ->orWhere('city', 'like', "%{$search}%")
                  ->orWhere('region', 'like', "%{$search}%")
                  ->orWhere('country', 'like', "%{$search}%");
            });
        }

        // 2. Status Filter
        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        // 3. Sorting
        $sortBy = $request->input('sort_by', 'created_at');
        $sortDir = strtolower($request->input('sort_dir', 'desc')) === 'asc' ? 'asc' : 'desc';
        $allowedSorts = ['id', 'email', 'status', 'city', 'country', 'source_url', 'created_at'];

        if (in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortDir);
        } else {
            $query->orderBy('created_at', 'desc');
        }

        // 4. Pagination
        $perPage = min(max((int) $request->input('per_page', 15), 5), 100);
        $paginated = $query->paginate($perPage);

        // 5. Global Stats
        $stats = [
            'total' => Subscriber::count(),
            'subscribed' => Subscriber::where('status', 'subscribed')->count(),
            'unsubscribed' => Subscriber::where('status', 'unsubscribed')->count(),
            'this_month' => Subscriber::where('created_at', '>=', now()->startOfMonth())->count(),
        ];

        $items = collect($paginated->items())->map(fn ($s) => $s->makeHidden(['ip_address']));

        return response()->json([
            'status' => 'success',
            'data' => $items,
            'pagination' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ],
            'stats' => $stats
        ]);
    }

    /**
     * Admin endpoint: Delete a single subscriber
     */
    public function destroy($id): JsonResponse
    {
        $subscriber = Subscriber::findOrFail($id);
        $subscriber->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Subscriber berhasil dihapus.'
        ]);
    }

    /**
     * Admin endpoint: Bulk delete subscribers
     */
    public function bulkDestroy(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:subscribers,id']
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => 'ID data tidak valid.',
                'errors' => $validator->errors()
            ], 422);
        }

        $count = Subscriber::whereIn('id', $request->ids)->delete();

        return response()->json([
            'status' => 'success',
            'message' => "{$count} subscriber berhasil dihapus."
        ]);
    }

    /**
     * Admin endpoint: Toggle status between subscribed and unsubscribed
     */
    public function toggleStatus($id): JsonResponse
    {
        $subscriber = Subscriber::findOrFail($id);

        if ($subscriber->status === 'subscribed') {
            $subscriber->update([
                'status' => 'unsubscribed',
                'unsubscribed_at' => now(),
            ]);
            $message = 'Status berhasil diubah menjadi Unsubscribed.';
        } else {
            $subscriber->update([
                'status' => 'subscribed',
                'unsubscribed_at' => null,
            ]);
            $message = 'Status berhasil diubah menjadi Subscribed.';
        }

        return response()->json([
            'status' => 'success',
            'message' => $message,
            'data' => $subscriber
        ]);
    }

    /**
     * Admin endpoint: Export subscribers to CSV
     */
    public function export(Request $request): StreamedResponse
    {
        $query = Subscriber::query();

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $search = trim($request->search);
            $query->where(function ($q) use ($search) {
                $q->where('email', 'like', "%{$search}%")
                  ->orWhere('source_url', 'like', "%{$search}%")
                  ->orWhere('city', 'like', "%{$search}%")
                  ->orWhere('region', 'like', "%{$search}%")
                  ->orWhere('country', 'like', "%{$search}%");
            });
        }

        $query->orderBy('created_at', 'desc');

        $filename = 'kencana-subscribers-' . date('Y-m-d_His') . '.csv';

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
            'Pragma' => 'no-cache',
            'Cache-Control' => 'must-revalidate, post-check=0, pre-check=0',
            'Expires' => '0',
        ];

        return response()->stream(function () use ($query) {
            $handle = fopen('php://output', 'w');
            
            // Add UTF-8 BOM for Excel compatibility
            fprintf($handle, chr(0xEF).chr(0xBB).chr(0xBF));

            // Force Excel across all Windows locales (including Indonesia) to split columns by comma
            fwrite($handle, "sep=,\r\n");

            // Header row
            fputcsv($handle, ['No', 'ID', 'Email', 'Status', 'Kota', 'Provinsi', 'Negara', 'Sumber URL', 'Tanggal Berlangganan', 'Tanggal Unsubscribe'], ',', '"', "\\", "\r\n");

            $no = 1;
            $query->chunk(200, function ($subscribers) use ($handle, &$no) {
                foreach ($subscribers as $s) {
                    fputcsv($handle, [
                        $no++,
                        $s->id,
                        $s->email,
                        $s->status,
                        $s->city ?? '-',
                        $s->region ?? '-',
                        $s->country ?? '-',
                        $s->source_url ?? '-',
                        $s->created_at ? $s->created_at->format('Y-m-d H:i:s') : '-',
                        $s->unsubscribed_at ? $s->unsubscribed_at->format('Y-m-d H:i:s') : '-',
                    ], ',', '"', "\\", "\r\n");
                }
            });

            fclose($handle);
        }, 200, $headers);
    }
}
