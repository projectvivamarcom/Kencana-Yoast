<?php

namespace App\Http\Controllers\Api\Nmcc;

use App\Http\Controllers\Controller;
use App\Models\NmccAuditLog;
use App\Models\NmccContractDocument;
use App\Models\NmccHijackingDocument;
use App\Models\NmccMediaDocument;
use App\Models\NmccOohDocument;
use App\Models\NmccPntDocument;
use App\Models\NmccRadioAirProof;
use App\Models\NmccTvAirProof;
use App\Services\NmccEvidenceMatrixService;
use App\Traits\NmccAccessControl;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class NmccDocumentController extends Controller
{
    use NmccAccessControl;

    public function __construct(private readonly NmccEvidenceMatrixService $evidenceMatrixService)
    {
    }

    /**
     * Centralized Document Management & Matriks Bukti Wajib (BRD v1.3 Bagian 4.9).
     */
    public function index(Request $request): JsonResponse
    {
        $branchId = $request->input('branch_id') ? (int) $request->input('branch_id') : null;
        $moduleFilter = $request->input('module');

        $evaluation = $this->evidenceMatrixService->evaluateAll($branchId);

        // Collect all uploaded files across centralized registry + module tables
        $centralDocs = NmccMediaDocument::with(['uploader', 'verifier'])
            ->when($moduleFilter && $moduleFilter !== 'all', fn($q) => $q->where('module', $moduleFilter))
            ->orderByDesc('id')
            ->get()
            ->map(fn($d) => [
                'id'                  => 'central-' . $d->id,
                'raw_id'              => $d->id,
                'source'              => 'central',
                'module'              => $d->module,
                'record_id'           => $d->record_id,
                'record_code'         => $d->record_code,
                'doc_type'            => $d->doc_type,
                'file_name'           => $d->file_name,
                'file_path'           => $d->file_path,
                'file_size'           => $d->file_size,
                'verification_status' => $d->verification_status,
                'verifier_name'       => $d->verifier?->name,
                'verified_at'         => $d->verified_at?->toISOString(),
                'uploader_name'       => $d->uploader?->name ?? 'Marketing PIC',
                'created_at'          => $d->created_at?->toISOString(),
                'notes'               => $d->notes,
            ]);

        $oohDocs = NmccOohDocument::with(['oohPlacement', 'uploader'])->orderByDesc('id')->get()->map(fn($d) => [
            'id'                  => 'ooh-' . $d->id,
            'raw_id'              => $d->id,
            'source'              => 'ooh_legacy',
            'module'              => 'ooh',
            'record_id'           => $d->ooh_placement_id,
            'record_code'         => $d->oohPlacement?->ooh_code ?? ('OOH #' . $d->ooh_placement_id),
            'doc_type'            => $d->type,
            'file_name'           => $d->file_name,
            'file_path'           => $d->file_path,
            'file_size'           => $d->file_size,
            'verification_status' => 'uploaded',
            'verifier_name'       => null,
            'verified_at'         => null,
            'uploader_name'       => $d->uploader?->name ?? 'Marketing PIC',
            'created_at'          => $d->created_at?->toISOString(),
            'notes'               => $d->notes,
        ]);

        $pntDocs = NmccPntDocument::with(['pntItem', 'uploader'])->orderByDesc('id')->get()->map(fn($d) => [
            'id'                  => 'pnt-' . $d->id,
            'raw_id'              => $d->id,
            'source'              => 'pnt_legacy',
            'module'              => 'pnt',
            'record_id'           => $d->pnt_item_id,
            'record_code'         => $d->pntItem?->pnt_code ?? ('PNT #' . $d->pnt_item_id),
            'doc_type'            => $d->type,
            'file_name'           => $d->file_name,
            'file_path'           => $d->file_path,
            'file_size'           => $d->file_size,
            'verification_status' => 'uploaded',
            'verifier_name'       => null,
            'verified_at'         => null,
            'uploader_name'       => $d->uploader?->name ?? 'Marketing PIC',
            'created_at'          => $d->created_at?->toISOString(),
            'notes'               => $d->notes,
        ]);

        $contractDocs = NmccContractDocument::with(['contract', 'uploader'])->orderByDesc('id')->get()->map(fn($d) => [
            'id'                  => 'contract-' . $d->id,
            'raw_id'              => $d->id,
            'source'              => 'contract_legacy',
            'module'              => 'contract',
            'record_id'           => $d->contract_id,
            'record_code'         => $d->contract?->contract_code ?? ('CTR #' . $d->contract_id),
            'doc_type'            => $d->type,
            'file_name'           => $d->file_name,
            'file_path'           => $d->file_path,
            'file_size'           => $d->file_size,
            'verification_status' => 'uploaded',
            'verifier_name'       => null,
            'verified_at'         => null,
            'uploader_name'       => $d->uploader?->name ?? 'Marketing PIC',
            'created_at'          => $d->created_at?->toISOString(),
            'notes'               => $d->notes,
        ]);

        $tvProofs = NmccTvAirProof::with(['tvRecord', 'uploader'])->orderByDesc('id')->get()->map(fn($d) => [
            'id'                  => 'tv-' . $d->id,
            'raw_id'              => $d->id,
            'source'              => 'tv_proof',
            'module'              => 'tv',
            'record_id'           => $d->tv_record_id,
            'record_code'         => $d->tvRecord?->tv_code ?? ('TV #' . $d->tv_record_id),
            'doc_type'            => 'log_tayang',
            'file_name'           => $d->proof_file ? basename($d->proof_file) : ('Log Tayang ' . $d->air_date?->format('Y-m-d')),
            'file_path'           => $d->proof_file,
            'file_size'           => null,
            'verification_status' => 'uploaded',
            'verifier_name'       => null,
            'verified_at'         => null,
            'uploader_name'       => $d->uploader?->name ?? 'Marketing PIC',
            'created_at'          => $d->created_at?->toISOString(),
            'notes'               => $d->notes,
        ]);

        $radioProofs = NmccRadioAirProof::with(['radioRecord', 'uploader'])->orderByDesc('id')->get()->map(fn($d) => [
            'id'                  => 'radio-' . $d->id,
            'raw_id'              => $d->id,
            'source'              => 'radio_proof',
            'module'              => 'radio',
            'record_id'           => $d->radio_record_id,
            'record_code'         => $d->radioRecord?->radio_code ?? ('RAD #' . $d->radio_record_id),
            'doc_type'            => 'log_siaran',
            'file_name'           => $d->proof_file ? basename($d->proof_file) : ('Log Siaran ' . $d->air_date?->format('Y-m-d')),
            'file_path'           => $d->proof_file,
            'file_size'           => null,
            'verification_status' => 'uploaded',
            'verifier_name'       => null,
            'verified_at'         => null,
            'uploader_name'       => $d->uploader?->name ?? 'Marketing PIC',
            'created_at'          => $d->created_at?->toISOString(),
            'notes'               => $d->notes,
        ]);

        $hijackingDocs = NmccHijackingDocument::with(['hijacking', 'uploader'])->orderByDesc('id')->get()->map(fn($d) => [
            'id'                  => 'hijack-' . $d->id,
            'raw_id'              => $d->id,
            'source'              => 'hijacking_legacy',
            'module'              => 'hijacking',
            'record_id'           => $d->hijacking_id,
            'record_code'         => $d->hijacking?->hijack_code ?? ('HJK #' . $d->hijacking_id),
            'doc_type'            => $d->type,
            'file_name'           => $d->file_name,
            'file_path'           => $d->file_path,
            'file_size'           => $d->file_size,
            'verification_status' => 'uploaded',
            'verifier_name'       => null,
            'verified_at'         => null,
            'uploader_name'       => $d->uploader?->name ?? 'Marketing PIC',
            'created_at'          => $d->created_at?->toISOString(),
            'notes'               => $d->notes,
        ]);

        $allFiles = collect()
            ->merge($centralDocs)
            ->merge($oohDocs)
            ->merge($pntDocs)
            ->merge($contractDocs)
            ->merge($tvProofs)
            ->merge($radioProofs)
            ->merge($hijackingDocs)
            ->when($moduleFilter && $moduleFilter !== 'all', fn($col) => $col->where('module', $moduleFilter))
            ->sortByDesc('created_at')
            ->values();

        return response()->json([
            'status' => 'success',
            'data'   => [
                'matrix_evaluation' => $evaluation,
                'files'             => $allFiles,
            ],
        ]);
    }

    /**
     * Upload a centralized document and link to its source record.
     */
    public function store(Request $request): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request)) {
            return $denied;
        }

        $validated = $request->validate([
            'module'      => 'required|string|in:ooh,pnt,tv,radio,portal,contract,budget,hijacking',
            'record_id'   => 'required|integer|min:1',
            'record_code' => 'nullable|string|max:80',
            'doc_type'    => 'required|string|max:80',
            'file'        => 'required|file|mimes:pdf,xls,xlsx,csv,jpg,jpeg,png,webp,mp4,mov,mp3,wav|max:51200', // max 50MB
            'notes'       => 'nullable|string',
        ]);

        $file = $request->file('file');
        $fileName = $file->getClientOriginalName();
        $ext = $file->getClientOriginalExtension();
        $safeName = sprintf('%s_%s_%s.%s', $validated['module'], $validated['doc_type'], Str::random(8), $ext);
        $path = $file->storeAs('nmcc/documents/' . $validated['module'], $safeName, 'public');

        $doc = NmccMediaDocument::create([
            'module'              => $validated['module'],
            'record_id'           => $validated['record_id'],
            'record_code'         => $validated['record_code'] ?? strtoupper($validated['module']) . ' #' . $validated['record_id'],
            'doc_type'            => $validated['doc_type'],
            'file_path'           => '/storage/' . $path,
            'file_name'           => $fileName,
            'file_size'           => $file->getSize(),
            'mime_type'           => $file->getMimeType(),
            'verification_status' => 'pending',
            'notes'               => $validated['notes'] ?? null,
            'uploaded_by'         => $request->user()?->id,
        ]);

        NmccAuditLog::record(
            'upload_central_document',
            'documents',
            $doc->id,
            "Dokumen {$doc->doc_type} diunggah untuk {$doc->module} #{$doc->record_id}: {$fileName}"
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Dokumen bukti berhasil diunggah ke Document Management.',
            'data'    => $doc->load('uploader'),
        ], 201);
    }

    /**
     * Supervisor Marketing verifies or rejects a centralized evidence document (Workflow Tahap 7 -> 6 if rejected).
     */
    public function verify(Request $request, int $id): JsonResponse
    {
        if ($denied = $this->guardOperationalWrite($request, 'verify')) {
            return $denied;
        }

        $doc = NmccMediaDocument::findOrFail($id);
        $validated = $request->validate([
            'decision' => 'required|string|in:verified,rejected',
            'notes'    => 'nullable|string',
        ]);

        if ($validated['decision'] === 'rejected' && empty(trim((string) ($validated['notes'] ?? '')))) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Catatan alasan wajib diisi saat menolak bukti dokumen.',
            ], 422);
        }

        $doc->update([
            'verification_status' => $validated['decision'],
            'verified_by'         => $request->user()?->id,
            'verified_at'         => now(),
            'verification_notes'  => $validated['notes'] ?? null,
        ]);

        NmccAuditLog::record(
            'verify_document',
            'documents',
            $doc->id,
            "Dokumen #{$doc->id} ({$doc->file_name}) dinyatakan {$validated['decision']} oleh {$request->user()?->name}."
        );

        return response()->json([
            'status'  => 'success',
            'message' => $validated['decision'] === 'verified' ? 'Dokumen bukti berhasil diverifikasi.' : 'Dokumen ditolak dan dikembalikan ke Marketing PIC untuk unggah ulang.',
            'data'    => $doc->load(['uploader', 'verifier']),
        ]);
    }
}
