<?php

namespace App\Http\Controllers\Api\Nmcc;

use App\Http\Controllers\Controller;
use App\Models\NmccAuditLog;
use App\Models\NmccHijackingDocument;
use App\Models\NmccHijackingProgram;
use App\Models\NmccMediaContact;
use App\Models\NmccPeriodLock;
use App\Models\NmccPrPitch;
use App\Traits\NmccAccessControl;
use App\Traits\NmccPdpProtection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class NmccPrHijackingController extends Controller
{
    use NmccAccessControl;
    use NmccPdpProtection;

    // ==========================================
    // PR MANAGEMENT: MEDIA CONTACTS (BRD v1.2 PDP)
    // ==========================================

    public function contactsIndex(Request $request): JsonResponse
    {
        $type = $request->input('media_type');
        $coverage = $request->input('coverage');
        $search = $request->input('search');

        $query = NmccMediaContact::query()
            ->when($type && $type !== 'all', fn($q) => $q->where('media_type', $type))
            ->when($coverage && $coverage !== 'all', fn($q) => $q->where('coverage', $coverage))
            ->when($search, function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('media_name', 'like', "%{$search}%")
                        ->orWhere('contact_name', 'like', "%{$search}%")
                        ->orWhere('city', 'like', "%{$search}%");
                });
            })
            ->orderBy('media_name');

        $totalActive = NmccMediaContact::where('is_active', true)->count();
        $data = $query->paginate($request->input('per_page', 20));

        // PDP Protection: Mask journalist phone & email if user is not marketing/admin
        $canViewUnmasked = $this->canViewUnmaskedPdp($request->user());
        if (!$canViewUnmasked) {
            $data->getCollection()->transform(function ($item) {
                $item->contact_phone = $this->maskPhone($item->contact_phone);
                $item->contact_email = $this->maskEmail($item->contact_email);
                return $item;
            });
        }

        return response()->json([
            'status'  => 'success',
            'data'    => $data,
            'summary' => [
                'total_contacts' => $totalActive,
            ],
        ]);
    }

    public function contactsStore(Request $request): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) return $denied;
        $validated = $request->validate([
            'media_name'       => 'required|string|max:200',
            'media_type'       => 'required|string|max:100',
            'coverage'         => 'required|string|in:nasional,regional,lokal',
            'province'         => 'nullable|string|max:100',
            'city'             => 'nullable|string|max:100',
            'contact_name'     => 'nullable|string|max:150',
            'contact_email'    => 'nullable|email|max:150',
            'contact_phone'    => 'nullable|string|max:50',
            'contact_position' => 'nullable|string|max:150',
            'da_score'         => 'nullable|integer|between:0,100',
            'dr_score'         => 'nullable|integer|between:0,100',
            'notes'            => 'nullable|string',
        ]);

        $contact = NmccMediaContact::create([
            ...$validated,
            'is_active'  => true,
            'created_by' => $request->user()?->id,
            'updated_by' => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            'create_media_contact',
            'pr',
            $contact->id,
            "Kontak media baru ditambahkan: {$contact->contact_name} ({$contact->media_name})"
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Kontak media berhasil ditambahkan.',
            'data'    => $contact,
        ], 201);
    }

    public function contactsUpdate(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) return $denied;
        $contact = NmccMediaContact::findOrFail($id);

        $validated = $request->validate([
            'media_name'       => 'required|string|max:200',
            'media_type'       => 'required|string|max:100',
            'coverage'         => 'required|string|in:nasional,regional,lokal',
            'province'         => 'nullable|string|max:100',
            'city'             => 'nullable|string|max:100',
            'contact_name'     => 'nullable|string|max:150',
            'contact_email'    => 'nullable|email|max:150',
            'contact_phone'    => 'nullable|string|max:50',
            'contact_position' => 'nullable|string|max:150',
            'da_score'         => 'nullable|integer|between:0,100',
            'dr_score'         => 'nullable|integer|between:0,100',
            'is_active'        => 'nullable|boolean',
            'notes'            => 'nullable|string',
        ]);

        $contact->update([
            ...$validated,
            'updated_by' => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            'update_media_contact',
            'pr',
            $contact->id,
            "Kontak media {$contact->media_name} ({$contact->contact_name}) diperbarui."
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Kontak media berhasil diperbarui.',
            'data'    => $contact,
        ]);
    }

    public function contactsDestroy(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request, 'approve')) return $denied;
        $contact = NmccMediaContact::findOrFail($id);

        NmccAuditLog::record(
            'delete_media_contact',
            'pr',
            $contact->id,
            "Kontak media {$contact->media_name} ({$contact->contact_name}) dihapus."
        );

        $contact->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'Kontak media berhasil dihapus.',
        ]);
    }

    // ==========================================
    // PR MANAGEMENT: PITCHING (Non-Paid Media - BRD v1.2)
    // ==========================================

    public function pitchesIndex(Request $request): JsonResponse
    {
        $status = $request->input('status');
        $search = $request->input('search');

        $query = NmccPrPitch::with(['mediaContact', 'campaign', 'pic', 'publication'])
            ->when($status && $status !== 'all', fn($q) => $q->where('status', $status))
            ->when($search, function ($q) use ($search) {
                $q->where('pitch_subject', 'like', "%{$search}%");
            })
            ->orderBy('id', 'desc');

        $totalPitches = NmccPrPitch::count();
        $totalPublished = NmccPrPitch::where('status', 'published')->count();

        $data = $query->paginate($request->input('per_page', 15));

        return response()->json([
            'status'  => 'success',
            'data'    => $data,
            'summary' => [
                'total_pitches'   => $totalPitches,
                'total_published' => $totalPublished,
            ],
        ]);
    }

    public function pitchesStore(Request $request): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) return $denied;
        $validated = $request->validate([
            'media_contact_id' => 'required|exists:nmcc_media_contacts,id',
            'campaign_id'      => 'nullable|exists:nmcc_campaigns,id',
            'pic_user_id'      => 'nullable|exists:users,id',
            'pitch_date'       => 'required|date',
            'pitch_subject'    => 'required|string|max:500',
            'pitch_notes'      => 'nullable|string',
            'status'           => 'nullable|string|in:draft,sent,follow_up,published,rejected',
            'publication_id'   => 'nullable|exists:nmcc_portal_publications,id',
            'notes'            => 'nullable|string',
        ]);

        $pitch = NmccPrPitch::create([
            ...$validated,
            'is_paid'    => false, // BRD v1.2: PR Pitching = Earned / Non-paid
            'status'     => $validated['status'] ?? 'draft',
            'created_by' => $request->user()?->id,
            'updated_by' => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            'create_pr_pitch',
            'pr',
            $pitch->id,
            "Pitching PR baru diajukan: {$pitch->pitch_subject}"
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Pitching PR berhasil dicatat.',
            'data'    => $pitch->load(['mediaContact', 'campaign']),
        ], 201);
    }

    public function pitchesUpdate(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) return $denied;
        $pitch = NmccPrPitch::findOrFail($id);

        $validated = $request->validate([
            'media_contact_id' => 'required|exists:nmcc_media_contacts,id',
            'campaign_id'      => 'nullable|exists:nmcc_campaigns,id',
            'pic_user_id'      => 'nullable|exists:users,id',
            'pitch_date'       => 'required|date',
            'pitch_subject'    => 'required|string|max:500',
            'pitch_notes'      => 'nullable|string',
            'status'           => 'nullable|string|in:draft,sent,follow_up,published,rejected',
            'publication_id'   => 'nullable|exists:nmcc_portal_publications,id',
            'notes'            => 'nullable|string',
        ]);

        $pitch->update([
            ...$validated,
            'updated_by' => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            'update_pr_pitch',
            'pr',
            $pitch->id,
            "Pitching PR {$pitch->pitch_subject} diperbarui."
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Data pitching PR berhasil diperbarui.',
            'data'    => $pitch->load(['mediaContact', 'campaign']),
        ]);
    }

    public function pitchesDestroy(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request, 'approve')) return $denied;
        $pitch = NmccPrPitch::findOrFail($id);

        NmccAuditLog::record(
            'delete_pr_pitch',
            'pr',
            $pitch->id,
            "Pitching PR {$pitch->pitch_subject} dihapus."
        );

        $pitch->delete();

        return response()->json([
            'status'  => 'success',
            'message' => 'Pitching PR berhasil dihapus.',
        ]);
    }

    // ==========================================
    // HIJACKING & TACTICAL ACTIVATION (BRD v1.2)
    // External Approval: Direksi / Finance via Memo Fisik/Scan
    // ==========================================

    public function hijackIndex(Request $request): JsonResponse
    {
        $status = $request->input('status');
        $search = $request->input('search');

        $query = NmccHijackingProgram::with(['pic', 'campaign', 'vendor', 'approver'])
            ->when($status && $status !== 'all', fn($q) => $q->where('status', $status))
            ->when($search, function ($q) use ($search) {
                $q->where(function ($sub) use ($search) {
                    $sub->where('hijack_code', 'like', "%{$search}%")
                        ->orWhere('momentum_name', 'like', "%{$search}%")
                        ->orWhere('target_area', 'like', "%{$search}%");
                });
            })
            ->orderBy('id', 'desc');

        $totalActive = NmccHijackingProgram::where('status', 'execution')->count();
        $totalApprovedBudget = (float) NmccHijackingProgram::sum('budget_approved');

        $data = $query->paginate($request->input('per_page', 15));

        return response()->json([
            'status'  => 'success',
            'data'    => $data,
            'summary' => [
                'total_active_execution' => $totalActive,
                'total_approved_budget'  => $totalApprovedBudget,
            ],
        ]);
    }

    public function hijackStore(Request $request): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) return $denied;
        $validated = $request->validate([
            'pic_user_id'          => 'nullable|exists:users,id',
            'campaign_id'          => 'nullable|exists:nmcc_campaigns,id',
            'vendor_id'            => 'nullable|exists:nmcc_vendors,id',
            'momentum_name'        => 'required|string|max:300',
            'momentum_date'        => 'nullable|date',
            'momentum_description' => 'nullable|string',
            'target_area'          => 'nullable|string|max:500',
            'target_audience'      => 'nullable|string',
            'creative_concept'     => 'nullable|string',
            'channels'             => 'nullable|array',
            'objective'            => 'nullable|string',
            'budget_estimate'      => 'nullable|numeric|min:0',
            'budget_approved'      => 'nullable|numeric|min:0',
            'status'               => 'nullable|string|in:idea,assessment,proposal,approval,execution,evaluation,closed',
            'timeline_start'       => 'nullable|date',
            'timeline_end'         => 'nullable|date',
            'notes'                => 'nullable|string',
        ]);

        $yearMonth = date('Ym');
        $count = NmccHijackingProgram::where('hijack_code', 'like', "HJK-{$yearMonth}-%")->count() + 1;
        $hijackCode = sprintf("HJK-%s-%04d", $yearMonth, $count);

        $program = NmccHijackingProgram::create([
            ...$validated,
            'hijack_code' => $hijackCode,
            'status'      => $validated['status'] ?? 'idea',
            'created_by'  => $request->user()?->id,
            'updated_by'  => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            'create_hijacking',
            'hijacking',
            $program->id,
            "Program Hijacking baru dibuat: {$hijackCode} ({$program->momentum_name})"
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Program Hijacking berhasil dibuat.',
            'data'    => $program->load(['pic', 'campaign', 'vendor']),
        ], 201);
    }

    public function hijackShow(int $id): JsonResponse
    {
        $program = NmccHijackingProgram::with(['pic', 'campaign', 'vendor', 'approver', 'documents.uploader'])
            ->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data'   => $program,
        ]);
    }

    public function hijackUpdate(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) return $denied;
        $program = NmccHijackingProgram::findOrFail($id);

        $validated = $request->validate([
            'pic_user_id'          => 'nullable|exists:users,id',
            'campaign_id'          => 'nullable|exists:nmcc_campaigns,id',
            'vendor_id'            => 'nullable|exists:nmcc_vendors,id',
            'momentum_name'        => 'required|string|max:300',
            'momentum_date'        => 'nullable|date',
            'momentum_description' => 'nullable|string',
            'target_area'          => 'nullable|string|max:500',
            'target_audience'      => 'nullable|string',
            'creative_concept'     => 'nullable|string',
            'channels'             => 'nullable|array',
            'objective'            => 'nullable|string',
            'budget_estimate'      => 'nullable|numeric|min:0',
            'budget_approved'      => 'nullable|numeric|min:0',
            'status'               => 'nullable|string|in:idea,assessment,proposal,approval,execution,evaluation,closed',
            'timeline_start'       => 'nullable|date',
            'timeline_end'         => 'nullable|date',
            'result_notes'         => 'nullable|string',
            'evaluation_notes'     => 'nullable|string',
            'notes'                => 'nullable|string',
        ]);

        $program->update([
            ...$validated,
            'updated_by' => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            'update_hijacking',
            'hijacking',
            $program->id,
            "Program Hijacking {$program->hijack_code} ({$program->momentum_name}) diperbarui."
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Program Hijacking berhasil diperbarui.',
            'data'    => $program->load(['pic', 'campaign', 'vendor']),
        ]);
    }

    /**
     * Update Status Hijacking (BRD v1.2: External Direksi/Finance Approval Upload)
     */
    public function hijackUpdateStatus(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'status'                => 'required|string|in:idea,assessment,proposal,approval,execution,evaluation,closed',
            'notes'                 => 'nullable|string',
            'budget_approved'       => 'nullable|numeric|min:0',
            'approved_by_name'      => 'nullable|string|max:150', // Nama pejabat Direksi/Finance eksternal
            'approval_date'         => 'nullable|date',           // Tanggal persetujuan memo
            'approval_document_url' => 'nullable|string|max:500', // Link dokumen memo fisik/scan yang diunggah
        ]);

        if ($denied = $this->guardOperationalWrite($request, in_array($validated['status'], ['approval', 'execution', 'closed']) ? 'approve' : null)) {
            return $denied;
        }

        $program = NmccHijackingProgram::findOrFail($id);

        $updateData = [
            'status'     => $validated['status'],
            'updated_by' => $request->user()?->id,
        ];

        // Manager Marketing in-system approval or external Direksi approval recording
        if ($validated['status'] === 'approval' || $validated['status'] === 'execution') {
            $updateData['approved_by'] = $request->user()?->id;
            $updateData['approved_at'] = now();
            if (isset($validated['budget_approved'])) {
                $updateData['budget_approved'] = $validated['budget_approved'];
            }
        }

        if (isset($validated['notes'])) {
            $updateData['evaluation_notes'] = $validated['notes'];
        }

        $program->update($updateData);

        NmccAuditLog::record(
            'status_change_hijacking',
            'hijacking',
            $program->id,
            "Status Program Hijacking {$program->hijack_code} diubah ke {$validated['status']}." .
            (!empty($validated['approved_by_name']) ? " Approval Eksternal: {$validated['approved_by_name']}" : "")
        );

        return response()->json([
            'status'  => 'success',
            'message' => "Status Program Hijacking diubah ke: {$validated['status']}.",
            'data'    => $program->load(['approver']),
        ]);
    }

    public function hijackUploadDocument(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) return $denied;
        $program = NmccHijackingProgram::findOrFail($id);

        $request->validate([
            'file'  => 'required|file|max:20480',
            'type'  => 'required|string|in:proposal,creative,execution_proof,evaluation,memo_direksi,lainnya',
            'notes' => 'nullable|string',
        ]);

        $file = $request->file('file');
        $fileName = $file->getClientOriginalName();
        $ext = $file->getClientOriginalExtension();
        $safeName = sprintf('%s_%s_%s.%s', $program->hijack_code, $request->input('type'), Str::random(8), $ext);
        $path = $file->storeAs('nmcc/hijacking', $safeName, 'public');

        $doc = NmccHijackingDocument::create([
            'hijacking_id' => $program->id,
            'type'         => $request->input('type'),
            'file_path'    => '/storage/' . $path,
            'file_name'    => $fileName,
            'file_size'    => $file->getSize(),
            'mime_type'    => $file->getMimeType(),
            'notes'        => $request->input('notes'),
            'uploaded_by'  => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            'upload_document',
            'hijacking',
            $program->id,
            "Dokumen ({$doc->type}) diunggah untuk Hijacking {$program->hijack_code}: {$fileName}"
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Dokumen Hijacking berhasil diunggah.',
            'data'    => $doc->load('uploader'),
        ], 201);
    }
}
