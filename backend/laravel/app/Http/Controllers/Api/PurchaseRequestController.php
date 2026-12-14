<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PurchaseDesignRequest;
use App\Models\PurchaseRequestLog;
use App\Models\SocmedNotification;
use App\Models\User;
use App\Support\HrRequestPermissions as P;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class PurchaseRequestController extends Controller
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

    private function log(PurchaseDesignRequest $req, string $action, ?string $from, ?string $to, ?string $note, ?int $userId): void
    {
        PurchaseRequestLog::create([
            'request_id' => $req->id,
            'action' => $action,
            'from_status' => $from,
            'to_status' => $to,
            'note' => $note,
            'changed_by' => $userId,
            'changed_at' => now(),
        ]);
    }

    private function notify(array $userIds, string $title, string $message, string $type = 'info', string $link = '/purchase/requests', ?int $exceptId = null): void
    {
        collect($userIds)->filter()->map(fn ($id) => (int) $id)->unique()
            ->reject(fn ($id) => $exceptId && $id === $exceptId)
            ->each(fn ($id) => SocmedNotification::create([
                'user_id' => $id, 'title' => $title, 'message' => $message, 'type' => $type, 'link' => $link,
            ]));
    }

    private function productionUserIds(): array
    {
        return User::whereHas('roles', fn ($q) => $q->whereIn('name', ['production_team', 'social_media_analyst']))->pluck('id')->all();
    }

    public function index(Request $request): JsonResponse
    {
        if (!$this->can($request, 'purchase_request.view')) return $this->deny();

        $q = PurchaseDesignRequest::with(['creator:id,name,division', 'assignee:id,name']);
        if ($request->filled('request_type') && $request->request_type !== 'all') $q->where('request_type', $request->request_type);
        if ($request->filled('status') && $request->status !== 'all') $q->where('status', $request->status);
        if ($request->filled('search')) {
            $s = trim($request->search);
            $q->where(fn ($w) => $w->where('request_code', 'like', "%{$s}%")->orWhere('title', 'like', "%{$s}%")->orWhere('description', 'like', "%{$s}%"));
        }

        $perPage = min((int) $request->input('per_page', 15), 100);
        return response()->json(['status' => 'success', 'data' => $q->orderByDesc('id')->paginate($perPage)]);
    }

    public function show(Request $request, $id): JsonResponse
    {
        if (!$this->can($request, 'purchase_request.view')) return $this->deny();
        $row = PurchaseDesignRequest::with(['creator:id,name,division,email', 'assignee:id,name', 'logs.user:id,name'])->findOrFail($id);
        return response()->json(['status' => 'success', 'data' => $row]);
    }

    public function store(Request $request): JsonResponse
    {
        if (!$this->can($request, 'purchase_request.create')) return $this->deny('Anda tidak memiliki izin mengajukan Purchase Request.');

        $type = $request->validate([
            'request_type' => ['required', Rule::in(array_keys(PurchaseDesignRequest::TYPES))],
        ])['request_type'];

        $common = [
            'reference_link' => ['nullable', 'url', 'max:1000'],
            'deadline_at' => ['nullable', 'date', 'after_or_equal:today'],
            'priority' => ['nullable', Rule::in(['low', 'normal', 'high', 'urgent'])],
        ];

        $typeRules = match ($type) {
            'spanduk_toko' => [
                'details' => ['required', 'array'],
                'details.ukuran' => ['required', 'string', 'max:100'],
                'details.jumlah' => ['required', 'integer', 'min:1'],
                'details.nama_toko' => ['required', 'string', 'max:150'],
                'details.alamat_toko' => ['required', 'string', 'max:500'],
                'details.no_telepon_toko' => ['required', 'string', 'max:50'],
            ],
            'kartu_nama' => [
                'details' => ['required', 'array'],
                'details.jumlah_box' => ['required', 'integer', 'min:1'],
                'details.nama_lengkap' => ['required', 'string', 'max:150'],
                'details.jabatan' => ['required', 'string', 'max:150'],
                'details.email_cabang' => ['required', 'email', 'max:191'],
                'details.nomor_telepon' => ['required', 'string', 'max:50'],
            ],
            'karangan_bunga' => [
                'details' => ['required', 'array'],
                'details.kalimat' => ['required', 'string', 'max:1000'],
                'details.ukuran' => ['required', 'string', 'max:100'],
            ],
            default => [
                'title' => ['required', 'string', 'max:191'],
                'description' => ['required', 'string', 'max:20000'],
            ],
        };

        $data = $request->validate($common + $typeRules);
        $data['request_type'] = $type;

        if ($type === 'spanduk_toko') {
            $d = $data['details'];
            $data['title'] = "Spanduk: {$d['nama_toko']} ({$d['ukuran']} x {$d['jumlah']})";
            $data['description'] = "Nama Toko: {$d['nama_toko']}\nUkuran: {$d['ukuran']}\nJumlah: {$d['jumlah']}\nAlamat: {$d['alamat_toko']}\nNo. Telp: {$d['no_telepon_toko']}";
        } elseif ($type === 'kartu_nama') {
            $d = $data['details'];
            $data['title'] = "Kartu Nama: {$d['nama_lengkap']} ({$d['jumlah_box']} box)";
            $data['description'] = "Nama: {$d['nama_lengkap']}\nJabatan: {$d['jabatan']}\nJumlah Box: {$d['jumlah_box']}\nEmail Cabang: {$d['email_cabang']}\nNo. Telp: {$d['nomor_telepon']}";
        } elseif ($type === 'karangan_bunga') {
            $d = $data['details'];
            $data['title'] = "Karangan Bunga ({$d['ukuran']})";
            $data['description'] = "Ukuran: {$d['ukuran']}\nKalimat:\n{$d['kalimat']}";
        }

        $user = $request->user();
        $row = DB::transaction(function () use ($data, $user) {
            $row = PurchaseDesignRequest::create($data + [
                'request_code' => PurchaseDesignRequest::generateCode(),
                'division' => $user->division ?: 'Purchase',
                'priority' => $data['priority'] ?? 'normal',
                'status' => 'pending',
                'created_by' => $user->id,
            ]);
            $this->log($row, 'status', null, 'pending', 'Purchase Request diajukan', $user->id);
            return $row;
        });

        $this->notify($this->productionUserIds(), "Purchase Request Baru ({$row->type_label})",
            "{$user->name} mengajukan {$row->request_code} – {$row->title}", 'info', '/production/queue', $user->id);

        return response()->json([
            'status' => 'success',
            'message' => "Purchase Request {$row->request_code} berhasil diajukan ke Tim Produksi.",
            'data' => $row->load(['creator:id,name']),
        ], 201);
    }

    public function update(Request $request, $id): JsonResponse
    {
        $row = PurchaseDesignRequest::findOrFail($id);
        $isProd = $this->canProduce($request);
        if (!$this->can($request, 'purchase_request.create') && !$isProd) return $this->deny();
        if (!$isProd && !in_array($row->status, ['pending', 'revision'], true)) {
            return $this->deny('Request yang sedang dikerjakan / selesai tidak dapat diedit.');
        }

        $data = $request->validate([
            'request_type' => ['sometimes', Rule::in(array_keys(PurchaseDesignRequest::TYPES))],
            'title' => ['sometimes', 'string', 'max:191'],
            'description' => ['sometimes', 'string', 'max:20000'],
            'reference_link' => ['nullable', 'url', 'max:1000'],
            'deadline_at' => ['nullable', 'date'],
            'priority' => ['nullable', Rule::in(['low', 'normal', 'high', 'urgent'])],
        ]);

        $row->update($data);
        $this->log($row, 'note', null, null, 'Data request diperbarui', $request->user()->id);
        return response()->json(['status' => 'success', 'message' => 'Purchase Request berhasil diperbarui.', 'data' => $row->fresh()]);
    }

    public function destroy(Request $request, $id): JsonResponse
    {
        $row = PurchaseDesignRequest::findOrFail($id);
        $user = $request->user();
        $isAdmin = $user->hasRole(['super_admin', 'admin']) || $this->canProduce($request);
        if (!$isAdmin && ((int) $row->created_by !== (int) $user->id || $row->status !== 'pending')) {
            return $this->deny('Hanya request berstatus Pending milik Anda yang dapat dihapus.');
        }
        $row->delete();
        return response()->json(['status' => 'success', 'message' => 'Purchase Request berhasil dihapus.']);
    }

    public function take(Request $request, $id): JsonResponse
    {
        if (!$this->canProduce($request)) return $this->deny();
        $row = PurchaseDesignRequest::findOrFail($id);
        $user = $request->user();
        $assignTo = $request->filled('assigned_to') ? (int) $request->assigned_to : $user->id;

        $from = $row->status;
        $claimed = PurchaseDesignRequest::where('id', $row->id)->whereNull('assigned_to')->update(['assigned_to' => $assignTo]);
        if (!$claimed) {
            $current = $row->fresh()->assignee?->name ?? 'PIC lain';
            return response()->json(['status' => 'error', 'message' => "Pekerjaan ini sudah diambil oleh {$current} dan tidak dapat diambil ulang."], 409);
        }

        $row->refresh();
        if (in_array($row->status, ['pending', 'revision'], true)) {
            $row->status = 'in_progress';
            $row->started_at = $row->started_at ?? now();
        }
        $row->save();

        $pic = User::find($assignTo)?->name;
        $this->log($row, 'assign', $from, $row->status, "Dikerjakan oleh {$pic}", $user->id);
        $this->notify([$row->created_by], "Request {$row->request_code} Sedang Dikerjakan", "{$row->title} sedang dikerjakan oleh {$pic}.", 'info', '/purchase/requests', $user->id);

        return response()->json(['status' => 'success', 'message' => 'Pekerjaan berhasil diambil.', 'data' => $row->fresh(['assignee:id,name', 'logs.user:id,name'])]);
    }

    public function updateStatus(Request $request, $id): JsonResponse
    {
        if (!$this->canProduce($request)) return $this->deny();
        $row = PurchaseDesignRequest::findOrFail($id);
        $data = $request->validate([
            'status' => ['required', Rule::in(array_keys(PurchaseDesignRequest::STATUSES))],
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

        $label = PurchaseDesignRequest::STATUSES[$new];
        $type = match ($new) { 'revision' => 'warning', 'rejected' => 'danger', 'completed' => 'success', default => 'info' };
        $this->notify([$row->created_by, $row->assigned_to], "Purchase Request: {$label}", "Status {$row->request_code} menjadi {$label}.", $type, '/purchase/requests', $user->id);

        return response()->json(['status' => 'success', 'message' => "Status berhasil diubah menjadi {$label}.", 'data' => $row->fresh(['assignee:id,name', 'logs.user:id,name'])]);
    }

    public function addNote(Request $request, $id): JsonResponse
    {
        $row = PurchaseDesignRequest::findOrFail($id);
        if (!$this->canProduce($request) && !$this->can($request, 'purchase_request.create')) return $this->deny();
        $data = $request->validate(['note' => ['required', 'string', 'max:5000']]);
        $this->log($row, 'note', null, null, $data['note'], $request->user()->id);
        return response()->json(['status' => 'success', 'message' => 'Catatan berhasil ditambahkan.', 'data' => $row->fresh(['logs.user:id,name'])]);
    }
}
