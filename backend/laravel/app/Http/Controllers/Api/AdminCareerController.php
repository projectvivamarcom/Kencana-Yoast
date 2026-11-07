<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\CandidateNotificationMail;
use App\Models\CareerApplication;
use App\Models\CareerEmailLog;
use App\Models\CareerProfile;
use App\Models\JobPosting;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class AdminCareerController extends Controller
{
    // ═════════════════════════════════════════════════════════════
    // 0. DASHBOARD STATS
    // ═════════════════════════════════════════════════════════════

    /**
     * Overall dashboard statistics for Career & ATS system.
     */
    public function dashboardStats(): JsonResponse
    {
        $allJobs = JobPosting::all();
        $totalViews = $allJobs->sum('views_count');
        $totalApps = CareerApplication::count();

        return response()->json([
            'status' => 'success',
            'data'   => [
                'total_jobs'        => $allJobs->count(),
                'open_jobs'         => $allJobs->where('status', 'open')->count(),
                'closed_jobs'       => $allJobs->where('status', 'closed')->count(),
                'draft_jobs'        => $allJobs->where('status', 'draft')->count(),
                'total_applicants'  => $totalApps,
                'in_process_apps'   => CareerApplication::whereIn('status', ['pending', 'reviewed', 'interview', 'offering'])->count(),
                'pending_apps'      => CareerApplication::where('status', 'pending')->count(),
                'reviewed_apps'     => CareerApplication::where('status', 'reviewed')->count(),
                'interview_apps'    => CareerApplication::where('status', 'interview')->count(),
                'offering_apps'     => CareerApplication::where('status', 'offering')->count(),
                'accepted_apps'     => CareerApplication::where('status', 'accepted')->count(),
                'rejected_apps'     => CareerApplication::where('status', 'rejected')->count(),
                'total_views'       => $totalViews,
                'avg_conversion'    => $totalViews > 0 ? round(($totalApps / $totalViews) * 100, 1) : 0,
            ]
        ]);
    }

    // ═════════════════════════════════════════════════════════════
    // 1. JOB POSTINGS MANAGEMENT
    // ═════════════════════════════════════════════════════════════

    /**
     * List all job postings with applicant counts, views, and conversion rates.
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
        if ($request->filled('location')) {
            $query->where('location', $request->location);
        }
        if ($request->filled('search')) {
            $q = $request->search;
            $query->where(fn($sq) => $sq->where('title', 'like', "%{$q}%")
                                        ->orWhere('department', 'like', "%{$q}%")
                                        ->orWhere('location', 'like', "%{$q}%"));
        }

        $jobs = $query->withCount('applications')->latest()->paginate($request->input('per_page', 20));

        // Aggregate statistics
        $allJobs = JobPosting::all();
        $totalViews = $allJobs->sum('views_count');
        $totalApps = CareerApplication::count();
        $avgConversion = $totalViews > 0 ? round(($totalApps / $totalViews) * 100, 1) : 0;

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
                'total'          => $allJobs->count(),
                'open'           => $allJobs->where('status', 'open')->count(),
                'draft'          => $allJobs->where('status', 'draft')->count(),
                'closed'         => $allJobs->where('status', 'closed')->count(),
                'total_views'    => $totalViews,
                'total_apps'     => $totalApps,
                'avg_conversion' => $avgConversion,
            ],
        ]);
    }

    /**
     * Show a single job posting.
     */
    public function showJob($id): JsonResponse
    {
        $job = is_numeric($id)
            ? JobPosting::withCount('applications')->findOrFail($id)
            : JobPosting::withCount('applications')->where('slug', $id)->firstOrFail();

        return response()->json([
            'status' => 'success',
            'data'   => $job
        ]);
    }

    /**
     * Create a new job posting ("Post New Job").
     */
    public function storeJob(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'title'            => ['required', 'string', 'max:200'],
            'slug'             => ['nullable', 'string', 'max:255', 'unique:job_postings,slug'],
            'department'       => ['nullable', 'string', 'max:100'],
            'location'         => ['nullable', 'string', 'max:100'],
            'type'             => ['required', 'string', 'max:50'],
            'education_level'  => ['nullable', 'string', 'max:100'],
            'experience_level' => ['nullable', 'string', 'max:100'],
            'salary_range'     => ['nullable', 'string', 'max:100'],
            'deadline'         => ['nullable', 'date'],
            'status'           => ['required', 'in:open,draft,closed'],
            'description'      => ['nullable', 'string'],
            'requirements'     => ['nullable'],
            'responsibilities' => ['nullable'],
            'benefits'         => ['nullable'],
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $data = $validator->validated();

        // Encode array fields to JSON if provided as array
        if (isset($data['requirements']) && is_array($data['requirements'])) {
            $data['requirements'] = json_encode($data['requirements']);
        }
        if (isset($data['responsibilities']) && is_array($data['responsibilities'])) {
            $data['responsibilities'] = json_encode($data['responsibilities']);
        }
        if (isset($data['benefits']) && is_array($data['benefits'])) {
            $data['benefits'] = json_encode($data['benefits']);
        }
        if (empty($data['slug'])) {
            $baseSlug = Str::slug($data['title']);
            $slug = $baseSlug ?: 'lowongan';
            $counter = 1;
            while (JobPosting::where('slug', $slug)->exists()) {
                $slug = $baseSlug . '-' . $counter++;
            }
            $data['slug'] = $slug;
        }

        $job = JobPosting::create($data);

        return response()->json([
            'status'  => 'success',
            'message' => 'Lowongan kerja baru berhasil dibuat.',
            'data'    => $job,
        ], 201);
    }

    /**
     * Update an existing job posting.
     */
    public function updateJob(Request $request, int $id): JsonResponse
    {
        $job = JobPosting::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'title'            => ['required', 'string', 'max:200'],
            'slug'             => ['nullable', 'string', 'max:255', 'unique:job_postings,slug,' . $id],
            'department'       => ['nullable', 'string', 'max:100'],
            'location'         => ['nullable', 'string', 'max:100'],
            'type'             => ['required', 'string', 'max:50'],
            'education_level'  => ['nullable', 'string', 'max:100'],
            'experience_level' => ['nullable', 'string', 'max:100'],
            'salary_range'     => ['nullable', 'string', 'max:100'],
            'deadline'         => ['nullable', 'date'],
            'status'           => ['required', 'in:open,draft,closed'],
            'description'      => ['nullable', 'string'],
            'requirements'     => ['nullable'],
            'responsibilities' => ['nullable'],
            'benefits'         => ['nullable'],
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $data = $validator->validated();

        if (isset($data['requirements']) && is_array($data['requirements'])) {
            $data['requirements'] = json_encode($data['requirements']);
        }
        if (isset($data['responsibilities']) && is_array($data['responsibilities'])) {
            $data['responsibilities'] = json_encode($data['responsibilities']);
        }
        if (isset($data['benefits']) && is_array($data['benefits'])) {
            $data['benefits'] = json_encode($data['benefits']);
        }

        $job->update($data);

        return response()->json([
            'status'  => 'success',
            'message' => 'Lowongan kerja berhasil diperbarui.',
            'data'    => $job->fresh(),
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

    /**
     * Close job and optionally auto-reject remaining non-hired applicants!
     */
    public function closeJobAndRejectRest(Request $request, int $id): JsonResponse
    {
        $job = JobPosting::findOrFail($id);
        $rejectRemaining = $request->boolean('reject_remaining', true);
        $rejectionReason = $request->input('rejection_reason', 'Posisi telah terisi oleh kandidat lain.');

        DB::beginTransaction();
        try {
            // Close the job posting
            $job->update(['status' => 'closed']);

            $rejectedCount = 0;
            if ($rejectRemaining) {
                // Reject all applicants for this job who are not 'accepted' and not already 'rejected'
                $query = CareerApplication::where(function ($q) use ($job) {
                    $q->where('job_posting_id', $job->id)
                      ->orWhere('job_id', String($job->id))
                      ->orWhere('job_title', $job->title);
                })->whereNotIn('status', ['accepted', 'rejected']);

                $rejectedCount = $query->count();
                $query->update([
                    'status'           => 'rejected',
                    'rejection_reason' => $rejectionReason,
                    'updated_at'       => now()
                ]);
            }

            DB::commit();

            return response()->json([
                'status'         => 'success',
                'message'        => "Lowongan berhasil ditutup. {$rejectedCount} pelamar lainnya telah otomatis ditandai sebagai ditolak.",
                'rejected_count' => $rejectedCount,
                'job'            => $job->fresh()
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['status' => 'error', 'message' => $e->getMessage()], 500);
        }
    }

    /**
     * Extend job deadline.
     */
    public function extendDeadline(Request $request, int $id): JsonResponse
    {
        $job = JobPosting::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'deadline' => ['required', 'date', 'after:today'],
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $job->update([
            'deadline' => $request->deadline,
            'status'   => 'open' // re-open if it was expired/closed
        ]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Batas waktu lowongan berhasil diperpanjang.',
            'data'    => $job->fresh()
        ]);
    }

    /**
     * Get job specifications (departments, locations, types) merged with DB distinct values.
     */
    public function getSpecifications(): JsonResponse
    {
        $defaultLocations = [
            'Badung', 'Balikpapan', 'Bandung', 'Banjarmasin', 'Banyuwangi', 'Bekasi', 'Bima', 'Bogor',
            'Cilacap', 'Cirebon', 'Denpasar', 'Garut', 'Gorontalo', 'Gresik', 'Jakarta', 'Jambi',
            'Jember', 'Jombang', 'Karanganyar', 'Kebumen', 'Kediri', 'Kendari', 'Kolaka', 'Bombana',
            'Konawe Utara', 'Kudus', 'Kupang', 'Lampung', 'Lombok', 'Lumajang', 'Madiun', 'Magelang',
            'Magetan', 'Makassar', 'Malang', 'Manado', 'Mojokerto', 'Morowali', 'Nganjuk', 'Ngawi',
            'Padang', 'Palangkaraya', 'Palembang', 'Palu', 'Pekalongan', 'Pekanbaru', 'Ponorogo',
            'Pontianak', 'Probolinggo', 'Purwakarta', 'Purwodadi', 'Purwokerto', 'Samarinda', 'Semarang',
            'Sidoarjo', 'Singaraja', 'Situbondo', 'Solo', 'Sukabumi', 'Sulawesi Tenggara', 'Surabaya',
            'Surabaya (Head Office)', 'Tangerang', 'Tasikmalaya', 'Tegal', 'Temanggung', 'Tuban',
            'Tulungagung', 'Yogyakarta'
        ];

        $defaultDepartments = [
            'Accounting',
            'Admin Gudang',
            'Administration',
            'Branch Management & Sales',
            'Engineering & R&D',
            'Finance & Accounting',
            'General Administration',
            'HRGA',
            'Human Resources (HRD)',
            'IT Support',
            'Information Technology',
            'Manufacturing & Produksi',
            'Marketing Communication',
            'Marketing & Creative',
            'Operations & Warehouse',
            'Receptionist',
            'Sales Project',
            'Sales Retail',
            'Supply Chain',
            'Telemarketing'
        ];

        $dbLocations = JobPosting::whereNotNull('location')->where('location', '!=', '')->distinct()->pluck('location')->toArray();
        $dbDepartments = JobPosting::whereNotNull('department')->where('department', '!=', '')->distinct()->pluck('department')->toArray();

        $locations = array_values(array_unique(array_filter(array_merge($defaultLocations, $dbLocations))));
        sort($locations);

        $departments = array_values(array_unique(array_filter(array_merge($defaultDepartments, $dbDepartments))));
        sort($departments);

        $defaultTypes = ['Full Time', 'Kontrak', 'Magang / Internship', 'Part Time', 'Freelance'];
        $dbTypes = JobPosting::whereNotNull('type')->where('type', '!=', '')->distinct()->pluck('type')->toArray();
        $dbTypesClean = array_map(function ($t) {
            return match (strtolower($t)) {
                'full_time'   => 'Full Time',
                'contract'    => 'Kontrak',
                'internship'  => 'Magang / Internship',
                'part_time'   => 'Part Time',
                'freelance'   => 'Freelance',
                default       => $t
            };
        }, $dbTypes);
        $types = array_values(array_unique(array_filter(array_merge($defaultTypes, $dbTypesClean))));

        return response()->json([
            'status' => 'success',
            'data'   => [
                'locations'   => $locations,
                'departments' => $departments,
                'types'       => $types,
            ]
        ]);
    }

    // ═════════════════════════════════════════════════════════════
    // 2. APPLICANT MANAGEMENT (ATS PIPELINE)
    // ═════════════════════════════════════════════════════════════

    /**
     * List all applications with rich filters (job, status, source, search).
     */
    public function indexApplications(Request $request): JsonResponse
    {
        $query = CareerApplication::with([
            'user:id,name,email',
            'jobPosting:id,title,department,location',
            'careerProfile.personalData'
        ])->latest('created_at');

        if ($request->filled('status') && $request->status !== 'all') {
            if ($request->status === 'in_process') {
                $query->whereIn('status', ['pending', 'reviewed', 'interview', 'offering']);
            } else {
                $query->where('status', $request->status);
            }
        }
        if ($request->filled('source') && $request->source !== 'all') {
            $query->where('source', $request->source);
        }
        if ($request->filled('job_posting_id') && $request->job_posting_id !== 'all') {
            $query->where('job_posting_id', $request->job_posting_id);
        }
        if ($request->filled('search')) {
            $q = $request->search;
            $query->where(fn($sq) => $sq->where('full_name', 'like', "%{$q}%")
                                        ->orWhere('email', 'like', "%{$q}%")
                                        ->orWhere('phone', 'like', "%{$q}%")
                                        ->orWhere('job_title', 'like', "%{$q}%"));
        }
        if ($request->filled('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }
        if ($request->filled('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        $applications = $query->paginate($request->input('per_page', 25));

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
                'total'         => CareerApplication::count(),
                'in_process'    => CareerApplication::whereIn('status', ['pending', 'reviewed', 'interview', 'offering'])->count(),
                'members'       => CareerApplication::where('source', 'member')->count(),
                'wp_legacy'     => CareerApplication::where('source', 'legacy_wordpress')->count(),
                'pending'       => CareerApplication::where('status', 'pending')->count(),
                'reviewed'      => CareerApplication::where('status', 'reviewed')->count(),
                'interview'     => CareerApplication::where('status', 'interview')->count(),
                'offering'      => CareerApplication::where('status', 'offering')->count(),
                'accepted'      => CareerApplication::where('status', 'accepted')->count(),
                'rejected'      => CareerApplication::where('status', 'rejected')->count(),
            ],
        ]);
    }

    /**
     * Show full candidate details (including 7-section profile if member, and email logs).
     */
    public function showApplication(int $id): JsonResponse
    {
        $application = CareerApplication::with([
            'user:id,name,email',
            'jobPosting:id,title,department,location,type',
            'emailLogs'
        ])->findOrFail($id);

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

        // Fallback 1: match by user_id
        if (!$careerProfile && $application->user_id) {
            $careerProfile = CareerProfile::with([
                'personalData',
                'educations',
                'experiences',
                'competencies',
                'families',
                'healthScreening',
                'additionalInfo',
            ])->where('user_id', $application->user_id)->first();

            if ($careerProfile) {
                $application->update(['career_profile_id' => $careerProfile->id]);
            }
        }

        // Fallback 2: match by email
        if (!$careerProfile && $application->email) {
            $user = User::where('email', $application->email)->first();
            if ($user) {
                $careerProfile = CareerProfile::with([
                    'personalData',
                    'educations',
                    'experiences',
                    'competencies',
                    'families',
                    'healthScreening',
                    'additionalInfo',
                ])->where('user_id', $user->id)->first();

                if ($careerProfile) {
                    $application->update([
                        'user_id'           => $user->id,
                        'career_profile_id' => $careerProfile->id,
                    ]);
                }
            }
        }

        // Auto-sync application record with latest personal & additional data if present
        if ($careerProfile && $careerProfile->personalData) {
            $p = $careerProfile->personalData;
            $addl = $careerProfile->additionalInfo;
            $appSync = [];

            if ($p->full_name && $application->full_name !== $p->full_name) {
                $appSync['full_name'] = $p->full_name;
            }
            if ($p->phone && $application->phone !== $p->phone) {
                $appSync['phone'] = $p->phone;
            }
            if ($p->description && $application->bio !== $p->description) {
                $appSync['bio'] = $p->description;
            }
            if ($addl?->cv_path && $application->cv_path !== $addl->cv_path) {
                $appSync['cv_path'] = $addl->cv_path;
                $appSync['cv_filename'] = $addl->cv_filename;
            }

            if (!empty($appSync)) {
                $application->update($appSync);
            }
        }

        return response()->json([
            'status' => 'success',
            'data'   => [
                'application'    => $application->fresh(['user:id,name,email', 'jobPosting:id,title,department,location,type']),
                'career_profile' => $careerProfile,
                'email_logs'     => $application->emailLogs,
            ],
        ]);
    }

    /**
     * Update single application status or details (notes, bio, schedule).
     */
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $application = CareerApplication::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'status'             => ['sometimes', 'required', 'in:pending,reviewed,interview,offering,accepted,rejected'],
            'bio'                => ['nullable', 'string', 'max:2000'],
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

        return response()->json([
            'status'  => 'success',
            'message' => 'Data lamaran berhasil diperbarui.',
            'data'    => $application->fresh(),
        ]);
    }

    /**
     * BULK ACTION: Update status for multiple candidates at once!
     * (E.g. mass-reject 99 applicants in 1 click).
     */
    public function bulkUpdateStatus(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'ids'              => ['required', 'array', 'min:1'],
            'ids.*'            => ['integer'],
            'status'           => ['required', 'in:pending,reviewed,interview,offering,accepted,rejected'],
            'hr_notes'         => ['nullable', 'string'],
            'rejection_reason' => ['nullable', 'string'],
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $ids = $request->ids;
        $status = $request->status;
        $updateData = [
            'status'     => $status,
            'updated_at' => now(),
        ];

        if ($request->filled('hr_notes')) {
            $updateData['hr_notes'] = $request->hr_notes;
        }
        if ($request->filled('rejection_reason') && $status === 'rejected') {
            $updateData['rejection_reason'] = $request->rejection_reason;
        }

        $count = CareerApplication::whereIn('id', $ids)->update($updateData);

        return response()->json([
            'status'        => 'success',
            'message'       => "Berhasil memperbarui status {$count} pelamar menjadi '{$status}'.",
            'updated_count' => $count,
        ]);
    }

    /**
     * Delete single application (Restricted to Super Admin role only).
     */
    public function destroyApplication(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $isSuperAdmin = $user && ($user->hasRole('super_admin') || ($user->role ?? null) === 'super_admin');
        if (!$isSuperAdmin) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Akses ditolak. Fitur hapus pelamar hanya diperuntukkan bagi role Super Admin.',
            ], 403);
        }

        $application = CareerApplication::findOrFail($id);
        $applicantName = $application->full_name;
        $jobTitle = $application->job_title;

        // Cascade delete related logs and application
        \App\Models\CareerEmailLog::where('career_application_id', $application->id)->delete();
        $application->delete();

        return response()->json([
            'status'  => 'success',
            'message' => "Data lamaran untuk {$applicantName} ({$jobTitle}) berhasil dihapus.",
        ]);
    }

    /**
     * Bulk delete applications (Restricted to Super Admin role only).
     */
    public function bulkDestroyApplications(Request $request): JsonResponse
    {
        $user = $request->user();
        $isSuperAdmin = $user && ($user->hasRole('super_admin') || ($user->role ?? null) === 'super_admin');
        if (!$isSuperAdmin) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Akses ditolak. Fitur hapus pelamar hanya diperuntukkan bagi role Super Admin.',
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'ids'   => ['required', 'array', 'min:1'],
            'ids.*' => ['integer'],
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $ids = $request->ids;
        \App\Models\CareerEmailLog::whereIn('career_application_id', $ids)->delete();
        $deleted = CareerApplication::whereIn('id', $ids)->delete();

        return response()->json([
            'status'  => 'success',
            'message' => "Sebanyak {$deleted} data lamaran berhasil dihapus.",
        ]);
    }

    /**
     * Send email to candidate with custom template & sender.
     */
    public function sendEmail(Request $request, int $id): JsonResponse
    {
        $application = CareerApplication::findOrFail($id);

        $validator = Validator::make($request->all(), [
            'sender_email'  => ['required', 'email'],
            'sender_name'   => ['nullable', 'string', 'max:150'],
            'subject'       => ['required', 'string', 'max:255'],
            'body'          => ['required', 'string'],
            'template_type' => ['nullable', 'string', 'max:50'],
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $senderEmail  = $request->sender_email;
        $senderName   = $request->sender_name ?: 'HRD PT Kencana Maju Bersama';
        $subject      = $request->subject;
        $body         = $request->body;
        $templateType = $request->template_type ?: 'custom';

        try {
            // Auto-ensure career_email_logs table exists if migration wasn't run on production
            if (!\Illuminate\Support\Facades\Schema::hasTable('career_email_logs')) {
                \Illuminate\Support\Facades\Schema::create('career_email_logs', function (\Illuminate\Database\Schema\Blueprint $table) {
                    $table->id();
                    $table->unsignedBigInteger('career_application_id');
                    $table->string('sender_email');
                    $table->string('sender_name')->nullable();
                    $table->string('recipient_email');
                    $table->string('recipient_name')->nullable();
                    $table->string('template_type')->nullable();
                    $table->string('subject');
                    $table->text('body');
                    $table->unsignedBigInteger('sent_by_user_id')->nullable();
                    $table->timestamp('sent_at')->nullable();
                    $table->timestamps();
                });
            }

            // 1. Immediately record log in career_email_logs (safe creation)
            $log = null;
            try {
                $log = CareerEmailLog::create([
                    'career_application_id' => $application->id,
                    'sender_email'          => $senderEmail,
                    'sender_name'           => $senderName,
                    'recipient_email'       => $application->email,
                    'recipient_name'        => $application->full_name,
                    'template_type'         => $templateType,
                    'subject'               => $subject,
                    'body'                  => $body,
                    'sent_by_user_id'       => $request->user()?->id,
                    'sent_at'               => null,
                ]);
            } catch (\Throwable $logEx) {
                \Log::warning("Gagal menyimpan career_email_logs: " . $logEx->getMessage());
            }

            // 2. Send email directly via Laravel Mail
            Mail::to($application->email)->send(
                new CandidateNotificationMail(
                    emailSubject: $subject,
                    emailBody: $body,
                    replyToEmail: $senderEmail,
                    senderName: $senderName,
                    recipientName: $application->full_name ?: 'Kandidat'
                )
            );

            // 3. Mark sent_at upon successful delivery
            if ($log) {
                $log->update(['sent_at' => now()]);
            }

            return response()->json([
                'status'  => 'success',
                'message' => 'Email berhasil dikirimkan ke kandidat.',
                'data'    => $log,
            ]);
        } catch (\Throwable $e) {
            \Log::error("Gagal mengirim email kandidat (ID: {$application->id}): " . $e->getMessage(), [
                'exception' => $e,
            ]);

            return response()->json([
                'status'  => 'error',
                'message' => 'Gagal memproses pengiriman email: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get email logs for an application.
     */
    public function getEmailLogs(int $id): JsonResponse
    {
        $application = CareerApplication::findOrFail($id);
        $logs = CareerEmailLog::where('career_application_id', $application->id)
            ->latest()
            ->get();

        return response()->json([
            'status' => 'success',
            'data'   => $logs,
        ]);
    }

    // ═════════════════════════════════════════════════════════════
    // 3. PUBLIC WEBSITE ENDPOINTS (FOR NUXT FRONTEND)
    // ═════════════════════════════════════════════════════════════

    /**
     * Public list of published, non-expired jobs.
     */
    public function publicIndex(Request $request): JsonResponse
    {
        $query = JobPosting::where('status', 'open')
            ->where(function ($q) {
                $q->whereNull('deadline')
                  ->orWhere('deadline', '>=', now()->toDateString());
            });

        if ($request->filled('department') && $request->department !== 'All') {
            $query->where('department', $request->department);
        }
        if ($request->filled('location') && $request->location !== 'All') {
            $query->where('location', $request->location);
        }
        if ($request->filled('search')) {
            $q = $request->search;
            $query->where(fn($sq) => $sq->where('title', 'like', "%{$q}%")
                                        ->orWhere('department', 'like', "%{$q}%")
                                        ->orWhere('location', 'like', "%{$q}%"));
        }

        $jobs = $query->latest()->get();

        return response()->json([
            'status' => 'success',
            'total'  => $jobs->count(),
            'data'   => $jobs,
        ]);
    }

    /**
     * Public single job details by slug or ID.
     */
    public function publicShow($slugOrId): JsonResponse
    {
        $job = is_numeric($slugOrId)
            ? JobPosting::findOrFail($slugOrId)
            : JobPosting::where('slug', $slugOrId)->firstOrFail();

        // Increment view count safely
        $job->increment('views_count');

        // Similar jobs
        $similar = JobPosting::where('id', '!=', $job->id)
            ->where('status', 'open')
            ->where(function ($q) {
                $q->whereNull('deadline')
                  ->orWhere('deadline', '>=', now()->toDateString());
            })
            ->where('department', $job->department)
            ->limit(3)
            ->get();

        return response()->json([
            'status' => 'success',
            'data'   => [
                'job'     => $job->fresh(),
                'similar' => $similar,
            ]
        ]);
    }

    /**
     * Public view increment endpoint.
     */
    public function publicIncrementView($slugOrId): JsonResponse
    {
        $job = is_numeric($slugOrId)
            ? JobPosting::find($slugOrId)
            : JobPosting::where('slug', $slugOrId)->first();

        if ($job) {
            $job->increment('views_count');
        }

        return response()->json(['status' => 'success']);
    }
}

