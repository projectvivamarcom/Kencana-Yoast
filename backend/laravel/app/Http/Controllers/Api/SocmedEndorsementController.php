<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Contract;
use App\Models\ContractTemplate;
use App\Models\EndorsementDeliverable;
use App\Models\EndorsementPlan;
use App\Models\ImpactEvaluation;
use App\Models\KolMeeting;
use App\Models\KolProfile;
use App\Models\KolScreening;
use App\Models\PaidPostInsight;
use App\Models\Payment;
use App\Models\PlatformAccount;
use App\Models\SocmedNotification;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class SocmedEndorsementController extends Controller
{
    // 1. MASTER KOL PROFILES

    public function listKols(Request $request): JsonResponse
    {
        $query = KolProfile::with(['account', 'endorsements.account'])->withCount('endorsements');

        if ($request->filled('platform') && $request->platform !== 'all') {
            $query->where('platform', strtolower($request->platform));
        }

        if ($request->filled('category') && $request->category !== 'all') {
            $query->where('category', 'like', "%{$request->category}%");
        }

        if ($request->filled('account_id') && $request->account_id !== 'all') {
            $accId = $request->account_id;
            $query->where(function ($q) use ($accId) {
                $q->where('account_id', $accId)
                  ->orWhereHas('endorsements', function ($eq) use ($accId) {
                      $eq->where('account_id', $accId);
                  });
            });
        }

        if ($request->filled('search')) {
            $s = trim($request->search);
            $query->where(function ($q) use ($s) {
                $q->where('name', 'like', "%{$s}%")
                  ->orWhere('username', 'like', "%{$s}%")
                  ->orWhere('category', 'like', "%{$s}%");
            });
        }

        $perPage = min((int)$request->input('per_page', 15), 100);
        $kols = $query->paginate($perPage);

        $accounts = PlatformAccount::where('is_active', true)
            ->get(['id', 'platform', 'account_name', 'account_handle']);

        return response()->json([
            'status' => 'success',
            'data' => $kols,
            'available_accounts' => $accounts,
        ]);
    }

    public function storeKol(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'username' => ['required', 'string', 'max:255', 'unique:kol_profiles,username'],
            'platform' => ['required', Rule::in(['instagram', 'tiktok', 'youtube'])],
            'account_id' => ['nullable', 'exists:platform_accounts,id'],
            'profile_url' => ['nullable', 'url'],
            'category' => ['nullable', 'string', 'max:255'],
            'contact' => ['nullable', 'string', 'max:255'],
            'payment_account' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
            'rating' => ['nullable', 'numeric', 'min:1', 'max:5'],
        ]);

        $kol = KolProfile::create($validated);

        return response()->json([
            'status' => 'success',
            'message' => 'Profil KOL berhasil ditambahkan.',
            'data' => $kol->load('account'),
        ], 201);
    }

    public function showKol($id): JsonResponse
    {
        $kol = KolProfile::with([
            'account',
            'endorsements.account',
            'endorsements.deliverables',
            'endorsements.postInsights',
            'endorsements.impactEvaluation',
            'screenings',
        ])->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $kol,
        ]);
    }

    public function updateKol(Request $request, $id): JsonResponse
    {
        $kol = KolProfile::findOrFail($id);

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'username' => ['sometimes', 'string', 'max:255', Rule::unique('kol_profiles')->ignore($kol->id)],
            'platform' => ['sometimes', Rule::in(['instagram', 'tiktok', 'youtube'])],
            'account_id' => ['nullable', 'exists:platform_accounts,id'],
            'profile_url' => ['nullable', 'url'],
            'category' => ['nullable', 'string', 'max:255'],
            'contact' => ['nullable', 'string', 'max:255'],
            'payment_account' => ['nullable', 'string'],
            'notes' => ['nullable', 'string'],
            'rating' => ['nullable', 'numeric', 'min:1', 'max:5'],
        ]);

        $kol->update($validated);

        return response()->json([
            'status' => 'success',
            'message' => 'Profil KOL berhasil diperbarui.',
            'data' => $kol->fresh(['account']),
        ]);
    }

    public function deleteKol($id): JsonResponse
    {
        $kol = KolProfile::findOrFail($id);
        if ($kol->endorsements()->exists()) {
            return response()->json([
                'status' => 'error',
                'message' => 'KOL memiliki riwayat endorsement / kontrak, tidak dapat dihapus permanen demi arsip keuangan.',
            ], 422);
        }
        $kol->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Profil KOL berhasil dihapus.',
        ]);
    }

    // 2. ENDORSEMENT PLANS & DELIVERABLES

    public function listPlans(Request $request): JsonResponse
    {
        $query = EndorsementPlan::with(['kol', 'account', 'deliverables', 'screenings', 'impactEvaluation']);

        if ($request->filled('month')) {
            $query->where('month', $request->month);
        }

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('account_id') && $request->account_id !== 'all') {
            $query->where('account_id', $request->account_id);
        }

        if ($request->filled('product_category') && $request->product_category !== 'all') {
            $query->where('product_category', $request->product_category);
        }

        if ($request->filled('search')) {
            $s = trim($request->search);
            $query->whereHas('kol', function ($q) use ($s) {
                $q->where('name', 'like', "%{$s}%")
                  ->orWhere('username', 'like', "%{$s}%");
            })->orWhere('objective', 'like', "%{$s}%");
        }

        $query->latest('id');

        $perPage = min((int)$request->input('per_page', 15), 100);
        $plans = $query->paginate($perPage);

        $accounts = PlatformAccount::where('is_active', true)
            ->get(['id', 'platform', 'account_name', 'account_handle']);

        return response()->json([
            'status' => 'success',
            'data' => $plans,
            'available_accounts' => $accounts,
        ]);
    }

    public function storePlan(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'kol_id' => ['required', 'exists:kol_profiles,id'],
            'account_id' => ['nullable', 'exists:platform_accounts,id'],
            'month' => ['required', 'string', 'max:10'], // YYYY-MM
            'week' => ['required', 'string', 'max:20'],
            'product_category' => ['required', 'string', 'max:255'],
            'kol_category' => ['nullable', 'string', 'max:255'],
            'objective' => ['required', 'string'],
            'compensation_type' => ['required', Rule::in(['uang', 'barter', 'campuran'])],
            'tax_status' => ['required', Rule::in(['include', 'exclude'])],
            'rate' => ['required', 'numeric', 'min:0'],
            'brief' => ['nullable', 'string'],
            'deliverables' => ['required', 'array', 'min:1'],
            'deliverables.*.platform' => ['required', 'string'],
            'deliverables.*.format' => ['required', 'string'],
            'deliverables.*.qty' => ['required', 'integer', 'min:1'],
            'deliverables.*.unit_price' => ['required', 'numeric', 'min:0'],
        ]);

        DB::beginTransaction();
        try {
            $rate = (float)$validated['rate'];
            $pphAmount = round($rate * 0.025, 2); // PPh 2.5%
            $dpp = $validated['tax_status'] === 'include' ? ($rate - $pphAmount) : $rate;
            $netToKol = $validated['tax_status'] === 'include' ? ($rate - $pphAmount) : $rate;

            $plan = EndorsementPlan::create([
                'kol_id' => $validated['kol_id'],
                'account_id' => $validated['account_id'] ?? null,
                'month' => $validated['month'],
                'week' => $validated['week'],
                'product_category' => $validated['product_category'],
                'kol_category' => $validated['kol_category'] ?? null,
                'objective' => $validated['objective'],
                'compensation_type' => $validated['compensation_type'],
                'tax_status' => $validated['tax_status'],
                'rate' => $rate,
                'pph_amount' => $pphAmount,
                'dpp' => $dpp,
                'net_to_kol' => $netToKol,
                'brief' => $validated['brief'] ?? null,
                'status' => 'rencana',
            ]);

            // Save deliverables
            foreach ($validated['deliverables'] as $item) {
                EndorsementDeliverable::create([
                    'endorsement_id' => $plan->id,
                    'platform' => $item['platform'],
                    'format' => $item['format'],
                    'qty' => $item['qty'],
                    'unit_price' => $item['unit_price'],
                ]);
            }

            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => 'Rencana endorsement berhasil dibuat.',
                'data' => $plan->load(['kol', 'account', 'deliverables']),
            ], 201);
        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json([
                'status' => 'error',
                'message' => 'Gagal membuat rencana endorsement: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function showPlan($id): JsonResponse
    {
        $plan = EndorsementPlan::with([
            'kol',
            'account',
            'deliverables',
            'screenings',
            'contracts',
            'payments',
            'postInsights',
            'impactEvaluation',
        ])->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $plan,
        ]);
    }

    public function updatePlan(Request $request, $id): JsonResponse
    {
        $plan = EndorsementPlan::findOrFail($id);

        $validated = $request->validate([
            'kol_id' => ['sometimes', 'exists:kol_profiles,id'],
            'account_id' => ['nullable', 'exists:platform_accounts,id'],
            'month' => ['sometimes', 'string', 'max:10'],
            'week' => ['sometimes', 'string', 'max:20'],
            'product_category' => ['sometimes', 'string', 'max:255'],
            'kol_category' => ['nullable', 'string', 'max:255'],
            'objective' => ['sometimes', 'string'],
            'compensation_type' => ['sometimes', Rule::in(['uang', 'barter', 'campuran'])],
            'tax_status' => ['sometimes', Rule::in(['include', 'exclude'])],
            'rate' => ['sometimes', 'numeric', 'min:0'],
            'brief' => ['nullable', 'string'],
            'status' => ['sometimes', 'string'],
        ]);

        if (isset($validated['rate'])) {
            $rate = (float)$validated['rate'];
            $taxStatus = $validated['tax_status'] ?? $plan->tax_status;
            $validated['pph_amount'] = round($rate * 0.025, 2);
            $validated['dpp'] = $taxStatus === 'include' ? ($rate - $validated['pph_amount']) : $rate;
            $validated['net_to_kol'] = $taxStatus === 'include' ? ($rate - $validated['pph_amount']) : $rate;
        }

        $plan->update($validated);

        return response()->json([
            'status' => 'success',
            'message' => 'Rencana endorsement berhasil diperbarui.',
            'data' => $plan->fresh(['kol', 'account', 'deliverables']),
        ]);
    }

    public function updatePlanStatus(Request $request, $id): JsonResponse
    {
        $plan = EndorsementPlan::findOrFail($id);

        $validated = $request->validate([
            'status' => [
                'required',
                Rule::in(['rencana', 'screening', 'layak', 'mou_sow', 'acc', 'dibayar', 'tayang', 'selesai', 'dibatalkan'])
            ],
        ]);

        $plan->update(['status' => $validated['status']]);

        return response()->json([
            'status' => 'success',
            'message' => "Status rencana endorsement diubah menjadi {$validated['status']}.",
            'data' => $plan,
        ]);
    }

    // 3. SCREENING KOL & SCORING ENGINE

    public function screenKol(Request $request, $id): JsonResponse
    {
        $plan = EndorsementPlan::with('kol')->findOrFail($id);

        $validated = $request->validate([
            'followers' => ['required', 'integer', 'min:1'],
            'avg_views' => ['required', 'integer', 'min:1'],
            'avg_likes' => ['required', 'integer', 'min:0'],
            'avg_comments' => ['required', 'integer', 'min:0'],
            'avg_shares' => ['required', 'integer', 'min:0'],
            'avg_saves' => ['required', 'integer', 'min:0'],
            'audience_json' => ['nullable', 'array'],
            'evidence_files' => ['nullable', 'array'],
            'decision' => ['nullable', Rule::in(['layak', 'pertimbangkan', 'tidak_layak'])],
            'decision_note' => ['nullable', 'string'],
            'data_date' => ['nullable', 'date'],
        ]);

        $followers = (int)$validated['followers'];
        $avgViews = (int)$validated['avg_views'];
        $avgLikes = (int)$validated['avg_likes'];
        $avgComments = (int)$validated['avg_comments'];
        $avgShares = (int)$validated['avg_shares'];
        $avgSaves = (int)$validated['avg_saves'];

        // 1. Engagement Rate (ER)
        $totalEngagements = $avgLikes + $avgComments + $avgShares + $avgSaves;
        $er = $avgViews > 0 ? round(($totalEngagements / $avgViews) * 100, 2) : 0;

        // 2. Estimasi CPE
        $estEngagement = round($avgViews * ($er / 100));
        $rate = (float)$plan->rate;
        $estCpe = $estEngagement > 0 ? round($rate / $estEngagement, 2) : $rate;
        $benchmarkCpe = 3200.00; // Benchmark historis Excel Kencana ~Rp 3.200

        // 3. Scoring Algorithm (0 - 100)
        // A. CPE vs Benchmark (Bobot 40%):
        $cpeScore = 0;
        if ($estCpe <= 1000) $cpeScore = 40;
        elseif ($estCpe <= 2500) $cpeScore = 32;
        elseif ($estCpe <= 3500) $cpeScore = 24;
        elseif ($estCpe <= 5000) $cpeScore = 15;
        else $cpeScore = 5;

        // B. Engagement Rate (Bobot 20%):
        $erScore = 0;
        if ($er >= 8.0) $erScore = 20;
        elseif ($er >= 5.0) $erScore = 16;
        elseif ($er >= 3.0) $erScore = 12;
        elseif ($er >= 1.5) $erScore = 8;
        else $erScore = 3;

        // C. Audience Fit & Reach (Bobot 20%):
        $audScore = ($followers >= 50000 && $avgViews >= 15000) ? 20 : 14;

        // D. Quality & Niche Relevance (Bobot 20%):
        $nicheScore = 16;

        $totalScore = $cpeScore + $erScore + $audScore + $nicheScore;

        // Rekomendasi
        if ($totalScore >= 70) {
            $recommendation = 'layak';
        } elseif ($totalScore >= 50) {
            $recommendation = 'pertimbangkan';
        } else {
            $recommendation = 'tidak_layak';
        }

        $decision = $validated['decision'] ?? $recommendation;

        $screening = KolScreening::create([
            'endorsement_id' => $plan->id,
            'kol_id' => $plan->kol_id,
            'followers' => $followers,
            'avg_views' => $avgViews,
            'avg_likes' => $avgLikes,
            'avg_comments' => $avgComments,
            'avg_shares' => $avgShares,
            'avg_saves' => $avgSaves,
            'er' => $er,
            'audience_json' => $validated['audience_json'] ?? null,
            'est_cpe' => $estCpe,
            'benchmark_cpe' => $benchmarkCpe,
            'score' => $totalScore,
            'recommendation' => $recommendation,
            'decision' => $decision,
            'decision_note' => $validated['decision_note'] ?? null,
            'evidence_files' => $validated['evidence_files'] ?? null,
            'data_date' => $validated['data_date'] ?? now()->toDateString(),
        ]);

        // Update plan status jika dinyatakan layak
        if ($decision === 'layak') {
            $plan->update(['status' => 'layak']);
        }

        return response()->json([
            'status' => 'success',
            'message' => "Hasil screening selesai. Skor: {$totalScore}/100 ({$recommendation}).",
            'data' => $screening,
        ]);
    }

    // 4. SOW & MOU MANAGEMENT

    public function generateContract(Request $request, $id): JsonResponse
    {
        $plan = EndorsementPlan::with(['kol', 'deliverables'])->findOrFail($id);

        $validated = $request->validate([
            'doc_type' => ['required', Rule::in(['MOU', 'SOW'])],
        ]);

        $docType = $validated['doc_type'];
        $currentYear = date('Y');
        $romanMonth = $this->getRomanMonth(date('n'));

        // Generate Nomor Otomatis: e.g. 004/MOU/XI/2026
        $countThisYear = Contract::where('doc_type', $docType)->whereYear('created_at', $currentYear)->count() + 1;
        $docNumber = sprintf("%03d/%s/%s/%s", $countThisYear, $docType, $romanMonth, $currentYear);

        $deliverablesText = $plan->deliverables->map(fn($d) => "{$d->qty}x {$d->format} ({$d->platform})")->implode(', ');

        $bodyJson = [
            'pihak_pertama' => [
                'nama' => 'PT Kencana Maju Bersama',
                'alamat' => 'Surabaya, Jawa Timur',
            ],
            'pihak_kedua' => [
                'nama' => $plan->kol?->name,
                'username' => $plan->kol?->username,
                'kontak' => $plan->kol?->contact,
            ],
            'ruang_lingkup' => $deliverablesText,
            'nilai_kontrak' => $plan->rate,
            'status_pajak' => $plan->tax_status,
            'diterima_kol' => $plan->net_to_kol,
            'klausul' => [
                'Pihak Kedua wajib menyertakan hashtag resmi #KencanaBajaRingan #SNIPastiAman.',
                'Video berdurasi minimal 45 detik dengan visual produk Kencana jelas dan tidak buram.',
                'Revisi maksimal 2 kali sebelum tayang.',
                'Postingan tidak boleh dihapus minimal 6 bulan.',
            ],
        ];

        $contract = Contract::create([
            'endorsement_id' => $plan->id,
            'doc_type' => $docType,
            'doc_number' => $docNumber,
            'version' => 1,
            'body_json' => $bodyJson,
            'status' => 'draft',
            'created_by' => $request->user()?->id,
        ]);

        $plan->update(['status' => 'mou_sow']);

        return response()->json([
            'status' => 'success',
            'message' => "Dokumen {$docType} berhasil dibuat dengan nomor {$docNumber}.",
            'data' => $contract,
        ], 201);
    }

    public function uploadSignedContract(Request $request, $contractId): JsonResponse
    {
        $contract = Contract::with('endorsement')->findOrFail($contractId);

        $request->validate([
            'signed_file' => ['required', 'file', 'mimes:pdf,jpg,png', 'max:20480'],
        ]);

        $path = $request->file('signed_file')->store('contracts_signed', 'public');
        $contract->update([
            'signed_file_path' => '/storage/' . $path,
            'status' => 'ditandatangani',
            'signed_at' => now(),
        ]);

        $contract->endorsement->update(['status' => 'acc']);

        return response()->json([
            'status' => 'success',
            'message' => 'Dokumen bertanda tangan berhasil diunggah. Status diubah menjadi ACC.',
            'data' => $contract,
        ]);
    }

    public function listContracts(Request $request): JsonResponse
    {
        $query = Contract::with(['kol', 'endorsement.kol', 'creator'])->latest('id');

        if ($request->filled('doc_type') && $request->doc_type !== 'all') {
            $query->where('doc_type', strtoupper($request->doc_type));
        }

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('kol_id') && $request->kol_id !== 'all') {
            $query->where(function($q) use ($request) {
                $q->where('kol_id', $request->kol_id)
                  ->orWhereHas('endorsement', fn($sq) => $sq->where('kol_id', $request->kol_id));
            });
        }

        if ($request->filled('search')) {
            $s = trim($request->search);
            $query->where(function($q) use ($s) {
                $q->where('doc_number', 'like', "%{$s}%")
                  ->orWhereHas('kol', fn($sq) => $sq->where('name', 'like', "%{$s}%")->orWhere('username', 'like', "%{$s}%"))
                  ->orWhereHas('endorsement.kol', fn($sq) => $sq->where('name', 'like', "%{$s}%")->orWhere('username', 'like', "%{$s}%"));
            });
        }

        $perPage = min((int)$request->input('per_page', 20), 100);
        $contracts = $query->paginate($perPage);

        return response()->json([
            'status' => 'success',
            'data' => $contracts,
        ]);
    }

    public function showContract($id): JsonResponse
    {
        $contract = Contract::with(['kol', 'endorsement.kol', 'endorsement.deliverables', 'creator'])->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $contract,
        ]);
    }

    public function storeCustomContract(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'doc_type' => ['required', Rule::in(['MOU', 'SOW'])],
            'endorsement_id' => ['nullable', 'exists:endorsement_plans,id'],
            'kol_id' => ['required', 'exists:kol_profiles,id'],
            'doc_number' => ['nullable', 'string', 'max:100'],
            'body_json' => ['required', 'array'],
            'status' => ['nullable', Rule::in(['draft', 'menunggu_ttd', 'ditandatangani', 'dibatalkan'])],
        ]);

        $docType = $validated['doc_type'];
        $currentYear = date('Y');
        $romanMonth = $this->getRomanMonth((int)date('n'));

        // Generate doc_number jika kosong
        if (empty($validated['doc_number'])) {
            $countThisYear = Contract::where('doc_type', $docType)->whereYear('created_at', $currentYear)->count() + 1;
            $docNumber = sprintf("%03d/%s/KMB/%s/%s", $countThisYear, $docType, $romanMonth, $currentYear);
        } else {
            $docNumber = $validated['doc_number'];
        }

        // Pastikan doc_number unik jika sudah ada nomor yang sama
        if (Contract::where('doc_number', $docNumber)->exists()) {
            $countThisYear = Contract::where('doc_type', $docType)->whereYear('created_at', $currentYear)->count() + 1;
            $docNumber = sprintf("%03d/%s/KMB/%s/%s", $countThisYear, $docType, $romanMonth, $currentYear);
            while (Contract::where('doc_number', $docNumber)->exists()) {
                $countThisYear++;
                $docNumber = sprintf("%03d/%s/KMB/%s/%s", $countThisYear, $docType, $romanMonth, $currentYear);
            }
        }

        $contract = Contract::create([
            'endorsement_id' => $validated['endorsement_id'] ?? null,
            'kol_id' => $validated['kol_id'],
            'doc_type' => $docType,
            'doc_number' => $docNumber,
            'version' => 1,
            'body_json' => $validated['body_json'],
            'status' => $validated['status'] ?? 'draft',
            'created_by' => $request->user()?->id,
        ]);

        if (!empty($validated['endorsement_id'])) {
            EndorsementPlan::where('id', $validated['endorsement_id'])->update(['status' => 'mou_sow']);
        }

        return response()->json([
            'status' => 'success',
            'message' => "Dokumen {$docType} berhasil dibuat dengan nomor {$docNumber}.",
            'data' => $contract->load(['kol', 'endorsement.kol']),
        ], 201);
    }

    public function updateContract(Request $request, $id): JsonResponse
    {
        $contract = Contract::findOrFail($id);

        $validated = $request->validate([
            'kol_id' => ['sometimes', 'exists:kol_profiles,id'],
            'doc_number' => ['sometimes', 'string', 'max:100', Rule::unique('contracts')->ignore($contract->id)],
            'body_json' => ['sometimes', 'array'],
            'status' => ['sometimes', Rule::in(['draft', 'menunggu_ttd', 'ditandatangani', 'dibatalkan'])],
            'version' => ['sometimes', 'integer'],
        ]);

        $contract->update($validated);

        if (isset($validated['status']) && $validated['status'] === 'ditandatangani') {
            $contract->update(['signed_at' => now()]);
            if ($contract->endorsement_id) {
                \App\Models\EndorsementPlan::where('id', $contract->endorsement_id)->update(['status' => 'acc']);
            }
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Dokumen berhasil diperbarui.',
            'data' => $contract->fresh(['kol', 'endorsement.kol']),
        ]);
    }

    public function deleteContract($id): JsonResponse
    {
        $contract = Contract::findOrFail($id);
        $contract->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Dokumen berhasil dihapus.',
        ]);
    }

    // 7. KOL MEETING SCHEDULER

    public function listMeetings(Request $request): JsonResponse
    {
        $query = KolMeeting::with(['kol', 'endorsement.kol', 'creator'])->latest('meeting_date');

        if ($request->filled('kol_id') && $request->kol_id !== 'all') {
            $query->where('kol_id', $request->kol_id);
        }

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('platform_type') && $request->platform_type !== 'all') {
            $query->where('platform_type', $request->platform_type);
        }

        if ($request->filled('month')) {
            $query->where('meeting_date', 'like', $request->month . '%');
        }

        if ($request->filled('search')) {
            $s = trim($request->search);
            $query->where(function ($q) use ($s) {
                $q->where('title', 'like', "%{$s}%")
                  ->orWhere('location_or_link', 'like', "%{$s}%")
                  ->orWhere('internal_attendees', 'like', "%{$s}%")
                  ->orWhere('external_attendees', 'like', "%{$s}%")
                  ->orWhereHas('kol', fn($kq) => $kq->where('name', 'like', "%{$s}%")->orWhere('username', 'like', "%{$s}%"));
            });
        }

        $perPage = min((int)$request->input('per_page', 20), 100);
        $meetings = $query->paginate($perPage);

        return response()->json([
            'status' => 'success',
            'data' => $meetings,
        ]);
    }

    public function storeMeeting(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'kol_id' => ['required', 'exists:kol_profiles,id'],
            'endorsement_id' => ['nullable', 'exists:endorsement_plans,id'],
            'title' => ['required', 'string', 'max:255'],
            'meeting_date' => ['required', 'date'],
            'duration_minutes' => ['required', 'integer', 'min:10', 'max:480'],
            'platform_type' => ['required', Rule::in(['online', 'offline'])],
            'location_or_link' => ['nullable', 'string', 'max:1000'],
            'status' => ['nullable', Rule::in(['scheduled', 'completed', 'rescheduled', 'cancelled'])],
            'internal_attendees' => ['nullable', 'string', 'max:1000'],
            'external_attendees' => ['nullable', 'string', 'max:1000'],
            'notes' => ['nullable', 'string'],
            'action_items' => ['nullable', 'string'],
        ]);

        $validated['created_by'] = $request->user()?->id;
        $validated['status'] = $validated['status'] ?? 'scheduled';

        $kol = KolProfile::find($validated['kol_id']);

        // Auto-create Google Calendar event & Google Meet link if configured
        if ($validated['platform_type'] === 'online') {
            $gcal = app(\App\Services\GoogleCalendarService::class)->createMeetingEvent([
                'title' => $validated['title'],
                'scheduled_at' => $validated['meeting_date'],
                'duration_minutes' => $validated['duration_minutes'],
                'description' => trim(implode("\n", array_filter([
                    $kol ? "KOL: {$kol->name} (@{$kol->username})" : null,
                    $validated['notes'] ?? null,
                ]))),
            ]);
            if (!empty($gcal['meet_link']) && empty($validated['location_or_link'])) {
                $validated['location_or_link'] = $gcal['meet_link'];
            }
        }

        $meeting = KolMeeting::create($validated);

        // Buat notifikasi in-app
        SocmedNotification::create([
            'user_id' => $request->user()?->id,
            'title' => 'Jadwal Meeting KOL Baru',
            'message' => "Meeting dengan {$kol?->name} (@{$kol?->username}) dijadwalkan pada " . Carbon::parse($validated['meeting_date'])->format('d M Y H:i') . " WIB.",
            'type' => 'endorsement_meeting',
            'action_url' => '/admin/socmed/endorsements',
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Jadwal meeting dengan selebgram berhasil dibuat.',
            'data' => $meeting->load(['kol', 'endorsement']),
        ], 201);
    }

    public function showMeeting($id): JsonResponse
    {
        $meeting = KolMeeting::with(['kol', 'endorsement', 'creator'])->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $meeting,
        ]);
    }

    public function updateMeeting(Request $request, $id): JsonResponse
    {
        $meeting = KolMeeting::findOrFail($id);

        $validated = $request->validate([
            'kol_id' => ['sometimes', 'exists:kol_profiles,id'],
            'endorsement_id' => ['nullable', 'exists:endorsement_plans,id'],
            'title' => ['sometimes', 'string', 'max:255'],
            'meeting_date' => ['sometimes', 'date'],
            'duration_minutes' => ['sometimes', 'integer', 'min:10', 'max:480'],
            'platform_type' => ['sometimes', Rule::in(['online', 'offline'])],
            'location_or_link' => ['nullable', 'string', 'max:1000'],
            'status' => ['sometimes', Rule::in(['scheduled', 'completed', 'rescheduled', 'cancelled'])],
            'internal_attendees' => ['nullable', 'string', 'max:1000'],
            'external_attendees' => ['nullable', 'string', 'max:1000'],
            'notes' => ['nullable', 'string'],
            'action_items' => ['nullable', 'string'],
        ]);

        $meeting->update($validated);

        return response()->json([
            'status' => 'success',
            'message' => 'Jadwal meeting berhasil diperbarui.',
            'data' => $meeting->fresh(['kol', 'endorsement']),
        ]);
    }

    public function deleteMeeting($id): JsonResponse
    {
        $meeting = KolMeeting::findOrFail($id);
        $meeting->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Jadwal meeting berhasil dihapus.',
        ]);
    }

    // 5. PEMBAYARAN & TERMIN

    public function recordPayment(Request $request, $id): JsonResponse
    {
        $plan = EndorsementPlan::findOrFail($id);

        $validated = $request->validate([
            'amount' => ['required', 'numeric', 'min:1'],
            'payment_term' => ['required', 'string', 'max:50'], // DP, Pelunasan, Full
            'paid_at' => ['required', 'date'],
            'proof_file' => ['nullable', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:10240'],
            'note' => ['nullable', 'string'],
        ]);

        $proofPath = null;
        if ($request->hasFile('proof_file')) {
            $proofPath = '/storage/' . $request->file('proof_file')->store('payment_proofs', 'public');
        }

        $payment = Payment::create([
            'endorsement_id' => $plan->id,
            'amount' => $validated['amount'],
            'payment_term' => $validated['payment_term'],
            'paid_at' => Carbon::parse($validated['paid_at']),
            'proof_path' => $proofPath,
            'status' => 'dibayar',
            'note' => $validated['note'] ?? null,
        ]);

        // Cek apakah sudah lunas
        $totalPaid = $plan->payments()->where('status', 'dibayar')->sum('amount');
        if ($totalPaid >= $plan->net_to_kol) {
            $payment->update(['status' => 'lunas']);
            $plan->update(['status' => 'dibayar']);
        } else {
            $plan->update(['status' => 'dibayar']);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Data pembayaran berhasil disimpan.',
            'data' => $payment,
        ], 201);
    }

    // 6. INSIGHT POSTING PAID & IMPACT EVALUATION

    public function storePostInsight(Request $request, $id): JsonResponse
    {
        $plan = EndorsementPlan::findOrFail($id);

        $validated = $request->validate([
            'platform' => ['required', 'string'],
            'post_url' => ['required', 'url'],
            'posted_at' => ['required', 'date'],
            'views' => ['required', 'integer', 'min:0'],
            'followers_pct' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'non_followers_pct' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'likes' => ['required', 'integer', 'min:0'],
            'comments' => ['required', 'integer', 'min:0'],
            'shares' => ['required', 'integer', 'min:0'],
            'reposts' => ['nullable', 'integer', 'min:0'],
            'saves' => ['required', 'integer', 'min:0'],
            'reach' => ['nullable', 'integer', 'min:0'],
            'notes' => ['nullable', 'string'],
            'evidence_files' => ['nullable', 'array'],
        ]);

        $views = (int)$validated['views'];
        $likes = (int)$validated['likes'];
        $comments = (int)$validated['comments'];
        $shares = (int)$validated['shares'];
        $reposts = (int)($validated['reposts'] ?? 0);
        $saves = (int)$validated['saves'];

        $totalEngagement = $likes + $comments + $shares + $reposts + $saves;
        $rate = (float)$plan->rate;
        $cpe = $totalEngagement > 0 ? round($rate / $totalEngagement, 2) : 0;

        $insight = PaidPostInsight::create([
            'endorsement_id' => $plan->id,
            'platform' => $validated['platform'],
            'post_url' => $validated['post_url'],
            'posted_at' => Carbon::parse($validated['posted_at']),
            'views' => $views,
            'followers_pct' => $validated['followers_pct'] ?? 0,
            'non_followers_pct' => $validated['non_followers_pct'] ?? 0,
            'likes' => $likes,
            'comments' => $comments,
            'shares' => $shares,
            'reposts' => $reposts,
            'saves' => $saves,
            'total_engagement' => $totalEngagement,
            'reach' => $validated['reach'] ?? $views,
            'cpe' => $cpe,
            'notes' => $validated['notes'] ?? null,
            'evidence_files' => $validated['evidence_files'] ?? null,
        ]);

        $plan->update(['status' => 'tayang']);

        return response()->json([
            'status' => 'success',
            'message' => "Data insight tayang berhasil disimpan. Total Engagement: {$totalEngagement}, Aktual CPE: Rp {$cpe}.",
            'data' => $insight,
        ], 201);
    }

    public function storeImpactEvaluation(Request $request, $id): JsonResponse
    {
        $plan = EndorsementPlan::findOrFail($id);

        $validated = $request->validate([
            'followers_before' => ['required', 'integer', 'min:0'],
            'followers_after' => ['required', 'integer', 'min:0'],
            'profile_visit_delta' => ['nullable', 'integer'],
            'other_impact_json' => ['nullable', 'array'],
            'impact_level' => ['required', Rule::in(['tinggi', 'sedang', 'rendah', 'tidak_ada'])],
            'notes' => ['nullable', 'string'],
            'recommendation' => ['required', Rule::in(['kolaborasi_lagi', 'evaluasi_ulang', 'stop'])],
        ]);

        $evaluation = ImpactEvaluation::updateOrCreate(
            ['endorsement_id' => $plan->id],
            $validated
        );

        $plan->update(['status' => 'selesai']);

        return response()->json([
            'status' => 'success',
            'message' => 'Evaluasi impact berhasil disimpan.',
            'data' => $evaluation,
        ]);
    }

    // Helper bulan Romawi
    private function getRomanMonth(int $month): string
    {
        $map = [1 => 'I', 2 => 'II', 3 => 'III', 4 => 'IV', 5 => 'V', 6 => 'VI', 7 => 'VII', 8 => 'VIII', 9 => 'IX', 10 => 'X', 11 => 'XI', 12 => 'XII'];
        return $map[$month] ?? 'I';
    }
}
