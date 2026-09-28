<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CareerProfile extends Model
{
    use HasFactory;

    protected $table = 'career_profiles';

    protected $fillable = [
        'user_id',
        'photo_path',
        'completion_pct',
        'is_open_to_work',
        'is_fresh_graduate',
        'personal_done',
        'education_done',
        'experience_done',
        'competency_done',
        'family_done',
        'health_done',
        'additional_done',
    ];

    protected $casts = [
        'is_open_to_work'   => 'boolean',
        'is_fresh_graduate' => 'boolean',
        'personal_done'     => 'boolean',
        'education_done'    => 'boolean',
        'experience_done'   => 'boolean',
        'competency_done'   => 'boolean',
        'family_done'       => 'boolean',
        'health_done'       => 'boolean',
        'additional_done'   => 'boolean',
    ];

    // ─── Relationships ────────────────────────────────────────

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function personalData(): HasOne
    {
        return $this->hasOne(CareerPersonalData::class, 'career_profile_id');
    }

    public function educations(): HasMany
    {
        return $this->hasMany(CareerEducation::class, 'career_profile_id')->latest();
    }

    public function experiences(): HasMany
    {
        return $this->hasMany(CareerExperience::class, 'career_profile_id')->latest();
    }

    public function competencies(): HasMany
    {
        return $this->hasMany(CareerCompetency::class, 'career_profile_id');
    }

    public function families(): HasMany
    {
        return $this->hasMany(CareerFamily::class, 'career_profile_id');
    }

    public function healthScreening(): HasOne
    {
        return $this->hasOne(CareerHealthScreening::class, 'career_profile_id');
    }

    public function additionalInfo(): HasOne
    {
        return $this->hasOne(CareerAdditionalInfo::class, 'career_profile_id');
    }

    // ─── Business Logic ───────────────────────────────────────

    /**
     * Recalculate completion percentage and section flags.
     * Call this after saving any related section.
     */
    public function recalculateCompletion(): void
    {
        $p = $this->relationLoaded('personalData') ? $this->personalData : $this->personalData()->first();
        $personalDone = (bool) (
            $p
            && !empty($p->full_name)
            && !empty($p->nik) && strlen(trim($p->nik)) === 16
            && !empty($p->birth_date)
            && !empty($p->birth_place)
            && !empty($p->gender)
            && !empty($p->religion)
            && !empty($p->marital_status)
            && !empty($p->phone)
            && !empty($p->address)
            && !empty($p->city)
            && !empty($p->province)
            && !empty($this->photo_path)
        );

        $educationDone = $this->educations()->whereNotNull('level')->whereNotNull('institution_name')->exists();

        $experienceDone = (bool) (
            $this->is_fresh_graduate
            || $this->experiences()->where('type', 'work')->where('company_name', '!=', '-')->whereNotNull('position')->exists()
        );

        $competencyDone = $this->competencies()->whereNotNull('name')->exists();

        $familyDone = $this->families()->where('is_emergency_contact', true)->whereNotNull('name')->whereNotNull('relation')->exists();

        $healthDone = $this->healthScreening()->exists();

        $addl = $this->additionalInfo;
        $additionalDone = (bool) (
            $addl
            && !empty($addl->cv_path)
            && !empty($addl->ijazah_path)
            && !empty($addl->available_in)
        );

        $sections = [
            'personal_done'   => $personalDone,
            'education_done'  => $educationDone,
            'experience_done' => $experienceDone,
            'competency_done' => $competencyDone,
            'family_done'     => $familyDone,
            'health_done'     => $healthDone,
            'additional_done' => $additionalDone,
        ];

        $done = collect($sections)->filter()->count();
        $total = count($sections);
        $pct = (int) round(($done / $total) * 100);

        $this->update(array_merge($sections, ['completion_pct' => $pct]));
    }

    /**
     * Whether this profile meets the minimum threshold to apply.
     */
    public function isEligibleToApply(): bool
    {
        return empty($this->incompleteSections());
    }

    /**
     * Return array of incomplete section labels for display.
     */
    public function incompleteSections(): array
    {
        $incomplete = [];

        // Data Diri
        $p = $this->relationLoaded('personalData') ? $this->personalData : $this->personalData()->first();
        if (
            !$p
            || empty($p->full_name)
            || empty($p->nik) || strlen(trim($p->nik)) !== 16
            || empty($p->birth_date)
            || empty($p->birth_place)
            || empty($p->gender)
            || empty($p->religion)
            || empty($p->marital_status)
            || empty($p->phone)
            || empty($p->address)
            || empty($p->city)
            || empty($p->province)
        ) {
            $incomplete[] = 'Data Diri';
        }

        // Data Diri -> Foto Profil
        if (empty($this->photo_path)) {
            $incomplete[] = 'Data Diri -> Foto Profil';
        }

        // Data Pendidikan
        if (!$this->educations()->exists()) {
            $incomplete[] = 'Data Pendidikan';
        }

        // Data Hubungan Keluarga
        if (!$this->families()->where('is_emergency_contact', true)->exists()) {
            $incomplete[] = 'Data Hubungan Keluarga';
        }

        // Data Pengalaman
        $hasWorkExp = $this->experiences()->where('type', 'work')->where('company_name', '!=', '-')->exists();
        if (!$this->is_fresh_graduate && !$hasWorkExp) {
            $incomplete[] = 'Data Pengalaman';
        }

        // Data Kesehatan
        if (!$this->healthScreening()->exists()) {
            $incomplete[] = 'Data Kesehatan';
        }

        // Informasi Tambahan
        $addl = $this->additionalInfo;
        if (
            !$addl
            || empty($addl->cv_path)
            || empty($addl->ijazah_path)
            || empty($addl->available_in)
        ) {
            $incomplete[] = 'Informasi Tambahan (Waktu Bergabung, Riwayat Bekerja, Riwayat Proses, Referensi, CV, Ijazah & Transkrip)';
        }

        return $incomplete;
    }
}
