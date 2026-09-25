<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CareerApplication;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class MemberCareerController extends Controller
{
    /**
     * List user's career applications.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $applications = CareerApplication::where('user_id', $user->id)
            ->latest()
            ->paginate($request->input('per_page', 20));

        return response()->json([
            'status' => 'success',
            'data' => $applications->items(),
            'pagination' => [
                'current_page' => $applications->currentPage(),
                'last_page' => $applications->lastPage(),
                'per_page' => $applications->perPage(),
                'total' => $applications->total(),
            ],
        ]);
    }

    /**
     * Submit a career application linked to the authenticated member.
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'job_id' => ['nullable', 'string', 'max:50'],
            'job_title' => ['required', 'string', 'max:255'],
            'full_name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:100'],
            'phone' => ['required', 'string', 'min:8', 'max:30'],
            'bio' => ['nullable', 'string', 'max:2000'],
            'cv_file' => ['nullable', 'file', 'mimes:pdf,doc,docx', 'max:5120'], // Max 5MB
        ], [
            'job_title.required' => 'Posisi lowongan pekerjaan wajib ditentukan.',
            'full_name.required' => 'Nama lengkap pelamar wajib diisi.',
            'email.required' => 'Alamat email wajib diisi.',
            'email.email' => 'Format email tidak valid.',
            'phone.required' => 'Nomor telepon/WhatsApp wajib diisi.',
            'cv_file.mimes' => 'Format file CV harus bertipe PDF, DOC, atau DOCX.',
            'cv_file.max' => 'Ukuran file CV maksimal 5MB.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => $validator->errors()->first(),
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();

        $cvPath = null;
        $cvFilename = null;

        if ($request->hasFile('cv_file')) {
            $file = $request->file('cv_file');
            $cvFilename = $file->getClientOriginalName();
            $cvPath = $file->store('applications/cv', 'public');
        }

        $application = CareerApplication::create([
            'user_id' => $request->user()?->id,
            'job_id' => $validated['job_id'] ?? null,
            'job_title' => $validated['job_title'],
            'full_name' => $validated['full_name'],
            'email' => strtolower($validated['email']),
            'phone' => $validated['phone'],
            'bio' => $validated['bio'] ?? null,
            'cv_path' => $cvPath ? '/storage/' . $cvPath : null,
            'cv_filename' => $cvFilename,
            'status' => 'pending',
        ]);

        return response()->json([
            'status' => 'success',
            'message' => 'Lamaran karir Anda berhasil dikirim ke tim HR PT Kencana Maju Bersama.',
            'data' => $application,
        ], 201);
    }
}
