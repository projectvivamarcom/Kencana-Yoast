<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ContentRequest;
use App\Models\SocmedMeetingNote;
use App\Models\SocmedTeamKpi;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SocmedTeamController extends Controller
{
    private function ensureSuperAdmin(Request $request): ?JsonResponse
    {
        $user = $request->user();
        if (!$user || $user->role !== 'super_admin') {
            return response()->json([
                'status' => 'error',
                'message' => 'Hanya Superadmin yang dapat mengakses hasil dan nilai KPI.',
            ], 403);
        }
        return null;
    }

    private function calculateKpiTotals(array $objectives, array $discipline): array
    {
        $totalKpi = 0.0;
        foreach ($objectives as &$obj) {
            $numScore = isset($obj['number_score']) && $obj['number_score'] !== '' && $obj['number_score'] !== null
                ? (float) $obj['number_score']
                : 0.0;
            $weight = (float) ($obj['weight'] ?? 0);
            $value = round(($numScore * $weight) / 100, 2);
            $obj['value'] = $value;
            $totalKpi += $value;
        }
        unset($obj);

        $totalKpi = round($totalKpi, 2);

        if ($totalKpi > 3) {
            $category = 'TINGGI';
        } elseif ($totalKpi > 2) {
            $category = 'SEDANG';
        } elseif ($totalKpi > 1) {
            $category = 'RENDAH';
        } else {
            $category = 'SANGAT RENDAH';
        }

        $totalDiscipline = 0.0;
        foreach ($discipline as &$disc) {
            $freq = (float) ($disc['frequency'] ?? 0);
            $weight = (float) ($disc['weight'] ?? 0);
            $val = round($freq * $weight, 2);
            $disc['value'] = $val;
            $totalDiscipline += $val;
        }
        unset($disc);

        $totalDiscipline = round($totalDiscipline, 2);
        $finalScore = round($totalKpi - $totalDiscipline, 2);

        return [
            'objectives' => $objectives,
            'discipline' => $discipline,
            'total_kpi_score' => $totalKpi,
            'kpi_category' => $category,
            'total_discipline_score' => $totalDiscipline,
            'final_score' => $finalScore,
        ];
    }

    public function indexKpis(Request $request): JsonResponse
    {
        if ($resp = $this->ensureSuperAdmin($request)) {
            return $resp;
        }

        $query = SocmedTeamKpi::query()->orderBy('period_month', 'desc')->orderBy('employee_name');
        if ($request->filled('period_month')) {
            $query->where('period_month', $request->input('period_month'));
        }

        return response()->json([
            'status' => 'success',
            'data' => $query->get(),
        ]);
    }

    public function teamMetrics(Request $request): JsonResponse
    {
        if ($resp = $this->ensureSuperAdmin($request)) {
            return $resp;
        }

        $period = $request->input('period_month', Carbon::now()->format('Y-m'));
        $monthDate = Carbon::createFromFormat('Y-m', $period);

        $requests = ContentRequest::with('assignee:id,name')
            ->whereNotNull('assigned_to')
            ->whereYear('deadline_at', $monthDate->year)
            ->whereMonth('deadline_at', $monthDate->month)
            ->get()
            ->groupBy('assigned_to');

        $metrics = $requests->map(function ($items, $userId) {
            $user = $items->first()->assignee;
            $total = $items->count();
            $completedStatuses = ['ready_to_post', 'sudah_diposting', 'tracking_selesai'];
            $completed = $items->whereIn('status', $completedStatuses);
            $completedCount = $completed->count();

            $onTimeCount = $completed->filter(function ($r) {
                $doneAt = $r->planned_post_at ? Carbon::parse($r->planned_post_at) : Carbon::parse($r->updated_at);
                return $doneAt->lte(Carbon::parse($r->deadline_at));
            })->count();

            $overdueCount = $items->filter(function ($r) use ($completedStatuses) {
                if (in_array($r->status, $completedStatuses)) {
                    $doneAt = $r->planned_post_at ? Carbon::parse($r->planned_post_at) : Carbon::parse($r->updated_at);
                    return $doneAt->gt(Carbon::parse($r->deadline_at));
                }
                return $r->status !== 'dibatalkan' && Carbon::parse($r->deadline_at)->lt(now());
            })->count();

            $revisionCount = $items->where('status', 'revisi')->count();

            $avgDays = $completedCount > 0
                ? round($completed->avg(fn($r) => max(0, Carbon::parse($r->created_at)->diffInDays(Carbon::parse($r->updated_at)))), 1)
                : 0;

            $onTimeRate = $completedCount > 0 ? round(($onTimeCount / $completedCount) * 100, 1) : 0;

            return [
                'user_id' => (int) $userId,
                'name' => $user?->name ?? 'Unknown',
                'total_tasks' => $total,
                'completed_tasks' => $completedCount,
                'on_time_tasks' => $onTimeCount,
                'overdue_tasks' => $overdueCount,
                'revision_count' => $revisionCount,
                'avg_completion_days' => $avgDays,
                'on_time_rate' => $onTimeRate,
            ];
        })->values();

        return response()->json([
            'status' => 'success',
            'data' => $metrics,
        ]);
    }

    public function storeKpi(Request $request): JsonResponse
    {
        if ($resp = $this->ensureSuperAdmin($request)) {
            return $resp;
        }

        $validated = $request->validate([
            'user_id' => ['nullable', 'exists:users,id'],
            'employee_name' => ['required', 'string', 'max:255'],
            'job_title' => ['required', 'string', 'max:255'],
            'job_code' => ['required', 'string', 'max:32'],
            'supervisor_title' => ['nullable', 'string', 'max:255'],
            'subordinates' => ['nullable', 'string', 'max:255'],
            'period_month' => ['required', 'string', 'size:7'],
            'objectives' => ['required', 'array'],
            'discipline' => ['required', 'array'],
            'evaluator_notes' => ['nullable', 'string'],
            'validation_data' => ['nullable', 'array'],
        ]);

        $calc = $this->calculateKpiTotals($validated['objectives'], $validated['discipline']);

        $kpi = SocmedTeamKpi::create([
            'user_id' => $validated['user_id'] ?? null,
            'employee_name' => $validated['employee_name'],
            'job_title' => $validated['job_title'],
            'job_code' => $validated['job_code'],
            'supervisor_title' => $validated['supervisor_title'] ?? 'SPV Digital Marketing',
            'subordinates' => $validated['subordinates'] ?? '-',
            'period_month' => $validated['period_month'],
            'objectives' => $calc['objectives'],
            'discipline' => $calc['discipline'],
            'total_kpi_score' => $calc['total_kpi_score'],
            'kpi_category' => $calc['kpi_category'],
            'total_discipline_score' => $calc['total_discipline_score'],
            'final_score' => $calc['final_score'],
            'evaluator_notes' => $validated['evaluator_notes'] ?? null,
            'validation_data' => $validated['validation_data'] ?? null,
            'created_by' => $request->user()?->id,
            'updated_by' => $request->user()?->id,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Form KPI berhasil disimpan.',
            'data' => $kpi,
        ], 201);
    }

    public function updateKpi(Request $request, $id): JsonResponse
    {
        if ($resp = $this->ensureSuperAdmin($request)) {
            return $resp;
        }

        $kpi = SocmedTeamKpi::findOrFail($id);

        $validated = $request->validate([
            'user_id' => ['nullable', 'exists:users,id'],
            'employee_name' => ['required', 'string', 'max:255'],
            'job_title' => ['required', 'string', 'max:255'],
            'job_code' => ['required', 'string', 'max:32'],
            'supervisor_title' => ['nullable', 'string', 'max:255'],
            'subordinates' => ['nullable', 'string', 'max:255'],
            'period_month' => ['required', 'string', 'size:7'],
            'objectives' => ['required', 'array'],
            'discipline' => ['required', 'array'],
            'evaluator_notes' => ['nullable', 'string'],
            'validation_data' => ['nullable', 'array'],
        ]);

        $calc = $this->calculateKpiTotals($validated['objectives'], $validated['discipline']);

        $kpi->update([
            'user_id' => $validated['user_id'] ?? null,
            'employee_name' => $validated['employee_name'],
            'job_title' => $validated['job_title'],
            'job_code' => $validated['job_code'],
            'supervisor_title' => $validated['supervisor_title'] ?? 'SPV Digital Marketing',
            'subordinates' => $validated['subordinates'] ?? '-',
            'period_month' => $validated['period_month'],
            'objectives' => $calc['objectives'],
            'discipline' => $calc['discipline'],
            'total_kpi_score' => $calc['total_kpi_score'],
            'kpi_category' => $calc['kpi_category'],
            'total_discipline_score' => $calc['total_discipline_score'],
            'final_score' => $calc['final_score'],
            'evaluator_notes' => $validated['evaluator_notes'] ?? null,
            'validation_data' => $validated['validation_data'] ?? null,
            'updated_by' => $request->user()?->id,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Form KPI berhasil diperbarui.',
            'data' => $kpi,
        ]);
    }

    public function destroyKpi(Request $request, $id): JsonResponse
    {
        if ($resp = $this->ensureSuperAdmin($request)) {
            return $resp;
        }

        $kpi = SocmedTeamKpi::findOrFail($id);
        $kpi->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Form KPI berhasil dihapus.',
        ]);
    }

    public function indexNotes(Request $request): JsonResponse
    {
        $query = SocmedMeetingNote::with('creator:id,name')->orderBy('meeting_date', 'desc')->orderBy('id', 'desc');
        if ($request->filled('search')) {
            $s = $request->input('search');
            $query->where(function ($q) use ($s) {
                $q->where('title', 'like', "%{$s}%")
                  ->orWhere('summary', 'like', "%{$s}%")
                  ->orWhere('participants', 'like', "%{$s}%");
            });
        }

        return response()->json([
            'status' => 'success',
            'data' => $query->get(),
        ]);
    }

    public function storeNote(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'meeting_date' => ['required', 'date'],
            'participants' => ['nullable', 'string', 'max:500'],
            'summary' => ['required', 'string'],
            'action_items' => ['nullable', 'array'],
        ]);

        $note = SocmedMeetingNote::create([
            ...$validated,
            'created_by' => $request->user()?->id,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Notulen berhasil ditambahkan.',
            'data' => $note->load('creator:id,name'),
        ], 201);
    }

    public function updateNote(Request $request, $id): JsonResponse
    {
        $note = SocmedMeetingNote::findOrFail($id);

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'meeting_date' => ['required', 'date'],
            'participants' => ['nullable', 'string', 'max:500'],
            'summary' => ['required', 'string'],
            'action_items' => ['nullable', 'array'],
        ]);

        $note->update($validated);

        return response()->json([
            'status' => 'success',
            'message' => 'Notulen berhasil diperbarui.',
            'data' => $note->load('creator:id,name'),
        ]);
    }

    public function destroyNote($id): JsonResponse
    {
        $note = SocmedMeetingNote::findOrFail($id);
        $note->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Notulen berhasil dihapus.',
        ]);
    }
}
