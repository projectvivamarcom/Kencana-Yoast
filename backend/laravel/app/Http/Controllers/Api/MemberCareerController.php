<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CareerApplication;
use App\Models\CareerProfile;
use App\Models\JobPosting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class MemberCareerController extends Controller
{
    /**
     * List user's career applications with job posting details.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $applications = CareerApplication::with(['jobPosting:id,title,department,location,type'])
            ->where('user_id', $user->id)
            ->latest()
            ->paginate($request->input('per_page', 20));

        $stats = [
            'total'     => CareerApplication::where('user_id', $user->id)->count(),
            'pending'   => CareerApplication::where('user_id', $user->id)->where('status', 'pending')->count(),
            'reviewed'  => CareerApplication::where('user_id', $user->id)->where('status', 'reviewed')->count(),
            'interview' => CareerApplication::where('user_id', $user->id)->where('status', 'interview')->count(),
            'offering'  => CareerApplication::where('user_id', $user->id)->where('status', 'offering')->count(),
            'accepted'  => CareerApplication::where('user_id', $user->id)->where('status', 'accepted')->count(),
            'rejected'  => CareerApplication::where('user_id', $user->id)->where('status', 'rejected')->count(),
        ];

        return response()->json([
            'status'     => 'success',
            'data'       => $applications->items(),
            'stats'      => $stats,
            'pagination' => [
                'current_page' => $applications->currentPage(),
                'last_page'    => $applications->lastPage(),
                'per_page'     => $applications->perPage(),
                'total'        => $applications->total(),
            ],
        ]);
    }

    /**
     * Show a single application detail.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $application = CareerApplication::with(['jobPosting:id,title,department,location,type,requirements,responsibilities'])
            ->where('user_id', $request->user()->id)
            ->findOrFail($id);

        return response()->json(['status' => 'success', 'data' => $application]);
    }

    /**
     * Submit a career application.
     * Requires career profile completion >= 80%.
     */
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();

        $validator = Validator::make($request->all(), [
            'job_posting_id' => ['nullable', 'integer', 'exists:job_postings,id'],
            'job_title'      => ['required', 'string', 'max:255'],
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        // Check career profile completion
        $careerProfile = CareerProfile::with(['personalData', 'additionalInfo'])
            ->where('user_id', $user->id)->first();

        if (!$careerProfile || !$careerProfile->isEligibleToApply()) {
            $pct        = $careerProfile?->completion_pct ?? 0;
            $incomplete = $careerProfile?->incompleteSections() ?? ['Profil Karir belum dibuat'];

            return response()->json([
                'status'              => 'error',
                'message'             => 'Data belum lengkap',
                'description'         => 'Anda belum bisa mendaftar lamaran ini, mohon untuk melengkapi :',
                'completion_pct'      => $pct,
                'incomplete_sections' => $incomplete,
            ], 422);
        }

        // Prevent duplicate active application
        $jobPostingId = $request->job_posting_id;
        if ($jobPostingId) {
            $exists = CareerApplication::where('user_id', $user->id)
                ->where('job_posting_id', $jobPostingId)
                ->whereNotIn('status', ['rejected'])
                ->exists();

            if ($exists) {
                return response()->json([
                    'status'  => 'error',
                    'message' => 'Anda sudah melamar posisi ini.',
                ], 422);
            }
        }

        // Resolve job title from posting
        $jobTitle = $request->job_title;
        if ($jobPostingId) {
            $posting  = JobPosting::find($jobPostingId);
            $jobTitle = $posting?->title ?? $jobTitle;
        }

        $personalData = $careerProfile->personalData;
        $safeName = trim(preg_replace('/[^\w\s-]/u', '', $personalData?->full_name ?? $user->name ?? 'Pelamar')) ?: 'Pelamar';
        $cvFilename = $careerProfile->additionalInfo?->cv_path ? "CV - {$safeName}.pdf" : ($careerProfile->additionalInfo?->cv_filename);

        $application = CareerApplication::create([
            'user_id'           => $user->id,
            'job_posting_id'    => $jobPostingId,
            'career_profile_id' => $careerProfile->id,
            'job_title'         => $jobTitle,
            'full_name'         => $personalData?->full_name ?? $user->name,
            'email'             => $user->email,
            'phone'             => $personalData?->phone ?? '',
            'bio'               => $personalData?->description,
            'cv_path'           => $careerProfile->additionalInfo?->cv_path,
            'cv_filename'       => $cvFilename,
            'status'            => 'pending',
        ]);

        return response()->json([
            'status'  => 'success',
            'message' => 'Lamaran Anda berhasil dikirim ke tim HR PT Kencana Maju Bersama.',
            'data'    => $application,
        ], 201);
    }
}
