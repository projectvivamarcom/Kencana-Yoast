<?php

namespace App\Http\Controllers\Api\Nmcc;

use App\Http\Controllers\Controller;
use App\Models\NmccAuditLog;
use App\Models\NmccBudgetPlan;
use App\Models\NmccContract;
use App\Models\NmccContractDocument;
use App\Models\NmccPeriodLock;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class NmccBudgetContractController extends Controller
{
    // ==========================================
    // BUDGET MANAGEMENT (BRD v1.2 Section 4.5)
    // ==========================================

    public function budgetOverview(Request $request): JsonResponse
    {
        $year = (int) ($request->input('year') ?: date('Y'));
        $branchId = $request->input('branch_id');
        $mediaType = $request->input('media_type');

        $plansQuery = NmccBudgetPlan::with(['branch', 'campaign'])
            ->where('year', $year)
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->when($mediaType && $mediaType !== 'all', fn($q) => $q->where('media_type', $mediaType));

        $plans = $plansQuery->get();

        $totalApproved = (float) $plans->sum('budget_approved');
        $totalCommitted = (float) $plans->sum('budget_committed');
        $totalActual = (float) $plans->sum('budget_actual');

        // BRD v1.2 Formulas:
        // Remaining = Approved - (Committed + Actual)
        $totalRemaining = max(0, $totalApproved - ($totalCommitted + $totalActual));
        // Budget Utilization = (Actual / Approved) * 100%
        $budgetUtilization = $totalApproved > 0 ? round(($totalActual / $totalApproved) * 100, 2) : 0.0;
        // Commitment Rate = ((Committed + Actual) / Approved) * 100%
        $commitmentRate = $totalApproved > 0 ? round((($totalCommitted + $totalActual) / $totalApproved) * 100, 2) : 0.0;
        // Budget Variance = Approved - Actual
        $budgetVariance = $totalApproved - $totalActual;
        // Early Warning (> 90% Commitment Rate)
        $isCommitmentRateWarning = $commitmentRate >= 90.0;

        // Breakdown per media type
        $mediaTypes = ['ooh', 'tv', 'radio', 'portal', 'pnt', 'pr', 'hijacking'];
        $mediaBreakdown = [];
        foreach ($mediaTypes as $type) {
            $typePlans = $plans->where('media_type', $type);
            $app = (float) $typePlans->sum('budget_approved');
            $com = (float) $typePlans->sum('budget_committed');
            $act = (float) $typePlans->sum('budget_actual');
            $rem = max(0, $app - ($com + $act));
            $mediaBreakdown[] = [
                'media_type'              => $type,
                'budget_approved'         => $app,
                'budget_committed'        => $com,
                'budget_actual'           => $act,
                'remaining'               => $rem,
                'budget_utilization'      => $app > 0 ? round(($act / $app) * 100, 1) : 0,
                'commitment_rate'         => $app > 0 ? round((($com + $act) / $app) * 100, 1) : 0,
                'budget_variance'         => $app - $act,
                'is_warning'              => ($app > 0 && (($com + $act) / $app) >= 0.9),
            ];
        }

        // Active period locks for this year
        $periodLocks = NmccPeriodLock::where('year', $year)->orderBy('month')->get();

        return response()->json([
            'status' => 'success',
            'data'   => [
                'year'                       => $year,
                'total_approved'             => $totalApproved,
                'total_committed'            => $totalCommitted,
                'total_actual'               => $totalActual,
                'total_remaining'            => $totalRemaining,
                'budget_utilization'         => $budgetUtilization,
                'commitment_rate'            => $commitmentRate,
                'budget_variance'            => $budgetVariance,
                'is_commitment_rate_warning' => $isCommitmentRateWarning,
                'plans'                      => $plans,
                'media_breakdown'            => $mediaBreakdown,
                'period_locks'               => $periodLocks,
            ],
        ]);
    }

    public function storeBudgetPlan(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'year'             => 'required|integer|min:2020|max:2035',
            'media_type'       => 'required|string|in:ooh,tv,radio,portal,pnt,pr,hijacking',
            'branch_id'        => 'nullable|exists:branches,id',
            'campaign_id'      => 'nullable|exists:nmcc_campaigns,id',
            'budget_approved'  => 'required|numeric|min:0',
            'budget_committed' => 'nullable|numeric|min:0',
            'budget_actual'    => 'nullable|numeric|min:0',
            'notes'            => 'nullable|string',
        ]);

        $plan = NmccBudgetPlan::updateOrCreate(
            [
                'year'        => $validated['year'],
                'media_type'  => $validated['media_type'],
                'branch_id'   => $validated['branch_id'] ?? null,
                'campaign_id' => $validated['campaign_id'] ?? null,
            ],
            [
                'budget_approved'  => $validated['budget_approved'],
                'budget_committed' => $validated['budget_committed'] ?? 0,
                'budget_actual'    => $validated['budget_actual'] ?? 0,
                'notes'            => $validated['notes'] ?? null,
                'created_by'       => $request->user()?->id,
                'updated_by'       => $request->user()?->id,
            ]
        );

        NmccAuditLog::record(
            'save_budget_plan',
            'budget',
            $plan->id,
            "Alokasi budget {$validated['media_type']} tahun {$validated['year']} disimpan: Approved Rp " . number_format($validated['budget_approved'], 0, ',', '.')
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Alokasi budget NMCC berhasil disimpan.',
            'data'    => $plan->load(['branch', 'campaign']),
        ]);
    }

    // ==========================================
    // PERIOD LOCKING (BRD v1.2 Section 4.5.3)
    // ==========================================

    public function getPeriodLocks(Request $request): JsonResponse
    {
        $year = (int) ($request->input('year') ?: date('Y'));
        $locks = NmccPeriodLock::with(['lockedByUser', 'unlockedByUser'])
            ->where('year', $year)
            ->orderBy('month')
            ->get();

        return response()->json([
            'status' => 'success',
            'data'   => $locks,
        ]);
    }

    public function lockPeriod(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user || (!$user->hasRole('super_admin') && !$user->hasRole('admin') && !$user->hasRole('marketing') && !$user->hasRole('budget_admin'))) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Hanya Manager Marketing atau Super Admin yang berwenang mengunci periode rekonsiliasi.',
            ], 403);
        }

        $validated = $request->validate([
            'year'  => 'required|integer|min:2020|max:2035',
            'month' => 'required|integer|between:1,12',
            'notes' => 'nullable|string',
        ]);

        $periodStr = sprintf('%04d-%02d', $validated['year'], $validated['month']);

        $lock = NmccPeriodLock::updateOrCreate(
            ['period' => $periodStr],
            [
                'year'          => $validated['year'],
                'month'         => $validated['month'],
                'is_locked'     => true,
                'locked_at'     => now(),
                'locked_by'     => $user->id,
                'unlock_reason' => null,
            ]
        );

        // Mark associated budget records as reconciled
        NmccBudgetPlan::where('year', $validated['year'])->update([
            'is_reconciled' => true,
            'reconciled_at' => now(),
        ]);

        NmccAuditLog::record(
            'lock_period',
            'budget',
            $lock->id,
            "Periode rekonsiliasi Finance {$periodStr} dikunci oleh {$user->name}. Catatan: " . ($validated['notes'] ?? 'Tanpa catatan.')
        );

        return response()->json([
            'status'  => 'success',
            'message' => "Periode {$periodStr} berhasil dikunci setelah rekonsiliasi Finance.",
            'data'    => $lock->load(['lockedByUser']),
        ]);
    }

    public function unlockPeriod(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user || (!$user->hasRole('super_admin') && !$user->hasRole('admin') && !$user->hasRole('marketing') && !$user->hasRole('budget_admin'))) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Hanya Manager Marketing atau Super Admin yang berwenang membuka kunci periode.',
            ], 403);
        }

        $validated = $request->validate([
            'year'   => 'required|integer|min:2020|max:2035',
            'month'  => 'required|integer|between:1,12',
            'reason' => 'required|string|min:5|max:500',
        ]);

        $periodStr = sprintf('%04d-%02d', $validated['year'], $validated['month']);

        $lock = NmccPeriodLock::where('period', $periodStr)->first();
        if (!$lock) {
            return response()->json([
                'status'  => 'error',
                'message' => "Periode {$periodStr} belum pernah dikunci.",
            ], 404);
        }

        $lock->update([
            'is_locked'     => false,
            'unlocked_at'   => now(),
            'unlocked_by'   => $user->id,
            'unlock_reason' => $validated['reason'],
        ]);

        NmccAuditLog::record(
            'unlock_period',
            'budget',
            $lock->id,
            "KUNCI PERIODE {$periodStr} DIBUKA oleh {$user->name}. Alasan: {$validated['reason']}"
        );

        return response()->json([
            'status'  => 'success',
            'message' => "Kunci periode {$periodStr} berhasil dibuka dengan catatan audit trail.",
            'data'    => $lock->load(['unlockedByUser']),
        ]);
    }

    // ==========================================
    // CONTRACTS MANAGEMENT
    // ==========================================

    public function contractIndex(Request $request): JsonResponse
    {
        $branchId = $request->input('branch_id');
        $vendorId = $request->input('vendor_id');
        $mediaType = $request->input('media_type');
        $status = $request->input('status');
        $search = $request->input('search');

        $query = NmccContract::with(['branch', 'vendor', 'campaign', 'pic'])
            ->when($branchId, fn($q) => $q->where('branch_id', $branchId))
            ->when($vendorId, fn($q) => $q->where('vendor_id', $vendorId))
            ->when($mediaType && $mediaType !== 'all', fn($q) => $q->where('media_type', $mediaType))
            ->when($status && $status !== 'all', fn($q) => $q->where('status', $status))
            ->when($search, function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('contract_code', 'like', "%{$search}%")
                        ->orWhere('contract_title', 'like', "%{$search}%")
                        ->orWhere('po_number', 'like', "%{$search}%");
                });
            })
            ->orderBy('id', 'desc');

        $totalActive = NmccContract::where('status', 'active')->count();
        $totalExpiring = NmccContract::expiringSoon(30)->count();
        $totalValue = (float) NmccContract::where('status', 'active')->sum('contract_value');

        $data = $query->paginate($request->input('per_page', 15));

        return response()->json([
            'status' => 'success',
            'data'   => $data,
            'summary' => [
                'total_active'   => $totalActive,
                'total_expiring' => $totalExpiring,
                'total_value'    => $totalValue,
            ],
        ]);
    }

    public function contractStore(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'media_type'           => 'required|string|in:ooh,tv,radio,portal,pnt,hijacking,umum',
            'media_record_id'      => 'nullable|integer',
            'branch_id'            => 'nullable|exists:branches,id',
            'vendor_id'            => 'nullable|exists:nmcc_vendors,id',
            'campaign_id'          => 'nullable|exists:nmcc_campaigns,id',
            'pic_user_id'          => 'nullable|exists:users,id',
            'contract_title'       => 'required|string|max:300',
            'contract_start'       => 'nullable|date',
            'contract_end'         => 'nullable|date|after_or_equal:contract_start',
            'contract_value'       => 'required|numeric|min:0',
            'po_number'            => 'nullable|string|max:100',
            'po_date'              => 'nullable|date',
            'status'               => 'nullable|string|in:draft,active,expired,terminated',
            'reminder_days_before' => 'nullable|integer|min:1',
            'notes'                => 'nullable|string',
        ]);

        if (!empty($validated['contract_start']) && NmccPeriodLock::isPeriodLocked($validated['contract_start'])) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Periode tanggal kontrak telah dikunci setelah rekonsiliasi Finance. Hubungi Manager Marketing.',
            ], 422);
        }

        $yearMonth = date('Ym');
        $count = NmccContract::where('contract_code', 'like', "CTR-{$yearMonth}-%")->count() + 1;
        $contractCode = sprintf("CTR-%s-%04d", $yearMonth, $count);

        $contract = NmccContract::create([
            ...$validated,
            'contract_code' => $contractCode,
            'status'        => $validated['status'] ?? 'active',
            'created_by'    => $request->user()?->id,
            'updated_by'    => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            'create_contract',
            'contracts',
            $contract->id,
            "Kontrak baru dibuat: {$contractCode} ({$contract->contract_title}) senilai Rp " . number_format($contract->contract_value, 0, ',', '.')
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Kontrak media berhasil dibuat.',
            'data'    => $contract->load(['branch', 'vendor', 'campaign']),
        ], 201);
    }

    public function contractShow(int $id): JsonResponse
    {
        $contract = NmccContract::with(['branch', 'vendor', 'campaign', 'pic', 'documents.uploader'])->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data'   => $contract,
        ]);
    }

    public function contractUpdate(Request $request, int $id): JsonResponse
    {
        $contract = NmccContract::findOrFail($id);

        $validated = $request->validate([
            'media_type'           => 'required|string|in:ooh,tv,radio,portal,pnt,hijacking,umum',
            'media_record_id'      => 'nullable|integer',
            'branch_id'            => 'nullable|exists:branches,id',
            'vendor_id'            => 'nullable|exists:nmcc_vendors,id',
            'campaign_id'          => 'nullable|exists:nmcc_campaigns,id',
            'pic_user_id'          => 'nullable|exists:users,id',
            'contract_title'       => 'required|string|max:300',
            'contract_start'       => 'nullable|date',
            'contract_end'         => 'nullable|date',
            'contract_value'       => 'required|numeric|min:0',
            'po_number'            => 'nullable|string|max:100',
            'po_date'              => 'nullable|date',
            'status'               => 'nullable|string|in:draft,active,expired,terminated',
            'reminder_days_before' => 'nullable|integer|min:1',
            'notes'                => 'nullable|string',
        ]);

        $dateToCheck = $validated['contract_start'] ?? $contract->contract_start;
        if ($dateToCheck && NmccPeriodLock::isPeriodLocked((string) $dateToCheck)) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Periode kontrak ini telah dikunci setelah rekonsiliasi Finance. Hubungi Manager Marketing.',
            ], 422);
        }

        $oldValues = $contract->only(['contract_title', 'contract_value', 'status']);
        $contract->update([
            ...$validated,
            'updated_by' => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            'update_contract',
            'contracts',
            $contract->id,
            "Kontrak {$contract->contract_code} diperbarui.",
            $oldValues,
            $contract->only(['contract_title', 'contract_value', 'status'])
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Data kontrak media berhasil diperbarui.',
            'data'    => $contract->load(['branch', 'vendor', 'campaign']),
        ]);
    }

    public function contractDestroy(int $id): JsonResponse
    {
        $contract = NmccContract::findOrFail($id);
        if ($contract->contract_start && NmccPeriodLock::isPeriodLocked((string) $contract->contract_start)) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Kontrak pada periode yang telah dikunci tidak dapat dihapus.',
            ], 422);
        }

        NmccAuditLog::record(
            'delete_contract',
            'contracts',
            $contract->id,
            "Kontrak {$contract->contract_code} ({$contract->contract_title}) dihapus."
        );

        $contract->documents()->delete();
        $contract->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'Kontrak media berhasil dihapus.',
        ]);
    }

    public function contractUploadDocument(Request $request, int $id): JsonResponse
    {
        $contract = NmccContract::findOrFail($id);

        $request->validate([
            'file'  => 'required|file|max:20480',
            'type'  => 'required|string|in:contract,po,invoice,addendum,lainnya',
            'notes' => 'nullable|string',
        ]);

        $file = $request->file('file');
        $fileName = $file->getClientOriginalName();
        $ext = $file->getClientOriginalExtension();
        $safeName = sprintf('%s_%s_%s.%s', $contract->contract_code, $request->input('type'), Str::random(8), $ext);
        $path = $file->storeAs('nmcc/contracts', $safeName, 'public');

        $doc = NmccContractDocument::create([
            'contract_id' => $contract->id,
            'type'        => $request->input('type'),
            'file_path'   => '/storage/' . $path,
            'file_name'   => $fileName,
            'file_size'   => $file->getSize(),
            'mime_type'   => $file->getMimeType(),
            'notes'       => $request->input('notes'),
            'uploaded_by' => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            'upload_document',
            'contracts',
            $contract->id,
            "Dokumen tipe {$doc->type} diunggah untuk kontrak {$contract->contract_code}: {$fileName}"
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Dokumen kontrak berhasil diunggah.',
            'data'    => $doc->load('uploader'),
        ], 201);
    }
}
