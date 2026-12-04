<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Subscriber;
use App\Models\SubscriberCampaign;
use App\Services\SubscriberCampaignService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Throwable;

class SubscriberCampaignController extends Controller
{
    protected SubscriberCampaignService $campaignService;

    public function __construct(SubscriberCampaignService $campaignService)
    {
        $this->campaignService = $campaignService;
    }

    /**
     * List all campaigns with pagination & global stats
     */
    public function index(Request $request): JsonResponse
    {
        // Opportunistic execution of any due campaigns so scheduling works even without cron running in local dev
        try {
            $this->campaignService->processDueCampaigns();
        } catch (Throwable $e) {
            // Silently continue to prevent breaking listing
        }

        $query = SubscriberCampaign::with('creator:id,name,email');

        // Status Filter
        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        // Category Filter
        if ($request->filled('category') && $request->category !== 'all') {
            $query->where('category', $request->category);
        }

        // Search Query
        if ($request->filled('search')) {
            $search = trim($request->search);
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('body', 'like', "%{$search}%")
                  ->orWhere('preview_text', 'like', "%{$search}%");
            });
        }

        $query->orderBy('created_at', 'desc');

        $perPage = min(max((int) $request->input('per_page', 10), 1), 50);
        $paginated = $query->paginate($perPage);

        // Stats summary
        $stats = [
            'total_campaigns' => SubscriberCampaign::count(),
            'scheduled' => SubscriberCampaign::where('status', 'scheduled')->count(),
            'sent' => SubscriberCampaign::where('status', 'sent')->count(),
            'total_emails_sent' => (int) SubscriberCampaign::sum('total_sent'),
            'total_active_subscribers' => Subscriber::active()->count(),
        ];

        return response()->json([
            'status' => 'success',
            'data' => $paginated->items(),
            'pagination' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ],
            'stats' => $stats,
        ]);
    }

    /**
     * Store and optionally dispatch a campaign
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'title' => ['required', 'string', 'max:255'],
            'body' => ['required', 'string'],
            'category' => ['nullable', 'string', 'max:50'], // preset (promo/event/product/announcement) atau teks kustom
            'preview_text' => ['nullable', 'string', 'max:255'],
            'cta_text' => ['nullable', 'string', 'max:100'],
            'cta_url' => ['nullable', 'url', 'max:500'],
            'sender_name' => ['nullable', 'string', 'max:100'],
            'sender_email' => ['nullable', 'email', 'max:100'],
            'target_type' => ['nullable', 'string', 'in:all_active,selected'],
            'target_ids' => ['nullable', 'array'],
            'target_ids.*' => ['integer', 'exists:subscribers,id'],
            'send_immediately' => ['nullable', 'boolean'],
            'scheduled_at' => ['nullable', 'date'],
        ], [
            'title.required' => 'Subjek email wajib diisi.',
            'body.required' => 'Konten email wajib diisi.',
            'cta_url.url' => 'Format URL Tombol Aksi (CTA) tidak valid.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors()
            ], 422);
        }

        $sendImmediately = filter_var($request->input('send_immediately', false), FILTER_VALIDATE_BOOLEAN);
        $scheduledAt = null;

        if (!$sendImmediately) {
            if (!$request->filled('scheduled_at')) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Tanggal dan jam jadwal pengiriman wajib diisi.',
                ], 422);
            }

            $scheduledAt = Carbon::parse($request->input('scheduled_at'))
                ->setTimezone(config('app.timezone', 'Asia/Jakarta'));
        } else {
            $scheduledAt = now();
        }

        $targetType = $request->input('target_type', 'all_active');
        $targetIds = $targetType === 'selected' ? $request->input('target_ids', []) : null;

        // Calculate initial recipients count
        if ($targetType === 'selected' && is_array($targetIds)) {
            $recipientCount = Subscriber::whereIn('id', $targetIds)->where('status', 'subscribed')->count();
        } else {
            $recipientCount = Subscriber::where('status', 'subscribed')->count();
        }

        $campaign = SubscriberCampaign::create([
            'title' => trim($request->input('title')),
            'category' => trim((string) $request->input('category')) ?: 'promo',
            'preview_text' => $request->input('preview_text'),
            'body' => $request->input('body'),
            'cta_text' => $request->input('cta_text'),
            'cta_url' => $request->input('cta_url'),
            'sender_name' => $request->input('sender_name') ?: 'KENCANA Baja Ringan',
            'sender_email' => $request->input('sender_email') ?: 'promo@kencanaindonesia.co.id',
            'target_type' => $targetType,
            'target_ids' => $targetIds,
            'total_recipients' => $recipientCount,
            'status' => 'scheduled',
            'scheduled_at' => $scheduledAt,
            'created_by_user_id' => $request->user()?->id,
        ]);

        // If send immediately, execute right away
        if ($sendImmediately) {
            $this->campaignService->processCampaign($campaign);
            $campaign->refresh();

            return response()->json([
                'status' => 'success',
                'message' => "Email broadcast berhasil diproses dan dikirim ke {$campaign->total_sent} pelanggan.",
                'data' => $campaign
            ], 201);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Email broadcast berhasil dijadwalkan pada ' . ($scheduledAt ? $scheduledAt->translatedFormat('d F Y, H:i') : 'segera') . ' WIB.',
            'data' => $campaign
        ], 201);
    }

    /**
     * Show campaign details and logs
     */
    public function show($id): JsonResponse
    {
        $campaign = SubscriberCampaign::with(['creator:id,name,email', 'logs' => function ($q) {
            $q->orderBy('id', 'desc')->limit(100);
        }])->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $campaign
        ]);
    }

    /**
     * Force immediate send of a scheduled campaign
     */
    public function sendNow($id): JsonResponse
    {
        $campaign = SubscriberCampaign::findOrFail($id);

        if ($campaign->status === 'sent') {
            return response()->json([
                'status' => 'error',
                'message' => 'Kampanye email ini sudah selesai dikirimkan.'
            ], 400);
        }

        if ($campaign->status === 'sending') {
            return response()->json([
                'status' => 'error',
                'message' => 'Kampanye email sedang dalam proses pengiriman.'
            ], 400);
        }

        $this->campaignService->processCampaign($campaign);
        $campaign->refresh();

        return response()->json([
            'status' => 'success',
            'message' => "Kampanye berhasil diproses sekarang. Berhasil terkirim: {$campaign->total_sent}.",
            'data' => $campaign
        ]);
    }

    /**
     * Cancel a scheduled campaign
     */
    public function cancel($id): JsonResponse
    {
        $campaign = SubscriberCampaign::findOrFail($id);

        if ($campaign->status !== 'scheduled') {
            return response()->json([
                'status' => 'error',
                'message' => 'Hanya kampanye berstatus terjadwal yang dapat dibatalkan.'
            ], 400);
        }

        $campaign->update([
            'status' => 'cancelled'
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Jadwal pengiriman email berhasil dibatalkan.',
            'data' => $campaign
        ]);
    }

    /**
     * Delete campaign
     */
    public function destroy($id): JsonResponse
    {
        $campaign = SubscriberCampaign::findOrFail($id);
        $campaign->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Kampanye email broadcast berhasil dihapus.'
        ]);
    }

    /**
     * Send test email to admin
     */
    public function sendTest(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'test_email' => ['required', 'email:rfc,filter'],
            'title' => ['required', 'string', 'max:255'],
            'body' => ['required', 'string'],
            'category' => ['nullable', 'string', 'max:50'], // preset (promo/event/product/announcement) atau teks kustom
            'preview_text' => ['nullable', 'string', 'max:255'],
            'cta_text' => ['nullable', 'string', 'max:100'],
            'cta_url' => ['nullable', 'url', 'max:500'],
            'sender_name' => ['nullable', 'string', 'max:100'],
            'sender_email' => ['nullable', 'email', 'max:100'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $campaign = new SubscriberCampaign([
                'title' => '[UJI COBA] ' . trim($request->input('title')),
                'category' => trim((string) $request->input('category')) ?: 'promo',
                'preview_text' => $request->input('preview_text'),
                'body' => $request->input('body'),
                'cta_text' => $request->input('cta_text'),
                'cta_url' => $request->input('cta_url'),
                'sender_name' => $request->input('sender_name') ?: 'KENCANA Baja Ringan',
                'sender_email' => $request->input('sender_email') ?: 'promo@kencanaindonesia.co.id',
            ]);

            $this->campaignService->sendTestEmail($campaign, $request->input('test_email'));

            return response()->json([
                'status' => 'success',
                'message' => "Email uji coba berhasil dikirimkan ke {$request->input('test_email')}."
            ]);
        } catch (Throwable $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Gagal mengirim email uji coba: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Upload an image for newsletter email content
     */
    public function uploadImage(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'image' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png,webp,gif', 'max:5120'],
        ], [
            'image.required' => 'Pilih file gambar terlebih dahulu.',
            'image.image' => 'File harus berupa gambar yang valid.',
            'image.mimes' => 'Format gambar yang didukung: JPG, JPEG, PNG, WEBP, atau GIF.',
            'image.max' => 'Ukuran gambar maksimal 5MB.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $file = $request->file('image');
        $uploadSubDir = 'uploads/newsletter/' . date('Y/m');
        $targetDir = public_path($uploadSubDir);

        if (!File::isDirectory($targetDir)) {
            File::makeDirectory($targetDir, 0755, true, true);
        }

        $originalName = $file->getClientOriginalName();
        $ext = strtolower($file->getClientOriginalExtension());
        $nameWithoutExt = pathinfo($originalName, PATHINFO_FILENAME);
        $cleanBaseName = Str::slug($nameWithoutExt) ?: 'newsletter-image';
        $uniqueFilename = $cleanBaseName . '-' . time() . '-' . Str::random(4) . '.' . $ext;

        $file->move($targetDir, $uniqueFilename);

        $relativeUrl = '/' . $uploadSubDir . '/' . $uniqueFilename;

        return response()->json([
            'status' => 'success',
            'url' => url($relativeUrl),
            'relative_url' => $relativeUrl,
            'message' => 'Gambar berhasil diunggah.',
        ]);
    }

    /**
     * Public unsubscribe handler
     */
    public function publicUnsubscribe(Request $request): Response
    {
        $email = strtolower(trim($request->query('email', '')));
        $message = 'Permintaan berhenti berlangganan Anda telah kami proses.';

        if (!empty($email)) {
            $subscriber = Subscriber::where('email', $email)->first();
            if ($subscriber) {
                $subscriber->update([
                    'status' => 'unsubscribed',
                    'unsubscribed_at' => now(),
                ]);
                $message = "Alamat email {$email} telah berhasil dinonaktifkan dari daftar newsletter promo Kencana.";
            }
        }

        // Return a sleek HTML unsubscribe response page
        $html = <<<HTML
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Berhenti Berlangganan - Kencana</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      background-color: #f8fafc;
      margin: 0;
      padding: 40px 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 80vh;
      color: #334155;
    }
    .card {
      background: white;
      max-width: 520px;
      width: 100%;
      border-radius: 16px;
      padding: 36px 30px;
      text-align: center;
      box-shadow: 0 10px 25px -5px rgba(0,0,0,0.06), 0 8px 10px -6px rgba(0,0,0,0.04);
      border: 1px solid #e2e8f0;
    }
    .icon {
      width: 64px;
      height: 64px;
      background: #fef2f2;
      color: #dc2626;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px auto;
      font-size: 28px;
    }
    h2 { margin: 0 0 12px 0; color: #0f172a; font-size: 20px; font-weight: 700; }
    p { margin: 0 0 24px 0; font-size: 14px; line-height: 1.6; color: #64748b; }
    .btn {
      display: inline-block;
      background: #0f172a;
      color: white;
      padding: 10px 22px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 600;
      text-decoration: none;
      transition: background 0.2s;
    }
    .btn:hover { background: #334155; }
  </style>
</head>
<body>
  <div class="card">
    <div class="icon">✓</div>
    <h2>Berhenti Berlangganan Berhasil</h2>
    <p>{$message}</p>
    <a href="https://kencanaindonesia.co.id" class="btn">Kembali ke Beranda Kencana</a>
  </div>
</body>
</html>
HTML;

        return response($html, 200, ['Content-Type' => 'text/html; charset=UTF-8']);
    }
}

