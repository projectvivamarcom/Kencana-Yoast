import { ref, computed } from 'vue'

// ─── Types ─────────────────────────────────────────────────

export interface CareerProfile {
  id: number
  user_id: number
  photo_path: string | null
  completion_pct: number
  is_open_to_work: boolean
  is_fresh_graduate?: boolean
  sections: {
    personal_done: boolean
    education_done: boolean
    experience_done: boolean
    competency_done: boolean
    family_done: boolean
    health_done: boolean
    additional_done: boolean
  }
  incomplete_sections: string[]
  is_eligible_to_apply: boolean
  personal_data: CareerPersonalData | null
  educations: CareerEducation[]
  experiences: CareerExperience[]
  competencies: CareerCompetency[]
  families: CareerFamily[]
  health_screening: CareerHealthScreening | null
  additional_info: CareerAdditionalInfo | null
}

export interface CareerPersonalData {
  id?: number
  career_profile_id?: number
  full_name: string
  nik?: string
  birth_date?: string
  birth_place?: string
  gender?: 'male' | 'female'
  religion?: string
  marital_status?: string
  blood_type?: string
  nationality?: string
  height_cm?: number
  weight_kg?: number
  address?: string
  village?: string
  district?: string
  city?: string
  province?: string
  postal_code?: string
  phone?: string
  vehicles?: string[]
  sim_types?: string[]
  description?: string
  linkedin_url?: string
  social_media?: {
    instagram?: string
    linkedin?: string
    facebook?: string
    tiktok?: string
  }
}

export interface CareerEducation {
  id: number
  career_profile_id?: number
  level: string
  institution_name: string
  major?: string
  start_year?: number
  end_year?: number
  is_current: boolean
  gpa?: number
  gpa_max?: number
  achievement?: string
}

export interface CareerExperience {
  id: number
  career_profile_id?: number
  type: 'work' | 'organization'
  company_name: string
  position: string
  employment_type?: string
  industry?: string
  start_date?: string
  end_date?: string
  is_current: boolean
  description?: string
  leave_reason?: string
  last_salary?: number
  salary_type?: string
  reference?: { name?: string; phone?: string; relation?: string; position?: string }
  is_fresh_graduate: boolean
}

export interface CareerCompetency {
  id: number
  career_profile_id?: number
  type: 'skill' | 'language' | 'software' | 'certification'
  name: string
  level?: number
  speaking_level?: string
  writing_level?: string
  issuer?: string
  issued_date?: string
  expiry_date?: string
  no_expiry: boolean
  certificate_no?: string
}

export interface CareerFamily {
  id: number
  career_profile_id?: number
  relation: string
  name: string
  birth_date?: string
  occupation?: string
  phone?: string
  address?: string
  is_emergency_contact: boolean
  works_at_kmb: boolean
  kmb_position?: string
}

export interface CareerHealthScreening {
  id?: number
  career_profile_id?: number
  has_chronic_illness?: boolean
  // 19 Health Conditions
  blood_pressure: boolean
  stroke?: boolean
  lung_disease: boolean
  liver_gallbladder?: boolean
  kidney_disease: boolean
  bone_disorder: boolean
  skin_disease: boolean
  hemorrhoid_prostate?: boolean
  mental_disorder: boolean
  substance_abuse: boolean
  blood_disorder?: boolean
  vertigo_headache?: boolean
  heart_disease: boolean
  diabetes: boolean
  digestive_disorder: boolean
  epilepsy_nerve?: boolean
  tumor_growth?: boolean
  severe_injury?: boolean
  reproductive_disorder?: boolean
  // Group B (Physical condition)
  vision_left: string
  vision_right: string
  hearing_left: string
  hearing_right: string
  uses_glasses: boolean
  color_blind: boolean
  physical_disability: boolean
  disability_detail?: string
  // Group C
  surgery_history: boolean
  surgery_detail?: string
  allergy: boolean
  allergy_detail?: string
  additional_notes?: string
  treatment_notes?: string
}

export interface CareerAdditionalInfo {
  id?: number
  career_profile_id?: number
  cv_path?: string
  cv_filename?: string
  ijazah_path?: string
  ijazah_filename?: string
  portfolio_url?: string
  willing_shift: boolean
  willing_relocate: boolean
  willing_overtime: boolean
  available_in?: string
  expected_salary?: number
  job_interests?: string[]
  worked_at_kmb_before: boolean
  kmb_history_detail?: string
  interviewed_at_kmb_before?: boolean
  recommended_by_employee: boolean
  recommender_name?: string
  info_source?: string
  subscribe_job_alert?: boolean
}

export interface ParsedCvResult {
  provider: string
  parsed: {
    personal_data?: Partial<CareerPersonalData>
    educations?: Partial<CareerEducation>[]
    experiences?: Partial<CareerExperience>[]
    competencies?: Partial<CareerCompetency>[]
  }
  missing_fields: string[]
  cv_path: string
  cv_filename: string
}

export interface JobApplication {
  id: number
  job_posting_id?: number
  career_profile_id?: number
  job_title: string
  full_name: string
  email: string
  phone: string
  bio?: string
  cv_path?: string
  cv_filename?: string
  status: 'pending' | 'reviewed' | 'interview' | 'offering' | 'accepted' | 'rejected'
  interview_at?: string
  interview_location?: string
  interview_type?: 'offline' | 'online'
  hr_notes?: string
  rejection_reason?: string
  created_at: string
  updated_at: string
  job_posting?: {
    id: number
    title: string
    department?: string
    location?: string
    type?: string
  }
}

// ─── Global State ──────────────────────────────────────────

const profile = ref<CareerProfile | null>(null)
const isLoading = ref(false)
const isSaving = ref(false)
const error = ref<string | null>(null)

// ─── Composable ───────────────────────────────────────────

export const useCareerProfile = () => {
  const config = useRuntimeConfig()
  const apiBase = config.public?.apiBase || ''

  const getToken = (): string | null => {
    if (process.client) return localStorage.getItem('kencana_member_token')
    return null
  }

  const authHeaders = () => ({
    'Accept': 'application/json',
    'Authorization': `Bearer ${getToken()}`,
  })

  const completionPct = computed(() => profile.value?.completion_pct ?? 0)
  const isEligible = computed(() => profile.value?.is_eligible_to_apply ?? false)
  const sections = computed(() => profile.value?.sections ?? null)
  const incompleteSections = computed(() => profile.value?.incomplete_sections ?? [])

  // ── FETCH FULL PROFILE ──────────────────────────────────

  const fetchProfile = async () => {
    isLoading.value = true
    error.value = null
    try {
      const res = await $fetch<{ status: string; data: CareerProfile | null }>(
        `${apiBase}/api/v1/member/career-profile`,
        { headers: authHeaders() }
      )
      profile.value = res.data
    } catch (e: any) {
      error.value = e?.data?.message || 'Gagal memuat profil karir.'
    } finally {
      isLoading.value = false
    }
  }

  // ── TOGGLE OPEN TO WORK ─────────────────────────────────

  const toggleOpenToWork = async () => {
    const res = await $fetch<{ status: string; is_open_to_work: boolean }>(
      `${apiBase}/api/v1/member/career-profile/toggle-open-to-work`,
      { method: 'POST', headers: authHeaders() }
    )
    if (profile.value) profile.value.is_open_to_work = res.is_open_to_work
    return res
  }

  const toggleFreshGraduate = async () => {
    const res = await $fetch<{
      status: string
      is_fresh_graduate: boolean
      completion_pct: number
      sections?: any
      incomplete_sections?: string[]
      is_eligible_to_apply?: boolean
      message: string
    }>(
      `${apiBase}/api/v1/member/career-profile/toggle-fresh-graduate`,
      { method: 'POST', headers: authHeaders() }
    )
    if (profile.value) {
      profile.value.is_fresh_graduate = res.is_fresh_graduate
      profile.value.completion_pct = res.completion_pct
      if (res.sections) profile.value.sections = res.sections
      if (res.incomplete_sections) profile.value.incomplete_sections = res.incomplete_sections
      if (res.is_eligible_to_apply !== undefined) profile.value.is_eligible_to_apply = res.is_eligible_to_apply
    }
    await fetchProfile()
    return res
  }

  // ── UPLOAD & MANAGE PHOTO ──────────────────────────────

  const getPhotoUrl = (path?: string | null): string => {
    if (!path) return ''
    const base = apiBase.replace(/\/$/, '')
    // Normalize any local storage path (whether relative or containing legacy/different host/port)
    if (path.includes('/storage/')) {
      const relativePath = path.substring(path.indexOf('/storage/'))
      return `${base}${relativePath}`
    }
    if (path.startsWith('http://') || path.startsWith('https://')) return path
    return `${base}${path.startsWith('/') ? '' : '/'}${path}`
  }

  const getPhotoProxyUrl = (path?: string | null): string => {
    if (!path) return ''
    const base = apiBase.replace(/\/$/, '')
    const cleanPath = path.replace(/^https?:\/\/[^\/]+/, '').replace(/^\/storage\//, '')
    return `${base}/api/v1/career-profile/photo-proxy?path=${encodeURIComponent(cleanPath)}`
  }

  const uploadPhoto = async (file: File | Blob) => {
    isSaving.value = true
    try {
      const form = new FormData()
      const fileName = file instanceof File ? file.name : 'profile-photo.jpg'
      form.append('photo', file, fileName)
      const res = await $fetch<{ status: string; photo_path: string }>(
        `${apiBase}/api/v1/member/career-profile/photo`,
        { method: 'POST', headers: { Authorization: `Bearer ${getToken()}` }, body: form }
      )
      await fetchProfile()
      return res
    } finally {
      isSaving.value = false
    }
  }

  const deletePhoto = async () => {
    isSaving.value = true
    try {
      const res = await $fetch<{ status: string; message: string }>(
        `${apiBase}/api/v1/member/career-profile/photo`,
        { method: 'DELETE', headers: authHeaders() }
      )
      await fetchProfile()
      return { success: true, ...res }
    } catch (e: any) {
      return { success: false, message: e?.data?.message }
    } finally {
      isSaving.value = false
    }
  }

  // ── SECTION 1: DATA DIRI ────────────────────────────────

  const savePersonalData = async (data: Partial<CareerPersonalData>) => {
    isSaving.value = true
    try {
      const res = await $fetch<{ status: string; data: { completion_pct: number } }>(
        `${apiBase}/api/v1/member/career-profile/personal`,
        { method: 'POST', headers: authHeaders(), body: data }
      )
      await fetchProfile()
      return { success: true, ...res }
    } catch (e: any) {
      return { success: false, errors: e?.data?.errors, message: e?.data?.message }
    } finally {
      isSaving.value = false
    }
  }

  // ── SECTION 2: PENDIDIKAN ───────────────────────────────

  const addEducation = async (data: Partial<CareerEducation>) => {
    isSaving.value = true
    try {
      const res = await $fetch<{ status: string; data: CareerEducation }>(
        `${apiBase}/api/v1/member/career-profile/educations`,
        { method: 'POST', headers: authHeaders(), body: data }
      )
      await fetchProfile()
      return { success: true, data: res.data }
    } catch (e: any) {
      return { success: false, errors: e?.data?.errors, message: e?.data?.message }
    } finally {
      isSaving.value = false
    }
  }

  const updateEducation = async (id: number, data: Partial<CareerEducation>) => {
    isSaving.value = true
    try {
      const res = await $fetch<{ status: string; data: CareerEducation }>(
        `${apiBase}/api/v1/member/career-profile/educations/${id}`,
        { method: 'PUT', headers: authHeaders(), body: data }
      )
      await fetchProfile()
      return { success: true, data: res.data }
    } catch (e: any) {
      return { success: false, errors: e?.data?.errors, message: e?.data?.message }
    } finally {
      isSaving.value = false
    }
  }

  const deleteEducation = async (id: number) => {
    await $fetch(`${apiBase}/api/v1/member/career-profile/educations/${id}`, {
      method: 'DELETE', headers: authHeaders(),
    })
    await fetchProfile()
  }

  // ── SECTION 3: PENGALAMAN ───────────────────────────────

  const addExperience = async (data: Partial<CareerExperience>) => {
    isSaving.value = true
    try {
      const res = await $fetch<{ status: string; data: CareerExperience }>(
        `${apiBase}/api/v1/member/career-profile/experiences`,
        { method: 'POST', headers: authHeaders(), body: data }
      )
      await fetchProfile()
      return { success: true, data: res.data }
    } catch (e: any) {
      return { success: false, errors: e?.data?.errors, message: e?.data?.message }
    } finally {
      isSaving.value = false
    }
  }

  const updateExperience = async (id: number, data: Partial<CareerExperience>) => {
    isSaving.value = true
    try {
      await $fetch(`${apiBase}/api/v1/member/career-profile/experiences/${id}`, {
        method: 'PUT', headers: authHeaders(), body: data,
      })
      await fetchProfile()
      return { success: true }
    } catch (e: any) {
      return { success: false, errors: e?.data?.errors, message: e?.data?.message }
    } finally {
      isSaving.value = false
    }
  }

  const deleteExperience = async (id: number) => {
    await $fetch(`${apiBase}/api/v1/member/career-profile/experiences/${id}`, {
      method: 'DELETE', headers: authHeaders(),
    })
    await fetchProfile()
  }

  // ── SECTION 4: KOMPETENSI ───────────────────────────────

  const addCompetency = async (data: Partial<CareerCompetency>) => {
    isSaving.value = true
    try {
      const res = await $fetch<{ status: string; data: CareerCompetency }>(
        `${apiBase}/api/v1/member/career-profile/competencies`,
        { method: 'POST', headers: authHeaders(), body: data }
      )
      await fetchProfile()
      return { success: true, data: res.data }
    } catch (e: any) {
      return { success: false, errors: e?.data?.errors, message: e?.data?.message }
    } finally {
      isSaving.value = false
    }
  }

  const updateCompetency = async (id: number, data: Partial<CareerCompetency>) => {
    isSaving.value = true
    try {
      await $fetch(`${apiBase}/api/v1/member/career-profile/competencies/${id}`, {
        method: 'PUT', headers: authHeaders(), body: data,
      })
      await fetchProfile()
      return { success: true }
    } catch (e: any) {
      return { success: false, errors: e?.data?.errors, message: e?.data?.message }
    } finally {
      isSaving.value = false
    }
  }

  const deleteCompetency = async (id: number) => {
    await $fetch(`${apiBase}/api/v1/member/career-profile/competencies/${id}`, {
      method: 'DELETE', headers: authHeaders(),
    })
    await fetchProfile()
  }

  // ── SECTION 5: KELUARGA ─────────────────────────────────

  const addFamily = async (data: Partial<CareerFamily>) => {
    isSaving.value = true
    try {
      const res = await $fetch<{ status: string; data: CareerFamily }>(
        `${apiBase}/api/v1/member/career-profile/families`,
        { method: 'POST', headers: authHeaders(), body: data }
      )
      await fetchProfile()
      return { success: true, data: res.data }
    } catch (e: any) {
      return { success: false, errors: e?.data?.errors, message: e?.data?.message }
    } finally {
      isSaving.value = false
    }
  }

  const updateFamily = async (id: number, data: Partial<CareerFamily>) => {
    isSaving.value = true
    try {
      await $fetch(`${apiBase}/api/v1/member/career-profile/families/${id}`, {
        method: 'PUT', headers: authHeaders(), body: data,
      })
      await fetchProfile()
      return { success: true }
    } catch (e: any) {
      return { success: false, errors: e?.data?.errors, message: e?.data?.message }
    } finally {
      isSaving.value = false
    }
  }

  const deleteFamily = async (id: number) => {
    await $fetch(`${apiBase}/api/v1/member/career-profile/families/${id}`, {
      method: 'DELETE', headers: authHeaders(),
    })
    await fetchProfile()
  }

  // ── SECTION 6: KESEHATAN ────────────────────────────────

  const saveHealthScreening = async (data: Partial<CareerHealthScreening>) => {
    isSaving.value = true
    try {
      const res = await $fetch<{ status: string; data: { completion_pct: number } }>(
        `${apiBase}/api/v1/member/career-profile/health`,
        { method: 'POST', headers: authHeaders(), body: data }
      )
      await fetchProfile()
      return { success: true, ...res }
    } catch (e: any) {
      return { success: false, errors: e?.data?.errors, message: e?.data?.message }
    } finally {
      isSaving.value = false
    }
  }

  // ── SECTION 7: INFO TAMBAHAN ────────────────────────────

  const saveAdditionalInfo = async (
    data: Partial<CareerAdditionalInfo>,
    cvFile?: File,
    ijazahFile?: File
  ): Promise<{ success: boolean; message?: string; errors?: any }> => {
    isSaving.value = true
    try {
      let body: any = data
      if (cvFile || ijazahFile) {
        const form = new FormData()
        Object.entries(data).forEach(([k, v]) => {
          if (v !== undefined && v !== null) {
            if (typeof v === 'boolean') {
              form.append(k, v ? '1' : '0')
            } else if (Array.isArray(v)) {
              form.append(k, JSON.stringify(v))
            } else {
              form.append(k, String(v))
            }
          }
        })
        if (cvFile) form.append('cv_file', cvFile)
        if (ijazahFile) form.append('ijazah_file', ijazahFile)
        body = form
      }

      await $fetch(`${apiBase}/api/v1/member/career-profile/additional`, {
        method: 'POST',
        headers: cvFile || ijazahFile
          ? { Authorization: `Bearer ${getToken()}` }
          : authHeaders(),
        body,
      })
      await fetchProfile()
      return { success: true }
    } catch (e: any) {
      return { success: false, errors: e?.data?.errors, message: e?.data?.message }
    } finally {
      isSaving.value = false
    }
  }

  // ── APPLICATIONS ─────────────────────────────────────────

  const submitApplication = async (jobPostingId: number | null, jobTitle: string, notes?: string) => {
    try {
      const res = await $fetch<{ status: string; message: string; data: JobApplication }>(
        `${apiBase}/api/v1/member/applications`,
        {
          method: 'POST',
          headers: authHeaders(),
          body: { job_posting_id: jobPostingId, job_title: jobTitle, notes: notes || '' },
        }
      )
      return { success: true, message: res.message, data: res.data }
    } catch (e: any) {
      return {
        success: false,
        message: e?.data?.message || 'Gagal mengirim lamaran.',
        completion_pct: e?.data?.completion_pct,
        incomplete_sections: e?.data?.incomplete_sections,
        errors: e?.data?.errors,
      }
    }
  }

  const fetchApplications = async () => {
    const res = await $fetch<{
      status: string
      data: JobApplication[]
      stats: Record<string, number>
      pagination: Record<string, number>
    }>(`${apiBase}/api/v1/member/applications`, { headers: authHeaders() })
    return res
  }

  const fetchApplication = async (id: number) => {
    const res = await $fetch<{ status: string; data: JobApplication }>(
      `${apiBase}/api/v1/member/applications/${id}`,
      { headers: authHeaders() }
    )
    return res.data
  }

  // ── PARSE & APPLY CV (AUTO-FILL) ─────────────────────────
  const parseCv = async (file: File, extractedText?: string) => {
    isSaving.value = true
    try {
      const fd = new FormData()
      fd.append('cv_file', file)
      if (extractedText && extractedText.trim()) {
        fd.append('extracted_text', extractedText.trim())
      }

      const res = await $fetch<{
        status: string
        message: string
        data: ParsedCvResult
      }>(`${apiBase}/api/v1/member/career-profile/parse-cv`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${getToken()}`,
        },
        body: fd,
      })
      return { success: true, data: res.data, message: res.message }
    } catch (e: any) {
      return {
        success: false,
        message: e?.data?.message || 'Gagal memproses dan menganalisis berkas CV.',
        errors: e?.data?.errors,
      }
    } finally {
      isSaving.value = false
    }
  }

  const applyParsedCv = async (payload: {
    personal_data?: any
    educations?: any[]
    experiences?: any[]
    competencies?: any[]
    cv_path?: string
    cv_filename?: string
    replace_existing?: boolean
  }) => {
    isSaving.value = true
    try {
      const res = await $fetch<{
        status: string
        message: string
        data: CareerProfile
      }>(`${apiBase}/api/v1/member/career-profile/apply-parsed-cv`, {
        method: 'POST',
        headers: authHeaders(),
        body: payload,
      })
      profile.value = res.data
      return { success: true, message: res.message, data: res.data }
    } catch (e: any) {
      return {
        success: false,
        message: e?.data?.message || 'Gagal menerapkan data CV ke profil karir.',
        errors: e?.data?.errors,
      }
    } finally {
      isSaving.value = false
    }
  }

  return {
    // State
    profile,
    isLoading,
    isSaving,
    error,
    // Computed
    completionPct,
    isEligible,
    sections,
    incompleteSections,
    // Actions
    fetchProfile,
    toggleOpenToWork,
    toggleFreshGraduate,
    uploadPhoto,
    deletePhoto,
    getPhotoUrl,
    getPhotoProxyUrl,
    savePersonalData,
    addEducation,
    updateEducation,
    deleteEducation,
    addExperience,
    updateExperience,
    deleteExperience,
    addCompetency,
    updateCompetency,
    deleteCompetency,
    addFamily,
    updateFamily,
    deleteFamily,
    saveHealthScreening,
    saveAdditionalInfo,
    submitApplication,
    fetchApplications,
    fetchApplication,
    parseCv,
    applyParsedCv,
  }
}
