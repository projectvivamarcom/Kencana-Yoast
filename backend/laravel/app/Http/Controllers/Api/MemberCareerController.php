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
            ->where(function ($q) use ($user) {
                $q->where('user_id', $user->id)
                  ->orWhere('email', $user->email);
            })
            ->latest()
            ->paginate($request->input('per_page', 20));

        $stats = [
            'total'     => CareerApplication::where(fn($q) => $q->where('user_id', $user->id)->orWhere('email', $user->email))->count(),
            'pending'   => CareerApplication::where(fn($q) => $q->where('user_id', $user->id)->orWhere('email', $user->email))->where('status', 'pending')->count(),
            'reviewed'  => CareerApplication::where(fn($q) => $q->where('user_id', $user->id)->orWhere('email', $user->email))->where('status', 'reviewed')->count(),
            'interview' => CareerApplication::where(fn($q) => $q->where('user_id', $user->id)->orWhere('email', $user->email))->where('status', 'interview')->count(),
            'offering'  => CareerApplication::where(fn($q) => $q->where('user_id', $user->id)->orWhere('email', $user->email))->where('status', 'offering')->count(),
            'accepted'  => CareerApplication::where(fn($q) => $q->where('user_id', $user->id)->orWhere('email', $user->email))->where('status', 'accepted')->count(),
            'rejected'  => CareerApplication::where(fn($q) => $q->where('user_id', $user->id)->orWhere('email', $user->email))->where('status', 'rejected')->count(),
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
            ->where(function ($q) use ($request) {
                $q->where('user_id', $request->user()->id)
                  ->orWhere('email', $request->user()->email);
            })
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
            'notes'          => ['nullable', 'string', 'max:1000'],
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

        $introMessage = trim((string)($request->input('notes') ?? $request->input('cover_note') ?? $request->input('bio') ?? ''));

        $application = CareerApplication::create([
            'user_id'           => $user->id,
            'job_posting_id'    => $jobPostingId,
            'career_profile_id' => $careerProfile->id,
            'job_title'         => $jobTitle,
            'full_name'         => $personalData?->full_name ?? $user->name,
            'email'             => $user->email,
            'phone'             => $personalData?->phone ?? '',
            'bio'               => $introMessage ?: ($personalData?->description ?? null),
            'cv_path'           => $careerProfile->additionalInfo?->cv_path,
            'cv_filename'       => $cvFilename,
            'status'            => 'pending',
            'source'            => 'member',
        ]);

        // Auto-send confirmation email to candidate
        try {
            $candidateName = $application->full_name ?: $user->name ?: 'Kandidat';
            \Illuminate\Support\Facades\Mail::to($user->email)->send(
                new \App\Mail\CandidateNotificationMail(
                    emailSubject: "[Kencana Karir] Lamaran Anda untuk posisi {$jobTitle} Berhasil Diterima",
                    emailBody: "Halo {$candidateName},\n\nTerima kasih telah mengajukan lamaran untuk posisi {$jobTitle} di PT Kencana Maju Bersama.\n\nBerkas lamaran dan profil karir Anda telah berhasil masuk ke sistem rekrutmen kami dan saat ini sedang dalam proses peninjauan (screening) oleh Tim HRD KMB.\n\nJika kualifikasi Anda sesuai dengan kebutuhan posisi ini, tim kami akan segera menghubungi Anda untuk tahapan seleksi berikutnya.\n\nSalam sukses,\nTim Rekrutmen PT Kencana Maju Bersama\nhttps://kencanaindonesia.co.id",
                    replyToEmail: 'karir@kencanaindonesia.co.id',
                    senderName: 'HRD PT Kencana Maju Bersama',
                    recipientName: $candidateName
                )
            );
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning('Auto confirmation email failed: ' . $e->getMessage());
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Lamaran Anda berhasil dikirim ke tim HR PT Kencana Maju Bersama.',
            'data'    => $application,
        ], 201);
    }
}
