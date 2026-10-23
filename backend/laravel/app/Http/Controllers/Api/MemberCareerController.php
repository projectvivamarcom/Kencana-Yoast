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
            $rawName = $application->full_name ?: $user->name ?: 'Kandidat';
            $candidateName = ucwords(strtolower(trim($rawName)));
            $formattedDate = now()->timezone('Asia/Jakarta')->locale('id')->isoFormat('D MMMM Y, HH:mm') . ' WIB';
            $frontendUrl = rtrim(env('FRONTEND_URL', config('app.url', 'https://kencanaindonesia.co.id')), '/');
            $riwayatUrl = $frontendUrl . '/riwayat-lamaran';
            $regNumber = 'KMB-APP-' . str_pad((string)$application->id, 5, '0', STR_PAD_LEFT);
            $emailSubject = "[Kencana Karir] Lamaran Anda untuk posisi {$jobTitle} Berhasil Diterima";

            $emailBody = <<<HTML
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #334155; line-height: 1.7;">
  <p style="font-size: 15px; color: #0f172a; margin: 0 0 16px 0;">
    Halo <strong>{$candidateName}</strong>,
  </p>

  <p style="margin: 0 0 20px 0; color: #334155; font-size: 14px; line-height: 1.7;">
    Terima kasih telah mengajukan lamaran untuk bergabung bersama <strong>PT Kencana Maju Bersama</strong>. Berkas lamaran dan profil karir Anda telah berhasil masuk ke sistem rekrutmen kami dan saat ini sedang dalam proses peninjauan (<em>screening</em>) oleh Tim HRD KMB.
  </p>

  <!-- Rincian Berkas Lamaran -->
  <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 18px 20px; margin: 22px 0;">
    <div style="font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.8px; margin-bottom: 12px; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px;">
      📋 Rincian Pengajuan Lamaran
    </div>
    <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="font-size: 13px; line-height: 1.6;">
      <tr>
        <td style="padding: 5px 0; color: #64748b; width: 140px; vertical-align: top;">Posisi yang Dilamar</td>
        <td style="padding: 5px 0; color: #0f172a; font-weight: 700; vertical-align: top;">{$jobTitle}</td>
      </tr>
      <tr>
        <td style="padding: 5px 0; color: #64748b; vertical-align: top;">Nama Pelamar</td>
        <td style="padding: 5px 0; color: #0f172a; font-weight: 600; vertical-align: top;">{$candidateName}</td>
      </tr>
      <tr>
        <td style="padding: 5px 0; color: #64748b; vertical-align: top;">No. Registrasi</td>
        <td style="padding: 5px 0; color: #475569; font-family: monospace; font-size: 12px; vertical-align: top;">{$regNumber}</td>
      </tr>
      <tr>
        <td style="padding: 5px 0; color: #64748b; vertical-align: top;">Waktu Pengajuan</td>
        <td style="padding: 5px 0; color: #334155; vertical-align: top;">{$formattedDate}</td>
      </tr>
      <tr>
        <td style="padding: 5px 0; color: #64748b; vertical-align: top;">Status Berkas</td>
        <td style="padding: 5px 0; vertical-align: top;">
          <span style="display: inline-block; background-color: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; font-size: 11px; font-weight: 700; padding: 2px 10px; border-radius: 6px;">
            Sedang Ditinjau (Screening)
          </span>
        </td>
      </tr>
    </table>
  </div>

  <!-- Tahapan Proses Seleksi -->
  <div style="background-color: #ffffff; border: 1px solid #f1f5f9; border-radius: 12px; padding: 18px 20px; margin: 22px 0;">
    <p style="font-size: 13px; font-weight: 700; color: #0f172a; margin: 0 0 10px 0;">
      Tahapan Selanjutnya:
    </p>
    <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="font-size: 13px; line-height: 1.6;">
      <tr>
        <td style="width: 22px; vertical-align: top; padding: 4px 0; font-weight: 700; color: #dc2626;">1.</td>
        <td style="padding: 4px 0; color: #475569;">
          <strong>Seleksi Administrasi &amp; Profil:</strong> Tim HRD kami sedang mengevaluasi kecocokan kualifikasi dan pengalaman Anda dengan posisi yang dilamar.
        </td>
      </tr>
      <tr>
        <td style="width: 22px; vertical-align: top; padding: 4px 0; font-weight: 700; color: #dc2626;">2.</td>
        <td style="padding: 4px 0; color: #475569;">
          <strong>Undangan Seleksi Lanjutan:</strong> Kandidat yang memenuhi kriteria akan dihubungi untuk tahapan wawancara atau tes teknis.
        </td>
      </tr>
      <tr>
        <td style="width: 22px; vertical-align: top; padding: 4px 0; font-weight: 700; color: #dc2626;">3.</td>
        <td style="padding: 4px 0; color: #475569;">
          <strong>Pembaruan Status:</strong> Anda dapat memantau status lamaran kapan saja melalui halaman Riwayat Lamaran.
        </td>
      </tr>
    </table>
  </div>

  <!-- Tombol CTA -->
  <div style="text-align: center; margin: 28px 0 22px 0;">
    <a href="{$riwayatUrl}" target="_blank" style="display: inline-block; background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%); color: #ffffff !important; text-decoration: none; padding: 12px 28px; border-radius: 10px; font-weight: 700; font-size: 13px; letter-spacing: 0.3px; box-shadow: 0 4px 6px -1px rgba(220, 38, 38, 0.25);">
      Cek Riwayat Lamaran Saya &rarr;
    </a>
  </div>

  <!-- Pengingat Keamanan Anti Penipuan -->
  <div style="background-color: #fffbeb; border-left: 4px solid #f59e0b; border-radius: 8px; padding: 12px 16px; margin: 22px 0;">
    <div style="font-size: 12px; font-weight: 700; color: #92400e; margin-bottom: 4px;">
      🛡️ Pengingat Keamanan Rekrutmen KENCANA:
    </div>
    <p style="font-size: 11px; color: #78350f; margin: 0; line-height: 1.6;">
      Seluruh tahapan rekrutmen PT Kencana Maju Bersama <strong>TIDAK PERNAH memungut biaya apapun</strong> (biaya administrasi, tiket perjalanan, atau akomodasi). Seluruh korespondensi resmi hanya dikirim melalui alamat email berakhiran <strong>@kencanaindonesia.co.id</strong>.
    </p>
  </div>

  <!-- Salam Penutup -->
  <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #f1f5f9; color: #334155; font-size: 13px; line-height: 1.6;">
    <p style="margin: 0 0 4px 0;">Salam hangat &amp; sukses selalu,</p>
    <p style="margin: 0; font-weight: 700; color: #0f172a;">Tim Rekrutmen &amp; SDM (HRD)</p>
    <p style="margin: 0; font-size: 12px; color: #64748b;">PT Kencana Maju Bersama</p>
  </div>
</div>
HTML;

            \Illuminate\Support\Facades\Mail::to($user->email)->send(
                new \App\Mail\CandidateNotificationMail(
                    emailSubject: $emailSubject,
                    emailBody: $emailBody,
                    replyToEmail: 'karir@kencanaindonesia.co.id',
                    senderName: 'HRD PT Kencana Maju Bersama',
                    recipientName: $candidateName
                )
            );

            // Record into career_email_logs
            \App\Models\CareerEmailLog::create([
                'career_application_id' => $application->id,
                'sender_email'          => 'admin@kencanaindonesia.co.id',
                'sender_name'           => 'HRD PT Kencana Maju Bersama',
                'recipient_email'       => $user->email,
                'recipient_name'        => $candidateName,
                'template_type'         => 'auto_confirmation',
                'subject'               => $emailSubject,
                'body'                  => $emailBody,
                'sent_by_user_id'       => null,
                'sent_at'               => now(),
            ]);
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
