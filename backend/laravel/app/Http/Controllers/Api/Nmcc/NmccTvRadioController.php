<?php

namespace App\Http\Controllers\Api\Nmcc;

use App\Http\Controllers\Controller;
use App\Models\NmccAuditLog;
use App\Models\NmccPeriodLock;
use App\Models\NmccRadioAirProof;
use App\Models\NmccRadioRecord;
use App\Models\NmccTvAirProof;
use App\Models\NmccTvRecord;
use App\Traits\NmccAccessControl;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class NmccTvRadioController extends Controller
{
    use NmccAccessControl;
    // ==========================================
    // TV MONITORING
    // ==========================================

    public function tvIndex(Request $request): JsonResponse
    {
        $branchId = $request->input('branch_id');
        $vendorId = $request->input('vendor_id');
        $status = $request->input('status');
        $coverage = $request->input('coverage');
        $search = $request->input('search');

        $query = NmccTvRecord::with(['branch', 'vendor', 'campaign', 'pic'])
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->when($vendorId, fn($q) => $q->where('vendor_id', $vendorId))
            ->when($status && $status !== 'all', fn($q) => $q->where('status', $status))
            ->when($coverage && $coverage !== 'all', fn($q) => $q->where('station_coverage', $coverage))
            ->when($search, function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('tv_code', 'like', "%{$search}%")
                        ->orWhere('station_name', 'like', "%{$search}%")
                        ->orWhere('program_name', 'like', "%{$search}%");
                });
            })
            ->orderBy('id', 'desc');

        $totalActive = NmccTvRecord::where('status', 'active')->count();
        $totalTargetSpots = (int) NmccTvRecord::where('status', 'active')->sum('target_spots');
        $totalActualSpots = (int) NmccTvRecord::where('status', 'active')->sum('actual_spots');
        $totalCost = (float) NmccTvRecord::where('status', 'active')->sum('contract_cost');

        $data = $query->paginate($request->input('per_page', 15));

        return response()->json([
            'status' => 'success',
            'data'   => $data,
            'summary' => [
                'total_active'       => $totalActive,
                'total_target_spots' => $totalTargetSpots,
                'total_actual_spots' => $totalActualSpots,
                'delivery_rate'      => $totalTargetSpots > 0 ? round(($totalActualSpots / $totalTargetSpots) * 100, 1) : 0,
                'total_cost'         => $totalCost,
            ],
        ]);
    }

    public function tvStore(Request $request): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $validated = $request->validate([
            'branch_id'            => 'nullable|exists:branches,id',
            'is_national'          => 'nullable|boolean',
            'allocation_method'    => 'nullable|string',
            'vendor_id'            => 'nullable|exists:nmcc_vendors,id',
            'campaign_id'          => 'nullable|exists:nmcc_campaigns,id',
            'pic_user_id'          => 'nullable|exists:users,id',
            'station_name'         => 'required|string|max:200',
            'station_coverage'     => 'required|string|in:nasional,regional,lokal',
            'program_name'         => 'nullable|string|max:300',
            'program_slot'         => 'nullable|string|max:100',
            'target_audience'      => 'nullable|string|max:255',
            'ad_duration_seconds'  => 'nullable|string|max:20',
            'start_date'           => 'nullable|date',
            'end_date'             => 'nullable|date|after_or_equal:start_date',
            'target_spots'         => 'required|integer|min:0',
            'actual_spots'         => 'nullable|integer|min:0',
            'rating_value'         => 'nullable|numeric',
            'rating_source'        => 'nullable|string|max:150',
            'contract_cost'        => 'nullable|numeric',
            'material_notes'       => 'nullable|string|max:300',
            'status'               => 'nullable|string|in:active,completed,cancelled,on_hold',
            'notes'                => 'nullable|string',
        ]);

        if (!empty($validated['start_date']) && NmccPeriodLock::isPeriodLocked($validated['start_date'])) {
            return response()->json(['status' => 'error', 'message' => 'Periode tanggal tayang TV ini telah dikunci.'], 422);
        }

        $yearMonth = date('Ym');
        $count = NmccTvRecord::where('tv_code', 'like', "TV-{$yearMonth}-%")->count() + 1;
        $tvCode = sprintf("TV-%s-%04d", $yearMonth, $count);

        $tv = NmccTvRecord::create([
            ...$validated,
            'tv_code'     => $tvCode,
            'is_national' => $validated['is_national'] ?? empty($validated['branch_id']),
            'status'      => $validated['status'] ?? 'active',
            'created_by'  => $request->user()?->id,
            'updated_by'  => $request->user()?->id,
        ]);

        NmccAuditLog::record('create_tv', 'tv', $tv->id, "Record TV {$tvCode} ({$tv->station_name}) dibuat.");

        return response()->json([
            'status'  => 'success',
            'message' => 'Record TV berhasil dibuat.',
            'data'    => $tv->load(['branch', 'vendor', 'campaign']),
        ], 201);
    }

    public function tvShow(int $id): JsonResponse
    {
        $tv = NmccTvRecord::with(['branch', 'vendor', 'campaign', 'pic', 'airProofs.uploader'])->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data'   => $tv,
        ]);
    }

    public function tvUpdate(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $tv = NmccTvRecord::findOrFail($id);

        $validated = $request->validate([
            'branch_id'            => 'nullable|exists:branches,id',
            'is_national'          => 'nullable|boolean',
            'allocation_method'    => 'nullable|string',
            'vendor_id'            => 'nullable|exists:nmcc_vendors,id',
            'campaign_id'          => 'nullable|exists:nmcc_campaigns,id',
            'pic_user_id'          => 'nullable|exists:users,id',
            'station_name'         => 'required|string|max:200',
            'station_coverage'     => 'required|string|in:nasional,regional,lokal',
            'program_name'         => 'nullable|string|max:300',
            'program_slot'         => 'nullable|string|max:100',
            'target_audience'      => 'nullable|string|max:255',
            'ad_duration_seconds'  => 'nullable|string|max:20',
            'start_date'           => 'nullable|date',
            'end_date'             => 'nullable|date',
            'target_spots'         => 'required|integer|min:0',
            'actual_spots'         => 'nullable|integer|min:0',
            'rating_value'         => 'nullable|numeric',
            'rating_source'        => 'nullable|string|max:150',
            'contract_cost'        => 'nullable|numeric',
            'material_notes'       => 'nullable|string|max:300',
            'status'               => 'nullable|string|in:active,completed,cancelled,on_hold',
            'notes'                => 'nullable|string',
        ]);

        $tv->update([
            ...$validated,
            'updated_by' => $request->user()?->id,
        ]);

        NmccAuditLog::record('update_tv', 'tv', $tv->id, "Record TV {$tv->tv_code} diperbarui.");

        return response()->json([
            'status'  => 'success',
            'message' => 'Record TV berhasil diperbarui.',
            'data'    => $tv->load(['branch', 'vendor', 'campaign']),
        ]);
    }

    public function tvDestroy(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request, 'approve')) {
            return $denied;
        }

        $tv = NmccTvRecord::findOrFail($id);
        NmccAuditLog::record('delete_tv', 'tv', $tv->id, "Record TV {$tv->tv_code} dihapus.");
        $tv->airProofs()->delete();
        $tv->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'Record TV berhasil dihapus.',
        ]);
    }

    public function tvUploadProof(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $tv = NmccTvRecord::findOrFail($id);

        $validated = $request->validate([
            'air_date'         => 'required|date',
            'air_time'         => 'nullable|string|max:20',
            'duration_seconds' => 'nullable|integer',
            'file'             => 'nullable|file|max:30720', // max 30MB
            'notes'            => 'nullable|string',
        ]);

        $proofPath = null;
        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $ext = $file->getClientOriginalExtension();
            $safeName = sprintf('%s_proof_%s.%s', $tv->tv_code, Str::random(8), $ext);
            $path = $file->storeAs('nmcc/tv', $safeName, 'public');
            $proofPath = '/storage/' . $path;
        }

        $proof = NmccTvAirProof::create([
            'tv_record_id'     => $tv->id,
            'air_date'         => $validated['air_date'],
            'air_time'         => $validated['air_time'] ?? null,
            'duration_seconds' => $validated['duration_seconds'] ?? null,
            'proof_file'       => $proofPath,
            'notes'            => $validated['notes'] ?? null,
            'uploaded_by'      => $request->user()?->id,
        ]);

        // Auto increment actual_spots on TV record
        $tv->increment('actual_spots');

        return response()->json([
            'status'  => 'success',
            'message' => 'Bukti tayang TV berhasil dicatat.',
            'data'    => $proof->load('uploader'),
        ], 201);
    }

    // ==========================================
    // RADIO MONITORING
    // ==========================================

    public function radioIndex(Request $request): JsonResponse
    {
        $branchId = $request->input('branch_id');
        $vendorId = $request->input('vendor_id');
        $status = $request->input('status');
        $search = $request->input('search');

        $query = NmccRadioRecord::with(['branch', 'vendor', 'campaign', 'pic'])
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->when($vendorId, fn($q) => $q->where('vendor_id', $vendorId))
            ->when($status && $status !== 'all', fn($q) => $q->where('status', $status))
            ->when($search, function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('radio_code', 'like', "%{$search}%")
                        ->orWhere('station_name', 'like', "%{$search}%")
                        ->orWhere('program_name', 'like', "%{$search}%");
                });
            })
            ->orderBy('id', 'desc');

        $totalActive = NmccRadioRecord::where('status', 'active')->count();
        $totalTargetSpots = (int) NmccRadioRecord::where('status', 'active')->sum('target_spots');
        $totalActualSpots = (int) NmccRadioRecord::where('status', 'active')->sum('actual_spots');
        $totalCost = (float) NmccRadioRecord::where('status', 'active')->sum('contract_cost');

        $data = $query->paginate($request->input('per_page', 15));

        return response()->json([
            'status' => 'success',
            'data'   => $data,
            'summary' => [
                'total_active'       => $totalActive,
                'total_target_spots' => $totalTargetSpots,
                'total_actual_spots' => $totalActualSpots,
                'delivery_rate'      => $totalTargetSpots > 0 ? round(($totalActualSpots / $totalTargetSpots) * 100, 1) : 0,
                'total_cost'         => $totalCost,
            ],
        ]);
    }

    public function radioStore(Request $request): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $validated = $request->validate([
            'branch_id'            => 'nullable|exists:branches,id',
            'is_national'          => 'nullable|boolean',
            'allocation_method'    => 'nullable|string',
            'vendor_id'            => 'nullable|exists:nmcc_vendors,id',
            'campaign_id'          => 'nullable|exists:nmcc_campaigns,id',
            'pic_user_id'          => 'nullable|exists:users,id',
            'station_name'         => 'required|string|max:200',
            'station_coverage'     => 'required|string|in:nasional,regional,lokal',
            'city'                 => 'nullable|string|max:120',
            'frequency'            => 'nullable|string|max:20',
            'program_name'         => 'nullable|string|max:300',
            'program_slot'         => 'nullable|string|max:100',
            'ad_duration_seconds'  => 'nullable|string|max:20',
            'spots_per_day'        => 'nullable|integer|min:0',
            'start_date'           => 'nullable|date',
            'end_date'             => 'nullable|date|after_or_equal:start_date',
            'target_spots'         => 'required|integer|min:0',
            'actual_spots'         => 'nullable|integer|min:0',
            'listener_data'        => 'nullable|string|max:255',
            'contract_cost'        => 'nullable|numeric',
            'material_notes'       => 'nullable|string|max:300',
            'status'               => 'nullable|string|in:active,completed,cancelled,on_hold',
            'notes'                => 'nullable|string',
        ]);

        if (!empty($validated['start_date']) && NmccPeriodLock::isPeriodLocked($validated['start_date'])) {
            return response()->json(['status' => 'error', 'message' => 'Periode tanggal siaran Radio ini telah dikunci.'], 422);
        }

        $yearMonth = date('Ym');
        $count = NmccRadioRecord::where('radio_code', 'like', "RAD-{$yearMonth}-%")->count() + 1;
        $radioCode = sprintf("RAD-%s-%04d", $yearMonth, $count);

        $radio = NmccRadioRecord::create([
            ...$validated,
            'radio_code'  => $radioCode,
            'is_national' => $validated['is_national'] ?? empty($validated['branch_id']),
            'status'      => $validated['status'] ?? 'active',
            'created_by'  => $request->user()?->id,
            'updated_by'  => $request->user()?->id,
        ]);

        NmccAuditLog::record('create_radio', 'radio', $radio->id, "Record Radio {$radioCode} ({$radio->station_name}) dibuat.");

        return response()->json([
            'status'  => 'success',
            'message' => 'Record Radio berhasil dibuat.',
            'data'    => $radio->load(['branch', 'vendor', 'campaign']),
        ], 201);
    }

    public function radioShow(int $id): JsonResponse
    {
        $radio = NmccRadioRecord::with(['branch', 'vendor', 'campaign', 'pic', 'airProofs.uploader'])->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data'   => $radio,
        ]);
    }

    public function radioUpdate(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $radio = NmccRadioRecord::findOrFail($id);

        $validated = $request->validate([
            'branch_id'            => 'nullable|exists:branches,id',
            'is_national'          => 'nullable|boolean',
            'allocation_method'    => 'nullable|string',
            'vendor_id'            => 'nullable|exists:nmcc_vendors,id',
            'campaign_id'          => 'nullable|exists:nmcc_campaigns,id',
            'pic_user_id'          => 'nullable|exists:users,id',
            'station_name'         => 'required|string|max:200',
            'station_coverage'     => 'required|string|in:nasional,regional,lokal',
            'city'                 => 'nullable|string|max:120',
            'frequency'            => 'nullable|string|max:20',
            'program_name'         => 'nullable|string|max:300',
            'program_slot'         => 'nullable|string|max:100',
            'ad_duration_seconds'  => 'nullable|string|max:20',
            'spots_per_day'        => 'nullable|integer|min:0',
            'start_date'           => 'nullable|date',
            'end_date'             => 'nullable|date',
            'target_spots'         => 'required|integer|min:0',
            'actual_spots'         => 'nullable|integer|min:0',
            'listener_data'        => 'nullable|string|max:255',
            'contract_cost'        => 'nullable|numeric',
            'material_notes'       => 'nullable|string|max:300',
            'status'               => 'nullable|string|in:active,completed,cancelled,on_hold',
            'notes'                => 'nullable|string',
        ]);

        $radio->update([
            ...$validated,
            'updated_by' => $request->user()?->id,
        ]);

        NmccAuditLog::record('update_radio', 'radio', $radio->id, "Record Radio {$radio->radio_code} diperbarui.");

        return response()->json([
            'status'  => 'success',
            'message' => 'Record Radio berhasil diperbarui.',
            'data'    => $radio->load(['branch', 'vendor', 'campaign']),
        ]);
    }

    public function radioDestroy(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request, 'approve')) {
            return $denied;
        }

        $radio = NmccRadioRecord::findOrFail($id);
        NmccAuditLog::record('delete_radio', 'radio', $radio->id, "Record Radio {$radio->radio_code} dihapus.");
        $radio->airProofs()->delete();
        $radio->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'Record Radio berhasil dihapus.',
        ]);
    }

    public function radioUploadProof(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $radio = NmccRadioRecord::findOrFail($id);

        $validated = $request->validate([
            'air_date'         => 'required|date',
            'air_time'         => 'nullable|string|max:20',
            'duration_seconds' => 'nullable|integer',
            'file'             => 'nullable|file|max:30720', // audio clip / log
            'notes'            => 'nullable|string',
        ]);

        $proofPath = null;
        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $ext = $file->getClientOriginalExtension();
            $safeName = sprintf('%s_proof_%s.%s', $radio->radio_code, Str::random(8), $ext);
            $path = $file->storeAs('nmcc/radio', $safeName, 'public');
            $proofPath = '/storage/' . $path;
        }

        $proof = NmccRadioAirProof::create([
            'radio_record_id'  => $radio->id,
            'air_date'         => $validated['air_date'],
            'air_time'         => $validated['air_time'] ?? null,
            'duration_seconds' => $validated['duration_seconds'] ?? null,
            'proof_file'       => $proofPath,
            'notes'            => $validated['notes'] ?? null,
            'uploaded_by'      => $request->user()?->id,
        ]);

        $radio->increment('actual_spots');

        return response()->json([
            'status'  => 'success',
            'message' => 'Bukti siaran Radio berhasil dicatat.',
            'data'    => $proof->load('uploader'),
        ], 201);
    }
}
