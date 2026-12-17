<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\BudgetAnnualBudget;
use App\Models\BudgetBillboard;
use App\Models\BudgetCategory;
use App\Models\BudgetInvoice;
use App\Models\BudgetPayment;
use App\Models\BudgetProgram;
use App\Models\BudgetRequest;
use App\Models\BudgetTaxRule;
use App\Services\BudgetMarketingService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class BudgetMarketingController extends Controller
{
    protected BudgetMarketingService $service;

    public function __construct(BudgetMarketingService $service)
    {
        $this->service = $service;
    }

    // ==========================================
    // 1. DASHBOARD MONITORING BUDGET
    // ==========================================
    public function dashboard(Request $request): JsonResponse
    {
        $year = (int)$request->input('year', date('Y'));
        $basis = in_array(strtolower($request->input('basis')), ['invoice', 'payment']) ? strtolower($request->input('basis')) : 'invoice';
        $categoryId = $request->input('category_id');

        $data = $this->service->getDashboardData($year, $basis, $categoryId);

        return response()->json([
            'status' => 'success',
            'data' => $data,
        ]);
    }

    public function programDetail(Request $request, string $programId): JsonResponse
    {
        $year = (int)$request->input('year', date('Y'));
        $data = $this->service->getProgramDetail($programId, $year);

        return response()->json([
            'status' => 'success',
            'data' => $data,
        ]);
    }

    // ==========================================
    // 2. MASTER DATA: DIVISI & SUB DIVISI
    // ==========================================
    public function listCategories(Request $request): JsonResponse
    {
        $query = BudgetCategory::withCount('programs')->orderBy('category_id')->orderBy('subcategory_id');

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('category_id') && $request->category_id !== 'all') {
            $query->where('category_id', $request->category_id);
        }

        if ($request->filled('search')) {
            $s = trim($request->search);
            $query->where(function ($q) use ($s) {
                $q->where('subcategory_id', 'like', "%{$s}%")
                  ->orWhere('subcategory_name', 'like', "%{$s}%")
                  ->orWhere('category_name', 'like', "%{$s}%");
            });
        }

        $data = $request->has('all') ? $query->get() : $query->paginate(30);

        return response()->json([
            'status' => 'success',
            'data' => $data,
        ]);
    }

    public function storeCategory(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'string', 'max:50'],
            'category_name' => ['required', 'string', 'max:150'],
            'subcategory_id' => ['required', 'string', 'max:50', 'unique:budget_categories,subcategory_id', 'regex:/^[A-Z0-9][A-Z0-9_-]{1,23}$/'],
            'subcategory_name' => ['required', 'string', 'max:150'],
            'status' => ['nullable', Rule::in(['Aktif', 'Nonaktif'])],
        ], [
            'subcategory_id.regex' => 'Kode Sub Divisi hanya boleh huruf besar, angka, tanda - dan _ (2 sampai 24 karakter).',
            'subcategory_id.unique' => 'Kode Sub Divisi sudah terdaftar.',
        ]);

        $validated['status'] = $validated['status'] ?? 'Aktif';
        $category = BudgetCategory::create($validated);

        $this->service->logAudit('create', 'category', $category->subcategory_id, null, $category->toArray());

        return response()->json([
            'status' => 'success',
            'message' => 'Sub Divisi berhasil ditambahkan.',
            'data' => $category,
        ], 201);
    }

    public function updateCategory(Request $request, $id): JsonResponse
    {
        $category = BudgetCategory::findOrFail($id);

        $validated = $request->validate([
            'category_id' => ['sometimes', 'string', 'max:50'],
            'category_name' => ['sometimes', 'string', 'max:150'],
            'subcategory_name' => ['sometimes', 'string', 'max:150'],
            'status' => ['sometimes', Rule::in(['Aktif', 'Nonaktif'])],
        ]);

        $old = $category->toArray();
        $category->update($validated);
        $this->service->logAudit('update', 'category', $category->subcategory_id, $old, $category->toArray());

        return response()->json([
            'status' => 'success',
            'message' => 'Sub Divisi berhasil diperbarui.',
            'data' => $category,
        ]);
    }

    public function toggleCategoryStatus($id): JsonResponse
    {
        $category = BudgetCategory::findOrFail($id);
        $newStatus = $category->status === 'Aktif' ? 'Nonaktif' : 'Aktif';
        $category->update(['status' => $newStatus]);

        $this->service->logAudit('toggle_status', 'category', $category->subcategory_id, null, ['status' => $newStatus]);

        return response()->json([
            'status' => 'success',
            'message' => "Status Sub Divisi diubah menjadi {$newStatus}.",
            'data' => $category,
        ]);
    }

    // ==========================================
    // 3. MASTER DATA: PROGRAM KERJA
    // ==========================================
    public function listPrograms(Request $request): JsonResponse
    {
        $query = BudgetProgram::with('subcategory')->latest('id');

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('subcategory_id') && $request->subcategory_id !== 'all') {
            $query->where('subcategory_id', $request->subcategory_id);
        }

        if ($request->filled('search')) {
            $s = trim($request->search);
            $query->where(function ($q) use ($s) {
                $q->where('program_id', 'like', "%{$s}%")
                  ->orWhere('name', 'like', "%{$s}%")
                  ->orWhere('pic', 'like', "%{$s}%");
            });
        }

        $data = $request->has('all') ? $query->get() : $query->paginate(30);

        return response()->json([
            'status' => 'success',
            'data' => $data,
        ]);
    }

    public function storeProgram(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'program_id' => ['nullable', 'string', 'max:50', 'unique:budget_programs,program_id'],
            'name' => ['required', 'string', 'max:200'],
            'subcategory_id' => ['required', 'exists:budget_categories,subcategory_id'],
            'pic' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(['Aktif', 'Nonaktif'])],
            'description' => ['nullable', 'string'],
        ]);

        if (empty($validated['program_id'])) {
            $validated['program_id'] = 'PRG-' . strtoupper(Str::random(6));
        }

        $validated['status'] = $validated['status'] ?? 'Aktif';
        $program = BudgetProgram::create($validated);

        $this->service->logAudit('create', 'program', $program->program_id, null, $program->toArray());

        return response()->json([
            'status' => 'success',
            'message' => 'Program kerja berhasil ditambahkan.',
            'data' => $program->load('subcategory'),
        ], 201);
    }

    public function updateProgram(Request $request, $id): JsonResponse
    {
        $program = BudgetProgram::findOrFail($id);

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:200'],
            'subcategory_id' => ['sometimes', 'exists:budget_categories,subcategory_id'],
            'pic' => ['nullable', 'string', 'max:100'],
            'status' => ['sometimes', Rule::in(['Aktif', 'Nonaktif'])],
            'description' => ['nullable', 'string'],
        ]);

        $old = $program->toArray();
        $program->update($validated);
        $this->service->logAudit('update', 'program', $program->program_id, $old, $program->toArray());

        return response()->json([
            'status' => 'success',
            'message' => 'Program kerja berhasil diperbarui.',
            'data' => $program->load('subcategory'),
        ]);
    }

    public function toggleProgramStatus($id): JsonResponse
    {
        $program = BudgetProgram::findOrFail($id);
        $newStatus = $program->status === 'Aktif' ? 'Nonaktif' : 'Aktif';
        $program->update(['status' => $newStatus]);

        $this->service->logAudit('toggle_status', 'program', $program->program_id, null, ['status' => $newStatus]);

        return response()->json([
            'status' => 'success',
            'message' => "Status Program kerja diubah menjadi {$newStatus}.",
            'data' => $program,
        ]);
    }

    // ==========================================
    // 4. MASTER RUMUS PAJAK
    // ==========================================
    public function listTaxRules(Request $request): JsonResponse
    {
        $query = BudgetTaxRule::withCount('invoices')->orderBy('rule_id');

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        $data = $query->get();

        return response()->json([
            'status' => 'success',
            'data' => $data,
        ]);
    }

    public function storeTaxRule(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'rule_id' => ['required', 'string', 'max:50', 'unique:budget_tax_rules,rule_id'],
            'name' => ['required', 'string', 'max:150'],
            'is_ppn_included' => ['required', 'boolean'],
            'dpp_factor' => ['required', 'numeric', 'min:0', 'max:1'],
            'ppn_rate' => ['required', 'numeric', 'min:0', 'max:100'],
            'pph_rate' => ['required', 'numeric', 'min:0', 'max:100'],
            'status' => ['nullable', Rule::in(['Aktif', 'Nonaktif'])],
            'description' => ['nullable', 'string'],
        ]);

        $validated['status'] = $validated['status'] ?? 'Aktif';
        $rule = BudgetTaxRule::create($validated);

        $this->service->logAudit('create', 'tax_rule', $rule->rule_id, null, $rule->toArray());

        return response()->json([
            'status' => 'success',
            'message' => 'Rumus pajak berhasil ditambahkan.',
            'data' => $rule,
        ], 201);
    }

    public function updateTaxRule(Request $request, $id): JsonResponse
    {
        $rule = BudgetTaxRule::findOrFail($id);

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:150'],
            'is_ppn_included' => ['sometimes', 'boolean'],
            'dpp_factor' => ['sometimes', 'numeric', 'min:0', 'max:1'],
            'ppn_rate' => ['sometimes', 'numeric', 'min:0', 'max:100'],
            'pph_rate' => ['sometimes', 'numeric', 'min:0', 'max:100'],
            'status' => ['sometimes', Rule::in(['Aktif', 'Nonaktif'])],
            'description' => ['nullable', 'string'],
        ]);

        $old = $rule->toArray();
        $rule->update($validated);
        $this->service->logAudit('update', 'tax_rule', $rule->rule_id, $old, $rule->toArray());

        return response()->json([
            'status' => 'success',
            'message' => 'Rumus pajak berhasil diperbarui.',
            'data' => $rule,
        ]);
    }

    public function toggleTaxRuleStatus($id): JsonResponse
    {
        $rule = BudgetTaxRule::findOrFail($id);
        $newStatus = $rule->status === 'Aktif' ? 'Nonaktif' : 'Aktif';
        $rule->update(['status' => $newStatus]);

        return response()->json([
            'status' => 'success',
            'message' => "Status rumus pajak diubah menjadi {$newStatus}.",
            'data' => $rule,
        ]);
    }

    public function simulateTax(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'tax_rule_id' => ['required', 'exists:budget_tax_rules,id'],
            'nominal' => ['required', 'numeric', 'min:0'],
            'extra_cost' => ['nullable', 'numeric', 'min:0'],
        ]);

        $rule = BudgetTaxRule::findOrFail($validated['tax_rule_id']);
        $extraCost = (float)($validated['extra_cost'] ?? 0);
        $result = $this->service->calculateTax($rule, (float)$validated['nominal'], $extraCost);

        return response()->json([
            'status' => 'success',
            'data' => array_merge($result, [
                'nominal_awal' => (float)$validated['nominal'],
                'extra_cost' => $extraCost,
                'rule_name' => $rule->name,
                'is_ppn_included' => $rule->is_ppn_included,
            ]),
        ]);
    }

    // ==========================================
    // 5. BUDGET TAHUNAN & DISTRIBUSI 12 BULAN
    // ==========================================
    public function listAnnualBudgets(Request $request): JsonResponse
    {
        $year = (int)$request->input('year', date('Y'));
        $query = BudgetAnnualBudget::with(['program.subcategory', 'creator'])
            ->where('year', $year)
            ->latest('id');

        if ($request->filled('subcategory_id') && $request->subcategory_id !== 'all') {
            $query->whereHas('program', fn($q) => $q->where('subcategory_id', $request->subcategory_id));
        }

        if ($request->filled('category_id') && $request->category_id !== 'all') {
            $query->whereHas('program.subcategory', fn($q) => $q->where('category_id', $request->category_id));
        }

        if ($request->filled('search')) {
            $s = trim($request->search);
            $query->where(function ($q) use ($s) {
                $q->where('budget_id', 'like', "%{$s}%")
                  ->orWhereHas('program', fn($pq) => $pq->where('name', 'like', "%{$s}%")->orWhere('program_id', 'like', "%{$s}%"));
            });
        }

        $budgets = $query->paginate(25);

        return response()->json([
            'status' => 'success',
            'data' => $budgets,
        ]);
    }

    public function storeAnnualBudget(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'year' => ['required', 'integer', 'min:2020', 'max:2035'],
            'program_id' => ['required', 'exists:budget_programs,id'],
            'budget_plan' => ['required', 'numeric', 'min:0'],
            'budget_approved' => ['required', 'numeric', 'min:0'],
            'distribution_type' => ['required', Rule::in(['flat', 'manual'])],
            'plan_m01' => ['nullable', 'numeric', 'min:0'],
            'plan_m02' => ['nullable', 'numeric', 'min:0'],
            'plan_m03' => ['nullable', 'numeric', 'min:0'],
            'plan_m04' => ['nullable', 'numeric', 'min:0'],
            'plan_m05' => ['nullable', 'numeric', 'min:0'],
            'plan_m06' => ['nullable', 'numeric', 'min:0'],
            'plan_m07' => ['nullable', 'numeric', 'min:0'],
            'plan_m08' => ['nullable', 'numeric', 'min:0'],
            'plan_m09' => ['nullable', 'numeric', 'min:0'],
            'plan_m10' => ['nullable', 'numeric', 'min:0'],
            'plan_m11' => ['nullable', 'numeric', 'min:0'],
            'plan_m12' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string'],
        ]);

        // Cek satu program satu budget per tahun
        $exists = BudgetAnnualBudget::where('year', $validated['year'])
            ->where('program_id', $validated['program_id'])
            ->exists();

        if ($exists) {
            return response()->json([
                'status' => 'error',
                'message' => 'Program ini sudah memiliki alokasi budget pada tahun ' . $validated['year'] . '.',
            ], 422);
        }

        $approved = (float)$validated['budget_approved'];

        // Distribusi Flat atau Manual
        if ($validated['distribution_type'] === 'flat') {
            $perMonth = round($approved / 12, 2);
            $lastMonth = $approved - ($perMonth * 11);
            for ($m = 1; $m <= 11; $m++) {
                $validated[sprintf('plan_m%02d', $m)] = $perMonth;
            }
            $validated['plan_m12'] = $lastMonth;
        } else {
            // Validasi manual: total 12 bulan harus sama dengan approved (toleransi Rp 1)
            $totalManual = 0.0;
            for ($m = 1; $m <= 12; $m++) {
                $val = (float)($validated[sprintf('plan_m%02d', $m)] ?? 0);
                $totalManual += $val;
            }
            if (abs($totalManual - $approved) > 1.0) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Total distribusi manual (Rp " . number_format($totalManual, 0, ',', '.') . ") harus sama dengan Budget Approved (Rp " . number_format($approved, 0, ',', '.') . ") toleransi Rp 1.",
                ], 422);
            }
        }

        // Generate ID Budget Otomatis: e.g. BDG-2026-X8Y7
        $validated['budget_id'] = sprintf("BDG-%d-%s", $validated['year'], strtoupper(Str::random(6)));
        $validated['created_by'] = $request->user()?->id;

        $budget = BudgetAnnualBudget::create($validated);
        $this->service->logAudit('create', 'budget', $budget->budget_id, null, $budget->toArray());

        return response()->json([
            'status' => 'success',
            'message' => 'Budget tahunan berhasil disimpan.',
            'data' => $budget->load('program.subcategory'),
        ], 201);
    }

    public function showAnnualBudget($id): JsonResponse
    {
        $budget = BudgetAnnualBudget::with(['program.subcategory', 'requests', 'invoices', 'creator'])->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $budget,
        ]);
    }

    public function updateAnnualBudget(Request $request, $id): JsonResponse
    {
        $budget = BudgetAnnualBudget::findOrFail($id);

        $validated = $request->validate([
            'budget_plan' => ['sometimes', 'numeric', 'min:0'],
            'budget_approved' => ['sometimes', 'numeric', 'min:0'],
            'distribution_type' => ['sometimes', Rule::in(['flat', 'manual'])],
            'plan_m01' => ['nullable', 'numeric', 'min:0'],
            'plan_m02' => ['nullable', 'numeric', 'min:0'],
            'plan_m03' => ['nullable', 'numeric', 'min:0'],
            'plan_m04' => ['nullable', 'numeric', 'min:0'],
            'plan_m05' => ['nullable', 'numeric', 'min:0'],
            'plan_m06' => ['nullable', 'numeric', 'min:0'],
            'plan_m07' => ['nullable', 'numeric', 'min:0'],
            'plan_m08' => ['nullable', 'numeric', 'min:0'],
            'plan_m09' => ['nullable', 'numeric', 'min:0'],
            'plan_m10' => ['nullable', 'numeric', 'min:0'],
            'plan_m11' => ['nullable', 'numeric', 'min:0'],
            'plan_m12' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string'],
        ]);

        $approved = isset($validated['budget_approved']) ? (float)$validated['budget_approved'] : (float)$budget->budget_approved;
        $distType = $validated['distribution_type'] ?? $budget->distribution_type;

        if ($distType === 'flat') {
            $perMonth = round($approved / 12, 2);
            $lastMonth = $approved - ($perMonth * 11);
            for ($m = 1; $m <= 11; $m++) {
                $validated[sprintf('plan_m%02d', $m)] = $perMonth;
            }
            $validated['plan_m12'] = $lastMonth;
        } else {
            $totalManual = 0.0;
            for ($m = 1; $m <= 12; $m++) {
                $key = sprintf('plan_m%02d', $m);
                $val = isset($validated[$key]) ? (float)$validated[$key] : (float)$budget->$key;
                $totalManual += $val;
            }
            if (abs($totalManual - $approved) > 1.0) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Total distribusi manual (Rp " . number_format($totalManual, 0, ',', '.') . ") harus sama dengan Budget Approved (Rp " . number_format($approved, 0, ',', '.') . ") toleransi Rp 1.",
                ], 422);
            }
        }

        $old = $budget->toArray();
        $budget->update($validated);
        $this->service->logAudit('update', 'budget', $budget->budget_id, $old, $budget->toArray());

        return response()->json([
            'status' => 'success',
            'message' => 'Budget tahunan berhasil diperbarui.',
            'data' => $budget->load('program.subcategory'),
        ]);
    }

    // ==========================================
    // 6. PENGAJUAN KEGIATAN (REQUESTS)
    // ==========================================
    public function listRequests(Request $request): JsonResponse
    {
        $query = BudgetRequest::with(['budget.program.subcategory', 'creator', 'approver'])->latest('id');

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('budget_id')) {
            $query->where('budget_id', $request->budget_id);
        }

        if ($request->filled('search')) {
            $s = trim($request->search);
            $query->where(function ($q) use ($s) {
                $q->where('request_id', 'like', "%{$s}%")
                  ->orWhere('activity_name', 'like', "%{$s}%")
                  ->orWhere('vendor_plan', 'like', "%{$s}%");
            });
        }

        $data = $query->paginate(20);

        return response()->json([
            'status' => 'success',
            'data' => $data,
        ]);
    }

    public function storeRequest(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'budget_id' => ['required', 'exists:budget_annual_budgets,id'],
            'submission_date' => ['required', 'date'],
            'activity_name' => ['required', 'string', 'max:200'],
            'vendor_plan' => ['nullable', 'string', 'max:150'],
            'submission_amount' => ['required', 'numeric', 'min:1'],
            'status' => ['nullable', Rule::in(['Draft', 'Diajukan', 'Disetujui', 'Ditolak'])],
            'purpose' => ['nullable', 'string'],
            'benefit' => ['nullable', 'string'],
            'target_kpi' => ['nullable', 'string', 'max:255'],
            'document_link' => ['nullable', 'url'],
            'notes' => ['nullable', 'string'],
        ]);

        $year = date('Y');
        $count = BudgetRequest::whereYear('created_at', $year)->count() + 1;
        $validated['request_id'] = sprintf("REQ-%s-%04d", $year, $count);
        $validated['status'] = $validated['status'] ?? 'Diajukan';
        $validated['created_by'] = $request->user()?->id;

        $req = BudgetRequest::create($validated);
        $this->service->logAudit('create', 'request', $req->request_id, null, $req->toArray());

        return response()->json([
            'status' => 'success',
            'message' => 'Pengajuan kegiatan berhasil dibuat dengan nomor ' . $req->request_id,
            'data' => $req->load('budget.program.subcategory'),
        ], 201);
    }

    public function showRequest($id): JsonResponse
    {
        $req = BudgetRequest::with(['budget.program.subcategory', 'invoices', 'creator', 'approver'])->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $req,
        ]);
    }

    public function updateRequest(Request $request, $id): JsonResponse
    {
        $req = BudgetRequest::findOrFail($id);

        $validated = $request->validate([
            'submission_date' => ['sometimes', 'date'],
            'activity_name' => ['sometimes', 'string', 'max:200'],
            'vendor_plan' => ['nullable', 'string', 'max:150'],
            'submission_amount' => ['sometimes', 'numeric', 'min:1'],
            'purpose' => ['nullable', 'string'],
            'benefit' => ['nullable', 'string'],
            'target_kpi' => ['nullable', 'string', 'max:255'],
            'document_link' => ['nullable', 'url'],
            'notes' => ['nullable', 'string'],
        ]);

        $old = $req->toArray();
        $req->update($validated);
        $this->service->logAudit('update', 'request', $req->request_id, $old, $req->toArray());

        return response()->json([
            'status' => 'success',
            'message' => 'Pengajuan kegiatan berhasil diperbarui.',
            'data' => $req->load('budget.program.subcategory'),
        ]);
    }

    public function updateRequestStatus(Request $request, $id): JsonResponse
    {
        $req = BudgetRequest::findOrFail($id);

        $validated = $request->validate([
            'status' => ['required', Rule::in(['Draft', 'Diajukan', 'Disetujui', 'Ditolak'])],
            'approved_amount' => ['nullable', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string'],
        ]);

        $status = $validated['status'];
        $approvedAmount = $validated['approved_amount'] ?? ($status === 'Disetujui' ? $req->submission_amount : null);

        $old = $req->toArray();
        $req->update([
            'status' => $status,
            'approved_amount' => $approvedAmount,
            'approval_date' => in_array($status, ['Disetujui', 'Ditolak']) ? now() : null,
            'approved_by' => in_array($status, ['Disetujui', 'Ditolak']) ? $request->user()?->id : null,
            'notes' => $validated['notes'] ?? $req->notes,
        ]);

        $this->service->logAudit('status_change', 'request', $req->request_id, $old, $req->toArray());

        return response()->json([
            'status' => 'success',
            'message' => "Status pengajuan kegiatan diubah menjadi {$status}.",
            'data' => $req->load(['budget.program.subcategory', 'approver']),
        ]);
    }

    // ==========================================
    // 7. INVOICE VENDOR & UPLOAD DOKUMEN
    // ==========================================
    public function listInvoices(Request $request): JsonResponse
    {
        $query = BudgetInvoice::with(['budget.program.subcategory', 'taxRule', 'request', 'payments'])->latest('id');

        if ($request->filled('status') && $request->status !== 'all') {
            $query->where('status', $request->status);
        }

        if ($request->filled('year')) {
            $query->whereYear('invoice_date', $request->year);
        }

        if ($request->filled('budget_id')) {
            $query->where('budget_id', $request->budget_id);
        }

        if ($request->filled('search')) {
            $s = trim($request->search);
            $query->where(function ($q) use ($s) {
                $q->where('invoice_id', 'like', "%{$s}%")
                  ->orWhere('invoice_number', 'like', "%{$s}%")
                  ->orWhere('vendor_name', 'like', "%{$s}%")
                  ->orWhere('activity_name', 'like', "%{$s}%");
            });
        }

        $data = $query->paginate(25);

        return response()->json([
            'status' => 'success',
            'data' => $data,
        ]);
    }

    public function storeInvoice(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'budget_id' => ['nullable', 'exists:budget_annual_budgets,id'],
            'program_id' => ['nullable', 'exists:budget_programs,id'],
            'year' => ['nullable', 'integer', 'min:2000', 'max:2100'],
            'request_id' => ['nullable', 'exists:budget_requests,id'],
            'tax_rule_id' => ['nullable', 'exists:budget_tax_rules,id'],
            'vendor_name' => ['required', 'string', 'max:150'],
            'invoice_number' => ['nullable', 'string', 'max:100'],
            'invoice_date' => ['required', 'date'],
            'activity_end_date' => ['nullable', 'date'],
            'due_date' => ['required', 'date'],
            'initial_amount' => ['required', 'numeric', 'min:0'],
            'extra_cost' => ['nullable', 'numeric', 'min:0'],
            'extra_cost_note' => ['nullable', 'string', 'max:255'],
            'dpp' => ['nullable', 'numeric', 'min:0'],
            'ppn' => ['nullable', 'numeric', 'min:0'],
            'pph' => ['nullable', 'numeric', 'min:0'],
            'document_file' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png,doc,docx,xls,xlsx', 'max:8192'],
            'faktur_number' => ['nullable', 'string', 'max:100'],
            'activity_name' => ['nullable', 'string', 'max:200'],
            'period' => ['nullable', 'string', 'max:100'],
            'branch' => ['nullable', 'string', 'max:100'],
            'execution_location' => ['nullable', 'string', 'max:200'],
            'benefit_notes' => ['nullable', 'string'],
            'documentation_link' => ['nullable', 'url'],
            'account_name' => ['nullable', 'string', 'max:150'],
            'account_number' => ['nullable', 'string', 'max:50', 'regex:/^[0-9 .\-]{5,34}$/'],
            'bank_name' => ['nullable', 'string', 'max:100'],
            'handover_date' => ['nullable', 'date'],
        ], [
            'account_number.regex' => 'Nomor rekening hanya boleh berisi angka, spasi, titik, atau tanda - (5 sampai 34 karakter).',
        ]);

        $invNo = trim((string)($validated['invoice_number'] ?? ''));
        if ($invNo !== '' && BudgetInvoice::where('invoice_number', $invNo)->exists()) {
            return response()->json([
                'status' => 'error',
                'message' => 'No. Invoice sudah terdaftar.',
            ], 422);
        }

        $nominal = (float)$validated['initial_amount'];
        $extraCost = (float)($validated['extra_cost'] ?? 0);
        if ($extraCost > $nominal + 0.0001) {
            return response()->json([
                'status' => 'error',
                'message' => 'Biaya tambahan tidak boleh lebih besar dari total nominal disetujui.',
            ], 422);
        }
        $baseNominal = max(0, $nominal - $extraCost);
        $dpp = $baseNominal;
        $ppn = 0;
        $pph = 0;
        $billAmount = $nominal;

        // Jika DPP dikirim manual, gunakan nilai manual; jika tidak, hitung otomatis dari Rumus Pajak (hanya dari nominal pokok)
        if (isset($validated['dpp']) && $validated['dpp'] !== null && $validated['dpp'] !== '') {
            $dpp = (float)$validated['dpp'];
            $ppn = (float)($validated['ppn'] ?? 0);
            $pph = (float)($validated['pph'] ?? 0);
            $billAmount = round($dpp + $ppn - $pph + $extraCost, 2);
            if ($billAmount < 0) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'PPH tidak boleh lebih besar dari DPP + PPN.',
                ], 422);
            }
        } elseif (!empty($validated['tax_rule_id'])) {
            $rule = BudgetTaxRule::find($validated['tax_rule_id']);
            if ($rule) {
                $calc = $this->service->calculateTax($rule, $baseNominal, $extraCost);
                $dpp = $calc['dpp'];
                $ppn = $calc['ppn'];
                $pph = $calc['pph'];
                $billAmount = $calc['bill_amount'];
            }
        }

        $invCarbon = Carbon::parse($validated['invoice_date']);
        $quarter = $this->service->generateQuarterLabel(
            $validated['invoice_date'],
            $validated['activity_end_date'] ?? null
        );

        $budgetId = $validated['budget_id'] ?? null;
        if (!$budgetId) {
            if (empty($validated['program_id'])) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Program atau Budget Tahunan wajib dipilih.',
                ], 422);
            }
            $targetYear = (int)($validated['year'] ?? $invCarbon->year);
            $annualBudget = BudgetAnnualBudget::firstOrCreate(
                ['program_id' => $validated['program_id'], 'year' => $targetYear],
                [
                    'budget_id' => sprintf('BUD-%d-%04d', $targetYear, BudgetAnnualBudget::where('year', $targetYear)->count() + 1),
                    'total_budget' => 0,
                    'monthly_plan' => array_fill(0, 12, 0),
                ]
            );
            $budgetId = $annualBudget->id;
        }

        $year = date('Y');
        $count = BudgetInvoice::whereYear('created_at', $year)->count() + 1;
        $invoiceId = sprintf("INV-%s-%04d", $year, $count);

        $docPath = null;
        if ($request->hasFile('document_file')) {
            $docPath = '/storage/' . $request->file('document_file')->store("budget_invoices/{$invoiceId}", 'public');
        }

        $invoice = BudgetInvoice::create([
            'invoice_id' => $invoiceId,
            'budget_id' => $budgetId,
            'request_id' => $validated['request_id'] ?? null,
            'tax_rule_id' => $validated['tax_rule_id'] ?? null,
            'vendor_name' => $validated['vendor_name'],
            'invoice_number' => $invNo !== '' ? $invNo : null,
            'invoice_date' => $validated['invoice_date'],
            'activity_end_date' => $validated['activity_end_date'] ?? null,
            'due_date' => $validated['due_date'],
            'initial_amount' => $nominal,
            'extra_cost' => $extraCost,
            'extra_cost_note' => $validated['extra_cost_note'] ?? null,
            'dpp' => $dpp,
            'ppn' => $ppn,
            'pph' => $pph,
            'bill_amount' => $billAmount,
            'paid_amount' => 0,
            'status' => 'Unpaid',
            'document_path' => $docPath,
            'faktur_number' => $validated['faktur_number'] ?? null,
            'activity_name' => $validated['activity_name'] ?? null,
            'period' => $validated['period'] ?? null,
            'branch' => $validated['branch'] ?? null,
            'execution_location' => $validated['execution_location'] ?? null,
            'benefit_notes' => $validated['benefit_notes'] ?? null,
            'documentation_link' => $validated['documentation_link'] ?? null,
            'account_name' => $validated['account_name'] ?? null,
            'account_number' => $validated['account_number'] ?? null,
            'bank_name' => $validated['bank_name'] ?? null,
            'handover_date' => $validated['handover_date'] ?? null,
            'quarter' => $quarter,
            'created_by' => $request->user()?->id,
        ]);

        $this->service->logAudit('create', 'invoice', $invoice->invoice_id, null, $invoice->toArray());

        return response()->json([
            'status' => 'success',
            'message' => "Invoice {$invoiceId} berhasil dibuat. Tagihan net: Rp " . number_format($billAmount, 0, ',', '.'),
            'data' => $invoice->load(['budget.program.subcategory', 'taxRule']),
        ], 201);
    }

    public function showInvoice($id): JsonResponse
    {
        $invoice = BudgetInvoice::with(['budget.program.subcategory', 'taxRule', 'request', 'payments.creator', 'creator'])->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $invoice,
        ]);
    }

    public function updateInvoice(Request $request, $id): JsonResponse
    {
        $invoice = BudgetInvoice::findOrFail($id);

        $validated = $request->validate([
            'vendor_name' => ['sometimes', 'string', 'max:150'],
            'invoice_number' => ['nullable', 'string', 'max:100'],
            'invoice_date' => ['sometimes', 'date'],
            'activity_end_date' => ['nullable', 'date'],
            'due_date' => ['sometimes', 'date'],
            'initial_amount' => ['sometimes', 'numeric', 'min:0'],
            'extra_cost' => ['nullable', 'numeric', 'min:0'],
            'extra_cost_note' => ['nullable', 'string', 'max:255'],
            'dpp' => ['nullable', 'numeric', 'min:0'],
            'ppn' => ['nullable', 'numeric', 'min:0'],
            'pph' => ['nullable', 'numeric', 'min:0'],
            'tax_rule_id' => ['nullable', 'exists:budget_tax_rules,id'],
            'document_file' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png,doc,docx,xls,xlsx', 'max:8192'],
            'faktur_number' => ['nullable', 'string', 'max:100'],
            'activity_name' => ['nullable', 'string', 'max:200'],
            'period' => ['nullable', 'string', 'max:100'],
            'branch' => ['nullable', 'string', 'max:100'],
            'execution_location' => ['nullable', 'string', 'max:200'],
            'benefit_notes' => ['nullable', 'string'],
            'documentation_link' => ['nullable', 'url'],
            'account_name' => ['nullable', 'string', 'max:150'],
            'account_number' => ['nullable', 'string', 'max:50', 'regex:/^[0-9 .\-]{5,34}$/'],
            'bank_name' => ['nullable', 'string', 'max:100'],
            'handover_date' => ['nullable', 'date'],
        ], [
            'account_number.regex' => 'Nomor rekening hanya boleh berisi angka, spasi, titik, atau tanda - (5 sampai 34 karakter).',
        ]);

        if (array_key_exists('invoice_number', $validated)) {
            $invNo = trim((string)($validated['invoice_number'] ?? ''));
            if ($invNo !== '' && BudgetInvoice::where('id', '!=', $invoice->id)->where('invoice_number', $invNo)->exists()) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'No. Invoice sudah terdaftar.',
                ], 422);
            }
            $validated['invoice_number'] = $invNo !== '' ? $invNo : null;
        }

        $nominal = isset($validated['initial_amount']) ? (float)$validated['initial_amount'] : (float)$invoice->initial_amount;
        $extraCost = array_key_exists('extra_cost', $validated) ? (float)($validated['extra_cost'] ?? 0) : (float)($invoice->extra_cost ?? 0);
        if ($extraCost > $nominal + 0.0001) {
            return response()->json([
                'status' => 'error',
                'message' => 'Biaya tambahan tidak boleh lebih besar dari total nominal disetujui.',
            ], 422);
        }
        $baseNominal = max(0, $nominal - $extraCost);
        $ruleId = array_key_exists('tax_rule_id', $validated) ? $validated['tax_rule_id'] : $invoice->tax_rule_id;

        $dpp = $baseNominal;
        $ppn = 0;
        $pph = 0;
        $billAmount = $nominal;

        if (isset($validated['dpp']) && $validated['dpp'] !== null && $validated['dpp'] !== '') {
            $dpp = (float)$validated['dpp'];
            $ppn = (float)($validated['ppn'] ?? 0);
            $pph = (float)($validated['pph'] ?? 0);
            $billAmount = round($dpp + $ppn - $pph + $extraCost, 2);
            if ($billAmount < 0) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'PPH tidak boleh lebih besar dari DPP + PPN.',
                ], 422);
            }
        } elseif ($ruleId) {
            $rule = BudgetTaxRule::find($ruleId);
            if ($rule) {
                $calc = $this->service->calculateTax($rule, $baseNominal, $extraCost);
                $dpp = $calc['dpp'];
                $ppn = $calc['ppn'];
                $pph = $calc['pph'];
                $billAmount = $calc['bill_amount'];
            }
        }

        $startDate = $validated['invoice_date'] ?? ($invoice->invoice_date ? $invoice->invoice_date->format('Y-m-d') : null);
        $endDate = array_key_exists('activity_end_date', $validated)
            ? $validated['activity_end_date']
            : ($invoice->activity_end_date ? $invoice->activity_end_date->format('Y-m-d') : null);
        if ($startDate) {
            $validated['quarter'] = $this->service->generateQuarterLabel($startDate, $endDate);
        }

        // Validasi: Edit invoice tidak boleh menyebabkan total pembayaran sebelumnya melebihi tagihan baru
        $alreadyPaid = (float)$invoice->payments()->sum('amount');
        if ($alreadyPaid > ($billAmount + 0.5)) {
            return response()->json([
                'status' => 'error',
                'message' => "Perubahan gagal: Total pembayaran yang sudah tercatat (Rp " . number_format($alreadyPaid, 0, ',', '.') . ") melebihi nominal tagihan baru (Rp " . number_format($billAmount, 0, ',', '.') . ").",
            ], 422);
        }

        if ($request->hasFile('document_file')) {
            $validated['document_path'] = '/storage/' . $request->file('document_file')->store("budget_invoices/{$invoice->invoice_id}", 'public');
        }

        $validated['dpp'] = $dpp;
        $validated['ppn'] = $ppn;
        $validated['pph'] = $pph;
        $validated['bill_amount'] = $billAmount;

        $old = $invoice->toArray();
        $invoice->update($validated);
        $this->service->recalculateInvoiceStatus($invoice);
        $this->service->logAudit('update', 'invoice', $invoice->invoice_id, $old, $invoice->toArray());

        return response()->json([
            'status' => 'success',
            'message' => 'Invoice berhasil diperbarui.',
            'data' => $invoice->fresh(['budget.program.subcategory', 'taxRule']),
        ]);
    }

    public function deleteInvoice($id): JsonResponse
    {
        $invoice = BudgetInvoice::findOrFail($id);

        if ($invoice->payments()->count() > 0) {
            return response()->json([
                'status' => 'error',
                'message' => 'Invoice tidak dapat dihapus karena sudah memiliki riwayat pembayaran.',
            ], 422);
        }

        $this->service->logAudit('delete', 'invoice', $invoice->invoice_id, $invoice->toArray(), null);
        $invoice->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Invoice berhasil dihapus.',
        ]);
    }

    // ==========================================
    // 8. PEMBAYARAN INVOICE & BUKTI POTONG
    // ==========================================
    public function listPayments(Request $request): JsonResponse
    {
        $query = BudgetPayment::with(['invoice.budget.program.subcategory', 'creator'])->latest('payment_date');

        if ($request->filled('invoice_id')) {
            $query->where('invoice_id', $request->invoice_id);
        }

        if ($request->filled('payment_type') && $request->payment_type !== 'all') {
            $query->where('payment_type', $request->payment_type);
        }

        if ($request->filled('search')) {
            $s = trim($request->search);
            $query->where(function ($q) use ($s) {
                $q->where('payment_id', 'like', "%{$s}%")
                  ->orWhere('receipt_number', 'like', "%{$s}%")
                  ->orWhere('withholding_tax_number', 'like', "%{$s}%")
                  ->orWhereHas('invoice', fn($iq) => $iq->where('invoice_number', 'like', "%{$s}%")->orWhere('vendor_name', 'like', "%{$s}%"));
            });
        }

        $data = $query->paginate(25);

        return response()->json([
            'status' => 'success',
            'data' => $data,
        ]);
    }

    public function storePayment(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'invoice_id' => ['required', 'exists:budget_invoices,id'],
            'payment_date' => ['required', 'date'],
            'payment_type' => ['required', Rule::in(['DP', 'Termin', 'Pelunasan', 'Full Payment', 'Pembayaran'])],
            'amount' => ['required', 'numeric', 'min:1'],
            'receipt_number' => ['nullable', 'string', 'max:100'],
            'proof_file' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:8192'],
            'proof_link' => ['nullable', 'url'],
            'withholding_tax_number' => ['nullable', 'string', 'max:100'],
            'withholding_tax_proof_file' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:8192'],
            'withholding_tax_proof_link' => ['nullable', 'url'],
            'faktur_number' => ['nullable', 'string', 'max:100'],
            'notes' => ['nullable', 'string'],
        ]);

        $invoice = BudgetInvoice::findOrFail($validated['invoice_id']);

        // Validasi: Invoice lunas tidak bisa bayar lagi
        if ($invoice->status === 'Paid') {
            return response()->json([
                'status' => 'error',
                'message' => 'Invoice ini sudah lunas (Paid). Tidak dapat menambah pembayaran baru.',
            ], 422);
        }

        // Validasi: Pembayaran tidak boleh melebihi sisa tagihan
        $currentPaid = (float)$invoice->payments()->sum('amount');
        $remainingDue = max(0, (float)$invoice->bill_amount - $currentPaid);
        $payAmount = (float)$validated['amount'];

        if ($payAmount > ($remainingDue + 0.5)) {
            return response()->json([
                'status' => 'error',
                'message' => "Nilai pembayaran (Rp " . number_format($payAmount, 0, ',', '.') . ") melebihi sisa tagihan yang harus dibayar (Rp " . number_format($remainingDue, 0, ',', '.') . ").",
            ], 422);
        }

        $year = date('Y');
        $count = BudgetPayment::whereYear('created_at', $year)->count() + 1;
        $paymentId = sprintf("PAY-%s-%04d", $year, $count);

        $proofPath = null;
        if ($request->hasFile('proof_file')) {
            $proofPath = '/storage/' . $request->file('proof_file')->store("budget_payments/{$paymentId}", 'public');
        }

        $withholdingProofPath = null;
        if ($request->hasFile('withholding_tax_proof_file')) {
            $withholdingProofPath = '/storage/' . $request->file('withholding_tax_proof_file')->store("budget_payments/{$paymentId}_bupot", 'public');
        }

        return DB::transaction(function () use ($validated, $paymentId, $invoice, $proofPath, $withholdingProofPath, $request) {
            $payment = BudgetPayment::create([
                'payment_id' => $paymentId,
                'invoice_id' => $invoice->id,
                'payment_date' => $validated['payment_date'],
                'payment_type' => $validated['payment_type'],
                'amount' => $validated['amount'],
                'receipt_number' => $validated['receipt_number'] ?? null,
                'proof_path' => $proofPath,
                'proof_link' => $validated['proof_link'] ?? null,
                'withholding_tax_number' => $validated['withholding_tax_number'] ?? null,
                'withholding_tax_proof_path' => $withholdingProofPath,
                'withholding_tax_proof_link' => $validated['withholding_tax_proof_link'] ?? null,
                'faktur_number' => $validated['faktur_number'] ?? null,
                'notes' => $validated['notes'] ?? null,
                'created_by' => $request->user()?->id,
            ]);

            // Hitung ulang status invoice
            $this->service->recalculateInvoiceStatus($invoice);
            $this->service->logAudit('create', 'payment', $paymentId, null, $payment->toArray());

            return response()->json([
                'status' => 'success',
                'message' => "Pembayaran {$paymentId} sebesar Rp " . number_format($payment->amount, 0, ',', '.') . " berhasil dicatat.",
                'data' => $payment->load('invoice'),
            ], 201);
        });
    }

    public function showPayment($id): JsonResponse
    {
        $payment = BudgetPayment::with(['invoice.budget.program.subcategory', 'creator'])->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $payment,
        ]);
    }

    public function updatePayment(Request $request, $id): JsonResponse
    {
        $payment = BudgetPayment::findOrFail($id);
        $invoice = $payment->invoice;

        $validated = $request->validate([
            'payment_date' => ['sometimes', 'date'],
            'payment_type' => ['sometimes', Rule::in(['DP', 'Termin', 'Pelunasan', 'Full Payment', 'Pembayaran'])],
            'amount' => ['sometimes', 'numeric', 'min:1'],
            'receipt_number' => ['nullable', 'string', 'max:100'],
            'proof_file' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:8192'],
            'proof_link' => ['nullable', 'url'],
            'withholding_tax_number' => ['nullable', 'string', 'max:100'],
            'withholding_tax_proof_file' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:8192'],
            'withholding_tax_proof_link' => ['nullable', 'url'],
            'faktur_number' => ['nullable', 'string', 'max:100'],
            'notes' => ['nullable', 'string'],
        ]);

        if (isset($validated['amount'])) {
            $otherPayments = (float)$invoice->payments()->where('id', '!=', $payment->id)->sum('amount');
            $newTotal = $otherPayments + (float)$validated['amount'];
            if ($newTotal > ((float)$invoice->bill_amount + 0.5)) {
                return response()->json([
                    'status' => 'error',
                    'message' => "Total pembayaran setelah update (Rp " . number_format($newTotal, 0, ',', '.') . ") melebihi tagihan invoice (Rp " . number_format((float)$invoice->bill_amount, 0, ',', '.') . ").",
                ], 422);
            }
        }

        if ($request->hasFile('proof_file')) {
            $validated['proof_path'] = '/storage/' . $request->file('proof_file')->store("budget_payments/{$payment->payment_id}", 'public');
        }
        if ($request->hasFile('withholding_tax_proof_file')) {
            $validated['withholding_tax_proof_path'] = '/storage/' . $request->file('withholding_tax_proof_file')->store("budget_payments/{$payment->payment_id}_bupot", 'public');
        }

        $old = $payment->toArray();
        $payment->update($validated);
        $this->service->recalculateInvoiceStatus($invoice);
        $this->service->logAudit('update', 'payment', $payment->payment_id, $old, $payment->toArray());

        return response()->json([
            'status' => 'success',
            'message' => 'Pembayaran berhasil diperbarui.',
            'data' => $payment->fresh(['invoice']),
        ]);
    }

    public function deletePayment($id): JsonResponse
    {
        $payment = BudgetPayment::findOrFail($id);
        $invoice = $payment->invoice;

        $this->service->logAudit('delete', 'payment', $payment->payment_id, $payment->toArray(), null);
        $payment->delete();

        // Hitung ulang status invoice
        $this->service->recalculateInvoiceStatus($invoice);

        return response()->json([
            'status' => 'success',
            'message' => 'Pembayaran berhasil dihapus.',
        ]);
    }

    public function deleteCategory($id): JsonResponse
    {
        $category = BudgetCategory::findOrFail($id);
        $hasPrograms = BudgetProgram::where('subcategory_id', $category->subcategory_id)->exists();
        if ($hasPrograms) {
            return response()->json([
                'status' => 'error',
                'message' => 'Sub Divisi ini memiliki program kerja terkait, tidak dapat dihapus.',
            ], 422);
        }
        $category->delete();
        return response()->json([
            'status' => 'success',
            'message' => 'Sub Divisi berhasil dihapus.',
        ]);
    }

    public function deleteProgram($id): JsonResponse
    {
        $program = BudgetProgram::findOrFail($id);
        $hasBudgets = BudgetAnnualBudget::where('program_id', $program->id)->exists();
        if ($hasBudgets) {
            return response()->json([
                'status' => 'error',
                'message' => 'Program ini sudah memiliki alokasi budget tahunan, tidak dapat dihapus.',
            ], 422);
        }
        $program->delete();
        return response()->json([
            'status' => 'success',
            'message' => 'Program kerja berhasil dihapus.',
        ]);
    }

    public function deleteTaxRule($id): JsonResponse
    {
        $rule = BudgetTaxRule::findOrFail($id);
        $hasInvoices = BudgetInvoice::where('tax_rule_id', $rule->id)->exists();
        if ($hasInvoices) {
            return response()->json([
                'status' => 'error',
                'message' => 'Rumus pajak ini sudah digunakan pada invoice, tidak dapat dihapus.',
            ], 422);
        }
        $rule->delete();
        return response()->json([
            'status' => 'success',
            'message' => 'Rumus pajak berhasil dihapus.',
        ]);
    }

    public function deleteAnnualBudget($id): JsonResponse
    {
        $budget = BudgetAnnualBudget::findOrFail($id);
        $hasInvoices = BudgetInvoice::where('budget_id', $budget->id)->exists();
        $hasRequests = BudgetRequest::where('budget_id', $budget->id)->exists();
        if ($hasInvoices || $hasRequests) {
            return response()->json([
                'status' => 'error',
                'message' => 'Budget ini sudah memiliki invoice atau pengajuan kegiatan terkait, tidak dapat dihapus.',
            ], 422);
        }
        $budget->delete();
        return response()->json([
            'status' => 'success',
            'message' => 'Budget tahunan berhasil dihapus.',
        ]);
    }

    public function deleteRequest($id): JsonResponse
    {
        $req = BudgetRequest::findOrFail($id);
        $hasInvoices = BudgetInvoice::where('request_id', $req->id)->exists();
        if ($hasInvoices) {
            return response()->json([
                'status' => 'error',
                'message' => 'Pengajuan ini sudah terhubung dengan invoice vendor, tidak dapat dihapus.',
            ], 422);
        }
        $req->delete();
        return response()->json([
            'status' => 'success',
            'message' => 'Pengajuan kegiatan berhasil dihapus.',
        ]);
    }

    // ==========================================
    // 7B. OUTSTANDING INVOICE
    // ==========================================
    public function listOutstandingInvoices(Request $request): JsonResponse
    {
        $query = BudgetInvoice::with(['budget.program.subcategory', 'taxRule', 'payments'])->latest('invoice_date');

        if ($request->filled('year')) {
            $query->whereYear('invoice_date', $request->year);
        }

        $invoices = $query->get();
        $rows = [];

        foreach ($invoices as $inv) {
            $paid = (float)$inv->payments->sum('amount');
            $bill = (float)$inv->bill_amount;
            $sisa = max(0, $bill - $paid);
            $pph = (float)$inv->pph;

            $hasPayments = $inv->payments->count() > 0;
            $missingProof = $hasPayments && $inv->payments->contains(fn($p) => empty($p->proof_path) && empty($p->proof_link));
            $missingTaxProof = $pph > 0 && $paid > 0 && !$inv->payments->contains(fn($p) => !empty($p->withholding_tax_proof_path) || !empty($p->withholding_tax_proof_link));

            $osStatus = null;
            if ($sisa > 0.5) {
                $osStatus = $paid > 0 ? 'Dibayar sebagian' : 'Belum dibayar';
            } elseif ($missingProof) {
                $osStatus = 'Menunggu bukti bayar';
            } elseif ($missingTaxProof) {
                $osStatus = 'Menunggu bukti potong';
            }

            if ($osStatus) {
                $item = $inv->toArray();
                $item['paid_amount'] = $paid;
                $item['remaining_due'] = $sisa;
                $item['outstanding_status'] = $osStatus;
                $item['proof_complete'] = !$hasPayments ? null : !$missingProof;
                $item['tax_proof_complete'] = ($pph <= 0 || !$hasPayments) ? null : !$missingTaxProof;
                $rows[] = $item;
            }
        }

        return response()->json([
            'status' => 'success',
            'data' => $rows,
        ]);
    }

    // ==========================================
    // 9. LAPORAN & REKAP EXPORT
    // ==========================================
    public function getReportSummary(Request $request): JsonResponse
    {
        $year = (int)$request->input('year', date('Y'));
        $categoryId = $request->input('category_id');

        $query = BudgetInvoice::with(['budget.program.subcategory', 'taxRule', 'payments'])
            ->whereYear('invoice_date', $year)
            ->latest('invoice_date');

        if ($categoryId && $categoryId !== 'all') {
            $query->whereHas('budget.program.subcategory', fn($q) => $q->where('category_id', $categoryId));
        }

        $invoices = $query->get();

        $rows = $invoices->map(function ($inv) {
            return [
                'invoice_id' => $inv->invoice_id,
                'invoice_number' => $inv->invoice_number,
                'vendor_name' => $inv->vendor_name,
                'category_id' => $inv->budget?->program?->subcategory?->category_id,
                'subcategory_name' => $inv->budget?->program?->subcategory?->subcategory_name,
                'program_name' => $inv->budget?->program?->name,
                'invoice_date' => $inv->invoice_date?->format('Y-m-d'),
                'due_date' => $inv->due_date?->format('Y-m-d'),
                'initial_amount' => (float)$inv->initial_amount,
                'dpp' => (float)$inv->dpp,
                'ppn' => (float)$inv->ppn,
                'pph' => (float)$inv->pph,
                'bill_amount' => (float)$inv->bill_amount,
                'paid_amount' => (float)$inv->paid_amount,
                'remaining_due' => (float)$inv->remaining_due,
                'status' => $inv->status,
                'document_path' => $inv->document_path,
                'documentation_link' => $inv->documentation_link,
                'faktur_number' => $inv->faktur_number,
                'activity_name' => $inv->activity_name,
                'branch' => $inv->branch,
                'execution_location' => $inv->execution_location,
                'account_name' => $inv->account_name,
                'account_number' => $inv->account_number,
                'bank_name' => $inv->bank_name,
                'handover_date' => $inv->handover_date?->format('Y-m-d'),
                'quarter' => $inv->quarter,
            ];
        });

        return response()->json([
            'status' => 'success',
            'data' => [
                'year' => $year,
                'total_invoices_count' => $rows->count(),
                'total_initial_amount' => $rows->sum('initial_amount'),
                'total_dpp' => $rows->sum('dpp'),
                'total_ppn' => $rows->sum('ppn'),
                'total_pph' => $rows->sum('pph'),
                'total_bill_amount' => $rows->sum('bill_amount'),
                'total_paid_amount' => $rows->sum('paid_amount'),
                'total_remaining_due' => $rows->sum('remaining_due'),
                'rows' => $rows,
            ],
        ]);
    }

    // ==========================================
    // 10. BILLBOARD & PERPANJANGAN KONTRAK
    // ==========================================
    public function listBillboards(Request $request): JsonResponse
    {
        $query = BudgetBillboard::with('program.subcategory')->orderBy('end_date');

        if ($request->filled('renewal_status') && $request->renewal_status !== 'all') {
            $query->where('renewal_status', $request->renewal_status);
        }

        if ($request->filled('search')) {
            $s = trim($request->search);
            $query->where(function ($q) use ($s) {
                $q->where('name', 'like', "%{$s}%")
                  ->orWhere('city', 'like', "%{$s}%")
                  ->orWhere('vendor', 'like', "%{$s}%")
                  ->orWhere('contract_no', 'like', "%{$s}%");
            });
        }

        return response()->json([
            'status' => 'success',
            'data' => $query->get(),
        ]);
    }

    public function storeBillboard(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:200'],
            'city' => ['required', 'string', 'max:120'],
            'type' => ['nullable', 'string', 'max:100'],
            'size' => ['nullable', 'string', 'max:100'],
            'vendor' => ['nullable', 'string', 'max:150'],
            'contract_no' => ['nullable', 'string', 'max:100'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'annual_value' => ['nullable', 'numeric', 'min:0'],
            'renewal_status' => ['nullable', Rule::in(BudgetBillboard::RENEWAL_STATUSES)],
            'program_id' => ['nullable', 'exists:budget_programs,id'],
            'contract_file' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png,doc,docx,xls,xlsx', 'max:8192'],
            'contract_link' => ['nullable', 'url'],
            'notes' => ['nullable', 'string'],
        ], [
            'end_date.after_or_equal' => 'Tanggal berakhir kontrak tidak boleh sebelum tanggal mulai kontrak.',
        ]);

        $billboardId = 'BB-' . strtoupper(Str::random(6));
        $filePath = null;
        if ($request->hasFile('contract_file')) {
            $filePath = '/storage/' . $request->file('contract_file')->store("budget_billboards/{$billboardId}", 'public');
        }

        $bb = BudgetBillboard::create([
            'billboard_id' => $billboardId,
            'name' => trim($validated['name']),
            'city' => trim($validated['city']),
            'type' => $validated['type'] ?? null,
            'size' => $validated['size'] ?? null,
            'vendor' => $validated['vendor'] ?? null,
            'contract_no' => $validated['contract_no'] ?? null,
            'start_date' => $validated['start_date'],
            'end_date' => $validated['end_date'],
            'annual_value' => (float)($validated['annual_value'] ?? 0),
            'renewal_status' => $validated['renewal_status'] ?? 'Belum diproses',
            'program_id' => $validated['program_id'] ?? null,
            'contract_file_path' => $filePath,
            'contract_link' => $validated['contract_link'] ?? null,
            'notes' => $validated['notes'] ?? null,
            'created_by' => $request->user()?->id,
        ]);

        $this->service->logAudit('create', 'billboard', $bb->billboard_id, null, $bb->toArray());

        return response()->json([
            'status' => 'success',
            'message' => 'Data billboard berhasil ditambahkan.',
            'data' => $bb->load('program.subcategory'),
        ], 201);
    }

    public function updateBillboard(Request $request, $id): JsonResponse
    {
        $bb = BudgetBillboard::findOrFail($id);

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:200'],
            'city' => ['sometimes', 'string', 'max:120'],
            'type' => ['nullable', 'string', 'max:100'],
            'size' => ['nullable', 'string', 'max:100'],
            'vendor' => ['nullable', 'string', 'max:150'],
            'contract_no' => ['nullable', 'string', 'max:100'],
            'start_date' => ['sometimes', 'date'],
            'end_date' => ['sometimes', 'date'],
            'annual_value' => ['nullable', 'numeric', 'min:0'],
            'renewal_status' => ['nullable', Rule::in(BudgetBillboard::RENEWAL_STATUSES)],
            'program_id' => ['nullable', 'exists:budget_programs,id'],
            'contract_file' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png,doc,docx,xls,xlsx', 'max:8192'],
            'contract_link' => ['nullable', 'url'],
            'notes' => ['nullable', 'string'],
        ]);

        $start = $validated['start_date'] ?? $bb->start_date->format('Y-m-d');
        $end = $validated['end_date'] ?? $bb->end_date->format('Y-m-d');
        if ($end < $start) {
            return response()->json([
                'status' => 'error',
                'message' => 'Tanggal berakhir kontrak tidak boleh sebelum tanggal mulai kontrak.',
            ], 422);
        }

        if ($request->hasFile('contract_file')) {
            $validated['contract_file_path'] = '/storage/' . $request->file('contract_file')->store("budget_billboards/{$bb->billboard_id}", 'public');
        }

        $old = $bb->toArray();
        $bb->update($validated);
        $this->service->logAudit('update', 'billboard', $bb->billboard_id, $old, $bb->toArray());

        return response()->json([
            'status' => 'success',
            'message' => 'Data billboard berhasil diperbarui.',
            'data' => $bb->fresh('program.subcategory'),
        ]);
    }

    public function updateBillboardStatus(Request $request, $id): JsonResponse
    {
        $bb = BudgetBillboard::findOrFail($id);

        $validated = $request->validate([
            'renewal_status' => ['required', Rule::in(BudgetBillboard::RENEWAL_STATUSES)],
        ]);

        $old = $bb->toArray();
        $bb->update(['renewal_status' => $validated['renewal_status']]);
        $this->service->logAudit('update_status', 'billboard', $bb->billboard_id, $old, $bb->toArray());

        return response()->json([
            'status' => 'success',
            'message' => 'Status perpanjangan billboard diperbarui.',
            'data' => $bb->fresh('program.subcategory'),
        ]);
    }

    public function deleteBillboard($id): JsonResponse
    {
        $bb = BudgetBillboard::findOrFail($id);
        $this->service->logAudit('delete', 'billboard', $bb->billboard_id, $bb->toArray(), null);
        $bb->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Data billboard berhasil dihapus.',
        ]);
    }

    public function importInvoices(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'rows' => ['required', 'array', 'min:1', 'max:500'],
            'rows.*.program_name' => ['required', 'string'],
            'rows.*.vendor_name' => ['required', 'string', 'max:150'],
            'rows.*.invoice_number' => ['nullable', 'string', 'max:100'],
            'rows.*.invoice_date' => ['required', 'date'],
            'rows.*.activity_end_date' => ['nullable', 'date'],
            'rows.*.due_date' => ['nullable', 'date'],
            'rows.*.initial_amount' => ['required', 'numeric', 'min:0'],
            'rows.*.activity_name' => ['nullable', 'string', 'max:200'],
            'rows.*.branch' => ['nullable', 'string', 'max:100'],
            'rows.*.execution_location' => ['nullable', 'string', 'max:200'],
            'rows.*.status' => ['nullable', 'in:Unpaid,Paid,Partial'],
        ]);

        $created = 0;
        $errors = [];
        $programs = BudgetProgram::all();

        foreach ($validated['rows'] as $idx => $row) {
            $progName = trim($row['program_name']);
            $program = $programs->first(function ($p) use ($progName) {
                return strcasecmp($p->name, $progName) === 0 || strcasecmp($p->program_id, $progName) === 0;
            });

            if (!$program) {
                $errors[] = "Baris " . ($idx + 1) . ": Program '{$progName}' tidak ditemukan di Master Data.";
                continue;
            }

            $invCarbon = Carbon::parse($row['invoice_date']);
            $targetYear = $invCarbon->year;
            $quarter = 'Q' . (int)ceil($invCarbon->month / 3) . ' ' . $targetYear;

            $annualBudget = BudgetAnnualBudget::firstOrCreate(
                ['program_id' => $program->id, 'year' => $targetYear],
                [
                    'budget_id' => sprintf('BUD-%d-%04d', $targetYear, BudgetAnnualBudget::where('year', $targetYear)->count() + 1),
                    'total_budget' => 0,
                    'monthly_plan' => array_fill(0, 12, 0),
                ]
            );

            $invNo = trim((string)($row['invoice_number'] ?? ''));
            if ($invNo !== '' && BudgetInvoice::where('invoice_number', $invNo)->exists()) {
                $errors[] = "Baris " . ($idx + 1) . ": No. Invoice '{$invNo}' sudah terdaftar.";
                continue;
            }

            $nominal = (float)$row['initial_amount'];
            $count = BudgetInvoice::whereYear('created_at', date('Y'))->count() + 1;
            $invoiceId = sprintf("INV-%s-%04d", date('Y'), $count);
            $status = $row['status'] ?? 'Unpaid';
            $paidAmount = $status === 'Paid' ? $nominal : 0;

            BudgetInvoice::create([
                'invoice_id' => $invoiceId,
                'budget_id' => $annualBudget->id,
                'vendor_name' => $row['vendor_name'],
                'invoice_number' => $invNo !== '' ? $invNo : null,
                'invoice_date' => $row['invoice_date'],
                'activity_end_date' => $row['activity_end_date'] ?? null,
                'due_date' => $row['due_date'] ?? $row['invoice_date'],
                'initial_amount' => $nominal,
                'dpp' => $nominal,
                'ppn' => 0,
                'pph' => 0,
                'bill_amount' => $nominal,
                'paid_amount' => $paidAmount,
                'status' => $status,
                'activity_name' => $row['activity_name'] ?? null,
                'branch' => $row['branch'] ?? null,
                'execution_location' => $row['execution_location'] ?? null,
                'quarter' => $quarter,
                'created_by' => $request->user()?->id,
            ]);
            $created++;
        }

        return response()->json([
            'status' => 'success',
            'message' => "{$created} invoice berhasil diimpor." . (count($errors) ? ' ' . count($errors) . ' baris dilewati.' : ''),
            'data' => ['created' => $created, 'errors' => $errors],
        ]);
    }
}
