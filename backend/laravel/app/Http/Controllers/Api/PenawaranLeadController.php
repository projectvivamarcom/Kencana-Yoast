<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PenawaranLead;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Mengelola penyimpanan lead publik dari /penawaran serta tindak lanjut admin telemarketing.
 */
class PenawaranLeadController extends Controller
{
    public const STATUSES = ['Baru', 'Follow Up', 'Order', 'Dibatalkan'];

    /**
     * Menyimpan pengiriman formulir penawaran publik.
     */
    public function storePublic(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'phone' => ['required', 'string', 'min:6', 'max:40'],
            'email' => ['required', 'email', 'max:150'],
            'city' => ['nullable', 'string', 'max:120'],
            'product' => ['nullable', 'string', 'max:120'],
            'custom_product' => ['nullable', 'string', 'max:180'],
            'agreed_privacy' => ['required', 'accepted'],
            'source_path' => ['nullable', 'string', 'max:120'],
            'utm_source' => ['nullable', 'string', 'max:120'],
            'utm_medium' => ['nullable', 'string', 'max:120'],
            'utm_campaign' => ['nullable', 'string', 'max:120'],
        ]);

        $customProduct = isset($validated['custom_product']) ? trim($validated['custom_product']) : null;
        $product = isset($validated['product']) ? trim($validated['product']) : null;

        if ($product === 'Lainnya' && $customProduct !== null && $customProduct !== '') {
            $product = 'Lainnya: ' . $customProduct;
        }

        $lead = PenawaranLead::create([
            'name' => trim($validated['name']),
            'phone' => trim($validated['phone']),
            'email' => trim($validated['email']),
            'city' => isset($validated['city']) && trim($validated['city']) !== '' ? trim($validated['city']) : null,
            'product' => $product !== '' ? $product : null,
            'custom_product' => $customProduct !== '' ? $customProduct : null,
            'status' => 'Baru',
            'source_path' => $validated['source_path'] ?? '/penawaran',
            'utm_source' => $validated['utm_source'] ?? null,
            'utm_medium' => $validated['utm_medium'] ?? null,
            'utm_campaign' => $validated['utm_campaign'] ?? null,
            'ip_address' => $request->ip(),
            'user_agent' => substr((string) $request->userAgent(), 0, 500),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Permintaan penawaran berhasil disimpan.',
            'data' => [
                'id' => $lead->id,
                'status' => $lead->status,
            ],
        ], 201);
    }

    /**
     * Mengambil daftar lead penawaran untuk dashboard telemarketing.
     */
    public function index(Request $request): JsonResponse
    {
        $query = PenawaranLead::query();

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('city', 'like', "%{$search}%")
                    ->orWhere('product', 'like', "%{$search}%")
                    ->orWhere('pic_name', 'like', "%{$search}%")
                    ->orWhere('notes', 'like', "%{$search}%");
            });
        }

        if ($status = trim((string) $request->query('status', ''))) {
            $query->where('status', $status);
        }

        if ($product = trim((string) $request->query('product', ''))) {
            $query->where('product', 'like', "%{$product}%");
        }

        $leads = $query->orderByDesc('created_at')->limit(500)->get();

        $summary = [
            'total' => PenawaranLead::count(),
            'baru' => PenawaranLead::where('status', 'Baru')->count(),
            'follow_up' => PenawaranLead::where('status', 'Follow Up')->count(),
            'order' => PenawaranLead::where('status', 'Order')->count(),
            'dibatalkan' => PenawaranLead::where('status', 'Dibatalkan')->count(),
        ];

        return response()->json([
            'success' => true,
            'data' => $leads,
            'summary' => $summary,
        ]);
    }

    /**
     * Memperbarui status, PIC, catatan, dan jadwal follow-up lead.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $lead = PenawaranLead::findOrFail($id);

        $validated = $request->validate([
            'status' => ['sometimes', 'required', 'in:' . implode(',', self::STATUSES)],
            'pic_name' => ['nullable', 'string', 'max:120'],
            'notes' => ['nullable', 'string', 'max:2000'],
            'last_follow_up_at' => ['nullable', 'date'],
            'next_follow_up_at' => ['nullable', 'date'],
        ]);

        $nextStatus = $validated['status'] ?? $lead->status;
        $lastFu = $validated['last_follow_up_at'] ?? ($lead->last_follow_up_at ? $lead->last_follow_up_at->format('Y-m-d') : null);
        $nextFu = $validated['next_follow_up_at'] ?? ($lead->next_follow_up_at ? $lead->next_follow_up_at->format('Y-m-d') : null);

        if ($nextStatus === 'Follow Up' && $lastFu && empty($validated['next_follow_up_at'])) {
            $nextFu = Carbon::parse($lastFu)->addMonthsNoOverflow(3)->format('Y-m-d');
        } elseif ($nextStatus !== 'Follow Up' && !array_key_exists('next_follow_up_at', $validated)) {
            $nextFu = null;
        }

        $lead->update([
            'status' => $nextStatus,
            'pic_name' => array_key_exists('pic_name', $validated) ? $validated['pic_name'] : $lead->pic_name,
            'notes' => array_key_exists('notes', $validated) ? $validated['notes'] : $lead->notes,
            'last_follow_up_at' => $lastFu,
            'next_follow_up_at' => $nextFu,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Data lead berhasil diperbarui.',
            'data' => $lead->fresh(),
        ]);
    }

    /**
     * Menghapus lead penawaran.
     */
    public function destroy(int $id): JsonResponse
    {
        $lead = PenawaranLead::findOrFail($id);
        $lead->delete();

        return response()->json([
            'success' => true,
            'message' => 'Data lead berhasil dihapus.',
        ]);
    }
}
