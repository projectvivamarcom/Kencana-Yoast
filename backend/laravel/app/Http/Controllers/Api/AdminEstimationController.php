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
        $query = EstimationHistory::with(['user:id,name,username,email,phone,avatar']);

        // Search query
        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('notes', 'like', "%{$search}%")
                  ->orWhere('calculation_type', 'like', "%{$search}%")
                  ->orWhereHas('user', function ($uq) use ($search) {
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

        // Stats summary for admin dashboard header
        $stats = [
            'total' => EstimationHistory::count(),
            'rangkaAtap' => EstimationHistory::where('calculation_type', 'rangkaAtap')->count(),
            'kebutuhanAtap' => EstimationHistory::where('calculation_type', 'kebutuhanAtap')->count(),
            'paraPara' => EstimationHistory::where('calculation_type', 'paraPara')->count(),
            'furing' => EstimationHistory::where('calculation_type', 'furing')->count(),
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
        $estimation = EstimationHistory::with(['user:id,name,username,email,phone,avatar'])->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $estimation,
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
