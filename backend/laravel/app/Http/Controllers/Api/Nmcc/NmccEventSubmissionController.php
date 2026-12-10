<?php

namespace App\Http\Controllers\Api\Nmcc;

use App\Http\Controllers\Controller;
use App\Models\NmccAuditLog;
use App\Models\NmccEventSubmission;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class NmccEventSubmissionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = NmccEventSubmission::with(['branch', 'pic', 'approver', 'creator'])
            ->when($request->branch_id, fn($q, $v) => $q->where('branch_id', $v))
            ->when($request->status, fn($q, $v) => $q->where('status', $v))
            ->when($request->event_type, fn($q, $v) => $q->where('event_type', $v))
            ->when($request->pic_user_id, fn($q, $v) => $q->where('pic_user_id', $v))
            ->when($request->date_from, fn($q, $v) => $q->whereDate('start_date', '>=', $v))
            ->when($request->date_to, fn($q, $v) => $q->whereDate('end_date', '<=', $v))
            ->when($request->search, fn($q, $v) => $q->where(function ($sub) use ($v) {
                $sub->where('event_name', 'like', "%{$v}%")
                    ->orWhere('event_code', 'like', "%{$v}%")
                    ->orWhere('location', 'like', "%{$v}%");
            }));

        // If user is PIC Cabang, scope to their own submissions or their branch if branch_id is set on user
        $user = $request->user();
        if ($user && $user->hasRole('nmcc_pic_cabang') && !$user->hasRole('super_admin') && !$user->hasRole('nmcc_manager_marketing')) {
            if ($user->branch_id ?? null) {
                $query->where('branch_id', $user->branch_id);
            } else {
                $query->where('created_by', $user->id);
            }
        }

        $items = $query->orderByDesc('created_at')->paginate($request->integer('per_page', 20));

        return response()->json($items);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'event_name'          => 'required|string|max:200',
            'event_type'          => 'required|string|max:80',
            'event_type_other'    => 'nullable|string|max:150',
            'branch_id'           => 'required|exists:branches,id',
            'location'            => 'required|string|max:255',
            'start_date'          => 'required|date',
            'end_date'            => 'required|date|after_or_equal:start_date',
            'proposal_cost'       => 'required|numeric|min:0',
            'benefits'            => 'required|string',
            'description_purpose' => 'required|string',
            'status'              => 'nullable|in:draft,submitted',
            'proposal_document'   => 'nullable|file|mimes:pdf,doc,docx,jpg,jpeg,png|max:10240',
        ]);

        $docPath = null;
        $docName = null;
        if ($request->hasFile('proposal_document')) {
            $file = $request->file('proposal_document');
            $docName = $file->getClientOriginalName();
            $docPath = $file->store('nmcc/events/proposals', 'public');
        }

        $item = NmccEventSubmission::create([
            'event_code'             => 'EVT-' . date('Ymd') . '-' . strtoupper(Str::random(4)),
            'event_name'             => $validated['event_name'],
            'event_type'             => $validated['event_type'],
            'event_type_other'       => $validated['event_type'] === 'Lainnya' ? ($validated['event_type_other'] ?? null) : null,
            'branch_id'              => $validated['branch_id'],
            'pic_user_id'            => $request->user()?->id,
            'location'               => $validated['location'],
            'start_date'             => $validated['start_date'],
            'end_date'               => $validated['end_date'],
            'proposal_cost'          => $validated['proposal_cost'],
            'benefits'               => $validated['benefits'],
            'description_purpose'    => $validated['description_purpose'],
            'proposal_document_path' => $docPath,
            'proposal_document_name' => $docName,
            'status'                 => $validated['status'] ?? 'submitted',
            'created_by'             => $request->user()?->id,
            'updated_by'             => $request->user()?->id,
        ]);

        NmccAuditLog::create([
            'user_id'     => $request->user()?->id,
            'module'      => 'event_submission',
            'record_type' => NmccEventSubmission::class,
            'record_id'   => $item->id,
            'action'      => 'created',
            'new_values'  => ['status' => $item->status, 'event_name' => $item->event_name],
            'ip_address'  => $request->ip(),
        ]);

        return response()->json(['data' => $item->load(['branch', 'pic']), 'message' => 'Pengajuan event berhasil disimpan.'], 201);
    }

    public function show(int $id): JsonResponse
    {
        $item = NmccEventSubmission::with(['branch', 'pic', 'approver', 'creator'])->findOrFail($id);
        return response()->json(['data' => $item]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $item = NmccEventSubmission::findOrFail($id);

        $validated = $request->validate([
            'event_name'          => 'sometimes|required|string|max:200',
            'event_type'          => 'sometimes|required|string|max:80',
            'event_type_other'    => 'nullable|string|max:150',
            'branch_id'           => 'sometimes|required|exists:branches,id',
            'location'            => 'sometimes|required|string|max:255',
            'start_date'          => 'sometimes|required|date',
            'end_date'            => 'sometimes|required|date|after_or_equal:start_date',
            'proposal_cost'       => 'sometimes|required|numeric|min:0',
            'benefits'            => 'sometimes|required|string',
            'description_purpose' => 'sometimes|required|string',
            'status'              => 'nullable|in:draft,submitted',
            'proposal_document'   => 'nullable|file|mimes:pdf,doc,docx,jpg,jpeg,png|max:10240',
        ]);

        if ($request->hasFile('proposal_document')) {
            if ($item->proposal_document_path) {
                Storage::disk('public')->delete($item->proposal_document_path);
            }
            $file = $request->file('proposal_document');
            $validated['proposal_document_name'] = $file->getClientOriginalName();
            $validated['proposal_document_path'] = $file->store('nmcc/events/proposals', 'public');
        }

        unset($validated['proposal_document']);
        $validated['updated_by'] = $request->user()?->id;

        $item->update($validated);

        return response()->json(['data' => $item->fresh(['branch', 'pic']), 'message' => 'Pengajuan event berhasil diperbarui.']);
    }

    public function changeStatus(Request $request, int $id): JsonResponse
    {
        $item = NmccEventSubmission::findOrFail($id);
        $validated = $request->validate([
            'status'           => 'required|in:draft,submitted,revision,approved,rejected,completed',
            'revision_notes'   => 'nullable|string',
            'rejection_reason' => 'nullable|string',
        ]);

        $oldStatus = $item->status;
        $updateData = [
            'status'     => $validated['status'],
            'updated_by' => $request->user()?->id,
        ];

        if ($validated['status'] === 'revision') {
            $updateData['revision_notes'] = $validated['revision_notes'] ?? null;
        }
        if ($validated['status'] === 'rejected') {
            $updateData['rejection_reason'] = $validated['rejection_reason'] ?? null;
        }
        if ($validated['status'] === 'approved') {
            $updateData['approved_by'] = $request->user()?->id;
            $updateData['approved_at'] = now();
        }

        $item->update($updateData);

        NmccAuditLog::create([
            'user_id'     => $request->user()?->id,
            'module'      => 'event_submission',
            'record_type' => NmccEventSubmission::class,
            'record_id'   => $item->id,
            'action'      => 'status_changed',
            'old_values'  => ['status' => $oldStatus],
            'new_values'  => ['status' => $item->status, 'notes' => $validated['revision_notes'] ?? $validated['rejection_reason'] ?? null],
            'ip_address'  => $request->ip(),
        ]);

        return response()->json(['data' => $item->fresh(['branch', 'pic', 'approver']), 'message' => 'Status pengajuan event diperbarui.']);
    }

    public function destroy(int $id): JsonResponse
    {
        $item = NmccEventSubmission::findOrFail($id);
        if ($item->proposal_document_path) {
            Storage::disk('public')->delete($item->proposal_document_path);
        }
        $item->delete();

        return response()->json(['message' => 'Pengajuan event berhasil dihapus.']);
    }

    public function evaluate(Request $request, int $id): JsonResponse
    {
        $item = NmccEventSubmission::findOrFail($id);
        $validated = $request->validate([
            'actual_cost'        => 'required|numeric|min:0',
            'attendance_count'   => 'nullable|integer|min:0',
            'leads_count'        => 'nullable|integer|min:0',
            'evaluation_summary' => 'required|string',
            'evaluation_notes'   => 'nullable|string',
        ]);

        $item->update([
            'actual_cost'        => $validated['actual_cost'],
            'attendance_count'   => $validated['attendance_count'] ?? null,
            'leads_count'        => $validated['leads_count'] ?? null,
            'evaluation_summary' => $validated['evaluation_summary'],
            'evaluation_notes'   => $validated['evaluation_notes'] ?? null,
            'evaluated_by'       => $request->user()?->id,
            'evaluated_at'       => now(),
            'status'             => 'completed',
            'updated_by'         => $request->user()?->id,
        ]);

        NmccAuditLog::create([
            'user_id'     => $request->user()?->id,
            'module'      => 'event_submission',
            'record_type' => NmccEventSubmission::class,
            'record_id'   => $item->id,
            'action'      => 'evaluated',
            'new_values'  => ['actual_cost' => $item->actual_cost, 'status' => 'completed'],
            'ip_address'  => $request->ip(),
        ]);

        return response()->json(['data' => $item->fresh(['branch', 'pic']), 'message' => 'Evaluasi event berhasil disimpan.']);
    }
}
