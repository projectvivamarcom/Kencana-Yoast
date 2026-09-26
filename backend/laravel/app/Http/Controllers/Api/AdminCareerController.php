<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CareerApplication;
use App\Models\CareerProfile;
use App\Models\JobPosting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

/**
 * AdminCareerController
 *
 * Handles job postings CRUD and application pipeline management for admin.
 * Routes: /api/v1/admin/careers/*
 */
class AdminCareerController extends Controller
{
    // ─── JOB POSTINGS ─────────────────────────────────────────

    /**
     * List all job postings with applicant counts.
     */
    public function indexJobs(Request $request): JsonResponse
    {
        $query = JobPosting::query();

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }
        if ($request->filled('department')) {
            $query->where('department', $request->department);
        }
        if ($request->filled('search')) {
            $q = $request->search;
            $query->where(fn($sq) => $sq->where('title', 'like', "%{$q}%")
                                        ->orWhere('department', 'like', "%{$q}%")
                                        ->orWhere('location', 'like', "%{$q}%"));
        }

        $jobs = $query->withCount('applications')->latest()->paginate($request->input('per_page', 20));

        return response()->json([
            'status'     => 'success',
            'data'       => $jobs->items(),
            'pagination' => [
                'current_page' => $jobs->currentPage(),
                'last_page'    => $jobs->lastPage(),
                'per_page'     => $jobs->perPage(),
                'total'        => $jobs->total(),
            ],
            'stats' => [
                'total'  => JobPosting::count(),
                'open'   => JobPosting::where('status', 'open')->count(),
                'draft'  => JobPosting::where('status', 'draft')->count(),
                'closed' => JobPosting::where('status', 'closed')->count(),
            ],
        ]);
    }

    /**
     * Show a single job posting.
     */
    public function showJob(int $id): JsonResponse
    {
        $job = JobPosting::withCount('applications')->findOrFail($id);
        return response()->json(['status' => 'success', 'data' => $job]);
    }

    /**
     * Create a new job posting.
     */
    public function storeJob(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'title'            => ['required', 'string', 'max:200'],
            'department'       => ['nullable', 'string', 'max:100'],
            'location'         => ['nullable', 'string', 'max:100'],
            'type'             => ['required', 'in:full_time,part_time,contract,internship'],
            'description'      => ['nullable', 'string'],
            'requirements'     => ['nullable', 'string'],
            'responsibilities' => ['nullable', 'string'],
            'salary_range'     => ['nullable', 'string', 'max:100'],
            'status'           => ['required', 'in:open,draft,closed'],
            'deadline'         => ['nullable', 'date', 'after_or_equal:today'],
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $job = JobPosting::create($validator->validated());

        return response()->json([
            'status'  => 'success',
            'message' => 'Lowongan kerja berhasil dibuat.',
            'data'    => $job,
        ], 201);
    }

    /**
     * Update a job posting.
     */
    public function updateJob(Request $request, int $id): JsonResponse
    {
        $job = JobPosting::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'title'            => ['required', 'string', 'max:200'],
            'department'       => ['nullable', 'string', 'max:100'],
            'location'         => ['nullable', 'string', 'max:100'],
            'type'             => ['required', 'in:full_time,part_time,contract,internship'],
            'description'      => ['nullable', 'string'],
            'requirements'     => ['nullable', 'string'],
            'responsibilities' => ['nullable', 'string'],
            'salary_range'     => ['nullable', 'string', 'max:100'],
            'status'           => ['required', 'in:open,draft,closed'],
            'deadline'         => ['nullable', 'date'],
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $job->update($validator->validated());

        return response()->json([
            'status'  => 'success',
            'message' => 'Lowongan kerja berhasil diperbarui.',
            'data'    => $job,
        ]);
    }

    /**
     * Delete a job posting.
     */
    public function destroyJob(int $id): JsonResponse
    {
        $job = JobPosting::findOrFail($id);
        $job->delete();

        return response()->json(['status' => 'success', 'message' => 'Lowongan kerja berhasil dihapus.']);
    }

    // ─── APPLICATIONS ─────────────────────────────────────────

    /**
     * List all applications with optional filters.
     */
    public function indexApplications(Request $request): JsonResponse
    {
        $query = CareerApplication::with(['user:id,name,email', 'jobPosting:id,title,department'])
            ->latest();

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }
        if ($request->filled('job_posting_id')) {
            $query->where('job_posting_id', $request->job_posting_id);
        }
        if ($request->filled('search')) {
            $q = $request->search;
            $query->where(fn($sq) => $sq->where('full_name', 'like', "%{$q}%")
                                        ->orWhere('email', 'like', "%{$q}%")
                                        ->orWhere('job_title', 'like', "%{$q}%"));
        }
        if ($request->filled('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }
        if ($request->filled('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        $applications = $query->paginate($request->input('per_page', 20));

        return response()->json([
            'status'     => 'success',
            'data'       => $applications->items(),
            'pagination' => [
                'current_page' => $applications->currentPage(),
                'last_page'    => $applications->lastPage(),
                'per_page'     => $applications->perPage(),
                'total'        => $applications->total(),
            ],
            'stats' => [
                'total'     => CareerApplication::count(),
                'pending'   => CareerApplication::where('status', 'pending')->count(),
                'reviewed'  => CareerApplication::where('status', 'reviewed')->count(),
                'interview' => CareerApplication::where('status', 'interview')->count(),
                'offering'  => CareerApplication::where('status', 'offering')->count(),
                'accepted'  => CareerApplication::where('status', 'accepted')->count(),
                'rejected'  => CareerApplication::where('status', 'rejected')->count(),
            ],
        ]);
    }

    /**
     * Show a single application with full career profile.
     */
    public function showApplication(int $id): JsonResponse
    {
        $application = CareerApplication::with([
            'user:id,name,email',
            'jobPosting:id,title,department,location,type',
        ])->findOrFail($id);

        // Also load career profile if linked
        $careerProfile = null;
        if ($application->career_profile_id) {
            $careerProfile = CareerProfile::with([
                'personalData',
                'educations',
                'experiences',
                'competencies',
                'families',
                'healthScreening',
                'additionalInfo',
            ])->find($application->career_profile_id);
        }

        return response()->json([
            'status' => 'success',
            'data'   => [
                'application'    => $application,
                'career_profile' => $careerProfile,
            ],
        ]);
    }

    /**
     * Update application status (pipeline move).
     * Valid statuses: pending → reviewed → interview → offering → accepted | rejected
     */
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $application = CareerApplication::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'status'             => ['required', 'in:pending,reviewed,interview,offering,accepted,rejected'],
            'hr_notes'           => ['nullable', 'string', 'max:2000'],
            'rejection_reason'   => ['nullable', 'string', 'max:255'],
            'interview_at'       => ['nullable', 'date'],
            'interview_location' => ['nullable', 'string', 'max:255'],
            'interview_type'     => ['nullable', 'in:offline,online'],
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $application->update($validator->validated());

        // Update job posting applicant count if status changes to accepted
        if ($application->status === 'accepted' && $application->job_posting_id) {
            JobPosting::where('id', $application->job_posting_id)
                ->increment('applicants_count');
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Status lamaran berhasil diperbarui.',
            'data'    => $application->fresh(),
        ]);
    }

    /**
     * Schedule interview for an application.
     */
    public function scheduleInterview(Request $request, int $id): JsonResponse
    {
        $application = CareerApplication::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'interview_at'       => ['required', 'date', 'after:now'],
            'interview_location' => ['required', 'string', 'max:255'],
            'interview_type'     => ['required', 'in:offline,online'],
            'hr_notes'           => ['nullable', 'string'],
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $application->update([
            'status'             => 'interview',
            'interview_at'       => $request->interview_at,
            'interview_location' => $request->interview_location,
            'interview_type'     => $request->interview_type,
            'hr_notes'           => $request->hr_notes,
        ]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Jadwal interview berhasil ditetapkan.',
            'data'    => $application->fresh(),
        ]);
    }

    /**
     * Dashboard statistics for careers.
     */
    public function dashboardStats(): JsonResponse
    {
        $totalApplications = CareerApplication::count();
        $thisMonth         = CareerApplication::whereMonth('created_at', now()->month)->count();

        // Pipeline distribution
        $pipeline = CareerApplication::selectRaw('status, count(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status');

        // Top job postings by applicants
        $topJobs = JobPosting::withCount('applications')
            ->orderByDesc('applications_count')
            ->limit(5)
            ->get(['id', 'title', 'department', 'status']);

        // Monthly trend (last 6 months)
        $trend = CareerApplication::selectRaw('DATE_FORMAT(created_at, "%Y-%m") as month, count(*) as count')
            ->where('created_at', '>=', now()->subMonths(6))
            ->groupBy('month')
            ->orderBy('month')
            ->get();

        return response()->json([
            'status' => 'success',
            'data'   => [
                'total_applications' => $totalApplications,
                'this_month'         => $thisMonth,
                'open_jobs'          => JobPosting::where('status', 'open')->count(),
                'pipeline'           => $pipeline,
                'top_jobs'           => $topJobs,
                'trend'              => $trend,
            ],
        ]);
    }
}
