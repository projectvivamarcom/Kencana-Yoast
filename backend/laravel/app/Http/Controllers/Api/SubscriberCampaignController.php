<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Subscriber;
use App\Models\SubscriberCampaign;
use App\Services\FigmaNewsletterImportService;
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
                  ->orWhere('custom_html', 'like', "%{$search}%")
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
        $rules = array_merge($this->campaignContentRules(), [
            'target_type' => ['nullable', 'string', 'in:all_active,selected'],
            'target_ids' => ['nullable', 'array'],
            'target_ids.*' => ['integer', 'exists:subscribers,id'],
            'send_immediately' => ['nullable', 'boolean'],
            'is_draft' => ['nullable', 'boolean'],
            'is_welcome' => ['nullable', 'boolean'],
            'scheduled_at' => ['nullable', 'date'],
        ]);

        $validator = Validator::make($request->all(), $rules, $this->campaignValidationMessages());

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors()
            ], 422);
        }

        $isWelcome = filter_var($request->input('is_welcome', false), FILTER_VALIDATE_BOOLEAN);
        $isDraft = !$isWelcome && filter_var($request->input('is_draft', false), FILTER_VALIDATE_BOOLEAN);
        $sendImmediately = !$isWelcome && !$isDraft && filter_var($request->input('send_immediately', false), FILTER_VALIDATE_BOOLEAN);
        $scheduledAt = null;

        if (!$isWelcome && !$isDraft && !$sendImmediately) {
            if (!$request->filled('scheduled_at')) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Tanggal dan jam jadwal pengiriman wajib diisi.',
                ], 422);
            }

            $scheduledAt = Carbon::parse($request->input('scheduled_at'))
                ->setTimezone(config('app.timezone', 'Asia/Jakarta'));
        } elseif ($sendImmediately) {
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

        if ($isWelcome) {
            SubscriberCampaign::where('status', 'welcome_template')->update(['status' => 'draft']);
        }

        $campaign = SubscriberCampaign::create(array_merge(
            $this->extractCampaignContentAttributes($request),
            [
                'target_type' => $targetType,
                'target_ids' => $targetIds,
                'total_recipients' => $recipientCount,
                'status' => $isWelcome ? 'welcome_template' : ($isDraft ? 'draft' : 'scheduled'),
                'scheduled_at' => $scheduledAt,
                'created_by_user_id' => $request->user()?->id,
            ]
        ));

        if ($isWelcome) {
            return response()->json([
                'status' => 'success',
                'message' => 'Template Welcome Email berhasil disimpan dan diaktifkan.',
                'data' => $campaign
            ], 201);
        }

        if ($isDraft) {
            return response()->json([
                'status' => 'success',
                'message' => 'Draft newsletter berhasil disimpan.',
                'data' => $campaign
            ], 201);
        }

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
        $rules = array_merge($this->campaignContentRules(), [
            'test_email' => ['required', 'email:rfc,filter'],
        ]);

        $validator = Validator::make($request->all(), $rules, $this->campaignValidationMessages());

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $attributes = $this->extractCampaignContentAttributes($request);
            $attributes['title'] = '[UJI COBA] ' . $attributes['title'];
            $campaign = new SubscriberCampaign($attributes);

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
     * Shared validation rules for campaign design and content fields.
     */
    private function campaignContentRules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'category' => ['nullable', 'string', 'max:50'],
            'design_mode' => ['nullable', 'string', 'in:visual,image_blocks,custom_html'],
            'header_color' => ['nullable', 'string', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'preview_text' => ['nullable', 'string', 'max:255'],
            'hero_image' => ['nullable', 'string', 'max:500'],
            'body' => ['required_unless:design_mode,custom_html,image_blocks', 'nullable', 'string'],
            'custom_html' => ['required_if:design_mode,custom_html', 'nullable', 'string'],
            'cta_text' => ['nullable', 'string', 'max:100'],
            'cta_url' => ['nullable', 'url', 'max:500'],
            'promo_section_title' => ['nullable', 'string', 'max:150'],
            'promo_cards' => ['nullable', 'array', 'max:3'],
            'promo_cards.*.image' => ['nullable', 'string', 'max:500'],
            'promo_cards.*.title' => ['nullable', 'string', 'max:100'],
            'promo_cards.*.url' => ['nullable', 'url', 'max:500'],
            'image_blocks' => ['required_if:design_mode,image_blocks', 'nullable', 'array', 'max:30'],
            'image_blocks.*.image' => ['required_without:image_blocks.*.columns', 'nullable', 'string', 'max:500'],
            'image_blocks.*.url' => ['nullable', 'url', 'max:500'],
            'image_blocks.*.alt' => ['nullable', 'string', 'max:150'],
            'image_blocks.*.columns' => ['nullable', 'array', 'max:10'],
            'image_blocks.*.columns.*.image' => ['required_with:image_blocks.*.columns.*', 'string', 'max:500'],
            'image_blocks.*.columns.*.url' => ['nullable', 'url', 'max:500'],
            'image_blocks.*.columns.*.alt' => ['nullable', 'string', 'max:150'],
            'image_blocks.*.columns.*.width_pct' => ['nullable', 'numeric', 'min:0.5', 'max:100'],
            'image_blocks.*.columns.*.bg_color' => ['nullable', 'string', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'sender_name' => ['nullable', 'string', 'max:100'],
            'sender_email' => ['nullable', 'email', 'max:100'],
        ];
    }

    private function campaignValidationMessages(): array
    {
        return [
            'title.required' => 'Subjek email wajib diisi.',
            'body.required_unless' => 'Konten email wajib diisi.',
            'custom_html.required_if' => 'Kode HTML email wajib diisi pada mode Custom HTML.',
            'cta_url.url' => 'Format URL Tombol Aksi (CTA) tidak valid.',
            'header_color.regex' => 'Warna header harus menggunakan format hex, contoh #C8102E.',
            'promo_cards.max' => 'Maksimal 3 kartu promo yang dapat ditampilkan.',
            'promo_cards.*.url.url' => 'Format URL pada kartu promo tidak valid.',
            'image_blocks.required_if' => 'Tambahkan minimal 1 potongan gambar pada mode Blok Gambar.',
            'image_blocks.max' => 'Maksimal 30 baris blok gambar yang dapat disusun.',
            'image_blocks.*.image.required_without' => 'Setiap blok gambar wajib memiliki file atau URL gambar.',
            'image_blocks.*.url.url' => 'Format URL tujuan pada blok gambar tidak valid.',
            'image_blocks.*.columns.max' => 'Maksimal 10 kolom gambar dalam 1 baris.',
            'image_blocks.*.columns.*.image.required_with' => 'Setiap kolom gambar wajib memiliki file atau URL gambar.',
            'image_blocks.*.columns.*.url.url' => 'Format URL tujuan pada kolom gambar tidak valid.',
        ];
    }

    private function extractCampaignContentAttributes(Request $request): array
    {
        $rawMode = (string) $request->input('design_mode', 'visual');
        $designMode = in_array($rawMode, ['visual', 'image_blocks', 'custom_html'], true) ? $rawMode : 'visual';
        $headerColor = (string) $request->input('header_color', '#C8102E');
        if (!preg_match('/^#[0-9A-Fa-f]{6}$/', $headerColor)) {
            $headerColor = '#C8102E';
        }

        $promoCards = [];
        foreach ((array) $request->input('promo_cards', []) as $card) {
            if (!is_array($card)) {
                continue;
            }
            $cardTitle = trim((string) ($card['title'] ?? ''));
            $cardImage = trim((string) ($card['image'] ?? ''));
            $cardUrl = trim((string) ($card['url'] ?? ''));
            if ($cardTitle === '' && $cardImage === '') {
                continue;
            }
            $promoCards[] = [
                'image' => $cardImage,
                'title' => $cardTitle,
                'url' => $cardUrl ?: 'https://kencanaindonesia.co.id/produk',
            ];
            if (count($promoCards) >= 3) {
                break;
            }
        }

        $imageBlocks = [];
        foreach ((array) $request->input('image_blocks', []) as $block) {
            if (!is_array($block)) {
                continue;
            }

            if (!empty($block['columns']) && is_array($block['columns'])) {
                $cols = [];
                foreach ($block['columns'] as $col) {
                    if (!is_array($col)) {
                        continue;
                    }
                    $colImg = trim((string) ($col['image'] ?? ''));
                    if ($colImg === '') {
                        continue;
                    }
                    $cols[] = [
                        'image' => $colImg,
                        'url' => trim((string) ($col['url'] ?? '')) ?: null,
                        'alt' => trim((string) ($col['alt'] ?? '')) ?: null,
                        'width_pct' => isset($col['width_pct']) ? (float) $col['width_pct'] : null,
                        'bg_color' => (isset($col['bg_color']) && preg_match('/^#[0-9a-fA-F]{6}$/', (string) $col['bg_color'])) ? strtolower((string) $col['bg_color']) : null,
                    ];
                    if (count($cols) >= 10) {
                        break;
                    }
                }
                if (count($cols) === 1) {
                    $imageBlocks[] = $cols[0];
                } elseif (count($cols) > 1) {
                    $imageBlocks[] = ['columns' => $cols];
                }
            } else {
                $blockImage = trim((string) ($block['image'] ?? ''));
                if ($blockImage === '') {
                    continue;
                }
                $imageBlocks[] = [
                    'image' => $blockImage,
                    'url' => trim((string) ($block['url'] ?? '')) ?: null,
                    'alt' => trim((string) ($block['alt'] ?? '')) ?: null,
                ];
            }

            if (count($imageBlocks) >= 30) {
                break;
            }
        }

        return [
            'title' => trim((string) $request->input('title')),
            'category' => trim((string) $request->input('category')) ?: 'promo',
            'design_mode' => $designMode,
            'header_color' => strtoupper($headerColor),
            'preview_text' => $request->input('preview_text'),
            'hero_image' => trim((string) $request->input('hero_image')) ?: null,
            'body' => $designMode === 'visual' ? (string) ($request->input('body') ?? '') : '',
            'custom_html' => $designMode === 'custom_html' ? (string) $request->input('custom_html') : null,
            'cta_text' => $request->input('cta_text'),
            'cta_url' => $request->input('cta_url'),
            'promo_section_title' => trim((string) $request->input('promo_section_title')) ?: null,
            'promo_cards' => $designMode === 'visual' && count($promoCards) > 0 ? $promoCards : null,
            'image_blocks' => $designMode === 'image_blocks' && count($imageBlocks) > 0 ? $imageBlocks : null,
            'sender_name' => $request->input('sender_name') ?: 'KENCANA Baja Ringan',
            'sender_email' => $request->input('sender_email') ?: 'noreply@kencanaindonesia.co.id',
        ];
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
     * Import newsletter image blocks and auto-detected links from a Figma Frame URL
     */
    public function importFigma(Request $request, FigmaNewsletterImportService $figmaService): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'figma_url' => ['required', 'url', 'max:1000'],
            'single_image' => ['nullable', 'boolean'],
        ], [
            'figma_url.required' => 'Masukkan link Frame Figma terlebih dahulu.',
            'figma_url.url' => 'Format link Figma tidak valid.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        try {
            if (function_exists('set_time_limit')) {
                @set_time_limit(120);
            }
            $singleImage = filter_var($request->input('single_image', false), FILTER_VALIDATE_BOOLEAN);
            $result = $figmaService->importFromUrl((string) $request->input('figma_url'), $singleImage);

            $baseMsg = "Berhasil mengimpor {$result['exported_count']} gambar dari Figma ({$result['frame_name']}).";
            $message = !empty($result['notice']) ? $baseMsg . ' ' . $result['notice'] : $baseMsg;

            return response()->json([
                'status' => 'success',
                'data' => $result,
                'message' => $message,
            ]);
        } catch (Throwable $e) {
            return response()->json([
                'status' => 'error',
                'message' => $e->getMessage(),
            ], 422);
        }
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

