<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CareerAdditionalInfo;
use App\Models\CareerApplication;
use App\Models\CareerCompetency;
use App\Models\CareerEducation;
use App\Models\CareerExperience;
use App\Models\CareerFamily;
use App\Models\CareerHealthScreening;
use App\Models\CareerPersonalData;
use App\Models\CareerProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

/**
 * MemberCareerProfileController
 *
 * Handles all career profile management for authenticated members.
 * Routes: /api/v1/member/career-profile/*
 */
class MemberCareerProfileController extends Controller
{
    // ─── GET: Full Profile ────────────────────────────────────

    /**
     * Get the authenticated user's complete career profile.
     */
    public function show(Request $request): JsonResponse
    {
        $user = $request->user();
        $profile = CareerProfile::with([
            'personalData',
            'educations',
            'experiences',
            'competencies',
            'families',
            'healthScreening',
            'additionalInfo',
        ])->where('user_id', $user->id)->first();

        if (!$profile) {
            return response()->json([
                'status'  => 'success',
                'data'    => null,
                'message' => 'Profil karir belum dibuat.',
            ]);
        }

        $profile->recalculateCompletion();
        $profile->refresh();
        $profile->loadMissing([
            'personalData',
            'educations',
            'experiences',
            'competencies',
            'families',
            'healthScreening',
            'additionalInfo',
        ]);

        return response()->json([
            'status' => 'success',
            'data'   => $this->formatProfile($profile),
        ]);
    }

    // ─── SECTION 1: Data Diri ─────────────────────────────────

    public function savePersonalData(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'full_name'      => ['required', 'string', 'max:150'],
            'nik'            => ['nullable', 'string', 'size:16'],
            'birth_date'     => ['nullable', 'date'],
            'birth_place'    => ['nullable', 'string', 'max:100'],
            'gender'         => ['nullable', 'in:male,female'],
            'religion'       => ['nullable', 'string', 'max:30'],
            'marital_status' => ['nullable', 'string', 'max:30'],
            'blood_type'     => ['nullable', 'string', 'max:5'],
            'nationality'    => ['nullable', 'string', 'max:30'],
            'height_cm'      => ['nullable', 'integer', 'min:50', 'max:300'],
            'weight_kg'      => ['nullable', 'integer', 'min:20', 'max:500'],
            'address'        => ['nullable', 'string'],
            'village'        => ['nullable', 'string', 'max:100'],
            'district'       => ['nullable', 'string', 'max:100'],
            'city'           => ['nullable', 'string', 'max:100'],
            'province'       => ['nullable', 'string', 'max:100'],
            'postal_code'    => ['nullable', 'string', 'max:10'],
            'phone'          => ['nullable', 'string', 'max:30'],
            'vehicles'       => ['nullable', 'array'],
            'sim_types'      => ['nullable', 'array'],
            'description'            => ['nullable', 'string', 'max:500'],
            'linkedin_url'           => ['nullable', 'string', 'max:255'],
            'social_media'           => ['nullable', 'array'],
            'social_media.instagram' => ['nullable', 'string', 'max:100'],
            'social_media.linkedin'  => ['nullable', 'string', 'max:100'],
            'social_media.facebook'  => ['nullable', 'string', 'max:100'],
            'social_media.tiktok'    => ['nullable', 'string', 'max:100'],
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $profile = $this->ensureProfile($request->user());

        CareerPersonalData::updateOrCreate(
            ['career_profile_id' => $profile->id],
            $validator->validated()
        );

        // Sync CV and Ijazah filenames if existing
        $safeName = trim(preg_replace('/[^\w\s-]/u', '', $request->input('full_name'))) ?: 'Pelamar';
        $additionalInfo = CareerAdditionalInfo::where('career_profile_id', $profile->id)->first();
        if ($additionalInfo) {
            $updates = [];
            if ($additionalInfo->cv_path) {
                $updates['cv_filename'] = "CV - {$safeName}.pdf";
            }
            if ($additionalInfo->ijazah_path) {
                $updates['ijazah_filename'] = "Ijazah - {$safeName}.pdf";
            }
            if (!empty($updates)) {
                $additionalInfo->update($updates);
            }
        }

        $profile->recalculateCompletion();

        // Synchronize submitted applications for this user with latest personal contact data
        $fullName = $request->input('full_name');
        $phone = $request->input('phone');
        $appUpdates = array_filter([
            'full_name' => $fullName,
            'phone'     => $phone,
        ], fn($v) => !is_null($v));

        if (!empty($appUpdates)) {
            CareerApplication::where(function ($q) use ($profile, $request) {
                $q->where('career_profile_id', $profile->id)
                  ->orWhere('user_id', $request->user()->id);
            })->update($appUpdates);
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Data Diri berhasil disimpan.',
            'data'    => ['completion_pct' => $profile->fresh()->completion_pct],
        ]);
    }

    public function uploadPhoto(Request $request): JsonResponse
    {
        $request->validate([
            'photo' => ['required', 'image', 'mimes:jpg,jpeg,png', 'max:500'],
        ], [
            'photo.max' => 'Ukuran file foto maksimal 500 KB.',
            'photo.mimes' => 'Format file foto harus berupa JPG, JPEG, atau PNG.',
            'photo.image' => 'File yang diunggah harus berupa gambar.',
        ]);

        $profile = $this->ensureProfile($request->user());

        // Delete old photo
        if ($profile->photo_path) {
            Storage::disk('public')->delete(str_replace('/storage/', '', $profile->photo_path));
        }

        $path = $request->file('photo')->store('career/photos', 'public');
        $profile->update(['photo_path' => '/storage/' . $path]);
        $profile->recalculateCompletion();

        $fullUrl = url($profile->photo_path);

        return response()->json([
            'status'     => 'success',
            'message'    => 'Foto profil berhasil diupload.',
            'photo_path' => $fullUrl,
        ]);
    }

    public function deletePhoto(Request $request): JsonResponse
    {
        $profile = $this->ensureProfile($request->user());

        if ($profile->photo_path) {
            Storage::disk('public')->delete(str_replace('/storage/', '', $profile->photo_path));
            $profile->update(['photo_path' => null]);
            $profile->recalculateCompletion();
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Foto profil berhasil dihapus.',
        ]);
    }

    // ─── SECTION 2: Pendidikan ────────────────────────────────

    public function listEducations(Request $request): JsonResponse
    {
        $profile = $this->ensureProfile($request->user());
        return response()->json([
            'status' => 'success',
            'data'   => $profile->educations,
        ]);
    }

    public function storeEducation(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'level'            => ['required', 'string', 'max:20'],
            'institution_name' => ['required', 'string', 'max:200'],
            'major'            => ['nullable', 'string', 'max:150'],
            'start_year'       => ['nullable', 'integer', 'min:1970', 'max:' . date('Y')],
            'end_year'         => ['nullable', 'integer', 'min:1970', 'max:' . (date('Y') + 5)],
            'is_current'       => ['boolean'],
            'gpa'              => ['nullable', 'numeric', 'min:0', 'max:4'],
            'gpa_max'          => ['nullable', 'numeric', 'min:0', 'max:4'],
            'achievement'      => ['nullable', 'string', 'max:255'],
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $profile   = $this->ensureProfile($request->user());
        $education = CareerEducation::create(array_merge(
            $validator->validated(),
            ['career_profile_id' => $profile->id]
        ));

        $profile->recalculateCompletion();

        return response()->json(['status' => 'success', 'message' => 'Pendidikan berhasil ditambahkan.', 'data' => $education], 201);
    }

    public function updateEducation(Request $request, int $id): JsonResponse
    {
        $education = $this->findOwned(CareerEducation::class, $id, $request->user());

        $validator = Validator::make($request->all(), [
            'level'            => ['required', 'string', 'max:20'],
            'institution_name' => ['required', 'string', 'max:200'],
            'major'            => ['nullable', 'string', 'max:150'],
            'start_year'       => ['nullable', 'integer'],
            'end_year'         => ['nullable', 'integer'],
            'is_current'       => ['boolean'],
            'gpa'              => ['nullable', 'numeric', 'min:0', 'max:4'],
            'gpa_max'          => ['nullable', 'numeric', 'min:0', 'max:4'],
            'achievement'      => ['nullable', 'string', 'max:255'],
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $education->update($validator->validated());

        return response()->json(['status' => 'success', 'message' => 'Pendidikan berhasil diperbarui.', 'data' => $education]);
    }

    public function destroyEducation(Request $request, int $id): JsonResponse
    {
        $education = $this->findOwned(CareerEducation::class, $id, $request->user());
        $education->delete();
        $education->careerProfile->recalculateCompletion();

        return response()->json(['status' => 'success', 'message' => 'Pendidikan berhasil dihapus.']);
    }

    // ─── SECTION 3: Pengalaman ────────────────────────────────

    public function listExperiences(Request $request): JsonResponse
    {
        $profile = $this->ensureProfile($request->user());
        return response()->json([
            'status' => 'success',
            'data'   => [
                'work'         => $profile->experiences()->where('type', 'work')->get(),
                'organization' => $profile->experiences()->where('type', 'organization')->get(),
            ],
        ]);
    }

    public function storeExperience(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'type'              => ['required', 'in:work,organization'],
            'company_name'      => ['required', 'string', 'max:200'],
            'position'          => ['required', 'string', 'max:150'],
            'employment_type'   => ['nullable', 'string', 'max:30'],
            'industry'          => ['nullable', 'string', 'max:100'],
            'start_date'        => ['nullable', 'date'],
            'end_date'          => ['nullable', 'date', 'after_or_equal:start_date'],
            'is_current'        => ['boolean'],
            'description'       => ['nullable', 'string'],
            'leave_reason'      => ['nullable', 'string', 'max:255'],
            'last_salary'       => ['nullable', 'integer', 'min:0'],
            'salary_type'       => ['nullable', 'string', 'max:30'],
            'reference'         => ['nullable', 'array'],
            'reference.name'    => ['nullable', 'string', 'max:150'],
            'reference.phone'   => ['nullable', 'string', 'max:30'],
            'reference.position'=> ['nullable', 'string', 'max:100'],
            'is_fresh_graduate' => ['boolean'],
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $profile    = $this->ensureProfile($request->user());
        $experience = CareerExperience::create(array_merge(
            $validator->validated(),
            ['career_profile_id' => $profile->id]
        ));

        $profile->recalculateCompletion();

        return response()->json(['status' => 'success', 'message' => 'Pengalaman berhasil ditambahkan.', 'data' => $experience], 201);
    }

    public function updateExperience(Request $request, int $id): JsonResponse
    {
        $experience = $this->findOwned(CareerExperience::class, $id, $request->user());

        $validator = Validator::make($request->all(), [
            'type'              => ['required', 'in:work,organization'],
            'company_name'      => ['required', 'string', 'max:200'],
            'position'          => ['required', 'string', 'max:150'],
            'employment_type'   => ['nullable', 'string', 'max:30'],
            'industry'          => ['nullable', 'string', 'max:100'],
            'start_date'        => ['nullable', 'date'],
            'end_date'          => ['nullable', 'date'],
            'is_current'        => ['boolean'],
            'description'       => ['nullable', 'string'],
            'leave_reason'      => ['nullable', 'string', 'max:255'],
            'last_salary'       => ['nullable', 'integer'],
            'salary_type'       => ['nullable', 'string', 'max:30'],
            'reference'         => ['nullable', 'array'],
            'is_fresh_graduate' => ['boolean'],
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $experience->update($validator->validated());

        return response()->json(['status' => 'success', 'message' => 'Pengalaman berhasil diperbarui.', 'data' => $experience]);
    }

    public function destroyExperience(Request $request, int $id): JsonResponse
    {
        $experience = $this->findOwned(CareerExperience::class, $id, $request->user());
        $experience->delete();
        $experience->careerProfile->recalculateCompletion();

        return response()->json(['status' => 'success', 'message' => 'Pengalaman berhasil dihapus.']);
    }

    // ─── SECTION 4: Kompetensi ────────────────────────────────

    public function listCompetencies(Request $request): JsonResponse
    {
        $profile = $this->ensureProfile($request->user());
        return response()->json([
            'status' => 'success',
            'data'   => [
                'skill'         => $profile->competencies()->where('type', 'skill')->get(),
                'language'      => $profile->competencies()->where('type', 'language')->get(),
                'software'      => $profile->competencies()->where('type', 'software')->get(),
                'certification' => $profile->competencies()->where('type', 'certification')->get(),
            ],
        ]);
    }

    public function storeCompetency(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'type'           => ['required', 'in:skill,language,software,certification'],
            'name'           => ['required', 'string', 'max:150'],
            'level'          => ['nullable', 'integer', 'min:1', 'max:5'],
            'speaking_level' => ['nullable', 'string', 'in:passive,active,very_active'],
            'writing_level'  => ['nullable', 'string', 'in:passive,active,very_active'],
            'issuer'         => ['nullable', 'string', 'max:150'],
            'issued_date'    => ['nullable', 'date'],
            'expiry_date'    => ['nullable', 'date'],
            'no_expiry'      => ['boolean'],
            'certificate_no' => ['nullable', 'string', 'max:100'],
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $profile    = $this->ensureProfile($request->user());
        $competency = CareerCompetency::create(array_merge(
            $validator->validated(),
            ['career_profile_id' => $profile->id]
        ));

        $profile->recalculateCompletion();

        return response()->json(['status' => 'success', 'message' => 'Kompetensi berhasil ditambahkan.', 'data' => $competency], 201);
    }

    public function updateCompetency(Request $request, int $id): JsonResponse
    {
        $competency = $this->findOwned(CareerCompetency::class, $id, $request->user());

        $validator = Validator::make($request->all(), [
            'type'           => ['required', 'in:skill,language,software,certification'],
            'name'           => ['required', 'string', 'max:150'],
            'level'          => ['nullable', 'integer', 'min:1', 'max:5'],
            'speaking_level' => ['nullable', 'string'],
            'writing_level'  => ['nullable', 'string'],
            'issuer'         => ['nullable', 'string', 'max:150'],
            'issued_date'    => ['nullable', 'date'],
            'expiry_date'    => ['nullable', 'date'],
            'no_expiry'      => ['boolean'],
            'certificate_no' => ['nullable', 'string', 'max:100'],
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $competency->update($validator->validated());

        return response()->json(['status' => 'success', 'message' => 'Kompetensi berhasil diperbarui.', 'data' => $competency]);
    }

    public function destroyCompetency(Request $request, int $id): JsonResponse
    {
        $competency = $this->findOwned(CareerCompetency::class, $id, $request->user());
        $competency->delete();
        $competency->careerProfile->recalculateCompletion();

        return response()->json(['status' => 'success', 'message' => 'Kompetensi berhasil dihapus.']);
    }

    // ─── SECTION 5: Keluarga ─────────────────────────────────

    public function listFamilies(Request $request): JsonResponse
    {
        $profile = $this->ensureProfile($request->user());
        return response()->json(['status' => 'success', 'data' => $profile->families]);
    }

    public function storeFamily(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'relation'             => ['required', 'string', 'max:30'],
            'name'                 => ['required', 'string', 'max:150'],
            'birth_date'           => ['nullable', 'date'],
            'occupation'           => ['nullable', 'string', 'max:100'],
            'phone'                => ['nullable', 'string', 'max:30'],
            'address'              => ['nullable', 'string', 'max:255'],
            'is_emergency_contact' => ['boolean'],
            'works_at_kmb'         => ['boolean'],
            'kmb_position'         => ['nullable', 'string', 'max:150'],
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $profile = $this->ensureProfile($request->user());
        $family  = CareerFamily::create(array_merge(
            $validator->validated(),
            ['career_profile_id' => $profile->id]
        ));

        $profile->recalculateCompletion();

        return response()->json(['status' => 'success', 'message' => 'Data keluarga berhasil ditambahkan.', 'data' => $family], 201);
    }

    public function updateFamily(Request $request, int $id): JsonResponse
    {
        $family = $this->findOwned(CareerFamily::class, $id, $request->user());

        $validator = Validator::make($request->all(), [
            'relation'             => ['required', 'string', 'max:30'],
            'name'                 => ['required', 'string', 'max:150'],
            'birth_date'           => ['nullable', 'date'],
            'occupation'           => ['nullable', 'string', 'max:100'],
            'phone'                => ['nullable', 'string', 'max:30'],
            'address'              => ['nullable', 'string', 'max:255'],
            'is_emergency_contact' => ['boolean'],
            'works_at_kmb'         => ['boolean'],
            'kmb_position'         => ['nullable', 'string', 'max:150'],
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'errors' => $validator->errors()], 422);
        }

        $family->update($validator->validated());

        return response()->json(['status' => 'success', 'message' => 'Data keluarga berhasil diperbarui.', 'data' => $family]);
    }

    public function destroyFamily(Request $request, int $id): JsonResponse
    {
        $family = $this->findOwned(CareerFamily::class, $id, $request->user());
        $family->delete();
        $family->careerProfile->recalculateCompletion();

        return response()->json(['status' => 'success', 'message' => 'Data keluarga berhasil dihapus.']);
    }

    // ─── SECTION 6: Kesehatan ─────────────────────────────────

    public function saveHealthScreening(Request $request): JsonResponse
    {
        $profile   = $this->ensureProfile($request->user());
        $validated = $request->only([
            'has_chronic_illness',
            'blood_pressure', 'stroke', 'lung_disease', 'liver_gallbladder',
            'kidney_disease', 'bone_disorder', 'skin_disease', 'hemorrhoid_prostate',
            'mental_disorder', 'substance_abuse', 'blood_disorder', 'vertigo_headache',
            'heart_disease', 'diabetes', 'digestive_disorder', 'epilepsy_nerve',
            'tumor_growth', 'severe_injury', 'reproductive_disorder',
            'vision_left', 'vision_right', 'hearing_left', 'hearing_right',
            'uses_glasses', 'color_blind', 'physical_disability', 'disability_detail',
            'surgery_history', 'surgery_detail', 'allergy', 'allergy_detail',
            'additional_notes', 'treatment_notes',
        ]);

        if (array_key_exists('has_chronic_illness', $validated) && !Schema::hasColumn('career_health_screenings', 'has_chronic_illness')) {
            unset($validated['has_chronic_illness']);
        }

        CareerHealthScreening::updateOrCreate(
            ['career_profile_id' => $profile->id],
            $validated
        );

        $profile->recalculateCompletion();

        return response()->json([
            'status'  => 'success',
            'message' => 'Screening Kesehatan berhasil disimpan.',
            'data'    => ['completion_pct' => $profile->fresh()->completion_pct],
        ]);
    }

    // ─── SECTION 7: Info Tambahan ─────────────────────────────

    public function saveAdditionalInfo(Request $request): JsonResponse
    {
        $raw = $request->all();
        foreach ([
            'willing_shift', 'willing_relocate', 'willing_overtime',
            'worked_at_kmb_before', 'interviewed_at_kmb_before',
            'recommended_by_employee', 'subscribe_job_alert'
        ] as $boolField) {
            if (isset($raw[$boolField])) {
                $raw[$boolField] = filter_var($raw[$boolField], FILTER_VALIDATE_BOOLEAN);
            }
        }

        // Decode job_interests if sent as JSON string via FormData
        if (isset($raw['job_interests'])) {
            if (is_string($raw['job_interests'])) {
                $decoded = json_decode($raw['job_interests'], true);
                $raw['job_interests'] = is_array($decoded) ? $decoded : array_filter(array_map('trim', explode(',', $raw['job_interests'])));
            }
        }

        // Sanitize expected_salary if empty string
        if (isset($raw['expected_salary'])) {
            if ($raw['expected_salary'] === '' || $raw['expected_salary'] === null) {
                $raw['expected_salary'] = null;
            } else {
                $raw['expected_salary'] = (int) $raw['expected_salary'];
            }
        }

        // Sanitize portfolio_url if empty string
        if (isset($raw['portfolio_url'])) {
            $trimmed = trim($raw['portfolio_url']);
            $raw['portfolio_url'] = $trimmed !== '' ? $trimmed : null;
        }

        $validator = Validator::make($raw, [
            'cv_file'                     => ['nullable', 'file', 'mimes:pdf', 'max:2048'],
            'ijazah_file'                 => ['nullable', 'file', 'mimes:pdf', 'max:2048'],
            'portfolio_url'               => ['nullable', 'string', 'max:500'],
            'willing_shift'               => ['boolean'],
            'willing_relocate'            => ['boolean'],
            'willing_overtime'            => ['boolean'],
            'available_in'                => ['nullable', 'string', 'max:30'],
            'expected_salary'             => ['nullable', 'integer', 'min:0'],
            'job_interests'               => ['nullable', 'array', 'max:3'],
            'worked_at_kmb_before'        => ['boolean'],
            'kmb_history_detail'          => ['nullable', 'string', 'max:255'],
            'interviewed_at_kmb_before'   => ['boolean'],
            'recommended_by_employee'     => ['boolean'],
            'recommender_name'            => ['nullable', 'string', 'max:150'],
            'info_source'                 => ['nullable', 'string', 'max:50'],
            'subscribe_job_alert'         => ['boolean'],
        ], [
            'cv_file.max'                 => 'Ukuran berkas CV maksimal 2MB.',
            'cv_file.mimes'               => 'Berkas CV harus berformat PDF.',
            'ijazah_file.max'             => 'Ukuran berkas Ijazah maksimal 2MB.',
            'ijazah_file.mimes'           => 'Berkas Ijazah harus berformat PDF.',
        ]);

        if ($validator->fails()) {
            return response()->json(['status' => 'error', 'message' => $validator->errors()->first(), 'errors' => $validator->errors()], 422);
        }

        $profile = $this->ensureProfile($request->user());
        $profile->loadMissing('personalData');
        $existing = CareerAdditionalInfo::where('career_profile_id', $profile->id)->first();

        // Enforce mandatory CV file
        if (!$request->hasFile('cv_file') && empty($existing?->cv_path)) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Berkas CV (Curriculum Vitae) wajib diunggah.',
                'errors'  => ['cv_file' => ['Berkas CV wajib diunggah.']],
            ], 422);
        }

        // Enforce mandatory Ijazah file
        if (!$request->hasFile('ijazah_file') && empty($existing?->ijazah_path)) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Berkas Ijazah / Transkrip Nilai wajib diunggah.',
                'errors'  => ['ijazah_file' => ['Berkas Ijazah wajib diunggah.']],
            ], 422);
        }

        $data = $validator->validated();

        // Determine standardized file naming: CV - [Nama Lengkap].pdf / Ijazah - [Nama Lengkap].pdf
        $fullName = $profile->personalData?->full_name ?? $request->user()->name ?? 'Pelamar';
        $safeName = trim(preg_replace('/[^\w\s-]/u', '', $fullName)) ?: 'Pelamar';

        // Handle CV upload & auto-rename
        if ($request->hasFile('cv_file')) {
            if ($existing?->cv_path) {
                Storage::disk('public')->delete(str_replace('/storage/', '', $existing->cv_path));
            }
            $file = $request->file('cv_file');
            $data['cv_path']     = '/storage/' . $file->store('career/cv', 'public');
            $data['cv_filename'] = "CV - {$safeName}.pdf";
        } elseif ($existing?->cv_path) {
            $data['cv_filename'] = "CV - {$safeName}.pdf";
        }
        unset($data['cv_file']);

        // Handle Ijazah upload & auto-rename
        if ($request->hasFile('ijazah_file')) {
            if ($existing?->ijazah_path) {
                Storage::disk('public')->delete(str_replace('/storage/', '', $existing->ijazah_path));
            }
            $file = $request->file('ijazah_file');
            $data['ijazah_path']     = '/storage/' . $file->store('career/ijazah', 'public');
            $data['ijazah_filename'] = "Ijazah - {$safeName}.pdf";
        } elseif ($existing?->ijazah_path) {
            $data['ijazah_filename'] = "Ijazah - {$safeName}.pdf";
        }
        unset($data['ijazah_file']);

        CareerAdditionalInfo::updateOrCreate(
            ['career_profile_id' => $profile->id],
            $data
        );

        $profile->recalculateCompletion();

        // Synchronize CV files across applications for this user
        $addl = CareerAdditionalInfo::where('career_profile_id', $profile->id)->first();
        if ($addl && $addl->cv_path) {
            CareerApplication::where(function ($q) use ($profile, $request) {
                $q->where('career_profile_id', $profile->id)
                  ->orWhere('user_id', $request->user()->id);
            })->update([
                'cv_path'     => $addl->cv_path,
                'cv_filename' => $addl->cv_filename,
            ]);
        }

        return response()->json([
            'status'  => 'success',
            'message' => 'Informasi Tambahan berhasil disimpan.',
            'data'    => ['completion_pct' => $profile->fresh()->completion_pct],
        ]);
    }

    // ─── Toggle Open to Work ──────────────────────────────────

    public function toggleOpenToWork(Request $request): JsonResponse
    {
        $profile = $this->ensureProfile($request->user());
        $profile->update(['is_open_to_work' => !$profile->is_open_to_work]);

        return response()->json([
            'status'          => 'success',
            'is_open_to_work' => $profile->is_open_to_work,
        ]);
    }

    public function toggleFreshGraduate(Request $request): JsonResponse
    {
        $profile = $this->ensureProfile($request->user());
        $profile->update(['is_fresh_graduate' => !$profile->is_fresh_graduate]);
        $profile->recalculateCompletion();
        $profile->refresh();

        return response()->json([
            'status'            => 'success',
            'is_fresh_graduate' => (bool) $profile->is_fresh_graduate,
            'completion_pct'    => $profile->completion_pct,
            'sections'          => [
                'personal_done'   => $profile->personal_done,
                'education_done'  => $profile->education_done,
                'experience_done' => $profile->experience_done,
                'competency_done' => $profile->competency_done,
                'family_done'     => $profile->family_done,
                'health_done'     => $profile->health_done,
                'additional_done' => $profile->additional_done,
            ],
            'incomplete_sections'  => $profile->incompleteSections(),
            'is_eligible_to_apply' => $profile->isEligibleToApply(),
            'message'              => $profile->is_fresh_graduate 
                ? 'Status Fresh Graduate diaktifkan.' 
                : 'Status Fresh Graduate dinonaktifkan.',
        ]);
    }

    // ─── CV AUTO-FILL & PARSING ────────────────────────────────

    /**
     * Upload and parse CV (PDF) to auto-fill career profile.
     */
    public function parseCv(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'cv_file' => ['required', 'file', 'mimes:pdf', 'max:5120'], // max 5MB
        ], [
            'cv_file.required' => 'Berkas CV (PDF) wajib dipilih.',
            'cv_file.mimes'    => 'Berkas CV harus berformat PDF.',
            'cv_file.max'      => 'Ukuran berkas CV maksimal 5MB.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status'  => 'error',
                'message' => $validator->errors()->first(),
                'errors'  => $validator->errors()
            ], 422);
        }

        $user = $request->user();
        $profile = $this->ensureProfile($user);
        $file = $request->file('cv_file');

        // Store file in storage/app/public/career/cv
        $storedPath = $file->store('career/cv', 'public');
        $publicCvPath = '/storage/' . $storedPath;
        $realPath = Storage::disk('public')->path($storedPath);

        // Standardized naming
        $profile->loadMissing('personalData');
        $fullName = $profile->personalData?->full_name ?? $user->name ?? 'Pelamar';
        $safeName = trim(preg_replace('/[^\w\s-]/u', '', $fullName)) ?: 'Pelamar';
        $cvFilename = "CV - {$safeName}.pdf";

        // Call parse_cv.cjs script
        $scriptPath = base_path('../../scripts/parse_cv.cjs');
        if (!file_exists($scriptPath)) {
            $scriptPath = base_path('scripts/parse_cv.cjs');
        }

        $parsedResult = null;
        if (file_exists($scriptPath)) {
            $cmd = 'node ' . escapeshellarg($scriptPath) . ' ' . escapeshellarg($realPath);
            $output = shell_exec($cmd);
            if ($output) {
                $start = strpos($output, '{');
                $end = strrpos($output, '}');
                if ($start !== false && $end !== false) {
                    $jsonStr = substr($output, $start, $end - $start + 1);
                    $parsedResult = json_decode($jsonStr, true);
                }
            }
        }

        if (!$parsedResult || empty($parsedResult['success'])) {
            return response()->json([
                'status'  => 'error',
                'message' => 'Gagal menganalisis dokumen CV. Pastikan file PDF tidak dikunci (password protected) dan dapat dibaca.',
            ], 500);
        }

        $parsedData = $parsedResult['parsed'] ?? [];
        $provider = $parsedResult['provider'] ?? 'heuristics';
        $missingFields = $parsedResult['missing_fields'] ?? [];

        // Save CV path in CareerAdditionalInfo so it's persisted immediately
        CareerAdditionalInfo::updateOrCreate(
            ['career_profile_id' => $profile->id],
            [
                'cv_path'     => $publicCvPath,
                'cv_filename' => $cvFilename,
            ]
        );

        return response()->json([
            'status'  => 'success',
            'message' => 'Dokumen CV berhasil dianalisis.',
            'data'    => [
                'provider'       => $provider,
                'parsed'         => $parsedData,
                'missing_fields' => $missingFields,
                'cv_path'        => $publicCvPath,
                'cv_filename'    => $cvFilename,
            ]
        ]);
    }

    /**
     * Apply parsed CV data to career profile.
     */
    public function applyParsedCv(Request $request): JsonResponse
    {
        $user = $request->user();
        $profile = $this->ensureProfile($user);

        $replaceExisting = $request->boolean('replace_existing', true);
        $personalData = $request->input('personal_data', []);
        $educations = $request->input('educations', []);
        $experiences = $request->input('experiences', []);
        $competencies = $request->input('competencies', []);
        $cvPath = $request->input('cv_path');
        $cvFilename = $request->input('cv_filename');

        DB::beginTransaction();
        try {
            // 1. Update Personal Data
            if (!empty($personalData) && is_array($personalData)) {
                $p = CareerPersonalData::firstOrNew(['career_profile_id' => $profile->id]);
                if (!empty($personalData['full_name'])) $p->full_name = trim($personalData['full_name']);
                if (!empty($personalData['phone'])) $p->phone = trim($personalData['phone']);
                if (!empty($personalData['birth_date'])) $p->birth_date = $personalData['birth_date'];
                if (!empty($personalData['birth_place'])) $p->birth_place = trim($personalData['birth_place']);
                if (!empty($personalData['gender']) && in_array($personalData['gender'], ['male', 'female'])) {
                    $p->gender = $personalData['gender'];
                }
                if (!empty($personalData['city'])) $p->city = trim($personalData['city']);
                if (!empty($personalData['province'])) $p->province = trim($personalData['province']);
                if (!empty($personalData['address'])) $p->address = trim($personalData['address']);
                if (!empty($personalData['linkedin_url'])) $p->linkedin_url = trim($personalData['linkedin_url']);
                if (!empty($personalData['description'])) $p->description = trim($personalData['description']);
                
                if (empty($p->full_name)) {
                    $p->full_name = $user->name ?? 'Pelamar';
                }
                $p->save();
            }

            // 2. Educations
            if (!empty($educations) && is_array($educations)) {
                if ($replaceExisting) {
                    CareerEducation::where('career_profile_id', $profile->id)->delete();
                }
                foreach ($educations as $edu) {
                    if (empty($edu['institution_name'])) continue;
                    $level = in_array($edu['level'] ?? '', ['SD','SMP','SMA','SMK','D1','D2','D3','D4','S1','S2','S3'])
                        ? $edu['level']
                        : 'S1';
                    CareerEducation::create([
                        'career_profile_id' => $profile->id,
                        'level'            => $level,
                        'institution_name' => mb_substr(trim($edu['institution_name']), 0, 200),
                        'major'            => !empty($edu['major']) ? mb_substr(trim($edu['major']), 0, 150) : null,
                        'start_year'       => !empty($edu['start_year']) ? (int) $edu['start_year'] : null,
                        'end_year'         => !empty($edu['end_year']) ? (int) $edu['end_year'] : null,
                        'is_current'       => !empty($edu['is_current']),
                        'gpa'              => isset($edu['gpa']) ? (float) $edu['gpa'] : null,
                        'gpa_max'          => isset($edu['gpa_max']) ? (float) $edu['gpa_max'] : 4.0,
                    ]);
                }
            }

            // 3. Experiences
            if (!empty($experiences) && is_array($experiences)) {
                if ($replaceExisting) {
                    CareerExperience::where('career_profile_id', $profile->id)->delete();
                }
                foreach ($experiences as $exp) {
                    if (empty($exp['company_name']) && empty($exp['position'])) continue;
                    $type = in_array($exp['type'] ?? '', ['work', 'organization']) ? $exp['type'] : 'work';
                    CareerExperience::create([
                        'career_profile_id' => $profile->id,
                        'type'              => $type,
                        'company_name'      => mb_substr(trim($exp['company_name'] ?? 'Perusahaan'), 0, 200),
                        'position'          => mb_substr(trim($exp['position'] ?? 'Posisi'), 0, 150),
                        'employment_type'   => !empty($exp['employment_type']) ? mb_substr(trim($exp['employment_type']), 0, 30) : null,
                        'start_date'        => !empty($exp['start_date']) ? $exp['start_date'] : null,
                        'end_date'          => !empty($exp['end_date']) ? $exp['end_date'] : null,
                        'is_current'        => !empty($exp['is_current']),
                        'description'       => !empty($exp['description']) ? trim($exp['description']) : null,
                        'is_fresh_graduate' => false,
                    ]);
                }
            }

            // 4. Competencies
            if (!empty($competencies) && is_array($competencies)) {
                if ($replaceExisting) {
                    CareerCompetency::where('career_profile_id', $profile->id)->delete();
                }
                foreach ($competencies as $comp) {
                    if (empty($comp['name'])) continue;
                    $cType = in_array($comp['type'] ?? '', ['skill', 'language', 'software', 'certification'])
                        ? $comp['type']
                        : 'skill';
                    CareerCompetency::create([
                        'career_profile_id' => $profile->id,
                        'type'              => $cType,
                        'name'              => mb_substr(trim($comp['name']), 0, 150),
                        'level'             => isset($comp['level']) ? min(5, max(1, (int)$comp['level'])) : 4,
                        'issuer'            => !empty($comp['issuer']) ? mb_substr(trim($comp['issuer']), 0, 150) : null,
                        'issued_date'       => !empty($comp['issued_date']) ? $comp['issued_date'] : null,
                        'no_expiry'         => true,
                    ]);
                }
            }

            // 5. Additional Info (CV attachment)
            if ($cvPath) {
                CareerAdditionalInfo::updateOrCreate(
                    ['career_profile_id' => $profile->id],
                    [
                        'cv_path'     => $cvPath,
                        'cv_filename' => $cvFilename ?: "CV - {$profile->personalData?->full_name}.pdf",
                    ]
                );
            }

            // 6. Recalculate completion
            $profile->recalculateCompletion();
            $profile->refresh();
            $profile->loadMissing([
                'personalData',
                'educations',
                'experiences',
                'competencies',
                'families',
                'healthScreening',
                'additionalInfo',
            ]);

            DB::commit();

            return response()->json([
                'status'  => 'success',
                'message' => 'Data CV berhasil diterapkan ke profil karir Anda.',
                'data'    => $this->formatProfile($profile),
            ]);
        } catch (\Throwable $e) {
            DB::rollBack();
            return response()->json([
                'status'  => 'error',
                'message' => 'Gagal menerapkan data CV: ' . $e->getMessage(),
            ], 500);
        }
    }

    // ─── Private Helpers ──────────────────────────────────────

    /**
     * Find or create the career profile for a user.
     */
    private function ensureProfile($user): CareerProfile
    {
        return CareerProfile::firstOrCreate(
            ['user_id' => $user->id],
            ['completion_pct' => 0]
        );
    }

    /**
     * Find a career sub-model that belongs to the authenticated user.
     * Returns 404 if not found or does not belong to user.
     */
    private function findOwned(string $modelClass, int $id, $user)
    {
        $profileId = CareerProfile::where('user_id', $user->id)->value('id');
        $model     = $modelClass::where('id', $id)->where('career_profile_id', $profileId)->firstOrFail();

        return $model;
    }

    /**
     * Format profile for API response.
     */
    private function formatProfile(CareerProfile $profile): array
    {
        $photoUrl = $profile->photo_path;
        if ($photoUrl && !str_starts_with($photoUrl, 'http://') && !str_starts_with($photoUrl, 'https://')) {
            $photoUrl = url($photoUrl);
        }

        $additionalInfo = $profile->additionalInfo;
        if ($additionalInfo) {
            $fullName = $profile->personalData?->full_name ?? $profile->user?->name ?? 'Pelamar';
            $safeName = trim(preg_replace('/[^\w\s-]/u', '', $fullName)) ?: 'Pelamar';
            if ($additionalInfo->cv_path) {
                $additionalInfo->cv_filename = "CV - {$safeName}.pdf";
            }
            if ($additionalInfo->ijazah_path) {
                $additionalInfo->ijazah_filename = "Ijazah - {$safeName}.pdf";
            }
        }

        return [
            'id'                => $profile->id,
            'user_id'           => $profile->user_id,
            'photo_path'        => $photoUrl,
            'completion_pct'    => $profile->completion_pct,
            'is_open_to_work'   => $profile->is_open_to_work,
            'is_fresh_graduate' => (bool) $profile->is_fresh_graduate,
            'sections' => [
                'personal_done'   => $profile->personal_done,
                'education_done'  => $profile->education_done,
                'experience_done' => $profile->experience_done,
                'competency_done' => $profile->competency_done,
                'family_done'     => $profile->family_done,
                'health_done'     => $profile->health_done,
                'additional_done' => $profile->additional_done,
            ],
            'incomplete_sections' => $profile->incompleteSections(),
            'is_eligible_to_apply'=> $profile->isEligibleToApply(),
            'personal_data'       => $profile->personalData,
            'educations'          => $profile->educations,
            'experiences'         => $profile->experiences,
            'competencies'        => $profile->competencies,
            'families'            => $profile->families,
            'health_screening'    => $profile->healthScreening,
            'additional_info'     => $additionalInfo,
        ];
    }
}
