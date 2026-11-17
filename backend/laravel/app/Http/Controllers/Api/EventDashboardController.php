<?php

namespace App\Http\Controllers\Api;

use App\Enums\EventPortfolio;
use App\Enums\Goal;
use App\Enums\VerificationStatus;
use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Services\Evaluation\EventEvaluator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EventDashboardController extends Controller
{
    /**
     * Display executive dashboard data (Sheet 04 equivalent).
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        // Base Query scoped to role and branch
        $baseQuery = Event::query();

        if ($user && $user->hasRole('event_pic') && $user->branch_id) {
            $baseQuery->where('branch_id', $user->branch_id);
        }

        // 1. Portfolio Filter (default: operational if operational events exist, otherwise 'all')
        $selectedPortfolio = $request->input('portfolio');
        if (!$selectedPortfolio || !in_array($selectedPortfolio, ['operational', 'demo', 'uat', 'all'])) {
            $hasOperational = (clone $baseQuery)
                ->where('code', 'not like', 'DEMO-%')
                ->where('code', 'not like', 'UAT-%')
                ->exists();
            $selectedPortfolio = $hasOperational ? EventPortfolio::OPERATIONAL->value : 'all';
        }

        $applyPortfolioFilter = function ($query) use ($selectedPortfolio) {
            if ($selectedPortfolio === 'operational') {
                $query->where('code', 'not like', 'DEMO-%')
                      ->where('code', 'not like', 'UAT-%');
            } elseif ($selectedPortfolio === 'demo') {
                $query->where('code', 'like', 'DEMO-%');
            } elseif ($selectedPortfolio === 'uat') {
                $query->where('code', 'like', 'UAT-%');
            }
        };

        $portfolioEventsQuery = (clone $baseQuery);
        $applyPortfolioFilter($portfolioEventsQuery);

        // KPI Ringkasan
        $totalEventsCount = (clone $portfolioEventsQuery)->count();

        // KPI 1: Event Terverifikasi
        $verifiedEventsCount = (clone $portfolioEventsQuery)
            ->where('verification_status', VerificationStatus::TERVERIFIKASI)
            ->count();

        // KPI 2: Menunggu Verifikasi
        $pendingVerificationCount = (clone $portfolioEventsQuery)
            ->where('verification_status', VerificationStatus::BELUM_DIPERIKSA)
            ->count();

        // KPI 2b: Perlu Koreksi
        $correctionNeededCount = (clone $portfolioEventsQuery)
            ->where('verification_status', VerificationStatus::PERLU_KOREKSI)
            ->count();

        // Total Anggaran Rencana (Proposal + Budget Tim)
        $totalBudget = (float) (clone $portfolioEventsQuery)
            ->selectRaw('COALESCE(SUM(proposal_cost + team_budget), 0) as total')
            ->value('total');

        // KPI 3: Biaya Aktual Terverifikasi
        $verifiedCostEvents = (clone $portfolioEventsQuery)
            ->where('verification_status', VerificationStatus::TERVERIFIKASI)
            ->with('report')
            ->get();

        $verifiedActualCost = 0.0;
        foreach ($verifiedCostEvents as $evt) {
            if ($evt->report && $evt->report->actual_team_cost !== null) {
                $verifiedActualCost += ((float) $evt->proposal_cost + (float) $evt->report->actual_team_cost);
            }
        }

        // KPI 4: Omzet H+90 Terverifikasi
        $verifiedRevenueEvents = (clone $portfolioEventsQuery)
            ->where('verification_status', VerificationStatus::TERVERIFIKASI)
            ->where('goal', Goal::SALES)
            ->with('salesUpdate')
            ->get();

        $verifiedRevenue = 0.0;
        foreach ($verifiedRevenueEvents as $evt) {
            if ($evt->salesUpdate && $evt->salesUpdate->revenue !== null) {
                $verifiedRevenue += (float) $evt->salesUpdate->revenue;
            }
        }

        // Analytics: Distribusi Goal
        $salesCount = (clone $portfolioEventsQuery)->where('goal', Goal::SALES)->count();
        $awarenessCount = (clone $portfolioEventsQuery)->where('goal', Goal::AWARENESS)->count();
        $relationshipCount = (clone $portfolioEventsQuery)->where('goal', Goal::RELATIONSHIP)->count();

        // Analytics: Kinerja Anggaran per Cabang
        $branchPerformance = (clone $portfolioEventsQuery)
            ->with(['branch', 'report'])
            ->get()
            ->groupBy('branch_id')
            ->map(function ($events) {
                $branchName = $events->first()->branch?->name ?? 'Cabang Lain';
                $plan = 0.0;
                $actual = 0.0;
                foreach ($events as $ev) {
                    $plan += ((float) $ev->proposal_cost + (float) $ev->team_budget);
                    if ($ev->report && $ev->report->actual_team_cost !== null) {
                        $actual += ((float) $ev->proposal_cost + (float) $ev->report->actual_team_cost);
                    }
                }
                return [
                    'branch_name' => $branchName,
                    'total_events' => $events->count(),
                    'plan_budget' => $plan,
                    'actual_cost' => $actual,
                ];
            })
            ->values();

        // Data Tabel Monitoring 10 Event Terbaru
        $tableEvents = (clone $portfolioEventsQuery)
            ->with(['branch', 'report', 'salesUpdate'])
            ->latest('event_date')
            ->take(10)
            ->get()
            ->map(function (Event $e) {
                $eval = EventEvaluator::evaluate($e);
                return [
                    'id' => $e->id,
                    'code' => $e->code,
                    'name' => $e->name,
                    'type_label' => $e->type->label(),
                    'event_date_formatted' => $e->event_date->format('d/m/Y'),
                    'branch_name' => $e->branch?->name ?? '-',
                    'goal' => $e->goal->value,
                    'goal_label' => $e->goal->label(),
                    'proposal_cost' => (float) $e->proposal_cost,
                    'team_budget' => (float) $e->team_budget,
                    'data_status' => $eval['data_status'] ?? 'belum_lengkap',
                    'data_status_label' => $eval['data_status_label'] ?? 'Belum Lengkap',
                    'verification_status' => $e->verification_status->value,
                    'verification_status_label' => $e->verification_status->label(),
                    'recommendation' => $eval['recommendation'] ?? 'belum_final',
                    'recommendation_label' => $eval['recommendation_label'] ?? 'Belum Final',
                    'director_decision' => $e->director_decision,
                ];
            });

        // 3. Daftar Pilihan Event untuk Dropdown
        $eventOptions = (clone $portfolioEventsQuery)
            ->latest('event_date')
            ->get(['id', 'code', 'name', 'event_date', 'goal', 'verification_status'])
            ->map(fn (Event $e) => [
                'id' => $e->id,
                'code' => $e->code,
                'name' => $e->name,
                'event_date_formatted' => $e->event_date->format('d/m/Y'),
                'goal_label' => $e->goal->label(),
                'portfolio' => $e->portfolio->value,
                'is_verified' => $e->verification_status === VerificationStatus::TERVERIFIKASI,
            ]);

        // 4. Pilih Event Terpilih (Selected Event)
        $selectedEventId = $request->input('event_id');
        $selectedEvent = null;

        if ($selectedEventId) {
            $selectedEvent = (clone $portfolioEventsQuery)
                ->with(['branch', 'report', 'salesUpdate', 'surveyResponses' => fn ($q) => $q->where('counted', true)])
                ->find($selectedEventId);
        }

        if (!$selectedEvent && $eventOptions->isNotEmpty()) {
            $firstOptionId = $eventOptions->first()['id'];
            $selectedEvent = (clone $portfolioEventsQuery)
                ->with(['branch', 'report', 'salesUpdate', 'surveyResponses' => fn ($q) => $q->where('counted', true)])
                ->find($firstOptionId);
        }

        // 5. Evaluasi Selected Event
        $evaluation = null;
        if ($selectedEvent) {
            $evaluation = EventEvaluator::evaluate($selectedEvent);
        }

        return response()->json([
            'status' => 'success',
            'data' => [
                'portfolio' => $selectedPortfolio,
                'kpi' => [
                    'total_events' => $totalEventsCount,
                    'verified_events' => $verifiedEventsCount,
                    'pending_verification' => $pendingVerificationCount,
                    'correction_needed' => $correctionNeededCount,
                    'total_budget' => $totalBudget,
                    'verified_actual_cost' => $verifiedActualCost,
                    'verified_revenue' => $verifiedRevenue,
                ],
                'analytics' => [
                    'goal_distribution' => [
                        'sales' => $salesCount,
                        'awareness' => $awarenessCount,
                        'relationship' => $relationshipCount,
                    ],
                    'branch_performance' => $branchPerformance,
                ],
                'event_options' => $eventOptions,
                'selected_event' => $selectedEvent ? [
                    'id' => $selectedEvent->id,
                    'code' => $selectedEvent->code,
                    'name' => $selectedEvent->name,
                    'type' => $selectedEvent->type->value,
                    'type_label' => $selectedEvent->type->label(),
                    'event_date' => $selectedEvent->event_date->format('Y-m-d'),
                    'event_date_formatted' => $selectedEvent->event_date->format('d/m/Y'),
                    'branch' => [
                        'id' => $selectedEvent->branch?->id,
                        'name' => $selectedEvent->branch?->name,
                        'city' => $selectedEvent->branch?->city,
                    ],
                    'location' => $selectedEvent->location,
                    'pic_name' => $selectedEvent->pic_name,
                    'goal' => $selectedEvent->goal->value,
                    'goal_label' => $selectedEvent->goal->label(),
                    'theme_industry_fit' => $selectedEvent->theme_industry_fit ?? 'belum_diketahui',
                    'theme_industry_fit_label' => $selectedEvent->theme_industry_fit_label,
                    'can_introduce_product' => $selectedEvent->can_introduce_product ?? 'belum_diketahui',
                    'can_introduce_product_label' => $selectedEvent->can_introduce_product_label,
                    'theme_product' => $selectedEvent->theme_product,
                    'target_participants' => $selectedEvent->target_participants,
                    'target_leads' => $selectedEvent->target_leads,
                    'estimated_relevance_pct' => (float) $selectedEvent->estimated_relevance_pct,
                    'estimated_relevance_basis' => $selectedEvent->estimated_relevance_basis,
                    'proposal_cost' => (float) $selectedEvent->proposal_cost,
                    'team_budget' => (float) $selectedEvent->team_budget,
                    'proposal_doc_path' => $selectedEvent->proposal_doc_path ? url('storage/' . $selectedEvent->proposal_doc_path) : null,
                    'verification_status' => $selectedEvent->verification_status->value,
                    'verification_status_label' => $selectedEvent->verification_status->label(),
                    'verification_note' => $selectedEvent->verification_note,
                    'director_decision' => $selectedEvent->director_decision,
                    'director_note' => $selectedEvent->director_note,
                    'decision_stale_flag' => (bool) $selectedEvent->decision_stale_flag,
                    'slug' => $selectedEvent->slug,
                    'survey_token' => $selectedEvent->survey_token,
                    'survey_url' => $selectedEvent->survey_url,
                    'report' => $selectedEvent->report ? [
                        'actual_participants' => $selectedEvent->report->actual_participants,
                        'valid_leads' => $selectedEvent->report->valid_leads,
                        'actual_team_cost' => (float) $selectedEvent->report->actual_team_cost,
                        'attendance_doc_path' => $selectedEvent->report->attendance_doc_path ? url('storage/' . $selectedEvent->report->attendance_doc_path) : null,
                        'documentation_doc_path' => $selectedEvent->report->documentation_doc_path ? url('storage/' . $selectedEvent->report->documentation_doc_path) : null,
                        'notes' => $selectedEvent->report->notes,
                    ] : null,
                    'sales_update' => $selectedEvent->salesUpdate ? [
                        'revenue' => (float) $selectedEvent->salesUpdate->revenue,
                        'invoice_path' => $selectedEvent->salesUpdate->invoice_path ? url('storage/' . $selectedEvent->salesUpdate->invoice_path) : null,
                        'notes' => $selectedEvent->salesUpdate->notes,
                    ] : null,
                ] : null,
                'evaluation' => $evaluation,
                'recent_events' => $tableEvents,
            ],
        ]);
    }
}
