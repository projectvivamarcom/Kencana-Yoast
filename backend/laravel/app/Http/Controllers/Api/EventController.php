<?php

namespace App\Http\Controllers\Api;

use App\Enums\EventPortfolio;
use App\Enums\EventType;
use App\Enums\Goal;
use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use App\Models\Branch;
use App\Models\Event;
use App\Services\Evaluation\EventEvaluator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;

class EventController extends Controller
{
    /**
     * Build base query with role scoping and filters.
     */
    protected function buildQuery(Request $request)
    {
        $user = $request->user();
        $query = Event::with(['branch', 'picUser', 'report', 'salesUpdate']);

        // Scope to user's branch if PIC, or staff area (Barat/Timur)
        if ($user && !$user->hasRole('super_admin')) {
            if ($user->hasRole('staff_event_1')) {
                $query->where('pic_staff_code', 'staff_event_1');
            } elseif ($user->hasRole('staff_event_2')) {
                $query->where('pic_staff_code', 'staff_event_2');
            } elseif ($user->hasRole('event_pic') && $user->branch_id) {
                $query->where('branch_id', $user->branch_id);
            }
        }
        if ($request->filled('branch_id')) {
            $query->where('branch_id', $request->input('branch_id'));
        }

        // Search
        if ($request->filled('search')) {
            $search = trim($request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->where('code', 'like', "%{$search}%")
                  ->orWhere('name', 'like', "%{$search}%")
                  ->orWhere('pic_name', 'like', "%{$search}%")
                  ->orWhere('location', 'like', "%{$search}%");
            });
        }

        // Goal Filter
        if ($request->filled('goal')) {
            $query->where('goal', $request->input('goal'));
        }

        // Verification Status Filter
        if ($request->filled('verification_status')) {
            $query->where('verification_status', $request->input('verification_status'));
        }

        // Portfolio Filter
        if ($request->filled('portfolio')) {
            $portfolio = $request->input('portfolio');
            if ($portfolio === 'demo') {
                $query->where('code', 'like', 'DEMO-%');
            } elseif ($portfolio === 'uat') {
                $query->where('code', 'like', 'UAT-%');
            } elseif ($portfolio === 'operational') {
                $query->where('code', 'not like', 'DEMO-%')
                      ->where('code', 'not like', 'UAT-%');
            }
        }

        return $query;
    }

    /**
     * Get paginated events.
     */
    public function index(Request $request): JsonResponse
    {
        $query = $this->buildQuery($request);
        $perPage = (int) $request->input('per_page', 15);

        $events = $query->latest('event_date')
            ->paginate($perPage)
            ->through(function (Event $event) {
                $eval = EventEvaluator::evaluate($event);
                return [
                    'id' => $event->id,
                    'code' => $event->code,
                    'name' => $event->name,
                    'type' => $event->type->value,
                    'type_label' => $event->type->label(),
                    'event_date' => $event->event_date->format('Y-m-d'),
                    'start_date' => $event->start_date ? \Carbon\Carbon::parse($event->start_date)->format('Y-m-d') : $event->event_date->format('Y-m-d'),
                    'end_date' => $event->end_date ? \Carbon\Carbon::parse($event->end_date)->format('Y-m-d') : $event->event_date->format('Y-m-d'),
                    'event_date_formatted' => $event->event_date->format('d/m/Y'),
                    'branch_id' => $event->branch_id,
                    'area' => $event->area,
                    'event_category' => $event->event_category,
                    'branch' => [
                        'id' => $event->branch?->id,
                        'name' => $event->branch?->name,
                        'city' => $event->branch?->city,
                    ],
                    'location' => $event->location,
                    'pic_name' => $event->pic_name,
                    'goal' => $event->goal->value,
                    'goal_label' => $event->goal->label(),
                    'theme_industry_fit' => $event->theme_industry_fit ?? 'belum_diketahui',
                    'theme_industry_fit_label' => $event->theme_industry_fit_label,
                    'can_introduce_product' => $event->can_introduce_product ?? 'belum_diketahui',
                    'can_introduce_product_label' => $event->can_introduce_product_label,
                    'theme_product' => $event->theme_product,
                    'proposal_cost' => (float) $event->proposal_cost,
                    'team_budget' => (float) $event->team_budget,
                    'verification_status' => $event->verification_status->value,
                    'verification_status_label' => $event->verification_status->label(),
                    'director_decision' => $event->director_decision,
                    'data_status' => $eval['data_status'] ?? 'belum_lengkap',
                    'data_status_label' => $eval['data_status_label'] ?? 'Belum Lengkap',
                    'recommendation' => $eval['recommendation'] ?? 'belum_final',
                    'recommendation_label' => $eval['recommendation_label'] ?? 'Belum Final',
                    'portfolio' => $event->portfolio->value,
                    'has_report' => $event->report !== null,
                    'has_sales_update' => $event->salesUpdate !== null,
                    'slug' => $event->slug,
                    'survey_token' => $event->survey_token,
                    'survey_url' => $event->survey_url,
                    'checklist' => $event->checklist ?? [],
                ];
            });

        return response()->json([
            'status' => 'success',
            'data' => $events,
        ]);
    }

    /**
     * Get events for calendar view.
     */
    public function calendar(Request $request): JsonResponse
    {
        $query = $this->buildQuery($request);

        if ($request->filled('start') && $request->filled('end')) {
            $query->whereBetween('event_date', [
                $request->input('start'),
                $request->input('end'),
            ]);
        }

        $events = $query->orderBy('event_date')->get()->map(function (Event $event) {
            $eval = EventEvaluator::evaluate($event);

            $goalColor = match ($event->goal->value) {
                'sales' => '#2563eb', // Blue
                'awareness' => '#7c3aed', // Purple
                'relationship' => '#059669', // Emerald
                default => '#dc2626', // Red
            };

            return [
                'id' => $event->id,
                'code' => $event->code,
                'name' => $event->name,
                'date' => $event->event_date->format('Y-m-d'),
                'event_date_formatted' => $event->event_date->format('d/m/Y'),
                'branch' => [
                    'id' => $event->branch?->id,
                    'name' => $event->branch?->name ?? '-',
                    'city' => $event->branch?->city ?? '-',
                ],
                'location' => $event->location,
                'pic_name' => $event->pic_name,
                'type' => $event->type->value,
                'type_label' => $event->type->label(),
                'goal' => $event->goal->value,
                'goal_label' => $event->goal->label(),
                'theme_industry_fit' => $event->theme_industry_fit ?? 'belum_diketahui',
                'theme_industry_fit_label' => $event->theme_industry_fit_label,
                'can_introduce_product' => $event->can_introduce_product ?? 'belum_diketahui',
                'can_introduce_product_label' => $event->can_introduce_product_label,
                'theme_product' => $event->theme_product,
                'proposal_cost' => (float) $event->proposal_cost,
                'team_budget' => (float) $event->team_budget,
                'verification_status' => $event->verification_status->value,
                'verification_status_label' => $event->verification_status->label(),
                'director_decision' => $event->director_decision,
                'data_status' => $eval['data_status'] ?? 'belum_lengkap',
                'data_status_label' => $eval['data_status_label'] ?? 'Belum Lengkap',
                'recommendation' => $eval['recommendation'] ?? 'belum_final',
                'recommendation_label' => $eval['recommendation_label'] ?? 'Belum Final',
                'portfolio' => $event->portfolio->value,
                'color' => $goalColor,
                'has_report' => $event->report !== null,
                'has_sales_update' => $event->salesUpdate !== null,
                'slug' => $event->slug,
                'survey_token' => $event->survey_token,
                'survey_url' => $event->survey_url,
            ];
        });

        return response()->json([
            'status' => 'success',
            'data' => $events,
        ]);
    }

    /**
     * Show single event details with full evaluation.
     */
    public function show($id): JsonResponse
    {
        $event = Event::with(['branch', 'picUser', 'report', 'salesUpdate', 'surveyResponses' => fn ($q) => $q->where('counted', true)])
            ->findOrFail($id);

        $evaluation = EventEvaluator::evaluate($event);

        return response()->json([
            'status' => 'success',
            'data' => [
                'event' => [
                    'id' => $event->id,
                    'code' => $event->code,
                    'name' => $event->name,
                    'type' => $event->type->value,
                    'type_label' => $event->type->label(),
                    'event_date' => $event->event_date->format('Y-m-d'),
                    'start_date' => $event->start_date ? \Carbon\Carbon::parse($event->start_date)->format('Y-m-d') : $event->event_date->format('Y-m-d'),
                    'end_date' => $event->end_date ? \Carbon\Carbon::parse($event->end_date)->format('Y-m-d') : $event->event_date->format('Y-m-d'),
                    'event_date_formatted' => $event->event_date->format('d/m/Y'),
                    'branch_id' => $event->branch_id,
                    'area' => $event->area,
                    'event_category' => $event->event_category,
                    'branch' => [
                        'id' => $event->branch?->id,
                        'name' => $event->branch?->name,
                        'city' => $event->branch?->city,
                    ],
                    'location' => $event->location,
                    'pic_name' => $event->pic_name,
                    'goal' => $event->goal->value,
                    'goal_label' => $event->goal->label(),
                    'theme_industry_fit' => $event->theme_industry_fit ?? 'belum_diketahui',
                    'theme_industry_fit_label' => $event->theme_industry_fit_label,
                    'can_introduce_product' => $event->can_introduce_product ?? 'belum_diketahui',
                    'can_introduce_product_label' => $event->can_introduce_product_label,
                    'theme_product' => $event->theme_product,
                    'target_participants' => $event->target_participants,
                    'target_leads' => $event->target_leads,
                    'estimated_relevance_pct' => (float) $event->estimated_relevance_pct,
                    'estimated_relevance_basis' => $event->estimated_relevance_basis,
                    'proposal_cost' => (float) $event->proposal_cost,
                    'team_budget' => (float) $event->team_budget,
                    'proposal_doc_path' => $event->proposal_doc_path ? url('storage/' . $event->proposal_doc_path) : null,
                    'verification_status' => $event->verification_status->value,
                    'verification_status_label' => $event->verification_status->label(),
                    'verification_note' => $event->verification_note,
                    'director_decision' => $event->director_decision,
                    'director_note' => $event->director_note,
                    'decision_stale_flag' => (bool) $event->decision_stale_flag,
                    'slug' => $event->slug,
                    'survey_token' => $event->survey_token,
                    'survey_url' => $event->survey_url,
                    'report' => $event->report ? [
                        'actual_participants' => $event->report->actual_participants,
                        'valid_leads' => $event->report->valid_leads,
                        'actual_team_cost' => (float) $event->report->actual_team_cost,
                        'attendance_doc_path' => $event->report->attendance_doc_path ? url('storage/' . $event->report->attendance_doc_path) : null,
                        'documentation_doc_path' => $event->report->documentation_doc_path ? url('storage/' . $event->report->documentation_doc_path) : null,
                        'notes' => $event->report->notes,
                    ] : null,
                    'sales_update' => $event->salesUpdate ? [
                        'revenue' => (float) $event->salesUpdate->revenue,
                        'invoice_path' => $event->salesUpdate->invoice_path ? url('storage/' . $event->salesUpdate->invoice_path) : null,
                        'notes' => $event->salesUpdate->notes,
                    ] : null,
                ],
                'evaluation' => $evaluation,
            ],
        ]);
    }

    /**
     * Store new event proposal (Tahap 1: Sebelum Event).
     */
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'code' => ['nullable', 'string', 'max:50', 'unique:events,code'],
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:191', 'unique:events,slug'],
            'type' => ['nullable', 'string', 'in:gathering_internal,join_external'],
            'event_category' => ['nullable', 'string', 'in:Gathering Customer,Exhibition,Sponsorship,CSR,Event Media,Lainnya'],
            'custom_event_type' => ['required_if:event_category,Lainnya', 'nullable', 'string', 'max:150'],
            'event_date' => ['nullable', 'date'],
            'start_date' => ['required_without:event_date', 'nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'branch_id' => ['required', 'exists:branches,id'],
            'area' => ['nullable', 'string', 'max:64'],
            'pic_staff_code' => ['nullable', 'string', 'max:32'],
            'location' => ['required', 'string', 'max:255'],
            'pic_name' => ['required', 'string', 'max:100'],
            'goal' => ['required', 'string', 'in:sales,awareness,relationship,Sales,Awareness,Relationship'],
            'theme_industry_fit' => ['nullable', 'string', 'in:ya,tidak,belum_diketahui,Ya,Tidak,Belum Diketahui'],
            'can_introduce_product' => ['nullable', 'string', 'in:ya,tidak,belum_diketahui,Ya,Tidak,Belum Diketahui'],
            'theme_product' => ['nullable', 'string', 'max:255'],
            'target_participants' => ['required', 'integer', 'min:0'],
            'target_leads' => ['required', 'integer', 'min:0'],
            'estimated_relevance_pct' => ['nullable', 'numeric', 'between:0,100'],
            'estimated_relevance_basis' => ['nullable', 'string'],
            'proposal_cost' => ['required', 'numeric', 'min:0'],
            'benefit' => ['nullable', 'string'],
            'team_budget' => ['nullable', 'numeric', 'min:0'],
            'proposal_doc' => ['nullable', 'file', 'mimes:pdf,doc,docx,jpg,png,webp', 'max:10240'],
            'supporting_doc' => ['nullable', 'file', 'mimes:pdf,doc,docx,jpg,png,webp', 'max:10240'],
        ]);

        // If user is PIC and assigned to branch, enforce branch_id
        if ($user && $user->hasRole('event_pic') && $user->branch_id) {
            $validated['branch_id'] = $user->branch_id;
        }

        $proposalDocPath = null;
        if ($request->hasFile('proposal_doc')) {
            $proposalDocPath = $request->file('proposal_doc')->store('events/proposals', 'public');
        }
        $supportingDocPath = null;
        if ($request->hasFile('supporting_doc')) {
            $supportingDocPath = $request->file('supporting_doc')->store('events/supporting', 'public');
        }

        $startDate = $validated['start_date'] ?? $validated['event_date'];
        $endDate = $validated['end_date'] ?? $startDate;
        $eventType = $validated['type'] ?? (in_array($validated['event_category'] ?? '', ['Gathering Customer', 'CSR'], true) ? 'gathering_internal' : 'join_external');

        $slug = !empty($validated['slug'])
            ? Str::slug($validated['slug'])
            : Event::generateUniqueSlug($validated['name']);

        $code = !empty($validated['code']) ? strtoupper(trim($validated['code'])) : null;
        if (empty($code)) {
            $branch = Branch::find($validated['branch_id']);
            $branchCode = $branch ? strtoupper($branch->code ?: substr($branch->city ?? 'KCN', 0, 3)) : 'KCN';
            $typePrefix = $eventType === 'gathering_internal' ? 'GATH' : 'JOIN';
            $datePart = date('ymd', strtotime($startDate));
            $count = Event::where('branch_id', $validated['branch_id'])->count() + 1;
            do {
                $code = sprintf('%s-%s-%s-%02d', $branchCode, $typePrefix, $datePart, $count);
                $count++;
            } while (Event::where('code', $code)->exists());
        }

        $goal = strtolower($validated['goal']);
        $themeIndustryFit = strtolower(str_replace(' ', '_', $validated['theme_industry_fit'] ?? 'belum_diketahui'));
        $canIntroduceProduct = strtolower(str_replace(' ', '_', $validated['can_introduce_product'] ?? 'belum_diketahui'));
        $themeProduct = !empty($validated['theme_product']) ? $validated['theme_product'] : $validated['name'];

        $rawChecklist = $request->input('checklist');
        $checklist = [];
        if (is_string($rawChecklist)) {
            $decoded = json_decode($rawChecklist, true);
            if (is_array($decoded)) {
                $checklist = $decoded;
            }
        } elseif (is_array($rawChecklist)) {
            $checklist = $rawChecklist;
        }

        $event = Event::create([
            'code' => $code,
            'name' => $validated['name'],
            'slug' => $slug,
            'type' => $eventType,
            'event_category' => $validated['event_category'] ?? null,
            'custom_event_type' => $validated['custom_event_type'] ?? null,
            'event_date' => $startDate,
            'start_date' => $startDate,
            'end_date' => $endDate,
            'branch_id' => $validated['branch_id'],
            'area' => $validated['area'] ?? null,
            'pic_staff_code' => $validated['pic_staff_code'] ?? null,
            'location' => $validated['location'],
            'pic_name' => $validated['pic_name'],
            'pic_user_id' => $user?->id ?? 1,
            'goal' => $goal,
            'theme_industry_fit' => $themeIndustryFit,
            'can_introduce_product' => $canIntroduceProduct,
            'theme_product' => $themeProduct,
            'target_participants' => $validated['target_participants'],
            'target_leads' => $validated['target_leads'],
            'estimated_relevance_pct' => $validated['estimated_relevance_pct'] ?? 80,
            'estimated_relevance_basis' => $validated['estimated_relevance_basis'] ?? ($validated['benefit'] ?? '-'),
            'proposal_cost' => $validated['proposal_cost'],
            'benefit' => $validated['benefit'] ?? null,
            'team_budget' => $validated['team_budget'] ?? 0,
            'proposal_doc_path' => $proposalDocPath,
            'supporting_doc_path' => $supportingDocPath,
            'verification_status' => VerificationStatus::BELUM_DIPERIKSA,
            'survey_token' => Str::random(40),
            'submitter_email' => $user?->email ?? 'admin@kencana.id',
            'checklist' => $checklist,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => "Pengajuan event baru [{$event->code}] berhasil disimpan.",
            'data' => $event,
        ], 201);
    }

    /**
     * Update proposal.
     */
    public function update(Request $request, $id): JsonResponse
    {
        $event = Event::findOrFail($id);

        $validated = $request->validate([
            'code' => ['nullable', 'string', 'max:50', Rule::unique('events', 'code')->ignore($event->id)],
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:191', Rule::unique('events', 'slug')->ignore($event->id)],
            'type' => ['nullable', 'string', 'in:gathering_internal,join_external'],
            'event_category' => ['nullable', 'string', 'in:Gathering Customer,Exhibition,Sponsorship,CSR,Event Media,Lainnya'],
            'custom_event_type' => ['required_if:event_category,Lainnya', 'nullable', 'string', 'max:150'],
            'event_date' => ['nullable', 'date'],
            'start_date' => ['required_without:event_date', 'nullable', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'branch_id' => ['required', 'exists:branches,id'],
            'area' => ['nullable', 'string', 'max:64'],
            'pic_staff_code' => ['nullable', 'string', 'max:32'],
            'location' => ['required', 'string', 'max:255'],
            'pic_name' => ['required', 'string', 'max:100'],
            'goal' => ['required', 'string', 'in:sales,awareness,relationship,Sales,Awareness,Relationship'],
            'theme_industry_fit' => ['nullable', 'string', 'in:ya,tidak,belum_diketahui,Ya,Tidak,Belum Diketahui'],
            'can_introduce_product' => ['nullable', 'string', 'in:ya,tidak,belum_diketahui,Ya,Tidak,Belum Diketahui'],
            'theme_product' => ['nullable', 'string', 'max:255'],
            'target_participants' => ['required', 'integer', 'min:0'],
            'target_leads' => ['required', 'integer', 'min:0'],
            'estimated_relevance_pct' => ['nullable', 'numeric', 'between:0,100'],
            'estimated_relevance_basis' => ['nullable', 'string'],
            'proposal_cost' => ['required', 'numeric', 'min:0'],
            'benefit' => ['nullable', 'string'],
            'team_budget' => ['nullable', 'numeric', 'min:0'],
            'proposal_doc' => ['nullable', 'file', 'mimes:pdf,doc,docx,jpg,png,webp', 'max:10240'],
            'supporting_doc' => ['nullable', 'file', 'mimes:pdf,doc,docx,jpg,png,webp', 'max:10240'],
        ]);

        if ($request->hasFile('proposal_doc')) {
            if ($event->proposal_doc_path && Storage::disk('public')->exists($event->proposal_doc_path)) {
                Storage::disk('public')->delete($event->proposal_doc_path);
            }
            $validated['proposal_doc_path'] = $request->file('proposal_doc')->store('events/proposals', 'public');
        }

        if (array_key_exists('slug', $validated)) {
            $validated['slug'] = !empty($validated['slug'])
                ? Str::slug($validated['slug'])
                : Event::generateUniqueSlug($validated['name'] ?? $event->name, $event->id);
        }

        if (!empty($validated['code'])) {
            $validated['code'] = strtoupper(trim($validated['code']));
        }

        if (!empty($validated['goal'])) {
            $validated['goal'] = strtolower($validated['goal']);
        }

        if (!empty($validated['theme_industry_fit'])) {
            $validated['theme_industry_fit'] = strtolower(str_replace(' ', '_', $validated['theme_industry_fit']));
        }

        if (!empty($validated['can_introduce_product'])) {
            $validated['can_introduce_product'] = strtolower(str_replace(' ', '_', $validated['can_introduce_product']));
        }

        $event->update($validated);
        $event->resetVerificationIfModifiedAfterVerification();

        return response()->json([
            'status' => 'success',
            'message' => "Data event [{$event->code}] berhasil diperbarui.",
            'data' => $event,
        ]);
    }

    /**
     * Check if slug is available for custom URL.
     */
    public function checkSlug(Request $request): JsonResponse
    {
        $request->validate([
            'slug' => ['required', 'string', 'max:191'],
            'exclude_id' => ['nullable', 'integer'],
        ]);

        $rawSlug = $request->input('slug');
        $cleanSlug = Str::slug($rawSlug);
        $excludeId = $request->input('exclude_id');

        $exists = Event::where('slug', $cleanSlug)
            ->when($excludeId, fn ($q) => $q->where('id', '!=', $excludeId))
            ->exists();

        $frontendWebsiteUrl = config('app.frontend_url', 'http://localhost:3000');
        $previewUrl = rtrim($frontendWebsiteUrl, '/') . "/event/survei/{$cleanSlug}";

        return response()->json([
            'status' => 'success',
            'available' => !$exists,
            'slug' => $cleanSlug,
            'preview_url' => $previewUrl,
            'message' => $exists ? 'Slug ini sudah digunakan oleh event lain.' : 'Slug tersedia.',
        ]);
    }

    /**
     * Delete event.
     */
    public function destroy($id): JsonResponse
    {
        $event = Event::findOrFail($id);
        $code = $event->code;

        // Cleanup files
        if ($event->proposal_doc_path) {
            Storage::disk('public')->delete($event->proposal_doc_path);
        }
        if ($event->report?->attendance_doc_path) {
            Storage::disk('public')->delete($event->report->attendance_doc_path);
        }
        if ($event->report?->documentation_doc_path) {
            Storage::disk('public')->delete($event->report->documentation_doc_path);
        }
        if ($event->salesUpdate?->invoice_path) {
            Storage::disk('public')->delete($event->salesUpdate->invoice_path);
        }

        $event->delete();

        return response()->json([
            'status' => 'success',
            'message' => "Event [{$code}] berhasil dihapus.",
        ]);
    }

    /**
     * List of branches for event form dropdowns.
     */
    public function branches(): JsonResponse
    {
        $branches = Branch::select(['id', 'name', 'code', 'city'])
            ->orderBy('name')
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => $branches,
        ]);
    }

    /**
     * Export events to CSV (with Excel UTF-8 BOM).
     */
    public function export(Request $request): StreamedResponse
    {
        $query = $this->buildQuery($request);
        $events = $query->latest('event_date')->get();

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="kencana_evaluasi_event_' . date('Ymd_His') . '.csv"',
        ];

        return response()->stream(function () use ($events) {
            $handle = fopen('php://output', 'w');
            // Write UTF-8 BOM for Excel compatibility
            fprintf($handle, chr(0xEF).chr(0xBB).chr(0xBF));

            fputcsv($handle, [
                'Kode Event',
                'Nama Event',
                'Jenis',
                'Tanggal',
                'Cabang',
                'Lokasi',
                'PIC',
                'Tujuan Utama',
                'Biaya Proposal (Rp)',
                'Budget Tim (Rp)',
                'Biaya Aktual Tim (Rp)',
                'Total Realisasi (Rp)',
                'Omzet H+90 (Rp)',
                'Status Verifikasi',
                'Status Data',
                'Rekomendasi Otomatis',
                'Keputusan Direksi',
                'Catatan Direksi',
            ]);

            foreach ($events as $event) {
                $eval = EventEvaluator::evaluate($event);
                fputcsv($handle, [
                    $event->code,
                    $event->name,
                    $event->type->label(),
                    $event->event_date->format('d/m/Y'),
                    $event->branch?->name ?? '-',
                    $event->location,
                    $event->pic_name,
                    $event->goal->label(),
                    $event->proposal_cost,
                    $event->team_budget,
                    $event->report?->actual_team_cost ?? 0,
                    $eval['cost']['total_actual'] ?? 0,
                    $event->salesUpdate?->revenue ?? 0,
                    $event->verification_status->label(),
                    $eval['data_status_label'],
                    $eval['recommendation_label'],
                    $event->director_decision ?? 'Belum Diputuskan',
                    $event->director_note ?? '-',
                ]);
            }

            fclose($handle);
        }, 200, $headers);
    }

    /**
     * Update event preparation checklist.
     */
    public function updateApprovedBudget(Request $request, int $id): JsonResponse
    {
        if (!$request->user() || !$request->user()->hasRole('super_admin')) {
            return response()->json(['message' => 'Hanya Super Admin yang dapat mengubah budget disetujui.'], 403);
        }

        $validated = $request->validate([
            'team_budget' => ['required', 'numeric', 'min:0'],
        ]);

        $event = Event::with('branch')->findOrFail($id);

        try {
            DB::transaction(function () use ($event, $validated, $request) {
                $event->update(['team_budget' => $validated['team_budget']]);
                \App\Services\EventBudgetSync::sync($event->fresh('branch'), $request->user());
            });
        } catch (\DomainException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        $event->refresh();

        return response()->json([
            'status' => 'success',
            'message' => 'Budget disetujui berhasil disimpan.',
            'team_budget' => (float) $event->team_budget,
        ]);
    }

    public function updateChecklist(Request $request, int $id): JsonResponse
    {
        $event = Event::findOrFail($id);

        $validated = $request->validate([
            'checklist' => ['required', 'array'],
            'checklist.*.id' => ['required', 'string', 'max:100'],
            'checklist.*.activity' => ['required', 'string', 'max:255'],
            'checklist.*.pic' => ['nullable', 'string', 'max:100'],
            'checklist.*.deadline' => ['nullable', 'string', 'max:32'],
            'checklist.*.status' => ['required', 'string', 'max:50'],
        ]);

        $event->update([
            'checklist' => $validated['checklist'],
        ]);

        return response()->json([
            'message' => 'Checklist berhasil disimpan.',
            'data' => $event->checklist ?? [],
        ]);
    }
}
