<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EstimationHistory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminEstimationController extends Controller
{
    /**
     * Display a paginated listing of estimations / quotation leads.
     */
    public function index(Request $request): JsonResponse
    {
        $query = EstimationHistory::with([
            'user:id,name,username,email,phone,avatar',
            'contactedByUser:id,name,username'
        ]);

        // Search query (search across name, phone, email, title, notes, and ticket ID)
        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('notes', 'like', "%{$search}%")
                  ->orWhere('calculation_type', 'like', "%{$search}%")
                  ->orWhere('contact_status', 'like', "%{$search}%");

                // Search by Ticket Code (e.g. EST-00024 or 24)
                if (preg_match('/(?:EST-)?(\d+)/i', $search, $matches)) {
                    $q->orWhere('id', (int) $matches[1]);
                }

                $q->orWhereHas('user', function ($uq) use ($search) {
                    $uq->where('name', 'like', "%{$search}%")
                       ->orWhere('username', 'like', "%{$search}%")
                       ->orWhere('email', 'like', "%{$search}%")
                       ->orWhere('phone', 'like', "%{$search}%");
                });
            });
        }

        // Filter by calculation type
        if ($type = $request->input('calculation_type')) {
            if ($type !== 'all') {
                $query->where('calculation_type', $type);
            }
        }

        // Filter by contact status
        if ($contactStatus = $request->input('contact_status')) {
            if ($contactStatus !== 'all') {
                if ($contactStatus === 'pending') {
                    $query->where(function ($q) {
                        $q->where('contact_status', 'pending')
                          ->orWhereNull('contact_status');
                    });
                } else {
                    $query->where('contact_status', $contactStatus);
                }
            }
        }

        // Filter by source (e.g. Website, Billboard, Instagram, TikTok, etc.)
        if ($source = $request->input('source')) {
            if ($source !== 'all') {
                $query->where(function ($q) use ($source) {
                    $q->where('inputs->source', 'like', "%{$source}%")
                      ->orWhere('notes', 'like', "%{$source}%");
                });
            }
        }

        // Filter by Date (Presets or custom Date Range)
        $preset = $request->input('date_preset');
        if ($preset === 'today') {
            $query->whereDate('created_at', now()->toDateString());
        } elseif ($preset === 'yesterday') {
            $query->whereDate('created_at', now()->subDay()->toDateString());
        } elseif ($preset === 'this_week') {
            $query->whereBetween('created_at', [now()->startOfWeek(), now()->endOfWeek()]);
        } elseif ($preset === 'this_month') {
            $query->whereBetween('created_at', [now()->startOfMonth(), now()->endOfMonth()]);
        } elseif ($preset === 'last_30_days') {
            $query->whereDate('created_at', '>=', now()->subDays(30)->toDateString());
        } else {
            if ($dateFrom = $request->input('date_from')) {
                $query->whereDate('created_at', '>=', $dateFrom);
            }
            if ($dateTo = $request->input('date_to')) {
                $query->whereDate('created_at', '<=', $dateTo);
            }
        }

        $perPage = (int) $request->input('per_page', 15);
        $estimations = $query->latest()->paginate($perPage);

        // Sources count breakdown for the filter dropdown
        $referralSources = [
            'Website',
            'Billboard',
            'Instagram',
            'TikTok',
            'Pameran Konstruksi',
            'Rekomendasi Kontraktor / Tukang',
            'Televisi / Radio'
        ];

        $sourceCounts = [];
        foreach ($referralSources as $src) {
            $sourceCounts[$src] = EstimationHistory::where(function ($q) use ($src) {
                $q->where('inputs->source', 'like', "%{$src}%")
                  ->orWhere('notes', 'like', "%{$src}%");
            })->count();
        }

        // Stats summary for admin dashboard header and filter labels
        $stats = [
            'total' => EstimationHistory::count(),
            'rangkaAtap' => EstimationHistory::where('calculation_type', 'rangkaAtap')->count(),
            'kebutuhanAtap' => EstimationHistory::where('calculation_type', 'kebutuhanAtap')->count(),
            'paraPara' => EstimationHistory::where('calculation_type', 'paraPara')->count(),
            'furing' => EstimationHistory::where('calculation_type', 'furing')->count(),
            'inbound_cs' => EstimationHistory::where('contact_status', 'inbound_cs')->count(),
            'completed' => EstimationHistory::where('contact_status', 'completed')->count(),
            'escalated' => EstimationHistory::where('contact_status', 'escalated')->count(),
            'follow_up' => EstimationHistory::where('contact_status', 'follow_up')->count(),
            'pending' => EstimationHistory::where(function ($q) {
                $q->where('contact_status', 'pending')
                  ->orWhereNull('contact_status');
            })->count(),
            'sources' => $sourceCounts,
        ];

        return response()->json([
            'status' => 'success',
            'data' => $estimations->items(),
            'pagination' => [
                'current_page' => $estimations->currentPage(),
                'last_page' => $estimations->lastPage(),
                'per_page' => $estimations->perPage(),
                'total' => $estimations->total(),
            ],
            'stats' => $stats,
        ]);
    }

    /**
     * Display the specified estimation record.
     */
    public function show(int $id): JsonResponse
    {
        $estimation = EstimationHistory::with([
            'user:id,name,username,email,phone,avatar',
            'contactedByUser:id,name,username'
        ])->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $estimation,
        ]);
    }

    /**
     * Update contact/follow-up status of an estimation lead.
     */
    public function updateContactStatus(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'status' => 'required|in:inbound_cs,completed,escalated,follow_up,pending',
            'admin_notes' => 'nullable|string|max:1000',
        ]);

        $estimation = EstimationHistory::findOrFail($id);
        $status = $request->input('status');

        $statusLabels = [
            'inbound_cs' => 'Dialihkan ke CS Halo KENCANA',
            'completed' => 'Selesai Ditangani CS',
            'escalated' => 'Eskalasi ke Sales / Cabang',
            'follow_up' => 'Perlu Follow-up Tambahan',
            'pending' => 'Belum Dihubungi',
        ];
        $label = $statusLabels[$status] ?? $status;

        $estimation->contact_status = $status;
        if (in_array($status, ['inbound_cs', 'completed', 'escalated', 'follow_up'])) {
            $estimation->contacted_at = now();
            $estimation->contacted_by = $request->user()?->id;
        } else {
            $estimation->contacted_at = null;
            $estimation->contacted_by = null;
        }

        if ($request->has('admin_notes')) {
            $estimation->admin_notes = $request->input('admin_notes');
        }

        $estimation->save();

        $estimation->load([
            'user:id,name,username,email,phone,avatar',
            'contactedByUser:id,name,username'
        ]);

        return response()->json([
            'status' => 'success',
            'message' => "Status penawaran berhasil diubah menjadi: {$label}.",
            'data' => $estimation,
        ]);
    }

    /**
     * Bulk delete estimation records.
     */
    public function bulkDelete(Request $request): JsonResponse
    {
        $request->validate([
            'ids' => 'required|array|min:1',
            'ids.*' => 'integer|exists:estimation_histories,id',
        ]);

        $count = EstimationHistory::whereIn('id', $request->input('ids'))->delete();

        return response()->json([
            'status' => 'success',
            'message' => "Sebanyak {$count} data penawaran estimasi berhasil dihapus.",
        ]);
    }

    /**
     * Bulk update contact status.
     */
    public function bulkContactStatus(Request $request): JsonResponse
    {
        $request->validate([
            'ids' => 'required|array|min:1',
            'ids.*' => 'integer|exists:estimation_histories,id',
            'status' => 'required|in:inbound_cs,completed,escalated,follow_up,pending',
        ]);

        $status = $request->input('status');
        $statusLabels = [
            'inbound_cs' => 'Dialihkan ke CS Halo KENCANA',
            'completed' => 'Selesai Ditangani CS',
            'escalated' => 'Eskalasi ke Sales / Cabang',
            'follow_up' => 'Perlu Follow-up Tambahan',
            'pending' => 'Belum Dihubungi',
        ];
        $label = $statusLabels[$status] ?? $status;

        $updateData = [
            'contact_status' => $status,
            'contacted_at' => in_array($status, ['inbound_cs', 'completed', 'escalated', 'follow_up']) ? now() : null,
            'contacted_by' => in_array($status, ['inbound_cs', 'completed', 'escalated', 'follow_up']) ? $request->user()?->id : null,
        ];

        $count = EstimationHistory::whereIn('id', $request->input('ids'))->update($updateData);

        return response()->json([
            'status' => 'success',
            'message' => "Sebanyak {$count} data penawaran berhasil diubah menjadi: {$label}.",
        ]);
    }

    /**
     * Remove the specified estimation record from storage.
     */
    public function destroy(int $id): JsonResponse
    {
        $estimation = EstimationHistory::findOrFail($id);
        $estimation->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Data estimasi / penawaran berhasil dihapus.',
        ]);
    }
}
