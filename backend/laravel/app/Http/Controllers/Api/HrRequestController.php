<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Branch;
use App\Models\HrContactEmail;
use App\Models\HrContactPhone;
use App\Models\HrDesignRequest;
use App\Models\HrJobTemplate;
use App\Models\HrRequestLog;
use App\Models\SocmedNotification;
use App\Models\User;
use App\Support\HrRequestPermissions as P;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/**
 * HR Request: pengajuan Design Loker & Design ID Card dari divisi HR,
 * dikerjakan oleh Tim Produksi melalui antrean produksi.
 */
class HrRequestController extends Controller
{
    private function deny(string $msg = 'Anda tidak memiliki hak akses untuk aksi ini.'): JsonResponse
    {
        return response()->json(['status' => 'error', 'message' => $msg], 403);
    }

    private function can(Request $request, string $perm): bool
    {
        return (bool) $request->user()?->hasPermission($perm);
    }

    private function canProduce(Request $request): bool
    {
        return $this->can($request, P::PRODUCTION);
    }

    private function log(HrDesignRequest $req, string $action, ?string $from, ?string $to, ?string $note, ?int $userId): void
    {
        HrRequestLog::create([
            'request_id' => $req->id,
            'action' => $action,
            'from_status' => $from,
            'to_status' => $to,
            'note' => $note,
            'changed_by' => $userId,
            'changed_at' => now(),
        ]);
    }

    private function notify(array $userIds, string $title, string $message, string $type = 'info', string $link = '/hr/requests', ?int $exceptId = null): void
    {
        collect($userIds)->filter()->map(fn ($id) => (int) $id)->unique()
            ->reject(fn ($id) => $exceptId && $id === $exceptId)
            ->each(fn ($id) => SocmedNotification::create([
                'user_id' => $id,
                'title' => $title,
                'message' => $message,
                'type' => $type,
                'link' => $link,
            ]));
    }

    private function productionUserIds(): array
    {
        return User::whereHas('roles', fn ($q) => $q->whereIn('name', ['production_team', 'social_media_analyst']))->pluck('id')->all();
    }

    // ──────────────────────────────────────────────────────────────────────
    // OPTIONS (dropdown searchable)
    // ──────────────────────────────────────────────────────────────────────

    public function branchOptions(Request $request): JsonResponse
    {
        if (!$this->can($request, P::CREATE) && !$this->can($request, P::VIEW)) return $this->deny();

        $s = trim((string) $request->input('search', ''));
        $rows = Branch::query()
            ->where('is_active', true)
            ->when($s !== '', fn ($q) => $q->where(fn ($w) => $w->where('name', 'like', "%{$s}%")
                ->orWhere('city', 'like', "%{$s}%")
                ->orWhere('code', 'like', "%{$s}%")
                ->orWhere('province', 'like', "%{$s}%")))
            ->orderBy('city')->orderBy('name')
            ->limit(50)
            ->get(['id', 'code', 'name', 'city', 'province']);

        return response()->json(['status' => 'success', 'data' => $rows]);
    }

    // ──────────────────────────────────────────────────────────────────────
    // MASTER: Email & Telepon
    // ──────────────────────────────────────────────────────────────────────

    public function listEmails(Request $request): JsonResponse
    {
        if (!$this->can($request, P::CREATE) && !$this->can($request, P::MASTER)) return $this->deny();
        $s = trim((string) $request->input('search', ''));
        $rows = HrContactEmail::query()
            ->when(!$request->boolean('include_inactive'), fn ($q) => $q->where('is_active', true))
            ->when($s !== '', fn ($q) => $q->where(fn ($w) => $w->where('email', 'like', "%{$s}%")->orWhere('label', 'like', "%{$s}%")))
            ->orderBy('label')->orderBy('email')->limit(100)->get();
        return response()->json(['status' => 'success', 'data' => $rows]);
    }

    public function storeEmail(Request $request): JsonResponse
    {
        if (!$this->can($request, P::MASTER)) return $this->deny();
        $data = $request->validate([
            'label' => ['nullable', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:191', 'unique:hr_contact_emails,email'],
            'is_active' => ['nullable', 'boolean'],
        ]);
        $row = HrContactEmail::create($data + ['is_active' => true]);
        return response()->json(['status' => 'success', 'message' => 'Email berhasil ditambahkan.', 'data' => $row], 201);
    }

    public function updateEmail(Request $request, $id): JsonResponse
    {
        if (!$this->can($request, P::MASTER)) return $this->deny();
        $row = HrContactEmail::findOrFail($id);
        $data = $request->validate([
            'label' => ['nullable', 'string', 'max:150'],
            'email' => ['sometimes', 'email', 'max:191', Rule::unique('hr_contact_emails', 'email')->ignore($row->id)],
            'is_active' => ['nullable', 'boolean'],
        ]);
        $row->update($data);
        return response()->json(['status' => 'success', 'message' => 'Email berhasil diperbarui.', 'data' => $row]);
    }

    public function deleteEmail(Request $request, $id): JsonResponse
    {
        if (!$this->can($request, P::MASTER)) return $this->deny();
        HrContactEmail::findOrFail($id)->delete();
        return response()->json(['status' => 'success', 'message' => 'Email berhasil dihapus.']);
    }

    public function listPhones(Request $request): JsonResponse
    {
        if (!$this->can($request, P::CREATE) && !$this->can($request, P::MASTER)) return $this->deny();
        $s = trim((string) $request->input('search', ''));
        $digits = preg_replace('/\D/', '', $s);
        $rows = HrContactPhone::query()
            ->when(!$request->boolean('include_inactive'), fn ($q) => $q->where('is_active', true))
            ->when($s !== '', fn ($q) => $q->where(function ($w) use ($s, $digits) {
                $w->where('phone', 'like', "%{$s}%")->orWhere('label', 'like', "%{$s}%");
                if ($digits !== '') $w->orWhere('phone', 'like', "%{$digits}%");
            }))
            ->orderBy('label')->orderBy('phone')->limit(100)->get();
        return response()->json(['status' => 'success', 'data' => $rows]);
    }

    public function storePhone(Request $request): JsonResponse
    {
        if (!$this->can($request, P::MASTER)) return $this->deny();
        $data = $request->validate([
            'label' => ['nullable', 'string', 'max:150'],
            'phone' => ['required', 'string', 'max:30', 'regex:/^[0-9+\-\s()]+$/', 'unique:hr_contact_phones,phone'],
            'is_active' => ['nullable', 'boolean'],
        ]);
        $row = HrContactPhone::create($data + ['is_active' => true]);
        return response()->json(['status' => 'success', 'message' => 'Nomor telepon berhasil ditambahkan.', 'data' => $row], 201);
    }

    public function updatePhone(Request $request, $id): JsonResponse
    {
        if (!$this->can($request, P::MASTER)) return $this->deny();
        $row = HrContactPhone::findOrFail($id);
        $data = $request->validate([
            'label' => ['nullable', 'string', 'max:150'],
            'phone' => ['sometimes', 'string', 'max:30', 'regex:/^[0-9+\-\s()]+$/', Rule::unique('hr_contact_phones', 'phone')->ignore($row->id)],
            'is_active' => ['nullable', 'boolean'],
        ]);
        $row->update($data);
        return response()->json(['status' => 'success', 'message' => 'Nomor telepon berhasil diperbarui.', 'data' => $row]);
    }

    public function deletePhone(Request $request, $id): JsonResponse
    {
        if (!$this->can($request, P::MASTER)) return $this->deny();
        HrContactPhone::findOrFail($id)->delete();
        return response()->json(['status' => 'success', 'message' => 'Nomor telepon berhasil dihapus.']);
    }

    // ──────────────────────────────────────────────────────────────────────
    // MASTER: Template Jabatan & Kualifikasi
    // ──────────────────────────────────────────────────────────────────────

    public function listTemplates(Request $request): JsonResponse
    {
        if (!$this->can($request, P::CREATE) && !$this->can($request, P::MASTER)) return $this->deny();
        return response()->json(['status' => 'success', 'data' => HrJobTemplate::orderBy('name')->get()]);
    }

    public function storeTemplate(Request $request): JsonResponse
    {
        if (!$this->can($request, P::MASTER)) return $this->deny();
        $data = $request->validate([
            'name' => ['required', 'string', 'max:150', 'unique:hr_job_templates,name'],
            'position_title' => ['required', 'string', 'max:191'],
            'qualifications' => ['required', 'string'],
        ]);
        $uid = $request->user()->id;
        $row = HrJobTemplate::create($data + ['created_by' => $uid, 'updated_by' => $uid]);
        return response()->json(['status' => 'success', 'message' => 'Template berhasil disimpan.', 'data' => $row], 201);
    }

    public function updateTemplate(Request $request, $id): JsonResponse
    {
        if (!$this->can($request, P::MASTER)) return $this->deny();
        $row = HrJobTemplate::findOrFail($id);
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:150', Rule::unique('hr_job_templates', 'name')->ignore($row->id)],
            'position_title' => ['sometimes', 'string', 'max:191'],
            'qualifications' => ['sometimes', 'string'],
        ]);
        // Request lama menyimpan snapshot jabatan/kualifikasi sendiri, sehingga tidak ikut berubah.
        $row->update($data + ['updated_by' => $request->user()->id]);
        return response()->json(['status' => 'success', 'message' => 'Template berhasil diperbarui.', 'data' => $row]);
    }

    public function deleteTemplate(Request $request, $id): JsonResponse
    {
        if (!$this->can($request, P::MASTER)) return $this->deny();
        HrJobTemplate::findOrFail($id)->delete(); // FK di request = nullOnDelete, snapshot tetap utuh
        return response()->json(['status' => 'success', 'message' => 'Template berhasil dihapus.']);
    }

    // ──────────────────────────────────────────────────────────────────────
    // HR REQUEST
    // ──────────────────────────────────────────────────────────────────────

    public function index(Request $request): JsonResponse
    {
        if (!$this->can($request, P::VIEW)) return $this->deny();

        $q = HrDesignRequest::with(['creator:id,name,division', 'assignee:id,name', 'branch:id,name,city']);

        if ($request->filled('request_type') && $request->request_type !== 'all') {
            $q->where('request_type', $request->request_type);
        }
        if ($request->filled('status') && $request->status !== 'all') {
            $q->where('status', $request->status);
        }
        if ($request->filled('date_from')) $q->whereDate('created_at', '>=', $request->date_from);
        if ($request->filled('date_to')) $q->whereDate('created_at', '<=', $request->date_to);
        if ($request->boolean('mine')) $q->where('created_by', $request->user()->id);

        if ($request->filled('search')) {
            $s = trim($request->search);
            $q->where(fn ($w) => $w->where('request_code', 'like', "%{$s}%")
                ->orWhere('position_title', 'like', "%{$s}%")
                ->orWhere('branch_label', 'like', "%{$s}%")
                ->orWhere('notes', 'like', "%{$s}%")
                ->orWhere('details', 'like', "%{$s}%"));
        }

        $perPage = min((int) $request->input('per_page', 15), 100);
        return response()->json(['status' => 'success', 'data' => $q->orderByDesc('id')->paginate($perPage)]);
    }

    public function show(Request $request, $id): JsonResponse
    {
        if (!$this->can($request, P::VIEW)) return $this->deny();
        $row = HrDesignRequest::with(['creator:id,name,division,email', 'assignee:id,name', 'branch', 'template:id,name', 'logs.user:id,name'])->findOrFail($id);
        return response()->json(['status' => 'success', 'data' => $row]);
    }

    private function rules(string $type, bool $partial = false): array
    {
        $req = $partial ? 'sometimes' : 'required';
        $common = [
            'notes' => ['nullable', 'string', 'max:5000'],
            'deadline_at' => ['nullable', 'date', $partial ? 'nullable' : 'after_or_equal:today'],
            'priority' => ['nullable', Rule::in(['low', 'normal', 'high', 'urgent'])],
        ];

        if ($type === HrDesignRequest::TYPE_LOKER) {
            return $common + [
                'branch_id' => [$req, 'integer', 'exists:branches,id'],
                'contact_email_id' => [$req, 'integer', 'exists:hr_contact_emails,id'],
                'contact_phone_id' => [$req, 'integer', 'exists:hr_contact_phones,id'],
                'template_id' => ['nullable', 'integer', 'exists:hr_job_templates,id'],
                'position_title' => [$req, 'string', 'max:191'],
                'qualifications' => [$req, 'string', 'max:20000'],
            ];
        }

        // Design ID Card: Nama Lengkap, NIP, Upload Foto, Alasan Pengajuan
        return $common + [
            'full_name' => [$req, 'string', 'max:150'],
            'nip' => [$req, 'string', 'max:50'],
            'photo' => [$partial ? 'nullable' : 'required', 'file', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'reason' => [$req, 'string', 'max:2000'],
        ];
    }

    private function fillSnapshots(array $data): array
    {
        if (!empty($data['branch_id'])) {
            $b = Branch::find($data['branch_id']);
            $data['branch_label'] = $b ? trim(($b->city ? $b->city . ' - ' : '') . $b->name) : null;
        }
        if (!empty($data['contact_email_id'])) {
            $data['contact_email'] = HrContactEmail::find($data['contact_email_id'])?->email;
        }
        if (!empty($data['contact_phone_id'])) {
            $data['contact_phone'] = HrContactPhone::find($data['contact_phone_id'])?->phone;
        }
        return $data;
    }

    /** Susun details ID Card (full_name, nip, reason, photo_path) dan simpan foto. */
    private function buildIdCardDetails(Request $request, array $data, array $existing = []): array
    {
        $details = $existing;
        foreach (['full_name', 'nip', 'reason'] as $k) {
            if (array_key_exists($k, $data)) $details[$k] = $data[$k];
            unset($data[$k]);
        }
        if ($request->hasFile('photo')) {
            $details['photo_path'] = '/storage/' . $request->file('photo')->store('hr_id_card_photos', 'public');
        }
        unset($data['photo']);
        $data['details'] = $details;
        return $data;
    }

    public function store(Request $request): JsonResponse
    {
        if (!$this->can($request, P::CREATE)) return $this->deny('Hanya HR yang dapat mengajukan HR Request.');

        $type = $request->validate([
            'request_type' => ['required', Rule::in(array_keys(HrDesignRequest::TYPES))],
        ])['request_type'];

        $data = $this->fillSnapshots($request->validate($this->rules($type)));
        $user = $request->user();

        // Jangan memaksakan field Design Loker ke ID Card (dan sebaliknya)
        if ($type === HrDesignRequest::TYPE_ID_CARD) {
            $data = $this->buildIdCardDetails($request, $data);
        }

        $row = DB::transaction(function () use ($data, $type, $user) {
            $row = HrDesignRequest::create($data + [
                'request_code' => HrDesignRequest::generateCode(),
                'request_type' => $type,
                'division' => $user->division ?: 'HR',
                'priority' => $data['priority'] ?? 'normal',
                'status' => 'pending',
                'created_by' => $user->id,
            ]);
            $this->log($row, 'status', null, 'pending', 'HR Request diajukan', $user->id);
            return $row;
        });

        $this->notify(
            $this->productionUserIds(),
            "HR Request Baru ({$row->type_label})",
            "{$user->name} mengajukan {$row->type_label} {$row->request_code}" . ($row->position_title ? " – {$row->position_title}" : ''),
            'info',
            '/production/queue',
            $user->id
        );

        return response()->json([
            'status' => 'success',
            'message' => "HR Request {$row->request_code} berhasil diajukan ke Tim Produksi.",
            'data' => $row->load(['creator:id,name', 'branch:id,name,city']),
        ], 201);
    }

    public function update(Request $request, $id): JsonResponse
    {
        $row = HrDesignRequest::findOrFail($id);
        $isProd = $this->canProduce($request);
        if (!$this->can($request, P::CREATE) && !$isProd) return $this->deny();
        if (!$isProd && !in_array($row->status, ['pending', 'revision'], true)) {
            return $this->deny('Request yang sedang dikerjakan / selesai tidak dapat diedit.');
        }
        $data = $this->fillSnapshots($request->validate($this->rules($row->request_type, true)));
        if ($row->request_type === HrDesignRequest::TYPE_ID_CARD) {
            $data = $this->buildIdCardDetails($request, $data, $row->details ?? []);
        }
        $row->update($data);
        $this->log($row, 'note', null, null, 'Data request diperbarui oleh pengaju', $request->user()->id);
        return response()->json(['status' => 'success', 'message' => 'HR Request berhasil diperbarui.', 'data' => $row->fresh()]);
    }

    public function destroy(Request $request, $id): JsonResponse
    {
        $row = HrDesignRequest::findOrFail($id);
        $user = $request->user();
        $isAdmin = $user->hasRole(['super_admin', 'admin']);
        if (!$isAdmin && ((int) $row->created_by !== (int) $user->id || $row->status !== 'pending')) {
            return $this->deny('Hanya request berstatus Pending milik Anda yang dapat dihapus.');
        }
        $row->delete();
        return response()->json(['status' => 'success', 'message' => 'HR Request berhasil dihapus.']);
    }

    // ──────────────────────────────────────────────────────────────────────
    // PRODUKSI: ambil, status, catatan, link hasil
    // ──────────────────────────────────────────────────────────────────────

    public function take(Request $request, $id): JsonResponse
    {
        if (!$this->canProduce($request)) return $this->deny();
        $row = HrDesignRequest::findOrFail($id);
        $user = $request->user();
        $assignTo = $request->filled('assigned_to') ? (int) $request->assigned_to : $user->id;
        if (!User::whereKey($assignTo)->exists()) {
            return response()->json(['status' => 'error', 'message' => 'PIC tidak valid.'], 422);
        }

        $from = $row->status;

        // PIC terkunci: hanya bisa diambil jika belum ada PIC (atomic, mencegah rebutan)
        $claimed = HrDesignRequest::where('id', $row->id)->whereNull('assigned_to')->update(['assigned_to' => $assignTo]);
        if (!$claimed) {
            $current = $row->fresh()->assignee?->name ?? 'PIC lain';
            return response()->json([
                'status' => 'error',
                'message' => "Pekerjaan ini sudah diambil oleh {$current} dan tidak dapat diambil ulang.",
            ], 409);
        }
        $row->refresh();
        if (in_array($row->status, ['pending', 'revision'], true)) {
            $row->status = 'in_progress';
            $row->started_at = $row->started_at ?? now();
        }
        $row->save();

        $pic = User::find($assignTo)?->name;
        $this->log($row, 'assign', $from, $row->status, "Dikerjakan oleh {$pic}", $user->id);
        $this->notify([$row->created_by], "Request {$row->request_code} Sedang Dikerjakan",
            "{$row->type_label} Anda sedang dikerjakan oleh {$pic}.", 'info', '/hr/requests', $user->id);
        if ($assignTo !== (int) $user->id) {
            $this->notify([$assignTo], 'Tugas HR Request Baru', "Anda ditugaskan mengerjakan {$row->request_code}.", 'info', '/production/queue');
        }

        return response()->json(['status' => 'success', 'message' => 'Pekerjaan berhasil diambil.', 'data' => $row->fresh(['assignee:id,name', 'logs.user:id,name'])]);
    }

    public function updateStatus(Request $request, $id): JsonResponse
    {
        if (!$this->canProduce($request)) return $this->deny();
        $row = HrDesignRequest::findOrFail($id);
        $data = $request->validate([
            'status' => ['required', Rule::in(array_keys(HrDesignRequest::STATUSES))],
            'note' => ['nullable', 'string', 'max:5000'],
            'result_link' => ['nullable', 'url', 'max:2000'],
        ]);
        $user = $request->user();
        $new = $data['status'];
        $note = trim($data['note'] ?? '');

        if (in_array($new, ['revision', 'rejected'], true) && $note === '') {
            return response()->json(['status' => 'error', 'message' => 'Catatan wajib diisi untuk status Revision / Rejected.'], 422);
        }
        if (!empty($data['result_link'])) $row->result_link = $data['result_link'];
        if ($new === 'completed' && empty($row->result_link)) {
            return response()->json(['status' => 'error', 'message' => 'Link hasil desain wajib diisi sebelum menandai Completed.'], 422);
        }

        $from = $row->status;
        $row->status = $new;
        if ($new === 'in_progress') {
            $row->started_at = $row->started_at ?? now();
            $row->assigned_to = $row->assigned_to ?? $user->id;
        }
        if ($new === 'revision') $row->revision_note = $note;
        $row->completed_at = $new === 'completed' ? now() : null;
        $row->save();

        $this->log($row, 'status', $from, $new, $note ?: null, $user->id);

        $label = HrDesignRequest::STATUSES[$new];
        $msg = "Status {$row->request_code} ({$row->type_label}) menjadi {$label}." . ($note ? " Catatan: {$note}" : '');
        if ($new === 'completed') $msg .= ' Link hasil desain sudah tersedia.';
        $type = match ($new) { 'revision' => 'warning', 'rejected' => 'danger', 'completed' => 'success', default => 'info' };
        $this->notify([$row->created_by, $row->assigned_to], "HR Request: {$label}", $msg, $type, '/hr/requests', $user->id);

        return response()->json(['status' => 'success', 'message' => "Status berhasil diubah menjadi {$label}.", 'data' => $row->fresh(['assignee:id,name', 'logs.user:id,name'])]);
    }

    public function addNote(Request $request, $id): JsonResponse
    {
        $row = HrDesignRequest::findOrFail($id);
        if (!$this->canProduce($request) && !$this->can($request, P::CREATE)) return $this->deny();
        $data = $request->validate(['note' => ['required', 'string', 'max:5000']]);
        $user = $request->user();
        $this->log($row, 'note', null, null, $data['note'], $user->id);

        if ($this->canProduce($request)) {
            $targets = [$row->created_by];
        } else {
            $targets = $row->assigned_to ? [$row->assigned_to] : $this->productionUserIds();
        }
        $this->notify($targets, "Catatan Baru {$row->request_code}", "{$user->name}: {$data['note']}", 'info',
            $this->canProduce($request) ? '/hr/requests' : '/production/queue', $user->id);

        return response()->json(['status' => 'success', 'message' => 'Catatan berhasil ditambahkan.', 'data' => $row->fresh(['logs.user:id,name'])]);
    }

    public function saveResult(Request $request, $id): JsonResponse
    {
        if (!$this->canProduce($request)) return $this->deny();
        $row = HrDesignRequest::findOrFail($id);
        $data = $request->validate(['result_link' => ['required', 'url', 'max:2000']]);
        $row->update(['result_link' => $data['result_link']]);
        $this->log($row, 'result', null, null, 'Link hasil diperbarui: ' . $data['result_link'], $request->user()->id);
        return response()->json(['status' => 'success', 'message' => 'Link hasil berhasil disimpan.', 'data' => $row->fresh()]);
    }
}
