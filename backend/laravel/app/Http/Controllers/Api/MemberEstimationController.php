<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EstimationHistory;
use App\Models\Subscriber;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;

class MemberEstimationController extends Controller
{
    /**
     * List member's saved estimation history.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $estimations = EstimationHistory::where('user_id', $user->id)
            ->latest()
            ->paginate($request->input('per_page', 20));

        return response()->json([
            'status' => 'success',
            'data' => $estimations->items(),
            'pagination' => [
                'current_page' => $estimations->currentPage(),
                'last_page' => $estimations->lastPage(),
                'per_page' => $estimations->perPage(),
                'total' => $estimations->total(),
            ],
        ]);
    }

    /**
     * Save an estimation calculation to member's account.
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'calculation_type' => ['required', 'string', 'in:rangkaAtap,kebutuhanAtap,paraPara,furing'],
            'title' => ['nullable', 'string', 'max:255'],
            'inputs' => ['required', 'array'],
            'results' => ['required', 'array'],
            'total_cost' => ['nullable', 'numeric'],
            'notes' => ['nullable', 'string'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();

        // Generate intelligent default title if not provided
        $title = $validated['title'] ?? null;
        if (empty($title)) {
            $typeNames = [
                'rangkaAtap' => 'Estimasi Rangka Atap',
                'kebutuhanAtap' => 'Estimasi Penutup Atap',
                'paraPara' => 'Estimasi Plafon Para-Para',
                'furing' => 'Estimasi Rangka Plafon Furing',
            ];
            $typeLabel = $typeNames[$validated['calculation_type']] ?? 'Kalkulasi Estimasi';
            $p = $validated['inputs']['panjang'] ?? $validated['inputs']['panjangBangunan'] ?? '';
            $l = $validated['inputs']['lebar'] ?? $validated['inputs']['lebarBangunan'] ?? '';
            $dim = ($p && $l) ? " ({$p}m × {$l}m)" : '';
            $title = "{$typeLabel}{$dim} - " . now()->format('d M Y H:i');
        }

        $estimation = EstimationHistory::create([
            'user_id' => $request->user()->id,
            'calculation_type' => $validated['calculation_type'],
            'title' => $title,
            'inputs' => $validated['inputs'],
            'results' => $validated['results'],
            'total_cost' => $validated['total_cost'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'contact_status' => 'inbound_cs',
            'contacted_at' => now(),
        ]);

        // Auto-sync email into newsletter subscribers if user has valid email
        if (!empty($request->user()->email)) {
            try {
                Subscriber::firstOrCreate(
                    ['email' => $request->user()->email],
                    [
                        'status' => 'subscribed',
                        'source_url' => '/kalkulator-kencana',
                        'ip_address' => $request->ip(),
                        'user_agent' => $request->userAgent(),
                    ]
                );
            } catch (\Throwable $e) {
                Log::warning("Gagal auto-subscribe kalkulator lead: " . $e->getMessage());
            }
        }

        // Auto-sync into CRM Leads with source 'Kalkulator Website'
        try {
            $inputs = $validated['inputs'] ?? [];
            $clientName = trim((string) ($inputs['client_name'] ?? $request->user()->name ?? ''));
            $clientPhone = trim((string) ($inputs['client_phone'] ?? $request->user()->phone ?? ''));
            if ($clientName !== '' && $clientPhone !== '') {
                $phoneNorm = preg_replace('/\D+/', '', $clientPhone) ?: $clientPhone;
                $existingLead = DB::table('crm_leads')->where('phone_normalized', $phoneNorm)->first();
                if (!$existingLead) {
                    $sourceName = 'Kalkulator Website';
                    $source = DB::table('crm_sources')->where('name', $sourceName)->first();
                    $sourceId = $source ? (int) $source->id : (int) DB::table('crm_sources')->insertGetId([
                        'name' => $sourceName,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                    $leadCode = 'LEAD-' . str_pad((string) ((DB::table('crm_leads')->max('id') ?? 0) + 1), 6, '0', STR_PAD_LEFT);
                    DB::table('crm_leads')->insert([
                        'lead_code' => $leadCode,
                        'name' => mb_substr($clientName, 0, 150),
                        'phone_raw' => mb_substr($clientPhone, 0, 50),
                        'phone_normalized' => $phoneNorm,
                        'location' => null,
                        'source_id' => $sourceId,
                        'pic_id' => null,
                        'status' => 'Follow Up',
                        'needs_completion' => false,
                        'is_finished' => false,
                        'is_invalid' => false,
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }
        } catch (\Throwable $e) {
            Log::warning("Gagal auto-sync kalkulator ke CRM leads: " . $e->getMessage());
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Hasil estimasi berhasil disimpan ke akun Kencana Anda.',
            'data' => $estimation,
        ], 201);
    }

    /**
     * Show single estimation record.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $estimation = EstimationHistory::where('user_id', $request->user()->id)
            ->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $estimation,
        ]);
    }

    /**
     * Delete an estimation record.
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $estimation = EstimationHistory::where('user_id', $request->user()->id)
            ->findOrFail($id);

        $estimation->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Riwayat estimasi berhasil dihapus.',
        ]);
    }

    /**
     * Mark an estimation consultation as completed by the member.
     */
    public function markCompleted(Request $request, int $id): JsonResponse
    {
        $estimation = EstimationHistory::where('user_id', $request->user()->id)
            ->findOrFail($id);

        $estimation->update([
            'contact_status' => 'completed',
            'contacted_at' => now(),
            'admin_notes' => trim(($estimation->admin_notes ? $estimation->admin_notes . " | " : '') . 'Dikonfirmasi selesai oleh member pada ' . now()->format('d M Y H:i')),
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Konsultasi berhasil ditandai selesai.',
            'data' => $estimation->fresh(),
        ]);
    }
}
