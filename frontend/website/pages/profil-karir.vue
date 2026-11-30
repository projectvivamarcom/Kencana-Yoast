<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import {
  Camera, Upload, FileText, Check, Plus, Pencil, Trash2, X, Move,
  ChevronRight, ChevronLeft, ChevronDown, ArrowRight, AlertCircle, Info,
  ExternalLink, RefreshCw, Eye, Sparkles, User, GraduationCap,
  Briefcase, Award, Users, HeartPulse, ClipboardCheck, Link2, ShieldCheck,
  UploadCloud, CheckCircle2, AlertTriangle, FileUp, Zap
} from 'lucide-vue-next'
import { useCareerProfile } from '~/composables/useCareerProfile'
import type {
  CareerEducation, CareerExperience, CareerCompetency,
  CareerFamily, CareerHealthScreening, CareerAdditionalInfo, CareerPersonalData,
  ParsedCvResult
} from '~/composables/useCareerProfile'
import { useMemberAuth } from '~/composables/useMemberAuth'

import { useI18n } from '~/composables/useI18n'

definePageMeta({ layout: 'default' })

const { locale } = useI18n()

useHead({
  title: computed(() => locale.value === 'en' ? 'My Career Profile — PT Kencana Maju Bersama' : 'Profil Karir Saya — PT Kencana Maju Bersama'),
  meta: [
    {
      name: 'description',
      content: computed(() => locale.value === 'en'
        ? 'Complete your career profile to apply for job opportunities at PT Kencana Maju Bersama.'
        : 'Lengkapi profil karir Anda untuk melamar lowongan pekerjaan di PT Kencana Maju Bersama.')
    }
  ]
})

useSeoMeta({
  title: computed(() => locale.value === 'en' ? 'My Career Profile — PT Kencana Maju Bersama' : 'Profil Karir Saya — PT Kencana Maju Bersama'),
  description: computed(() => locale.value === 'en'
    ? 'Complete your career profile to apply for job opportunities at PT Kencana Maju Bersama.'
    : 'Lengkapi profil karir Anda untuk melamar lowongan pekerjaan di PT Kencana Maju Bersama.'),
})

const { isLoggedIn, user, openAuthModal, initAuth } = useMemberAuth()
const {
  profile, isLoading, isSaving, fetchProfile,
  toggleOpenToWork, toggleFreshGraduate, uploadPhoto, deletePhoto, getPhotoUrl,
  savePersonalData, addEducation, updateEducation, deleteEducation,
  addExperience, updateExperience, deleteExperience,
  addCompetency, updateCompetency, deleteCompetency,
  addFamily, updateFamily, deleteFamily,
  saveHealthScreening, saveAdditionalInfo,
  parseCv, applyParsedCv
} = useCareerProfile()

// ── Section Navigation ────────────────────────────────────
interface SectionItem {
  key: string
  num: string
  label: string
  shortLabel: string
  flag: string
}

const sectionList = computed<SectionItem[]>(() => {
  const isEn = locale.value === 'en'
  return [
    { key: 'personal',    num: '01', label: isEn ? 'Personal Information' : 'Data Diri',                 shortLabel: isEn ? 'Personal' : 'Data Diri',    flag: 'personal_done' },
    { key: 'education',   num: '02', label: isEn ? 'Education Background' : 'Pendidikan Terakhir',       shortLabel: isEn ? 'Education' : 'Pendidikan',   flag: 'education_done' },
    { key: 'experience',  num: '03', label: isEn ? 'Work Experience' : 'Pengalaman Kerja',          shortLabel: isEn ? 'Experience' : 'Pengalaman',   flag: 'experience_done' },
    { key: 'competency',  num: '04', label: isEn ? 'Skills & Certifications' : 'Kompetensi & Sertifikasi',  shortLabel: isEn ? 'Skills' : 'Kompetensi',   flag: 'competency_done' },
    { key: 'family',      num: '05', label: isEn ? 'Family Relations' : 'Hubungan Keluarga',        shortLabel: isEn ? 'Family' : 'Keluarga',     flag: 'family_done' },
    { key: 'health',      num: '06', label: isEn ? 'Health Screening' : 'Screening Kesehatan',       shortLabel: isEn ? 'Health' : 'Kesehatan',    flag: 'health_done' },
    { key: 'additional',  num: '07', label: isEn ? 'Additional Information' : 'Informasi Tambahan',        shortLabel: isEn ? 'Additional' : 'Info Tambahan',flag: 'additional_done' },
  ]
})

const activeSection = ref('personal')
const currentIndex = computed(() => sectionList.value.findIndex(s => s.key === activeSection.value))
const sectionDone = (flag: string) => {
  if (flag === 'personal_done') {
    return !!(profile.value?.sections as any)?.personal_done && !!profile.value?.photo_path
  }
  return !!(profile.value?.sections as any)?.[flag]
}

const completedSectionsCount = computed(() => {
  if (!profile.value?.sections) return 0
  return sectionList.value.filter(s => sectionDone(s.flag)).length
})

// ── Incomplete Modal State ────────────────────────────────
const isIncompleteModalOpen = ref(false)
const incompleteItemsList = computed(() => {
  return profile.value?.incomplete_sections || []
})

// ── Toast ─────────────────────────────────────────────────
const toast = ref<{
  type: 'success' | 'warning' | 'error'
  message: string
  duration: number
} | null>(null)
let toastTimer: any = null

const showToast = (type: 'success' | 'warning' | 'error', message: string, duration = 4500) => {
  if (toastTimer) clearTimeout(toastTimer)
  toast.value = { type, message, duration }
  toastTimer = setTimeout(() => {
    toast.value = null
  }, duration)
}

const closeToast = () => {
  if (toastTimer) clearTimeout(toastTimer)
  toast.value = null
}

const getErrorMessage = (result: any, defaultMsg: string): string => {
  if (result?.errors && typeof result.errors === 'object') {
    const firstKey = Object.keys(result.errors)[0]
    if (firstKey && result.errors[firstKey]?.[0]) {
      return result.errors[firstKey][0]
    }
  }
  return result?.message || defaultMsg
}

// ── CV Auto-Fill State & Handlers ─────────────────────────
const isCvModalOpen = ref(false)
const isParsingCv = ref(false)
const isApplyingCv = ref(false)
const cvParseError = ref<string | null>(null)
const cvFileSelected = ref<File | null>(null)
const autoFillCvInputRef = ref<HTMLInputElement | null>(null)
const parsedCvData = ref<ParsedCvResult | null>(null)
const replaceExistingOnApply = ref(true)
const isDraggingCv = ref(false)

const openCvAutoFillModal = () => {
  isCvModalOpen.value = true
  cvParseError.value = null
  cvFileSelected.value = null
  parsedCvData.value = null
  isDraggingCv.value = false
  if (autoFillCvInputRef.value) autoFillCvInputRef.value.value = ''
}

const closeCvAutoFillModal = () => {
  if (isParsingCv.value || isApplyingCv.value) return
  isCvModalOpen.value = false
  cvFileSelected.value = null
  parsedCvData.value = null
  cvParseError.value = null
}

const onCvFileChange = async (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  await processCvUpload(file)
}

const onCvDragOver = (e: DragEvent) => {
  e.preventDefault()
  isDraggingCv.value = true
}

const onCvDragLeave = (e: DragEvent) => {
  e.preventDefault()
  isDraggingCv.value = false
}

const onCvDrop = async (e: DragEvent) => {
  e.preventDefault()
  isDraggingCv.value = false
  const file = e.dataTransfer?.files?.[0]
  if (!file) return
  await processCvUpload(file)
}

const extractPdfTextInBrowser = async (file: File): Promise<string> => {
  if (typeof window === 'undefined') return ''
  try {
    const pdfjs = await import('pdfjs-dist/build/pdf')
    if (pdfjs.GlobalWorkerOptions) {
      // Use ultra-fast, reliable CDN worker (guaranteed 200 OK on all hostings & localhost)
      pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
    }
    const arrayBuffer = await file.arrayBuffer()
    const loadingTask = pdfjs.getDocument({
      data: new Uint8Array(arrayBuffer),
      useWorkerFetch: true,
      isEvalSupported: false,
      useSystemFonts: true,
    })
    const pdfDoc = await loadingTask.promise
    let fullText = ''
    for (let i = 1; i <= pdfDoc.numPages; i++) {
      const page = await pdfDoc.getPage(i)
      const textContent = await page.getTextContent()
      const pageText = textContent.items
        .map((item: any) => item.str || '')
        .join(' ')
      fullText += pageText + '\n\n'
    }
    return fullText.trim()
  } catch (e) {
    console.warn('[CV Client Text Extract Error - Trying Main Thread Fallback]:', e)
    // Fallback: extract using legacy bundle on main thread without web worker
    try {
      const legacyPdfjs = await import('pdfjs-dist/legacy/build/pdf')
      const arrayBuffer = await file.arrayBuffer()
      const loadingTask = (legacyPdfjs as any).getDocument({
        data: new Uint8Array(arrayBuffer),
        disableFontFace: true,
      })
      const pdfDoc = await loadingTask.promise
      let fullText = ''
      for (let i = 1; i <= pdfDoc.numPages; i++) {
        const page = await pdfDoc.getPage(i)
        const textContent = await page.getTextContent()
        const pageText = textContent.items
          .map((item: any) => item.str || '')
          .join(' ')
        fullText += pageText + '\n\n'
      }
      return fullText.trim()
    } catch (fallbackErr) {
      console.warn('[CV Fallback Text Extract Error]:', fallbackErr)
      return ''
    }
  }
}

const processCvUpload = async (file: File) => {
  if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
    showToast('error', 'Berkas CV harus dalam format PDF.')
    return
  }
  if (file.size > 5 * 1024 * 1024) {
    showToast('warning', 'Ukuran berkas CV maksimal 5 MB.')
    return
  }

  cvFileSelected.value = file
  isParsingCv.value = true
  cvParseError.value = null

  try {
    // 1. Try extracting text client-side in browser (fast, zero server load, works on any hosting)
    let extractedText = ''
    try {
      extractedText = await extractPdfTextInBrowser(file)
    } catch {
      // ignore, backend will fallback
    }

    // 2. Send file + extracted text to backend
    const res = await parseCv(file, extractedText)
    if (res.success && res.data) {
      parsedCvData.value = res.data
      showToast('success', 'CV berhasil dianalisis! Silakan tinjau data yang diekstrak.')
    } else {
      cvParseError.value = res.message || 'Gagal menganalisis dokumen CV.'
      showToast('error', cvParseError.value)
    }
  } catch (err: any) {
    cvParseError.value = err?.message || 'Terjadi kesalahan saat menganalisis CV.'
    showToast('error', cvParseError.value)
  } finally {
    isParsingCv.value = false
  }
}

const onApplyParsedCv = async () => {
  if (!parsedCvData.value?.parsed) return

  isApplyingCv.value = true
  try {
    const payload = {
      personal_data: parsedCvData.value.parsed.personal_data || {},
      educations: parsedCvData.value.parsed.educations || [],
      experiences: parsedCvData.value.parsed.experiences || [],
      competencies: parsedCvData.value.parsed.competencies || [],
      cv_path: parsedCvData.value.cv_path,
      cv_filename: parsedCvData.value.cv_filename,
      replace_existing: replaceExistingOnApply.value,
    }

    const res = await applyParsedCv(payload)
    if (res.success) {
      await fetchProfile()
      initPersonalForm()
      closeCvAutoFillModal()
      showToast('success', 'Data dari CV berhasil diterapkan ke profil karir Anda!')

      // If NIK is empty, focus to Section 1 so applicant can fill NIK
      if (!profile.value?.personal_data?.nik) {
        activeSection.value = 'personal'
      }
    } else {
      showToast('error', res.message || 'Gagal menerapkan data CV.')
    }
  } catch (err: any) {
    showToast('error', err?.message || 'Terjadi kesalahan saat menerapkan data CV.')
  } finally {
    isApplyingCv.value = false
  }
}

// ── Fresh Graduate Toggle ─────────────────────────────────
const onToggleFreshGraduate = async () => {
  try {
    const res = await toggleFreshGraduate()
    showToast('success', res.message || 'Status Fresh Graduate diperbarui.')
  } catch {
    showToast('error', 'Gagal memperbarui status fresh graduate.')
  }
}

// ── Photo Management ──────────────────────────────────────
const photoInputRef = ref<HTMLInputElement | null>(null)
const isUploadingPhoto = ref(false)
const photoLoadError = ref(false)
const photoPreviewModal = ref(false)

const currentPhotoUrl = computed(() => {
  if (photoLoadError.value) return ''
  return getPhotoUrl(profile.value?.photo_path)
})

watch(() => profile.value?.photo_path, () => {
  photoLoadError.value = false
})

const onPhotoChange = async (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
    showToast('error', 'Format foto harus berupa JPG, JPEG, atau PNG.')
    return
  }
  // Maksimal 500 KB sesuai permintaan user
  if (file.size > 500 * 1024) {
    showToast('warning', 'Ukuran foto maksimal 500 KB.')
    return
  }

  isUploadingPhoto.value = true
  try {
    photoLoadError.value = false
    const res = await uploadPhoto(file)
    if (res?.status === 'success' || res?.photo_path) {
      showToast('success', 'Foto profil berhasil diunggah.')
    } else {
      showToast('error', 'Gagal mengunggah foto.')
    }
  } catch (err: any) {
    showToast('error', err?.data?.message || 'Gagal mengunggah foto. Pastikan format JPG/PNG dan ukuran maksimal 500 KB.')
  } finally {
    isUploadingPhoto.value = false
    if (photoInputRef.value) photoInputRef.value.value = ''
  }
}

const onDeletePhoto = async () => {
  if (!confirm('Apakah Anda yakin ingin menghapus foto profil ini?')) return
  try {
    const res = await deletePhoto()
    if (res.success) {
      photoLoadError.value = false
      showToast('success', 'Foto profil berhasil dihapus.')
    } else {
      showToast('error', res.message || 'Gagal menghapus foto profil.')
    }
  } catch {
    showToast('error', 'Gagal menghapus foto profil.')
  }
}

// ── SECTION 1: DATA DIRI ──────────────────────────────────
const personalForm = ref<Partial<CareerPersonalData>>({})
const initPersonalForm = () => {
  const d = profile.value?.personal_data
  personalForm.value = {
    full_name: d?.full_name ?? user.value?.name ?? '',
    nik: d?.nik ?? '',
    birth_date: d?.birth_date ? String(d.birth_date).slice(0, 10) : '',
    birth_place: d?.birth_place ?? '',
    gender: d?.gender ?? undefined,
    religion: d?.religion ?? '',
    marital_status: d?.marital_status ?? '',
    blood_type: d?.blood_type ?? '',
    nationality: d?.nationality ?? 'WNI',
    height_cm: d?.height_cm ?? undefined,
    weight_kg: d?.weight_kg ?? undefined,
    address: d?.address ?? '',
    city: d?.city ?? '',
    province: d?.province ?? '',
    postal_code: d?.postal_code ?? '',
    phone: d?.phone ?? user.value?.phone ?? '',
    vehicles: d?.vehicles ?? [],
    sim_types: d?.sim_types ?? [],
    description: d?.description ?? '',
    linkedin_url: d?.linkedin_url ?? '',
    social_media: {
      instagram: d?.social_media?.instagram ?? '',
      linkedin: d?.social_media?.linkedin ?? d?.linkedin_url ?? '',
      facebook: d?.social_media?.facebook ?? '',
      tiktok: d?.social_media?.tiktok ?? '',
    },
  }
}

const onSavePersonal = async (advanceToNext = true) => {
  // Validasi foto profil: wajib upload sebelum data diri bisa disimpan
  if (!profile.value?.photo_path) {
    showToast('warning', 'Foto Profil wajib diunggah terlebih dahulu sebelum menyimpan Data Diri.')
    return false
  }
  if (!personalForm.value.full_name?.trim()) {
    showToast('warning', 'Kolom Nama Lengkap wajib diisi.')
    return false
  }
  if (!personalForm.value.phone?.trim()) {
    showToast('warning', 'Kolom No HP (WhatsApp) wajib diisi.')
    return false
  }
  if (!personalForm.value.nik?.trim()) {
    showToast('warning', 'Kolom NIK wajib diisi.')
    return false
  }
  if (personalForm.value.nik.trim().length !== 16) {
    showToast('warning', 'Kolom NIK harus berjumlah 16 digit angka.')
    return false
  }
  if (!personalForm.value.birth_place?.trim()) {
    showToast('warning', 'Kolom Tempat Lahir wajib diisi.')
    return false
  }
  if (!personalForm.value.birth_date) {
    showToast('warning', 'Kolom Tanggal Lahir wajib diisi.')
    return false
  }
  if (!personalForm.value.gender) {
    showToast('warning', 'Kolom Jenis Kelamin wajib dipilih.')
    return false
  }
  if (!personalForm.value.religion) {
    showToast('warning', 'Kolom Agama wajib dipilih.')
    return false
  }
  if (!personalForm.value.marital_status) {
    showToast('warning', 'Kolom Status Pernikahan wajib dipilih.')
    return false
  }
  if (!personalForm.value.height_cm) {
    showToast('warning', 'Kolom Tinggi Badan wajib diisi.')
    return false
  }
  if (!personalForm.value.weight_kg) {
    showToast('warning', 'Kolom Berat Badan wajib diisi.')
    return false
  }
  if (!personalForm.value.address?.trim()) {
    showToast('warning', 'Kolom Alamat Domisili wajib diisi.')
    return false
  }
  if (!personalForm.value.city?.trim()) {
    showToast('warning', 'Kolom Kota / Kabupaten wajib diisi.')
    return false
  }
  if (!personalForm.value.province) {
    showToast('warning', 'Kolom Provinsi wajib dipilih.')
    return false
  }
  if (!personalForm.value.description?.trim()) {
    showToast('warning', 'Kolom Deskripsi Diri wajib diisi.')
    return false
  }

  if (personalForm.value.social_media?.linkedin) {
    personalForm.value.linkedin_url = personalForm.value.social_media.linkedin
  }

  const result = await savePersonalData(personalForm.value)
  if (result.success) {
    showToast('success', 'Data Diri berhasil disimpan.')
    if (advanceToNext) {
      activeSection.value = 'education'
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    return true
  } else {
    showToast('error', getErrorMessage(result, 'Terjadi kesalahan saat menyimpan data diri.'))
    return false
  }
}

const toggleSim = (s: string) => {
  const arr = personalForm.value.sim_types ?? []
  personalForm.value.sim_types = arr.includes(s) ? arr.filter(x => x !== s) : [...arr, s]
}

// ── SECTION 2: PENDIDIKAN ─────────────────────────────────
const educationModal = ref(false)
const editingEducation = ref<Partial<CareerEducation> | null>(null)
const eduForm = ref<Partial<CareerEducation>>({})
const currentYear = new Date().getFullYear()
const yearsList = Array.from({ length: 55 }, (_, i) => currentYear - i)

const openEduModal = (item?: CareerEducation) => {
  editingEducation.value = item || null
  eduForm.value = item ? { ...item } : { level: '', is_current: false }
  educationModal.value = true
}

const onSaveEducation = async () => {
  if (!eduForm.value.level) {
    showToast('warning', 'Kolom Jenjang Pendidikan wajib dipilih.')
    return
  }
  if (!eduForm.value.institution_name?.trim()) {
    showToast('warning', 'Kolom Nama Instansi Pendidikan wajib diisi.')
    return
  }
  if (!eduForm.value.major?.trim()) {
    showToast('warning', 'Kolom Jurusan wajib diisi.')
    return
  }
  if (!eduForm.value.start_year) {
    showToast('warning', 'Kolom Tahun Masuk wajib dipilih.')
    return
  }
  if (!eduForm.value.is_current && !eduForm.value.end_year) {
    showToast('warning', 'Kolom Tahun Lulus wajib dipilih.')
    return
  }
  if (eduForm.value.gpa === undefined || eduForm.value.gpa === null || isNaN(Number(eduForm.value.gpa))) {
    showToast('warning', 'Kolom Nilai wajib diisi.')
    return
  }
  if (eduForm.value.gpa_max === undefined || eduForm.value.gpa_max === null || isNaN(Number(eduForm.value.gpa_max))) {
    showToast('warning', 'Kolom Nilai Maksimal wajib diisi.')
    return
  }
  const result = editingEducation.value?.id
    ? await updateEducation(editingEducation.value.id, eduForm.value)
    : await addEducation(eduForm.value)
  if (result.success) {
    educationModal.value = false
    showToast('success', 'Data pendidikan berhasil disimpan.')
  } else {
    showToast('error', getErrorMessage(result, 'Gagal menyimpan pendidikan.'))
  }
}

const onDeleteEducation = async (id: number) => {
  if (!confirm('Hapus riwayat pendidikan ini?')) return
  await deleteEducation(id)
  showToast('success', 'Pendidikan berhasil dihapus.')
}

// ── SECTION 3: PENGALAMAN ─────────────────────────────────
const experienceModal = ref(false)
const editingExperience = ref<Partial<CareerExperience> | null>(null)
interface ExtendedExpForm extends Partial<CareerExperience> {
  ref_name?: string
  ref_phone?: string
  ref_relation?: string
}
const expForm = ref<ExtendedExpForm>({})

const openExpModal = (type: 'work' | 'organization' = 'work', item?: CareerExperience) => {
  editingExperience.value = item || null
  if (item) {
    expForm.value = {
      ...item,
      start_date: item.start_date ? String(item.start_date).slice(0, 10) : '',
      end_date: item.end_date ? String(item.end_date).slice(0, 10) : '',
      ref_name: item.reference?.name || '',
      ref_phone: item.reference?.phone || '',
      ref_relation: item.reference?.position || '',
    }
  } else {
    expForm.value = {
      type,
      company_name: '',
      position: '',
      employment_type: '',
      industry: '',
      salary_type: 'Bulanan',
      last_salary: undefined,
      start_date: '',
      end_date: '',
      is_current: false,
      description: '',
      leave_reason: '',
      ref_name: '',
      ref_phone: '',
      ref_relation: '',
      is_fresh_graduate: false,
    }
  }
  experienceModal.value = true
}

const onSaveExperience = async () => {
  if (!expForm.value.company_name?.trim()) {
    showToast('warning', `Kolom ${expForm.value.type === 'work' ? 'Nama Perusahaan' : 'Nama Organisasi'} wajib diisi.`)
    return
  }
  if (!expForm.value.position?.trim()) {
    showToast('warning', 'Kolom Jabatan wajib diisi.')
    return
  }
  if (expForm.value.type === 'work') {
    if (!expForm.value.employment_type) {
      showToast('warning', 'Kolom Status Kerja Perusahaan wajib dipilih.')
      return
    }
    if (!expForm.value.industry?.trim()) {
      showToast('warning', 'Kolom Tipe Industri Perusahaan wajib diisi.')
      return
    }
    if (expForm.value.last_salary === undefined || expForm.value.last_salary === null) {
      showToast('warning', 'Kolom Gaji wajib diisi.')
      return
    }
    if (!expForm.value.salary_type) {
      showToast('warning', 'Kolom Jenis Gaji wajib dipilih.')
      return
    }
  }
  if (!expForm.value.start_date) {
    showToast('warning', 'Kolom Tanggal Masuk wajib diisi.')
    return
  }
  if (!expForm.value.is_current && !expForm.value.end_date) {
    showToast('warning', `Kolom ${expForm.value.type === 'work' ? 'Tanggal Mengundurkan Diri' : 'Periode Aktif Sampai'} wajib diisi.`)
    return
  }
  if (!expForm.value.description?.trim()) {
    showToast('warning', 'Kolom Deskripsi Pekerjaan / Tanggung Jawab wajib diisi.')
    return
  }
  if (expForm.value.type === 'work' && !expForm.value.is_current && !expForm.value.leave_reason?.trim()) {
    showToast('warning', 'Kolom Alasan Mengundurkan Diri wajib diisi.')
    return
  }

  const payload: any = { ...expForm.value }
  if (expForm.value.type === 'work' && (expForm.value.ref_name || expForm.value.ref_phone || expForm.value.ref_relation)) {
    payload.reference = {
      name: expForm.value.ref_name || '',
      phone: expForm.value.ref_phone || '',
      position: expForm.value.ref_relation || '',
    }
  }
  delete payload.ref_name
  delete payload.ref_phone
  delete payload.ref_relation

  const result = editingExperience.value?.id
    ? await updateExperience(editingExperience.value.id, payload)
    : await addExperience(payload)
  if (result.success) {
    experienceModal.value = false
    showToast('success', 'Data pengalaman berhasil disimpan.')
  } else {
    showToast('error', getErrorMessage(result, 'Gagal menyimpan pengalaman.'))
  }
}

const onDeleteExperience = async (id: number) => {
  if (!confirm('Hapus riwayat pengalaman ini?')) return
  await deleteExperience(id)
  showToast('success', 'Pengalaman berhasil dihapus.')
}

// ── SECTION 4: KOMPETENSI & SERTIFIKASI ───────────────────
const compModal = ref(false)
const certModal = ref(false)
const editingCompetency = ref<Partial<CareerCompetency> | null>(null)
const compForm = ref<Partial<CareerCompetency>>({})
const certForm = ref<Partial<CareerCompetency>>({})

const openCompModal = (item?: CareerCompetency) => {
  editingCompetency.value = item || null
  compForm.value = item ? { ...item } : {
    type: 'skill',
    name: '',
    level: 3,
  }
  compModal.value = true
}

const openCertModal = (item?: CareerCompetency) => {
  editingCompetency.value = item || null
  certForm.value = item ? {
    ...item,
    issued_date: item.issued_date ? String(item.issued_date).slice(0, 10) : '',
    expiry_date: item.expiry_date ? String(item.expiry_date).slice(0, 10) : '',
  } : {
    type: 'certification',
    name: '',
    issuer: '',
    issued_date: '',
    expiry_date: '',
    no_expiry: false,
  }
  certModal.value = true
}

const onSaveComp = async () => {
  if (!compForm.value.type) {
    showToast('warning', 'Kolom Jenis Kompetensi wajib dipilih.')
    return
  }
  if (!compForm.value.name?.trim()) {
    showToast('warning', 'Kolom Nama Kompetensi wajib diisi.')
    return
  }
  if (!compForm.value.level) {
    showToast('warning', 'Kolom Tingkat Keterampilan wajib diisi.')
    return
  }
  const result = editingCompetency.value?.id
    ? await updateCompetency(editingCompetency.value.id, compForm.value)
    : await addCompetency(compForm.value)
  if (result.success) {
    compModal.value = false
    showToast('success', 'Kompetensi berhasil disimpan.')
  } else {
    showToast('error', getErrorMessage(result, 'Gagal menyimpan kompetensi.'))
  }
}

const onSaveCert = async () => {
  if (!certForm.value.name?.trim()) {
    showToast('warning', 'Kolom Nama Sertifikasi wajib diisi.')
    return
  }
  if (!certForm.value.issuer?.trim()) {
    showToast('warning', 'Kolom Lembaga Sertifikasi wajib diisi.')
    return
  }
  if (!certForm.value.issued_date) {
    showToast('warning', 'Kolom Tanggal Sertifikasi wajib diisi.')
    return
  }
  const result = editingCompetency.value?.id
    ? await updateCompetency(editingCompetency.value.id, { ...certForm.value, type: 'certification' })
    : await addCompetency({ ...certForm.value, type: 'certification' })
  if (result.success) {
    certModal.value = false
    showToast('success', 'Sertifikasi berhasil disimpan.')
  } else {
    showToast('error', getErrorMessage(result, 'Gagal menyimpan sertifikasi.'))
  }
}

const onDeleteCompetency = async (id: number) => {
  if (!confirm('Hapus item ini?')) return
  await deleteCompetency(id)
  showToast('success', 'Data berhasil dihapus.')
}

const skillAndSoftwareList = computed(() =>
  profile.value?.competencies?.filter(c => c.type === 'skill' || c.type === 'software' || c.type === 'language') ?? []
)
const certificationList = computed(() =>
  profile.value?.competencies?.filter(c => c.type === 'certification') ?? []
)
const levelLabel = (l?: number) => {
  const isEn = locale.value === 'en'
  return (isEn
    ? ['', 'Beginner', 'Basic', 'Intermediate', 'Advanced', 'Expert']
    : ['', 'Sangat Dasar', 'Dasar', 'Menengah', 'Mahir', 'Ahli'])[l ?? 0] ?? '-'
}

// ── SECTION 5: HUBUNGAN KELUARGA ──────────────────────────
const hasKmbRelative = ref<'ya' | 'tidak'>('tidak')
const kmbRelativeForm = ref<{ id?: number; name: string; kmb_position: string; relation: string }>({
  name: '', kmb_position: '', relation: ''
})
const emergencyContactForm = ref<{ id?: number; name: string; phone: string; relation: string }>({
  name: '', phone: '', relation: ''
})

const initFamilySection = () => {
  const families = profile.value?.families || []
  const kmb = families.find(f => f.works_at_kmb)
  if (kmb) {
    hasKmbRelative.value = 'ya'
    kmbRelativeForm.value = {
      id: kmb.id,
      name: kmb.name || '',
      kmb_position: kmb.kmb_position || '',
      relation: kmb.relation || '',
    }
  } else {
    hasKmbRelative.value = 'tidak'
    kmbRelativeForm.value = { name: '', kmb_position: '', relation: '' }
  }

  const em = families.find(f => f.is_emergency_contact)
  if (em) {
    emergencyContactForm.value = {
      id: em.id,
      name: em.name || '',
      phone: em.phone || '',
      relation: em.relation || '',
    }
  } else {
    emergencyContactForm.value = { name: '', phone: '', relation: '' }
  }
}

const onSaveFamilySection = async (advanceToNext = true) => {
  if (hasKmbRelative.value === 'ya') {
    if (!kmbRelativeForm.value.name?.trim()) {
      showToast('warning', 'Kolom Nama Kerabat di Kencana wajib diisi.')
      return false
    }
    if (!kmbRelativeForm.value.kmb_position?.trim()) {
      showToast('warning', 'Kolom Jabatan di Kencana wajib diisi.')
      return false
    }
    if (!kmbRelativeForm.value.relation) {
      showToast('warning', 'Kolom Hubungan Kerabat di Kencana wajib dipilih.')
      return false
    }
  }

  if (!emergencyContactForm.value.name?.trim()) {
    showToast('warning', 'Kolom Nama Kontak Darurat wajib diisi.')
    return false
  }
  if (!emergencyContactForm.value.phone?.trim()) {
    showToast('warning', 'Kolom No HP Kontak Darurat wajib diisi.')
    return false
  }
  if (!emergencyContactForm.value.relation) {
    showToast('warning', 'Kolom Hubungan Kontak Darurat wajib dipilih.')
    return false
  }

  try {
    // 1. Save or delete KMB Relative
    if (hasKmbRelative.value === 'ya') {
      const payload = {
        name: kmbRelativeForm.value.name,
        kmb_position: kmbRelativeForm.value.kmb_position,
        relation: kmbRelativeForm.value.relation,
        works_at_kmb: true,
        is_emergency_contact: false,
      }
      if (kmbRelativeForm.value.id) {
        await updateFamily(kmbRelativeForm.value.id, payload)
      } else {
        const res = await addFamily(payload)
        if (res.data?.id) kmbRelativeForm.value.id = res.data.id
      }
    } else if (kmbRelativeForm.value.id) {
      await deleteFamily(kmbRelativeForm.value.id)
      kmbRelativeForm.value = { name: '', kmb_position: '', relation: '' }
    }

    // 2. Save Emergency Contact
    const emPayload = {
      name: emergencyContactForm.value.name,
      phone: emergencyContactForm.value.phone,
      relation: emergencyContactForm.value.relation,
      is_emergency_contact: true,
      works_at_kmb: false,
    }
    if (emergencyContactForm.value.id) {
      await updateFamily(emergencyContactForm.value.id, emPayload)
    } else {
      const res = await addFamily(emPayload)
      if (res.data?.id) emergencyContactForm.value.id = res.data.id
    }

    showToast('success', 'Hubungan keluarga & kontak darurat berhasil disimpan.')
    if (advanceToNext) {
      activeSection.value = 'health'
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    return true
  } catch (err: any) {
    showToast('error', err?.message || 'Gagal menyimpan hubungan keluarga.')
    return false
  }
}

// ── SECTION 6: SCREENING KESEHATAN ────────────────────────
const chronicConditionKeys = [
  'blood_pressure', 'stroke', 'lung_disease', 'liver_gallbladder',
  'kidney_disease', 'bone_disorder', 'skin_disease', 'hemorrhoid_prostate',
  'mental_disorder', 'substance_abuse', 'blood_disorder', 'vertigo_headache',
  'heart_disease', 'diabetes', 'digestive_disorder', 'epilepsy_nerve',
  'tumor_growth', 'severe_injury', 'reproductive_disorder',
] as const

const healthForm = ref<Partial<CareerHealthScreening>>({
  has_chronic_illness: false,
  blood_pressure: false, stroke: false, lung_disease: false, liver_gallbladder: false,
  kidney_disease: false, bone_disorder: false, skin_disease: false, hemorrhoid_prostate: false,
  mental_disorder: false, substance_abuse: false, blood_disorder: false, vertigo_headache: false,
  heart_disease: false, diabetes: false, digestive_disorder: false, epilepsy_nerve: false,
  tumor_growth: false, severe_injury: false, reproductive_disorder: false,
  vision_left: 'normal', vision_right: 'normal',
  hearing_left: 'normal', hearing_right: 'normal',
  uses_glasses: false, color_blind: false, physical_disability: false,
  surgery_history: false, allergy: false,
  additional_notes: '', treatment_notes: '',
})

const hasChronicCondition = ref(false)

const toggleHasChronic = (val: boolean) => {
  hasChronicCondition.value = val
  healthForm.value.has_chronic_illness = val
  if (!val) {
    chronicConditionKeys.forEach(k => {
      (healthForm.value as any)[k] = false
    })
    healthForm.value.treatment_notes = ''
  }
}

const toggleGlasses = (val: boolean) => {
  healthForm.value.uses_glasses = val
  if (!val) {
    healthForm.value.vision_left = 'normal'
    healthForm.value.vision_right = 'normal'
  }
}

const initHealthForm = () => {
  const h = profile.value?.health_screening
  if (h) {
    healthForm.value = { ...h }
    hasChronicCondition.value = Boolean(
      h.has_chronic_illness ||
      chronicConditionKeys.some(k => !!(h as any)[k]) ||
      h.treatment_notes
    )
    healthForm.value.has_chronic_illness = hasChronicCondition.value
  } else {
    hasChronicCondition.value = false
    healthForm.value.has_chronic_illness = false
  }
}

const onSaveHealth = async (advanceToNext = true) => {
  healthForm.value.has_chronic_illness = hasChronicCondition.value
  if (!hasChronicCondition.value) {
    chronicConditionKeys.forEach(k => {
      (healthForm.value as any)[k] = false
    })
    healthForm.value.treatment_notes = ''
  }
  const result = await saveHealthScreening(healthForm.value)
  if (result.success) {
    showToast('success', locale.value === 'en' ? 'Health screening successfully saved.' : 'Screening kesehatan berhasil disimpan.')
    if (advanceToNext) {
      activeSection.value = 'additional'
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    return true
  } else {
    showToast('error', getErrorMessage(result, locale.value === 'en' ? 'Failed to save health data.' : 'Gagal menyimpan data kesehatan.'))
    return false
  }
}

// ── SECTION 7: INFORMASI TAMBAHAN ─────────────────────────
const availableInOptions = computed(() => {
  const isEn = locale.value === 'en'
  return [
    { value: 'Secepatnya', label: isEn ? 'Immediately' : 'Secepatnya' },
    { value: '2 Minggu', label: isEn ? 'In 2 Weeks' : '2 Minggu' },
    { value: '1 Bulan', label: isEn ? 'In 1 Month' : '1 Bulan' },
    { value: '2 Bulan', label: isEn ? 'In 2 Months' : '2 Bulan' },
    { value: '3 Bulan', label: isEn ? 'In 3 Months' : '3 Bulan' },
  ]
})

const jobCategoryOptions = [
  'Produksi & Manufaktur',
  'Logistik & Supply Chain',
  'Sales & Marketing',
  'Keuangan & Akuntansi',
  'Teknik & Maintenance',
  'HR & General Affairs',
  'Teknologi Informasi (IT)',
  'Purchasing & Pengadaan',
  'Quality Control (QC)',
]

const formatJobCategory = (cat: string) => {
  if (locale.value !== 'en') return cat
  const map: Record<string, string> = {
    'Produksi & Manufaktur': 'Production & Manufacturing',
    'Logistik & Supply Chain': 'Logistics & Supply Chain',
    'Sales & Marketing': 'Sales & Marketing',
    'Keuangan & Akuntansi': 'Finance & Accounting',
    'Teknik & Maintenance': 'Engineering & Maintenance',
    'HR & General Affairs': 'HR & General Affairs',
    'Teknologi Informasi (IT)': 'Information Technology (IT)',
    'Purchasing & Pengadaan': 'Purchasing & Procurement',
    'Quality Control (QC)': 'Quality Control (QC)',
  }
  return map[cat] || cat
}

const addlForm = ref<Partial<CareerAdditionalInfo>>({
  willing_shift: false,
  available_in: '',
  worked_at_kmb_before: false,
  kmb_history_detail: '',
  willing_relocate: false,
  interviewed_at_kmb_before: false,
  recommended_by_employee: false,
  recommender_name: '',
  job_interests: [],
  subscribe_job_alert: false,
  portfolio_url: '',
})

const getExternalLink = (url?: string) => {
  if (!url) return '#'
  const trimmed = url.trim()
  if (!trimmed) return '#'
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

const cvFile = ref<File | null>(null)
const ijazahFile = ref<File | null>(null)
const cvInputRef = ref<HTMLInputElement | null>(null)
const ijazahInputRef = ref<HTMLInputElement | null>(null)

const initAddlForm = () => {
  const a = profile.value?.additional_info
  if (a) {
    addlForm.value = {
      willing_shift: !!a.willing_shift,
      available_in: a.available_in ?? '',
      worked_at_kmb_before: !!a.worked_at_kmb_before,
      kmb_history_detail: a.kmb_history_detail ?? '',
      willing_relocate: !!a.willing_relocate,
      interviewed_at_kmb_before: !!a.interviewed_at_kmb_before,
      recommended_by_employee: !!a.recommended_by_employee,
      recommender_name: a.recommender_name ?? '',
      job_interests: Array.isArray(a.job_interests) ? a.job_interests : [],
      subscribe_job_alert: !!a.subscribe_job_alert,
      portfolio_url: a.portfolio_url ?? '',
    }
  }
}

const applicantName = computed(() => {
  return profile.value?.personal_data?.full_name?.trim() || personalForm.value.full_name?.trim() || user.value?.name?.trim() || 'Pelamar'
})

const cvDisplayFilename = computed(() => {
  if (cvFile.value) {
    return `CV - ${applicantName.value}.pdf`
  }
  if (profile.value?.additional_info?.cv_path) {
    return profile.value?.additional_info?.cv_filename || `CV - ${applicantName.value}.pdf`
  }
  return null
})

const ijazahDisplayFilename = computed(() => {
  if (ijazahFile.value) {
    return `Ijazah - ${applicantName.value}.pdf`
  }
  if (profile.value?.additional_info?.ijazah_path) {
    return profile.value?.additional_info?.ijazah_filename || `Ijazah - ${applicantName.value}.pdf`
  }
  return null
})

const onCvChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0] || null
  if (file && file.size > 2 * 1024 * 1024) {
    showToast('warning', 'Ukuran berkas CV maksimal 2MB.')
    target.value = ''
    cvFile.value = null
    return
  }
  cvFile.value = file
}

const onIjazahChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0] || null
  if (file && file.size > 2 * 1024 * 1024) {
    showToast('warning', 'Ukuran berkas Ijazah maksimal 2MB.')
    target.value = ''
    ijazahFile.value = null
    return
  }
  ijazahFile.value = file
}

const toggleJobInterest = (cat: string) => {
  const current = [...(addlForm.value.job_interests || [])]
  const idx = current.indexOf(cat)
  if (idx > -1) {
    current.splice(idx, 1)
  } else {
    if (current.length >= 3) {
      showToast('warning', 'Maksimal 3 kategori pekerjaan yang diminati.')
      return
    }
    current.push(cat)
  }
  addlForm.value.job_interests = current
}

const onSaveAddl = async () => {
  const hasCv = !!cvFile.value || !!profile.value?.additional_info?.cv_path
  if (!hasCv) {
    showToast('warning', 'Berkas CV wajib diunggah.')
    return false
  }

  const hasIjazah = !!ijazahFile.value || !!profile.value?.additional_info?.ijazah_path
  if (!hasIjazah) {
    showToast('warning', 'Berkas Ijazah & Transkrip Nilai wajib diunggah.')
    return false
  }

  if (!addlForm.value.available_in) {
    showToast('warning', 'Kolom kesiapan waktu bergabung wajib dipilih.')
    return false
  }

  if (addlForm.value.worked_at_kmb_before && !addlForm.value.kmb_history_detail?.trim()) {
    showToast('warning', 'Kolom detail riwayat di Kencana wajib diisi.')
    return false
  }

  if (addlForm.value.recommended_by_employee && !addlForm.value.recommender_name?.trim()) {
    showToast('warning', 'Kolom nama karyawan yang merekomendasikan wajib diisi.')
    return false
  }

  const result = await saveAdditionalInfo(addlForm.value, cvFile.value || undefined, ijazahFile.value || undefined)
  if (result.success) {
    cvFile.value = null
    ijazahFile.value = null
    if (cvInputRef.value) cvInputRef.value.value = ''
    if (ijazahInputRef.value) ijazahInputRef.value.value = ''
    showToast('success', 'Seluruh informasi profil karir Anda telah berhasil diperbarui!')
    return true
  } else {
    showToast('error', getErrorMessage(result, 'Gagal menyimpan informasi tambahan.'))
    return false
  }
}

// ── Step Navigation Controller ────────────────────────────
const isMobileSectionMenuOpen = ref(true)

const scrollToFormOnMobile = () => {
  if (typeof window !== 'undefined' && window.innerWidth < 1024) {
    const el = document.getElementById('form-section-content')
    if (el) {
      const yOffset = -72 // leave space for top fixed navbar
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset
      window.scrollTo({ top: y, behavior: 'smooth' })
      return true
    }
  }
  return false
}

const selectSection = (key: string) => {
  activeSection.value = key
  if (typeof window !== 'undefined') {
    if (!scrollToFormOnMobile()) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }
}

const goToNextSection = () => {
  if (currentIndex.value < sectionList.value.length - 1) {
    activeSection.value = sectionList.value[currentIndex.value + 1].key
    if (typeof window !== 'undefined') {
      if (!scrollToFormOnMobile()) {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    }
  }
}

const goToPrevSection = () => {
  if (currentIndex.value > 0) {
    activeSection.value = sectionList.value[currentIndex.value - 1].key
    if (typeof window !== 'undefined') {
      if (!scrollToFormOnMobile()) {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    }
  }
}

// ── Init & Watchers ───────────────────────────────────────
watch(activeSection, (s) => {
  if (s === 'personal') initPersonalForm()
  if (s === 'family') initFamilySection()
  if (s === 'health') initHealthForm()
  if (s === 'additional') initAddlForm()
})

onMounted(async () => {
  initAuth()
  if (!isLoggedIn.value) {
    openAuthModal({
      title: 'Masuk untuk Melengkapi Profil Karir',
      subtitle: 'Login diperlukan untuk mengakses halaman profil karir.',
      onSuccess: async () => {
        await fetchProfile()
        initPersonalForm()
      },
    })
    return
  }
  await fetchProfile()
  initPersonalForm()
})

watch(isLoggedIn, async (val) => {
  if (val) {
    await fetchProfile()
    initPersonalForm()
  }
})

// Reference lists
const provinces = [
  'Aceh', 'Sumatera Utara', 'Sumatera Barat', 'Riau', 'Kepulauan Riau', 'Jambi',
  'Sumatera Selatan', 'Bangka Belitung', 'Bengkulu', 'Lampung', 'DKI Jakarta',
  'Jawa Barat', 'Jawa Tengah', 'DI Yogyakarta', 'Jawa Timur', 'Banten',
  'Bali', 'Nusa Tenggara Barat', 'Nusa Tenggara Timur', 'Kalimantan Barat',
  'Kalimantan Tengah', 'Kalimantan Selatan', 'Kalimantan Timur', 'Kalimantan Utara',
  'Sulawesi Utara', 'Gorontalo', 'Sulawesi Tengah', 'Sulawesi Barat', 'Sulawesi Selatan',
  'Sulawesi Tenggara', 'Maluku', 'Maluku Utara', 'Papua Barat', 'Papua',
  'Papua Tengah', 'Papua Pegunungan', 'Papua Selatan'
]

const educationLevels = ['SD', 'SMP', 'SMA', 'SMK', 'D1', 'D2', 'D3', 'D4', 'S1', 'S2', 'S3']
</script>

<template>
  <div class="min-h-screen bg-[#f8fafc] text-slate-800 pb-16">

    <!-- Notification Toast -->
    <Transition name="toast-slide">
      <div
        v-if="toast"
        class="fixed top-20 right-4 md:right-8 z-50 bg-white rounded-xl shadow-xl border border-slate-200 p-4 max-w-sm md:max-w-md w-full overflow-hidden"
      >
        <div class="flex items-start gap-3">
          <div
            v-if="toast.type === 'warning'"
            class="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 border border-amber-200/70"
          >
            <AlertCircle class="w-4 h-4" />
          </div>
          <div
            v-else-if="toast.type === 'error'"
            class="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0 border border-red-200/70"
          >
            <X class="w-4 h-4" />
          </div>
          <div
            v-else
            class="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200/70"
          >
            <Check class="w-4 h-4" />
          </div>

          <div class="flex-1 min-w-0 pt-0.5">
            <div class="text-xs font-bold text-slate-900 leading-snug break-words">
              {{ toast.message }}
            </div>
            <div class="text-[11px] text-slate-400 mt-0.5">
              {{ toast.type === 'warning' ? 'Periksa kembali kelengkapan formulir Anda' : toast.type === 'error' ? 'Gagal memproses data' : 'Perubahan tersimpan' }}
            </div>
          </div>

          <button
            type="button"
            @click="closeToast"
            class="text-slate-400 hover:text-slate-600 p-1 rounded-md transition-colors"
          >
            <X class="w-3.5 h-3.5" />
          </button>
        </div>

        <div class="h-1 bg-slate-100 rounded-full overflow-hidden mt-3 w-full">
          <div
            class="h-full rounded-full transition-all"
            :class="toast.type === 'warning' ? 'bg-amber-500' : toast.type === 'error' ? 'bg-red-500' : 'bg-emerald-500'"
            :style="{ animation: `toastCountdown ${toast.duration}ms linear forwards` }"
          />
        </div>
      </div>
    </Transition>

    <div class="max-w-6xl mx-auto px-4 sm:px-6 pt-20 sm:pt-[5.5rem]">

      <!-- Breadcrumb Navigation -->
      <nav class="flex items-center gap-2 text-xs sm:text-sm mb-4" aria-label="Breadcrumb">
        <NuxtLink to="/karir" class="text-slate-500 hover:text-red-600 transition-colors font-medium">
          {{ locale === 'en' ? 'Careers' : 'Karir' }}
        </NuxtLink>
        <span class="text-slate-300">/</span>
        <span class="text-slate-900 font-semibold">{{ locale === 'en' ? 'My Career Profile' : 'Profil Karir Saya' }}</span>
      </nav>

      <!-- Top Header Card (Modern Candidate Dashboard Hub) -->
      <div class="bg-white rounded-2xl border-t-4 border-t-red-600 border-x border-b border-slate-200/90 mb-6 shadow-sm overflow-hidden">
        <!-- Main Info Row -->
        <div class="p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div class="max-w-2xl">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold bg-red-50 text-red-700 tracking-wide mb-2.5 border border-red-200/60">
              <span class="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
              <span>{{ locale === 'en' ? 'PT KENCANA MAJU BERSAMA RECRUITMENT PORTAL' : 'PORTAL REKRUTMEN PT KENCANA MAJU BERSAMA' }}</span>
            </div>
            <h1 class="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2 flex-wrap">
              <span>{{ locale === 'en' ? 'Career Profile Form' : 'Formulir Profil Karir' }}</span>
              <span v-if="applicantName && applicantName !== 'Pelamar'" class="text-slate-400 font-normal text-base hidden sm:inline">
                · {{ applicantName }}
              </span>
            </h1>
            <p class="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
              {{ locale === 'en' ? 'Accurately complete your 7-step career profile. Validated data will be automatically used by the Kencana HR team when you apply for positions.' : 'Lengkapi 7 langkah profil karir Anda secara akurat. Data yang valid akan otomatis digunakan oleh tim HRD Kencana saat Anda melamar lowongan.' }}
            </p>
          </div>

          <!-- Progress Widget & Quick Action Button -->
          <div class="bg-slate-50/90 rounded-2xl border border-slate-200/90 p-4 sm:p-5 min-w-[280px] lg:max-w-xs w-full shadow-xs flex flex-col justify-between gap-3 shrink-0">
            <div>
              <div class="flex items-center justify-between mb-1.5">
                <span class="text-xs font-bold text-slate-800">{{ locale === 'en' ? 'Completeness Status' : 'Status Kelengkapan' }}</span>
                <span class="text-xs font-extrabold text-red-600 font-mono">{{ profile?.completion_pct ?? 0 }}%</span>
              </div>
              <div class="h-2.5 bg-slate-200 rounded-full overflow-hidden p-0.5">
                <div
                  class="h-full bg-gradient-to-r from-red-600 to-red-500 rounded-full transition-all duration-500 shadow-xs"
                  :style="{ width: `${profile?.completion_pct ?? 0}%` }"
                />
              </div>
              <div class="flex items-center justify-between text-[11px] mt-1.5">
                <span class="text-slate-500 font-medium">{{ locale === 'en' ? `${completedSectionsCount} of 7 sections completed` : `${completedSectionsCount} dari 7 bagian terisi` }}</span>
                <span v-if="profile?.is_eligible_to_apply" class="text-emerald-700 font-bold flex items-center gap-1">
                  <Check class="w-3.5 h-3.5 stroke-[2.5]" /> {{ locale === 'en' ? 'Ready to Apply' : 'Siap Melamar' }}
                </span>
                <button
                  v-else
                  type="button"
                  class="font-semibold text-red-600 hover:text-red-700 underline cursor-pointer"
                  @click="isIncompleteModalOpen = true"
                >
                  {{ locale === 'en' ? 'Check Missing' : 'Cek Kekurangan' }}
                </button>
              </div>
            </div>

            <!-- Direct CTA Button inside Header -->
            <NuxtLink
              v-if="profile?.is_eligible_to_apply"
              to="/karir"
              class="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-bold transition-all shadow-sm shadow-red-600/30 flex items-center justify-center gap-2"
            >
              <span>{{ locale === 'en' ? 'Apply for Jobs Now' : 'Lamar Pekerjaan Sekarang' }}</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </NuxtLink>
            <button
              v-else
              type="button"
              @click="isIncompleteModalOpen = true"
              class="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-bold transition-all shadow-sm shadow-red-600/30 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{{ locale === 'en' ? `Complete Profile (${7 - completedSectionsCount} More Sections)` : `Lengkapi Profil (${7 - completedSectionsCount} Bagian Lagi)` }}</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <!-- 7-Step Interactive Quick-Nav Strip -->
        <div class="bg-slate-50/70 border-t border-slate-200/80 px-4 sm:px-6 py-2.5 overflow-x-auto scrollbar-none">
          <div class="flex items-center gap-2 min-w-max">
            <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1 hidden sm:inline">
              {{ locale === 'en' ? 'Steps:' : 'Langkah:' }}
            </span>
            <button
              v-for="sec in sectionList"
              :key="sec.key"
              type="button"
              :class="[
                'px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer border',
                activeSection === sec.key
                  ? 'bg-red-600 text-white border-red-600 shadow-sm shadow-red-600/20 font-bold'
                  : sectionDone(sec.flag)
                    ? 'bg-white text-slate-800 border-slate-200 hover:border-slate-300 hover:bg-slate-100/60'
                    : 'bg-white/60 text-slate-500 border-slate-200 hover:bg-white hover:text-slate-800'
              ]"
              @click="selectSection(sec.key)"
            >
              <span class="font-mono text-[10px]" :class="activeSection === sec.key ? 'text-white/80' : 'text-slate-400'">
                {{ sec.num }}
              </span>
              <span>{{ sec.shortLabel }}</span>
              <Check
                v-if="sectionDone(sec.flag)"
                :class="['w-3.5 h-3.5 stroke-[2.5]', activeSection === sec.key ? 'text-white' : 'text-emerald-600']"
              />
            </button>
          </div>
        </div>
      </div>

      <!-- ✨ AI CV AUTO-FILL HERO BANNER ✨ -->
      <div class="relative overflow-hidden bg-gradient-to-r from-red-700 via-red-600 to-red-500 rounded-2xl p-5 sm:p-6 mb-6 shadow-md text-white">
        <!-- Background Decorative shapes -->
        <div class="absolute -right-8 -top-8 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div class="absolute right-32 -bottom-10 w-36 h-36 bg-red-400/20 rounded-full blur-xl pointer-events-none" />

        <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div class="flex items-start gap-4">
            <div>
              <h2 class="text-base sm:text-lg font-bold text-white tracking-tight">
                {{ locale === 'en' ? 'Upload your CV to auto-fill your profile.' : 'Unggah CV Anda untuk mengisi profil secara otomatis.' }}
              </h2>
              <p class="text-xs sm:text-sm text-red-100/90 mt-1 max-w-2xl leading-relaxed">
                {{ locale === 'en' 
                  ? 'Our system extracts your personal data, education, and work experience directly from your PDF.' 
                  : 'Sistem kami akan mengekstrak data diri, pendidikan, dan pengalaman kerja langsung dari berkas PDF Anda.' }}
              </p>
            </div>
          </div>

          <button
            type="button"
            @click="openCvAutoFillModal"
            class="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-red-600 hover:bg-red-50 active:scale-95 text-xs sm:text-sm font-extrabold transition-all shadow-lg shadow-black/10 shrink-0 cursor-pointer group"
          >
            <UploadCloud class="w-4 h-4 text-red-600 transition-transform group-hover:-translate-y-0.5" />
            <span>{{ locale === 'en' ? 'Upload CV (Auto-Fill)' : 'Unggah CV (Isi Otomatis)' }}</span>
            <ArrowRight class="w-3.5 h-3.5 text-red-500 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>

      <!-- Main Layout: Sidebar & Content -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        <!-- ════════ SIDEBAR NAVIGATION ════════ -->
        <aside class="lg:col-span-4 flex flex-col gap-4 lg:sticky lg:top-20">

          <!-- User Card -->
          <div class="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
            <div class="flex items-center gap-4">
              <!-- Avatar -->
              <div class="relative shrink-0">
                <div
                  class="w-16 h-16 rounded-full overflow-hidden border-2 border-slate-200 bg-slate-100 flex items-center justify-center cursor-pointer group shadow-sm relative"
                  @click="currentPhotoUrl ? (photoPreviewModal = true) : photoInputRef?.click()"
                  :title="locale === 'en' ? 'Click to view / update profile photo' : 'Klik untuk melihat / mengganti foto profil'"
                >
                  <img
                    v-if="currentPhotoUrl"
                    :src="currentPhotoUrl"
                    alt="Foto Profil"
                    class="w-full h-full object-cover transition-transform group-hover:scale-105"
                    @error="photoLoadError = true"
                  />
                  <User v-else class="w-8 h-8 text-slate-400" />

                  <!-- Hover overlay -->
                  <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                    <Camera class="w-4 h-4" />
                  </div>

                  <div v-if="isUploadingPhoto" class="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  </div>
                </div>

                <!-- Camera micro-button -->
                <button
                  type="button"
                  @click.stop="photoInputRef?.click()"
                  class="absolute -bottom-1 -right-1 w-6 h-6 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center shadow-sm border-2 border-white cursor-pointer transition-colors"
                  :title="locale === 'en' ? 'Upload Profile Photo' : 'Unggah Foto Profil'"
                >
                  <Camera class="w-3 h-3" />
                </button>
                <input ref="photoInputRef" type="file" accept="image/jpg,image/jpeg,image/png" class="hidden" @change="onPhotoChange" />
              </div>

              <!-- Name & Email -->
              <div class="min-w-0 flex-1">
                <div class="text-sm font-bold text-slate-900 truncate">{{ user?.name || (locale === 'en' ? 'Applicant' : 'Pelamar') }}</div>
                <div class="text-xs text-slate-500 truncate mt-0.5">{{ user?.email }}</div>
                
                <!-- Micro Action Links -->
                <div class="flex items-center gap-2 mt-2">
                  <button
                    type="button"
                    @click="photoInputRef?.click()"
                    class="text-[11px] font-semibold text-red-600 hover:text-red-700 transition-colors cursor-pointer"
                  >
                    {{ currentPhotoUrl ? (locale === 'en' ? 'Change Photo' : 'Ganti Foto') : (locale === 'en' ? '+ Upload Photo' : '+ Unggah Foto') }}
                  </button>
                  <span v-if="currentPhotoUrl" class="text-slate-300">·</span>
                  <button
                    v-if="currentPhotoUrl"
                    type="button"
                    @click="onDeletePhoto"
                    class="text-[11px] font-semibold text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                  >
                    {{ locale === 'en' ? 'Delete' : 'Hapus' }}
                  </button>
                </div>
              </div>
            </div>

            <!-- Open To Work Switch -->
            <div class="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
              <div>
                <div class="text-xs font-semibold text-slate-800">{{ locale === 'en' ? 'Availability Status' : 'Status Ketersediaan' }}</div>
                <div class="text-[11px] text-slate-500">{{ locale === 'en' ? 'Ready to join KMB' : 'Siap bergabung dengan KMB' }}</div>
              </div>
              <button
                type="button"
                role="switch"
                :aria-checked="profile?.is_open_to_work"
                :class="[
                  'w-10 h-5 rounded-full relative transition-colors cursor-pointer shrink-0',
                  profile?.is_open_to_work ? 'bg-emerald-600' : 'bg-slate-200'
                ]"
                @click="toggleOpenToWork"
              >
                <span
                  :class="[
                    'absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform',
                    profile?.is_open_to_work ? 'left-[1.375rem]' : 'left-0.5'
                  ]"
                />
              </button>
            </div>
          </div>

          <!-- Section Navigation Menu -->
          <div class="bg-white rounded-2xl border border-slate-200/80 p-2 sm:p-2.5 shadow-sm">
            <div
              class="px-3 pt-2 pb-1.5 flex items-center justify-between cursor-pointer lg:cursor-default select-none"
              @click="isMobileSectionMenuOpen = !isMobileSectionMenuOpen"
            >
              <div class="flex items-center gap-2">
                <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  {{ locale === 'en' ? 'Form Sections' : 'Daftar Bagian Formulir' }}
                </span>
                <span class="lg:hidden text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full border border-red-200/60 font-mono">
                  {{ locale === 'en' ? 'Step' : 'Langkah' }} {{ currentIndex + 1 }}/7
                </span>
              </div>
              <button
                type="button"
                class="lg:hidden text-[11px] font-bold text-slate-500 hover:text-red-600 flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span>{{ isMobileSectionMenuOpen ? (locale === 'en' ? 'Hide' : 'Sembunyikan') : (locale === 'en' ? 'Open Menu' : 'Buka Menu') }}</span>
                <ChevronDown class="w-3.5 h-3.5 transition-transform duration-200" :class="{ 'rotate-180': isMobileSectionMenuOpen }" />
              </button>
            </div>

            <nav
              :class="[
                'space-y-1 mt-1 transition-all',
                isMobileSectionMenuOpen ? 'block' : 'hidden lg:block'
              ]"
            >
              <button
                v-for="sec in sectionList"
                :key="sec.key"
                type="button"
                :class="[
                  'w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left transition-all text-xs font-semibold group cursor-pointer',
                  activeSection === sec.key
                    ? 'bg-red-50 text-red-900 border-l-3 border-red-600 font-bold pl-2.5'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                ]"
                @click="selectSection(sec.key)"
              >
                <div class="flex items-center gap-2.5 min-w-0">
                  <span
                    :class="[
                      'font-mono text-[11px] px-1.5 py-0.5 rounded',
                      activeSection === sec.key ? 'bg-red-100/70 text-red-700 font-bold' : 'text-slate-400'
                    ]"
                  >
                    {{ sec.num }}
                  </span>
                  <span class="truncate">{{ sec.label }}</span>
                </div>

                <!-- Completion Status Dot / Checkmark -->
                <div class="shrink-0 flex items-center">
                  <span
                    v-if="sectionDone(sec.flag)"
                    class="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200/80"
                    :title="locale === 'en' ? 'This section is completed' : 'Bagian ini sudah terisi lengkap'"
                  >
                    <Check class="w-3.5 h-3.5 stroke-[2.5]" />
                  </span>
                  <span
                    v-else
                    class="w-5 h-5 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200/80"
                    :title="locale === 'en' ? 'This section is incomplete' : 'Bagian ini belum lengkap'"
                  >
                    <AlertCircle class="w-3.5 h-3.5 stroke-[2.2]" />
                  </span>
                </div>
              </button>
            </nav>
          </div>

          <!-- Quick Job Vacancies CTA Card (Desktop View Only: Visible on large screens in sidebar) -->
          <div class="hidden lg:block bg-slate-900 text-white rounded-2xl p-5 shadow-sm">
            <h4 class="text-sm font-bold tracking-tight">{{ locale === 'en' ? 'Explore Career Openings' : 'Cari Peluang Karir' }}</h4>
            <p class="text-xs text-slate-300 mt-1 leading-relaxed">
              {{ locale === 'en' ? 'Browse active job openings and apply directly once your profile is ready.' : 'Lihat posisi yang sedang dibuka dan lamar secara langsung begitu profil Anda siap.' }}
            </p>
            <div class="mt-4">
              <button
                v-if="!profile?.is_eligible_to_apply"
                type="button"
                @click="isIncompleteModalOpen = true"
                class="w-full text-center py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                {{ locale === 'en' ? 'View Job Openings' : 'Lihat Lowongan Pekerjaan' }}
              </button>
              <NuxtLink
                v-else
                to="/karir"
                class="block w-full text-center py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors"
              >
                {{ locale === 'en' ? 'View Job Openings' : 'Lihat Lowongan Pekerjaan' }}
              </NuxtLink>
            </div>
          </div>
        </aside>

        <!-- ════════ MAIN CONTENT AREA ════════ -->
        <main id="form-section-content" class="lg:col-span-8 min-w-0">

          <!-- Loading State -->
          <div v-if="isLoading" class="bg-white rounded-2xl p-16 text-center border border-slate-200/80 shadow-sm">
            <div class="w-8 h-8 border-3 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <div class="text-xs font-semibold text-slate-500">{{ locale === 'en' ? 'Loading career profile data...' : 'Memuat data profil karir...' }}</div>
          </div>

          <template v-else>

            <!-- ══════ SECTION 1: DATA DIRI ══════ -->
            <div v-show="activeSection === 'personal'" class="space-y-5">
              <div class="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-7">
                <!-- Section Header -->
                <div class="border-b border-slate-100 pb-4 mb-6">
                  <div class="flex items-center justify-between mb-1">
                    <span class="text-[11px] font-bold text-red-600 uppercase tracking-wider">{{ locale === 'en' ? 'Step 01 / 07' : 'Langkah 01 / 07' }}</span>
                    <span
                      v-if="sectionDone('personal_done')"
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md"
                    >
                      <Check class="w-3 h-3 stroke-[2.5]" /> {{ locale === 'en' ? 'Complete' : 'Terisi Lengkap' }}
                    </span>
                    <span
                      v-else
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-md"
                    >
                      <AlertCircle class="w-3 h-3 stroke-[2]" /> {{ locale === 'en' ? 'Incomplete' : 'Belum Lengkap' }}
                    </span>
                  </div>
                  <h2 class="text-lg font-bold text-slate-900">{{ locale === 'en' ? 'Personal Data & Identity' : 'Data Diri & Identitas' }}</h2>
                  <p class="text-xs text-slate-500 mt-0.5">{{ locale === 'en' ? 'Basic identification info according to valid official National ID (KTP).' : 'Informasi identitas dasar sesuai KTP resmi yang masih berlaku.' }}</p>
                </div>

                <!-- Upload Foto Profil (Ultra Clean & Modern) -->
                <div class="mb-5">
                  <div class="flex items-center justify-between mb-1.5 flex-wrap gap-1.5">
                    <label class="form-label mb-0">
                      {{ locale === 'en' ? 'Profile Photo' : 'Foto Profil' }} <span class="text-red-500">*</span>
                    </label>
                    <span class="inline-flex items-center text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 px-2.5 py-0.5 rounded-md">
                      {{ locale === 'en' ? 'Format: JPG, JPEG, PNG (Max 500 KB)' : 'Ekstensi: JPG, JPEG, PNG (Maksimal 500 KB)' }}
                    </span>
                  </div>

                  <div class="flex items-center gap-3 p-1.5 sm:p-2 bg-white border border-slate-200 hover:border-slate-300 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-500/10 rounded-xl transition-all shadow-xs group">
                    <!-- Action Button (Red KMB Theme) -->
                    <button
                      type="button"
                      :disabled="isUploadingPhoto"
                      @click="photoInputRef?.click()"
                      class="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 active:scale-98 text-white text-xs font-bold rounded-lg transition-all shadow-xs cursor-pointer shrink-0 disabled:opacity-50"
                    >
                      <div v-if="isUploadingPhoto" class="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <Upload v-else class="w-3.5 h-3.5" />
                      <span>{{ isUploadingPhoto ? (locale === 'en' ? 'Uploading...' : 'Mengunggah...') : currentPhotoUrl ? (locale === 'en' ? 'Change File' : 'Ganti File') : (locale === 'en' ? 'Choose File' : 'Pilih File') }}</span>
                    </button>

                    <!-- File Info & Status -->
                    <div class="flex-1 min-w-0 flex items-center justify-between gap-3 pr-1">
                      <!-- When Photo Exists -->
                      <div v-if="currentPhotoUrl" class="flex items-center gap-2.5 min-w-0">
                        <div
                          class="w-8 h-8 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0 cursor-pointer shadow-xs hover:ring-2 hover:ring-red-500/30 transition-all"
                          @click="photoPreviewModal = true"
                          :title="locale === 'en' ? 'Click to view original photo' : 'Klik untuk melihat foto original'"
                        >
                          <img :src="currentPhotoUrl" :alt="locale === 'en' ? 'Photo Thumbnail' : 'Thumbnail Foto'" class="w-full h-full object-cover" />
                        </div>
                        <div class="min-w-0">
                          <div class="text-xs font-bold text-slate-800 truncate">{{ locale === 'en' ? 'Active profile photo' : 'Foto profil aktif' }}</div>
                          <div class="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                            <Check class="w-3 h-3 stroke-[2.5]" /> {{ locale === 'en' ? 'Document uploaded' : 'Dokumen terunggah' }}
                          </div>
                        </div>
                      </div>

                      <!-- When Uploading -->
                      <div v-else-if="isUploadingPhoto" class="flex items-center gap-2 text-xs font-semibold text-red-600">
                        <div class="w-3.5 h-3.5 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
                        <span>{{ locale === 'en' ? 'Uploading profile photo...' : 'Sedang mengunggah foto profil...' }}</span>
                      </div>

                      <!-- When Empty -->
                      <div v-else class="text-xs sm:text-sm text-slate-400 select-none">
                        {{ locale === 'en' ? 'No file selected yet' : 'Belum ada file dipilih' }}
                      </div>

                      <!-- Actions when Photo Exists -->
                      <div v-if="currentPhotoUrl" class="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          @click="photoPreviewModal = true"
                          class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 hover:text-red-600 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 transition-all cursor-pointer shadow-2xs"
                          :title="locale === 'en' ? 'View original profile photo' : 'Lihat foto profil original'"
                        >
                          <Eye class="w-3.5 h-3.5 text-slate-500" />
                          <span>{{ locale === 'en' ? 'View Photo' : 'Lihat Foto' }}</span>
                        </button>
                        <button
                          type="button"
                          @click="onDeletePhoto"
                          class="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          :title="locale === 'en' ? 'Delete profile photo' : 'Hapus foto profil'"
                        >
                          <Trash2 class="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <!-- Nama Lengkap -->
                  <div class="col-span-1 md:col-span-2">
                    <label class="form-label">{{ locale === 'en' ? 'Full Name' : 'Nama Lengkap' }} <span class="text-red-500">*</span></label>
                    <input v-model="personalForm.full_name" type="text" class="form-input" :placeholder="locale === 'en' ? 'As stated on ID Card' : 'Sesuai KTP'" />
                  </div>

                  <!-- Email (Read-only) -->
                  <div>
                    <label class="form-label">{{ locale === 'en' ? 'Registered Email' : 'Email Terdaftar' }} <span class="text-red-500">*</span></label>
                    <input :value="user?.email" type="email" class="form-input bg-slate-50 text-slate-400 cursor-not-allowed" disabled readonly />
                    <div class="text-[10px] text-slate-400 mt-1">{{ locale === 'en' ? 'Login account email (cannot be changed)' : 'Email akun login (tidak dapat diubah)' }}</div>
                  </div>

                  <!-- No HP / WhatsApp -->
                  <div>
                    <label class="form-label">{{ locale === 'en' ? 'Phone / WhatsApp No.' : 'No. HP / WhatsApp' }} <span class="text-red-500">*</span></label>
                    <input v-model="personalForm.phone" type="tel" class="form-input" :placeholder="locale === 'en' ? 'e.g. 081234567890' : 'Contoh: 081234567890'" />
                  </div>

                  <!-- NIK -->
                  <div>
                    <label class="form-label">{{ locale === 'en' ? 'National ID Number (NIK)' : 'NIK (Nomor Induk Kependudukan)' }} <span class="text-red-500">*</span></label>
                    <input v-model="personalForm.nik" type="text" class="form-input font-mono" :placeholder="locale === 'en' ? '16 numeric digits' : '16 digit angka'" maxlength="16" />
                  </div>

                  <!-- Tempat Lahir -->
                  <div>
                    <label class="form-label">{{ locale === 'en' ? 'Place of Birth' : 'Tempat Lahir' }} <span class="text-red-500">*</span></label>
                    <input v-model="personalForm.birth_place" type="text" class="form-input" :placeholder="locale === 'en' ? 'City / Regency of birth' : 'Kota / Kabupaten tempat lahir'" />
                  </div>

                  <!-- Tanggal Lahir -->
                  <div>
                    <label class="form-label">{{ locale === 'en' ? 'Date of Birth' : 'Tanggal Lahir' }} <span class="text-red-500">*</span></label>
                    <input v-model="personalForm.birth_date" type="date" class="form-input" />
                  </div>

                  <!-- Jenis Kelamin (Segmented Control) -->
                  <div>
                    <label class="form-label">{{ locale === 'en' ? 'Gender' : 'Jenis Kelamin' }} <span class="text-red-500">*</span></label>
                    <div class="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200/80 w-full mt-0.5">
                      <button
                        type="button"
                        :class="[
                          'flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer text-center',
                          personalForm.gender === 'male' ? 'bg-red-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                        ]"
                        @click="personalForm.gender = 'male'"
                      >
                        {{ locale === 'en' ? 'Male' : 'Laki-laki' }}
                      </button>
                      <button
                        type="button"
                        :class="[
                          'flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer text-center',
                          personalForm.gender === 'female' ? 'bg-red-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                        ]"
                        @click="personalForm.gender = 'female'"
                      >
                        {{ locale === 'en' ? 'Female' : 'Perempuan' }}
                      </button>
                    </div>
                  </div>

                  <!-- Agama -->
                  <div>
                    <label class="form-label">{{ locale === 'en' ? 'Religion' : 'Agama' }} <span class="text-red-500">*</span></label>
                    <select v-model="personalForm.religion" class="form-input">
                      <option value="" disabled selected hidden>{{ locale === 'en' ? 'Select Religion' : 'Pilih Agama' }}</option>
                      <option v-for="r in ['Islam','Kristen','Katolik','Hindu','Buddha','Konghucu']" :key="r" :value="r">
                        {{ locale === 'en' ? (r === 'Kristen' ? 'Christianity' : r === 'Katolik' ? 'Catholicism' : r === 'Konghucu' ? 'Confucianism' : r === 'Buddha' ? 'Buddhism' : r === 'Hindu' ? 'Hinduism' : r) : r }}
                      </option>
                    </select>
                  </div>

                  <!-- Status Pernikahan -->
                  <div>
                    <label class="form-label">{{ locale === 'en' ? 'Marital Status' : 'Status Pernikahan' }} <span class="text-red-500">*</span></label>
                    <select v-model="personalForm.marital_status" class="form-input">
                      <option value="" disabled selected hidden>{{ locale === 'en' ? 'Select Marital Status' : 'Pilih Status Pernikahan' }}</option>
                      <option v-for="m in ['Belum Menikah','Menikah','Cerai Hidup','Cerai Mati']" :key="m" :value="m">
                        {{ locale === 'en' ? (m === 'Belum Menikah' ? 'Single' : m === 'Menikah' ? 'Married' : m === 'Cerai Hidup' ? 'Divorced' : 'Widowed') : m }}
                      </option>
                    </select>
                  </div>

                  <!-- Golongan Darah -->
                  <div>
                    <label class="form-label">{{ locale === 'en' ? 'Blood Type' : 'Golongan Darah' }}</label>
                    <select v-model="personalForm.blood_type" class="form-input">
                      <option value="" disabled selected hidden>{{ locale === 'en' ? 'Select Blood Type' : 'Pilih Golongan Darah' }}</option>
                      <option v-for="b in ['A+','A-','B+','B-','AB+','AB-','O+','O-']" :key="b">{{ b }}</option>
                    </select>
                  </div>

                  <!-- Tinggi Badan -->
                  <div>
                    <label class="form-label">{{ locale === 'en' ? 'Height (cm)' : 'Tinggi Badan (cm)' }} <span class="text-red-500">*</span></label>
                    <input v-model.number="personalForm.height_cm" type="number" class="form-input" :placeholder="locale === 'en' ? 'e.g. 170' : 'Contoh: 170'" />
                  </div>

                  <!-- Berat Badan -->
                  <div>
                    <label class="form-label">{{ locale === 'en' ? 'Weight (kg)' : 'Berat Badan (kg)' }} <span class="text-red-500">*</span></label>
                    <input v-model.number="personalForm.weight_kg" type="number" class="form-input" :placeholder="locale === 'en' ? 'e.g. 65' : 'Contoh: 65'" />
                  </div>

                  <!-- Alamat Domisili -->
                  <div class="col-span-1 md:col-span-2">
                    <label class="form-label">{{ locale === 'en' ? 'Current Residential Address' : 'Alamat Domisili Lengkap' }} <span class="text-red-500">*</span></label>
                    <textarea v-model="personalForm.address" class="form-input" rows="2" :placeholder="locale === 'en' ? 'Street name, house number, neighborhood, subdistrict' : 'Nama jalan, nomor rumah, RT/RW, kelurahan/kecamatan saat ini'" />
                  </div>

                  <!-- Kota / Kabupaten -->
                  <div>
                    <label class="form-label">{{ locale === 'en' ? 'City / Regency' : 'Kota / Kabupaten' }} <span class="text-red-500">*</span></label>
                    <input v-model="personalForm.city" type="text" class="form-input" :placeholder="locale === 'en' ? 'e.g. Surabaya' : 'Contoh: Surabaya'" />
                  </div>

                  <!-- Provinsi -->
                  <div>
                    <label class="form-label">{{ locale === 'en' ? 'Province' : 'Provinsi' }} <span class="text-red-500">*</span></label>
                    <select v-model="personalForm.province" class="form-input">
                      <option value="" disabled selected hidden>{{ locale === 'en' ? 'Select Province' : 'Pilih Provinsi' }}</option>
                      <option v-for="p in provinces" :key="p">{{ p }}</option>
                    </select>
                  </div>

                  <!-- Kode Pos -->
                  <div>
                    <label class="form-label">{{ locale === 'en' ? 'Postal Code' : 'Kode Pos' }}</label>
                    <input v-model="personalForm.postal_code" type="text" class="form-input font-mono" :placeholder="locale === 'en' ? 'e.g. 60111' : 'Contoh: 60111'" maxlength="10" />
                  </div>

                  <!-- SIM yang Berlaku -->
                  <div class="col-span-1 md:col-span-2">
                    <label class="form-label">{{ locale === 'en' ? 'Driver\'s License (SIM) Held' : 'Surat Izin Mengemudi (SIM) yang Dimiliki' }}</label>
                    <div class="flex flex-wrap gap-2 mt-1">
                      <button
                        type="button"
                        v-for="s in ['SIM C','SIM A','SIM B1','SIM B2']"
                        :key="s"
                        :class="[
                          'px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-all flex items-center gap-1.5 cursor-pointer',
                          (personalForm.sim_types ?? []).includes(s)
                            ? 'bg-red-50 text-red-700 border-red-300 font-semibold'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        ]"
                        @click="toggleSim(s)"
                      >
                        <Check v-if="(personalForm.sim_types ?? []).includes(s)" class="w-3.5 h-3.5 text-red-600" />
                        <span>{{ s }}</span>
                      </button>
                    </div>
                  </div>

                  <!-- Deskripsi Diri -->
                  <div class="col-span-1 md:col-span-2">
                    <div class="flex items-center justify-between mb-1">
                      <label class="form-label mb-0">{{ locale === 'en' ? 'Brief Self Description' : 'Deskripsi Diri Singkat' }} <span class="text-red-500">*</span></label>
                      <span class="text-[11px] text-slate-400 font-mono">
                        {{ personalForm.description?.length || 0 }} / 500
                      </span>
                    </div>
                    <textarea
                      v-model="personalForm.description"
                      class="form-input"
                      rows="3"
                      maxlength="500"
                      :placeholder="locale === 'en' ? 'Briefly describe your professional background, career interests, and key strengths...' : 'Ceritakan latar belakang profesional, minat karir, serta keunggulan diri Anda secara ringkas...'"
                    />
                  </div>

                  <!-- Username Sosial Media -->
                  <div class="col-span-1 md:col-span-2 pt-2">
                    <div class="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                      {{ locale === 'en' ? 'Social Media Accounts' : 'Akun Sosial Media' }} <span class="text-slate-400 font-normal normal-case">{{ locale === 'en' ? '(Optional)' : '(Opsional)' }}</span>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <!-- Instagram -->
                      <div class="flex items-center rounded-xl border border-slate-200 overflow-hidden bg-white focus-within:border-red-500 focus-within:ring-1 focus-within:ring-red-500">
                        <span class="px-3 py-2 text-xs font-semibold text-slate-500 bg-slate-50 border-r border-slate-200 shrink-0">Instagram</span>
                        <input
                          v-if="personalForm.social_media"
                          v-model="personalForm.social_media.instagram"
                          type="text"
                          class="flex-1 px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 outline-none"
                          placeholder="@username"
                        />
                      </div>

                      <!-- LinkedIn -->
                      <div class="flex items-center rounded-xl border border-slate-200 overflow-hidden bg-white focus-within:border-red-500 focus-within:ring-1 focus-within:ring-red-500">
                        <span class="px-3 py-2 text-xs font-semibold text-slate-500 bg-slate-50 border-r border-slate-200 shrink-0">LinkedIn</span>
                        <input
                          v-if="personalForm.social_media"
                          v-model="personalForm.social_media.linkedin"
                          type="text"
                          class="flex-1 px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 outline-none"
                          placeholder="linkedin.com/in/username"
                        />
                      </div>

                      <!-- Facebook -->
                      <div class="flex items-center rounded-xl border border-slate-200 overflow-hidden bg-white focus-within:border-red-500 focus-within:ring-1 focus-within:ring-red-500">
                        <span class="px-3 py-2 text-xs font-semibold text-slate-500 bg-slate-50 border-r border-slate-200 shrink-0">Facebook</span>
                        <input
                          v-if="personalForm.social_media"
                          v-model="personalForm.social_media.facebook"
                          type="text"
                          class="flex-1 px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 outline-none"
                          placeholder="facebook.com/username"
                        />
                      </div>

                      <!-- TikTok -->
                      <div class="flex items-center rounded-xl border border-slate-200 overflow-hidden bg-white focus-within:border-red-500 focus-within:ring-1 focus-within:ring-red-500">
                        <span class="px-3 py-2 text-xs font-semibold text-slate-500 bg-slate-50 border-r border-slate-200 shrink-0">TikTok</span>
                        <input
                          v-if="personalForm.social_media"
                          v-model="personalForm.social_media.tiktok"
                          type="text"
                          class="flex-1 px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 outline-none"
                          placeholder="@username"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Step Footer Actions -->
                <div class="flex items-center justify-between mt-8 pt-5 border-t border-slate-100">
                  <div />
                  <button
                    type="button"
                    class="btn-primary inline-flex items-center gap-2"
                    :disabled="isSaving"
                    @click="onSavePersonal(true)"
                  >
                    <span>{{ isSaving ? (locale === 'en' ? 'Saving...' : 'Menyimpan...') : (locale === 'en' ? 'Save & Continue' : 'Simpan & Lanjutkan') }}</span>
                    <ArrowRight class="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <!-- ══════ SECTION 2: PENDIDIKAN ══════ -->
            <div v-show="activeSection === 'education'" class="space-y-5">
              <div class="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-7">
                <!-- Header -->
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4 mb-6">
                  <div>
                    <div class="flex items-center gap-2 mb-1">
                      <span class="text-[11px] font-bold text-red-600 uppercase tracking-wider">{{ locale === 'en' ? 'Step 02 / 07' : 'Langkah 02 / 07' }}</span>
                      <span
                        v-if="sectionDone('education_done')"
                        class="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md"
                      >
                        <Check class="w-3 h-3 stroke-[2.5]" /> {{ locale === 'en' ? 'Complete' : 'Terisi Lengkap' }}
                      </span>
                      <span
                        v-else
                        class="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-md"
                      >
                        <AlertCircle class="w-3 h-3 stroke-[2]" /> {{ locale === 'en' ? 'Incomplete' : 'Belum Lengkap' }}
                      </span>
                    </div>
                    <h2 class="text-lg font-bold text-slate-900">{{ locale === 'en' ? 'Education History' : 'Riwayat Pendidikan' }}</h2>
                    <p class="text-xs text-slate-500 mt-0.5">{{ locale === 'en' ? 'List your formal education history starting from the highest degree completed.' : 'Cantumkan riwayat pendidikan formal dimulai dari jenjang pendidikan terakhir.' }}</p>
                  </div>

                  <button
                    type="button"
                    class="btn-primary inline-flex items-center gap-1.5 self-start sm:self-center"
                    @click="openEduModal()"
                  >
                    <Plus class="w-4 h-4" />
                    <span>{{ locale === 'en' ? 'Add Education' : 'Tambah Pendidikan' }}</span>
                  </button>
                </div>

                <!-- Info Guide Banner -->
                <div class="bg-amber-50/70 border border-amber-200/70 rounded-xl p-3.5 mb-5 flex items-start gap-2.5">
                  <Info class="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div class="text-xs text-amber-900 leading-relaxed">
                    {{ locale === 'en' ? 'Please provide at least 1 formal education history (highest degree) to complete your application requirements.' : 'Mohon masukkan minimal 1 riwayat pendidikan formal (terakhir) untuk memenuhi persyaratan berkas lamaran.' }}
                  </div>
                </div>

                <!-- List of educations -->
                <div v-if="!profile?.educations?.length" class="text-center py-10 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                  <GraduationCap class="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <div class="text-xs font-bold text-slate-800">{{ locale === 'en' ? 'No education history recorded yet' : 'Belum ada riwayat pendidikan' }}</div>
                  <div class="text-[11px] text-slate-400 mt-1">{{ locale === 'en' ? 'List at least your highest formal education using the button above.' : 'Cantumkan minimal 1 riwayat pendidikan formal terakhir Anda melalui tombol di atas.' }}</div>
                </div>

                <div v-else class="space-y-3">
                  <div
                    v-for="edu in profile.educations"
                    :key="edu.id"
                    class="p-4 sm:p-5 rounded-2xl border border-slate-200/90 bg-white hover:border-red-300 hover:shadow-xs transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                  >
                    <div class="min-w-0">
                      <div class="flex items-center gap-2.5 flex-wrap">
                        <span class="px-2.5 py-1 rounded-lg text-xs font-black bg-red-50 text-red-700 border border-red-200/80 font-mono tracking-wide">
                          {{ edu.level?.toUpperCase() }}
                        </span>
                        <span class="text-sm sm:text-base font-bold text-slate-900 group-hover:text-red-700 transition-colors">
                          {{ edu.institution_name }}
                        </span>
                      </div>
                      <div class="text-xs text-slate-600 mt-1 font-medium">{{ edu.major || (locale === 'en' ? 'All Majors' : 'Semua Jurusan') }}</div>
                      <div class="flex items-center gap-2 text-[11px] text-slate-500 mt-2 flex-wrap">
                        <span class="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                          {{ edu.start_year }} – {{ edu.is_current ? (locale === 'en' ? 'Currently Studying' : 'Masih Belajar') : (edu.end_year || '-') }}
                        </span>
                        <span v-if="edu.gpa" class="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                          {{ locale === 'en' ? 'Grade / GPA:' : 'Nilai / IPK:' }} <strong class="text-red-600">{{ edu.gpa }}</strong> / {{ edu.gpa_max || '4.00' }}
                        </span>
                      </div>
                    </div>

                    <div class="flex items-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                      <button
                        type="button"
                        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-red-300 hover:bg-red-50/40 text-slate-700 hover:text-red-700 text-xs font-semibold transition-colors cursor-pointer"
                        :title="locale === 'en' ? 'Edit Entry' : 'Edit Data'"
                        @click="openEduModal(edu)"
                      >
                        <Pencil class="w-3.5 h-3.5 text-slate-500" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 bg-red-50/60 hover:bg-red-100 text-red-600 text-xs font-semibold transition-colors cursor-pointer"
                        :title="locale === 'en' ? 'Delete Entry' : 'Hapus Data'"
                        @click="onDeleteEducation(edu.id)"
                      >
                        <Trash2 class="w-3.5 h-3.5" />
                        <span>{{ locale === 'en' ? 'Delete' : 'Hapus' }}</span>
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Footer Actions -->
                <div class="flex items-center justify-between mt-8 pt-5 border-t border-slate-100">
                  <button
                    type="button"
                    class="btn-secondary inline-flex items-center gap-1.5"
                    @click="goToPrevSection"
                  >
                    <ChevronLeft class="w-4 h-4" />
                    <span>{{ locale === 'en' ? 'Previous' : 'Sebelumnya' }}</span>
                  </button>
                  <button
                    type="button"
                    class="btn-primary inline-flex items-center gap-2"
                    @click="goToNextSection"
                  >
                    <span>{{ locale === 'en' ? 'Proceed to Experience' : 'Lanjut ke Pengalaman' }}</span>
                    <ArrowRight class="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <!-- ══════ SECTION 3: PENGALAMAN ══════ -->
            <div v-show="activeSection === 'experience'" class="space-y-5">
              <div class="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-7">
                <!-- Header -->
                <div class="border-b border-slate-100 pb-4 mb-6">
                  <div class="flex items-center justify-between mb-1">
                    <span class="text-[11px] font-bold text-red-600 uppercase tracking-wider">{{ locale === 'en' ? 'Step 03 / 07' : 'Langkah 03 / 07' }}</span>
                    <span
                      v-if="sectionDone('experience_done')"
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md"
                    >
                      <Check class="w-3 h-3 stroke-[2.5]" /> {{ locale === 'en' ? 'Complete' : 'Terisi Lengkap' }}
                    </span>
                    <span
                      v-else
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-md"
                    >
                      <AlertCircle class="w-3 h-3 stroke-[2]" /> {{ locale === 'en' ? 'Incomplete' : 'Belum Lengkap' }}
                    </span>
                  </div>
                  <h2 class="text-lg font-bold text-slate-900">{{ locale === 'en' ? 'Work & Organization Experience' : 'Pengalaman Kerja & Organisasi' }}</h2>
                  <p class="text-xs text-slate-500 mt-0.5">{{ locale === 'en' ? 'List your professional work history or organizational experience.' : 'Cantumkan riwayat pengalaman kerja profesional atau pengalaman berorganisasi.' }}</p>
                </div>

                <!-- Fresh Graduate Switch Card -->
                <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-4 mb-6">
                  <div>
                    <div class="text-xs font-bold text-slate-800">{{ locale === 'en' ? 'Fresh Graduate Status' : 'Status Fresh Graduate' }}</div>
                    <div class="text-[11px] text-slate-500 mt-0.5">
                      {{ locale === 'en' ? 'Enable this option if you are a recent graduate without formal work experience.' : 'Aktifkan opsi ini jika Anda lulusan baru dan belum memiliki pengalaman kerja formal.' }}
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    :aria-checked="profile?.is_fresh_graduate"
                    :class="[
                      'w-11 h-6 rounded-full relative transition-colors cursor-pointer shrink-0',
                      profile?.is_fresh_graduate ? 'bg-red-600' : 'bg-slate-300'
                    ]"
                    @click="onToggleFreshGraduate"
                  >
                    <span
                      :class="[
                        'absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform',
                        profile?.is_fresh_graduate ? 'left-[1.375rem]' : 'left-0.5'
                      ]"
                    />
                  </button>
                </div>

                <!-- Fresh Graduate Notice -->
                <div v-if="profile?.is_fresh_graduate" class="bg-emerald-50/70 border border-emerald-200/70 rounded-xl p-3.5 mb-6 flex items-start gap-2.5">
                  <Check class="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div class="text-xs text-emerald-900 leading-relaxed">
                    {{ locale === 'en' ? 'Fresh Graduate status active. You are not required to provide formal work history to apply at KMB. However, you can still add internships or organizational experience below.' : 'Status Fresh Graduate aktif. Anda tidak diwajibkan mengisi riwayat pekerjaan formal untuk melamar di KMB. Namun, Anda tetap dapat menambahkan pengalaman magang atau organisasi di bawah ini.' }}
                  </div>
                </div>

                <!-- Subsection 1: Pengalaman Kerja -->
                <div class="mb-8">
                  <div class="flex items-center justify-between mb-3">
                    <div>
                      <h3 class="text-sm font-bold text-slate-900">{{ locale === 'en' ? 'Work Experience' : 'Pengalaman Kerja' }}</h3>
                      <p class="text-[11px] text-slate-400">{{ locale === 'en' ? 'Permanent, contract, internship, or part-time work' : 'Pekerjaan tetap, kontrak, magang, atau paruh waktu' }}</p>
                    </div>
                    <button
                      type="button"
                      class="btn-primary text-xs inline-flex items-center gap-1.5"
                      @click="openExpModal('work')"
                    >
                      <Plus class="w-3.5 h-3.5" />
                      <span>{{ locale === 'en' ? 'Add Work Experience' : 'Tambah Pengalaman Kerja' }}</span>
                    </button>
                  </div>

                  <div v-if="!profile?.experiences?.filter(e => e.type === 'work' && !e.is_fresh_graduate).length" class="text-center py-8 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                    <Briefcase class="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <div class="text-xs font-bold text-slate-700">{{ locale === 'en' ? 'No work experience records yet' : 'Belum ada data pengalaman kerja' }}</div>
                    <div class="text-[11px] text-slate-400 mt-1">{{ locale === 'en' ? 'Fresh graduates can leave this empty if they have no formal work experience.' : 'Fresh graduate dapat mengosongkan jika belum memiliki pengalaman kerja formal.' }}</div>
                  </div>

                  <div v-else class="space-y-3">
                    <div
                      v-for="exp in profile.experiences.filter(e => e.type === 'work' && !e.is_fresh_graduate)"
                      :key="exp.id"
                      class="p-4 sm:p-5 rounded-2xl border border-slate-200/90 bg-white hover:border-red-300 hover:shadow-xs transition-all flex flex-col sm:flex-row sm:items-start justify-between gap-4 group"
                    >
                      <div class="min-w-0">
                        <div class="flex items-center gap-2 flex-wrap">
                          <span class="text-sm sm:text-base font-bold text-slate-900 group-hover:text-red-700 transition-colors">{{ exp.position }}</span>
                          <span v-if="exp.is_current" class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">{{ locale === 'en' ? 'Still Active' : 'Masih Aktif' }}</span>
                          <span v-if="exp.employment_type" class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-700">{{ exp.employment_type }}</span>
                        </div>
                        <div class="text-xs text-slate-600 mt-1 font-medium">{{ exp.company_name }} · {{ exp.industry || (locale === 'en' ? 'General Industry' : 'Industri Umum') }}</div>
                        <div class="text-[11px] text-slate-400 mt-1.5">
                          {{ exp.start_date?.slice(0, 10) }} {{ locale === 'en' ? 'to' : 's/d' }} {{ exp.is_current ? (locale === 'en' ? 'Present' : 'Sekarang') : (exp.end_date?.slice(0, 10) || '-') }}
                        </div>
                      </div>

                      <div class="flex items-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        <button
                          type="button"
                          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-red-300 hover:bg-red-50/40 text-slate-700 hover:text-red-700 text-xs font-semibold transition-colors cursor-pointer"
                          :title="locale === 'en' ? 'Edit Entry' : 'Edit Data'"
                          @click="openExpModal('work', exp)"
                        >
                          <Pencil class="w-3.5 h-3.5 text-slate-500" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 bg-red-50/60 hover:bg-red-100 text-red-600 text-xs font-semibold transition-colors cursor-pointer"
                          :title="locale === 'en' ? 'Delete Entry' : 'Hapus Data'"
                          @click="onDeleteExperience(exp.id)"
                        >
                          <Trash2 class="w-3.5 h-3.5" />
                          <span>{{ locale === 'en' ? 'Delete' : 'Hapus' }}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Subsection 2: Pengalaman Organisasi -->
                <div>
                  <div class="flex items-center justify-between mb-3">
                    <div>
                      <h3 class="text-sm font-bold text-slate-900">{{ locale === 'en' ? 'Organizational Experience' : 'Pengalaman Organisasi' }}</h3>
                      <p class="text-[11px] text-slate-400">{{ locale === 'en' ? 'Campus organizations, communities, or committees' : 'Organisasi kampus, komunitas, atau kepanitiaan' }}</p>
                    </div>
                    <button
                      type="button"
                      class="btn-primary text-xs inline-flex items-center gap-1.5"
                      @click="openExpModal('organization')"
                    >
                      <Plus class="w-3.5 h-3.5" />
                      <span>{{ locale === 'en' ? 'Add Organizational Experience' : 'Tambah Pengalaman Organisasi' }}</span>
                    </button>
                  </div>

                  <div v-if="!profile?.experiences?.filter(e => e.type === 'organization').length" class="text-center py-8 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                    <Users class="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <div class="text-xs font-bold text-slate-700">{{ locale === 'en' ? 'No organizational experience records yet' : 'Belum ada data pengalaman organisasi' }}</div>
                    <div class="text-[11px] text-slate-400 mt-1">{{ locale === 'en' ? 'Committee, campus, or community experience can be added using the button above.' : 'Pengalaman kepanitiaan, kampus, atau komunitas kerja dapat ditambahkan melalui tombol di atas.' }}</div>
                  </div>

                  <div v-else class="space-y-3">
                    <div
                      v-for="exp in profile.experiences.filter(e => e.type === 'organization')"
                      :key="exp.id"
                      class="p-4 sm:p-5 rounded-2xl border border-slate-200/90 bg-white hover:border-red-300 hover:shadow-xs transition-all flex flex-col sm:flex-row sm:items-start justify-between gap-4 group"
                    >
                      <div class="min-w-0">
                        <div class="flex items-center gap-2 flex-wrap">
                          <span class="text-sm sm:text-base font-bold text-slate-900 group-hover:text-red-700 transition-colors">{{ exp.position }}</span>
                          <span v-if="exp.is_current" class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">{{ locale === 'en' ? 'Still Active' : 'Masih Aktif' }}</span>
                        </div>
                        <div class="text-xs text-slate-600 mt-1 font-medium">{{ exp.company_name }}</div>
                        <div class="text-[11px] text-slate-400 mt-1.5">
                          {{ exp.start_date?.slice(0, 10) }} {{ locale === 'en' ? 'to' : 's/d' }} {{ exp.is_current ? (locale === 'en' ? 'Present' : 'Sekarang') : (exp.end_date?.slice(0, 10) || '-') }}
                        </div>
                      </div>

                      <div class="flex items-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        <button
                          type="button"
                          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-red-300 hover:bg-red-50/40 text-slate-700 hover:text-red-700 text-xs font-semibold transition-colors cursor-pointer"
                          :title="locale === 'en' ? 'Edit Entry' : 'Edit Data'"
                          @click="openExpModal('organization', exp)"
                        >
                          <Pencil class="w-3.5 h-3.5 text-slate-500" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 bg-red-50/60 hover:bg-red-100 text-red-600 text-xs font-semibold transition-colors cursor-pointer"
                          :title="locale === 'en' ? 'Delete Entry' : 'Hapus Data'"
                          @click="onDeleteExperience(exp.id)"
                        >
                          <Trash2 class="w-3.5 h-3.5" />
                          <span>{{ locale === 'en' ? 'Delete' : 'Hapus' }}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Footer Actions -->
                <div class="flex items-center justify-between mt-8 pt-5 border-t border-slate-100">
                  <button
                    type="button"
                    class="btn-secondary inline-flex items-center gap-1.5"
                    @click="goToPrevSection"
                  >
                    <ChevronLeft class="w-4 h-4" />
                    <span>{{ locale === 'en' ? 'Previous' : 'Sebelumnya' }}</span>
                  </button>
                  <button
                    type="button"
                    class="btn-primary inline-flex items-center gap-2"
                    @click="goToNextSection"
                  >
                    <span>{{ locale === 'en' ? 'Proceed to Skills & Certifications' : 'Lanjut ke Kompetensi' }}</span>
                    <ArrowRight class="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <!-- ══════ SECTION 4: KOMPETENSI & SERTIFIKASI ══════ -->
            <div v-show="activeSection === 'competency'" class="space-y-5">
              <div class="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-7">
                <!-- Header -->
                <div class="border-b border-slate-100 pb-4 mb-6">
                  <div class="flex items-center justify-between mb-1">
                    <span class="text-[11px] font-bold text-red-600 uppercase tracking-wider">{{ locale === 'en' ? 'Step 04 / 07' : 'Langkah 04 / 07' }}</span>
                    <span
                      v-if="sectionDone('competency_done')"
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md"
                    >
                      <Check class="w-3 h-3 stroke-[2.5]" /> {{ locale === 'en' ? 'Complete' : 'Terisi Lengkap' }}
                    </span>
                    <span
                      v-else
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-md"
                    >
                      <AlertCircle class="w-3 h-3 stroke-[2]" /> {{ locale === 'en' ? 'Incomplete' : 'Belum Lengkap' }}
                    </span>
                  </div>
                  <h2 class="text-lg font-bold text-slate-900">{{ locale === 'en' ? 'Competencies & Certifications' : 'Kompetensi & Sertifikasi' }}</h2>
                  <p class="text-xs text-slate-500 mt-0.5">{{ locale === 'en' ? 'Technical skills, software/tool proficiency, foreign languages, and official certifications.' : 'Keahlian teknis, penguasaan software/alat kerja, bahasa, dan sertifikasi resmi.' }}</p>
                </div>

                <!-- Subsection 1: Kompetensi -->
                <div class="mb-8">
                  <div class="flex items-center justify-between mb-3">
                    <div>
                      <h3 class="text-sm font-bold text-slate-900">{{ locale === 'en' ? 'Skills & Abilities' : 'Keahlian & Kemampuan' }}</h3>
                      <p class="text-[11px] text-slate-400">{{ locale === 'en' ? 'Technical skills, foreign languages, or supporting software' : 'Keahlian teknis, bahasa asing, atau software pendukung' }}</p>
                    </div>
                    <button
                      type="button"
                      class="btn-primary text-xs inline-flex items-center gap-1.5"
                      @click="openCompModal()"
                    >
                      <Plus class="w-3.5 h-3.5" />
                      <span>{{ locale === 'en' ? 'Add Competency' : 'Tambah Kompetensi' }}</span>
                    </button>
                  </div>

                  <div v-if="!skillAndSoftwareList.length" class="text-center py-8 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                    <Sparkles class="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <div class="text-xs font-bold text-slate-700">{{ locale === 'en' ? 'No competencies added yet' : 'Belum ada kompetensi yang ditambahkan' }}</div>
                    <div class="text-[11px] text-slate-400 mt-1">{{ locale === 'en' ? 'Add technical skills or workplace software you master via the button above.' : 'Tambahkan keahlian teknis atau software kerja yang Anda kuasai melalui tombol di atas.' }}</div>
                  </div>

                  <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div
                      v-for="comp in skillAndSoftwareList"
                      :key="comp.id"
                      class="p-4 rounded-2xl border border-slate-200/90 bg-white hover:border-red-300 hover:shadow-xs transition-all flex items-center justify-between gap-3 group"
                    >
                      <div class="min-w-0">
                        <div class="text-xs sm:text-sm font-bold text-slate-900 truncate group-hover:text-red-700 transition-colors">{{ comp.name }}</div>
                        <div class="flex items-center gap-2 mt-1">
                          <span class="text-[10px] font-bold text-slate-600 uppercase tracking-wide px-2 py-0.5 rounded bg-slate-100">
                            {{ comp.type === 'skill' ? (locale === 'en' ? 'Skill' : 'Keahlian') : comp.type === 'language' ? (locale === 'en' ? 'Language' : 'Bahasa') : 'Software' }}
                          </span>
                          <span class="text-slate-300">·</span>
                          <span class="text-[11px] font-bold text-amber-600">
                            {{ levelLabel(comp.level) }} ({{ comp.level }}/5)
                          </span>
                        </div>
                      </div>

                      <div class="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          class="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border border-slate-200 hover:border-red-300 hover:bg-red-50/40 text-slate-700 hover:text-red-700 text-xs font-semibold transition-colors cursor-pointer"
                          :title="locale === 'en' ? 'Edit' : 'Edit'"
                          @click="openCompModal(comp)"
                        >
                          <Pencil class="w-3.5 h-3.5 text-slate-500" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          class="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border border-red-200 bg-red-50/60 hover:bg-red-100 text-red-600 text-xs font-semibold transition-colors cursor-pointer"
                          :title="locale === 'en' ? 'Delete' : 'Hapus'"
                          @click="onDeleteCompetency(comp.id)"
                        >
                          <Trash2 class="w-3.5 h-3.5" />
                          <span>{{ locale === 'en' ? 'Delete' : 'Hapus' }}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Subsection 2: Sertifikasi -->
                <div>
                  <div class="flex items-center justify-between mb-3">
                    <div>
                      <h3 class="text-sm font-bold text-slate-900">{{ locale === 'en' ? 'Certifications & Training' : 'Sertifikasi & Pelatihan' }}</h3>
                      <p class="text-[11px] text-slate-400">{{ locale === 'en' ? 'Professional certificates, vocational training, or competency licenses' : 'Sertifikat profesional, pelatihan kerja, atau lisensi keahlian' }}</p>
                    </div>
                    <button
                      type="button"
                      class="btn-primary text-xs inline-flex items-center gap-1.5"
                      @click="openCertModal()"
                    >
                      <Plus class="w-3.5 h-3.5" />
                      <span>{{ locale === 'en' ? 'Add Certification' : 'Tambah Sertifikasi' }}</span>
                    </button>
                  </div>

                  <div v-if="!certificationList.length" class="text-center py-8 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                    <Award class="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <div class="text-xs font-bold text-slate-700">{{ locale === 'en' ? 'No certifications added yet' : 'Belum ada sertifikasi yang ditambahkan' }}</div>
                    <div class="text-[11px] text-slate-400 mt-1">{{ locale === 'en' ? 'Course training certificates, professional qualifications, or official licenses can be added via the button above.' : 'Sertifikat pelatihan kursus, kompetensi profesi, atau lisensi resmi dapat ditambahkan melalui tombol di atas.' }}</div>
                  </div>

                  <div v-else class="space-y-3">
                    <div
                      v-for="cert in certificationList"
                      :key="cert.id"
                      class="p-4 sm:p-5 rounded-2xl border border-slate-200/90 bg-white hover:border-red-300 hover:shadow-xs transition-all flex flex-col sm:flex-row sm:items-start justify-between gap-4 group"
                    >
                      <div class="min-w-0">
                        <div class="text-sm sm:text-base font-bold text-slate-900 group-hover:text-red-700 transition-colors">{{ cert.name }}</div>
                        <div class="text-xs text-slate-600 mt-0.5 font-medium">{{ cert.issuer }}</div>
                        <div class="text-[11px] text-slate-400 mt-1.5">
                          {{ locale === 'en' ? 'Issued:' : 'Diterbitkan:' }} {{ cert.issued_date?.slice(0, 10) }} · {{ cert.no_expiry ? (locale === 'en' ? 'No Expiry' : 'Berlaku Selamanya') : (locale === 'en' ? `Valid until ${cert.expiry_date?.slice(0, 10)}` : `Berlaku s/d ${cert.expiry_date?.slice(0, 10)}`) }}
                        </div>
                      </div>

                      <div class="flex items-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        <button
                          type="button"
                          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-red-300 hover:bg-red-50/40 text-slate-700 hover:text-red-700 text-xs font-semibold transition-colors cursor-pointer"
                          :title="locale === 'en' ? 'Edit' : 'Edit'"
                          @click="openCertModal(cert)"
                        >
                          <Pencil class="w-3.5 h-3.5 text-slate-500" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 bg-red-50/60 hover:bg-red-100 text-red-600 text-xs font-semibold transition-colors cursor-pointer"
                          :title="locale === 'en' ? 'Delete' : 'Hapus'"
                          @click="onDeleteCompetency(cert.id)"
                        >
                          <Trash2 class="w-3.5 h-3.5" />
                          <span>{{ locale === 'en' ? 'Delete' : 'Hapus' }}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Footer Actions -->
                <div class="flex items-center justify-between mt-8 pt-5 border-t border-slate-100">
                  <button
                    type="button"
                    class="btn-secondary inline-flex items-center gap-1.5"
                    @click="goToPrevSection"
                  >
                    <ChevronLeft class="w-4 h-4" />
                    <span>{{ locale === 'en' ? 'Previous' : 'Sebelumnya' }}</span>
                  </button>
                  <button
                    type="button"
                    class="btn-primary inline-flex items-center gap-2"
                    @click="goToNextSection"
                  >
                    <span>{{ locale === 'en' ? 'Proceed to Family Relations' : 'Lanjut ke Keluarga' }}</span>
                    <ArrowRight class="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <!-- ══════ SECTION 5: HUBUNGAN KELUARGA ══════ -->
            <div v-show="activeSection === 'family'" class="space-y-5">
              <div class="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-7">
                <!-- Header -->
                <div class="border-b border-slate-100 pb-4 mb-6">
                  <div class="flex items-center justify-between mb-1">
                    <span class="text-[11px] font-bold text-red-600 uppercase tracking-wider">{{ locale === 'en' ? 'Step 05 / 07' : 'Langkah 05 / 07' }}</span>
                    <span
                      v-if="sectionDone('family_done')"
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md"
                    >
                      <Check class="w-3 h-3 stroke-[2.5]" /> {{ locale === 'en' ? 'Complete' : 'Terisi Lengkap' }}
                    </span>
                    <span
                      v-else
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-md"
                    >
                      <AlertCircle class="w-3 h-3 stroke-[2]" /> {{ locale === 'en' ? 'Incomplete' : 'Belum Lengkap' }}
                    </span>
                  </div>
                  <h2 class="text-lg font-bold text-slate-900">{{ locale === 'en' ? 'Family Relations & Emergency Contact' : 'Hubungan Keluarga & Kontak Darurat' }}</h2>
                  <p class="text-xs text-slate-500 mt-0.5">{{ locale === 'en' ? 'Information about internal company relatives and emergency contacts.' : 'Informasi hubungan kerabat internal dan kontak yang dapat dihubungi saat darurat.' }}</p>
                </div>

                <!-- Subsection 1: Kerabat di Kencana -->
                <div class="mb-8 pb-8 border-b border-slate-100">
                  <div class="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
                    {{ locale === 'en' ? '1. Relatives at PT Kencana Maju Bersama' : '1. Kerabat di PT Kencana Maju Bersama' }}
                  </div>

                  <div class="space-y-4">
                    <div>
                      <label class="form-label">{{ locale === 'en' ? 'Do you have relatives or family members working at Kencana?' : 'Apakah Anda memiliki kerabat atau anggota keluarga yang bekerja di Kencana?' }} <span class="text-red-500">*</span></label>
                      <div class="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200/80 max-w-xs w-full mt-1">
                        <button
                          type="button"
                          :class="[
                            'flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer text-center',
                            hasKmbRelative === 'tidak' ? 'bg-red-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                          ]"
                          @click="hasKmbRelative = 'tidak'"
                        >
                          {{ locale === 'en' ? 'None' : 'Tidak Ada' }}
                        </button>
                        <button
                          type="button"
                          :class="[
                            'flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer text-center',
                            hasKmbRelative === 'ya' ? 'bg-red-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                          ]"
                          @click="hasKmbRelative = 'ya'"
                        >
                          {{ locale === 'en' ? 'Have Relatives' : 'Ada Kerabat' }}
                        </button>
                      </div>
                    </div>

                    <!-- Conditional Kerabat Fields -->
                    <div v-if="hasKmbRelative === 'ya'" class="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
                      <div>
                        <label class="form-label">{{ locale === 'en' ? 'Relative Name' : 'Nama Kerabat' }} <span class="text-red-500">*</span></label>
                        <input v-model="kmbRelativeForm.name" class="form-input" :placeholder="locale === 'en' ? 'Full name of relative' : 'Nama lengkap kerabat'" />
                      </div>
                      <div>
                        <label class="form-label">{{ locale === 'en' ? 'Position at Kencana' : 'Jabatan di Kencana' }} <span class="text-red-500">*</span></label>
                        <input v-model="kmbRelativeForm.kmb_position" class="form-input" :placeholder="locale === 'en' ? 'Position / Department' : 'Posisi / Departemen'" />
                      </div>
                      <div>
                        <label class="form-label">{{ locale === 'en' ? 'Relationship' : 'Hubungan Kerabat' }} <span class="text-red-500">*</span></label>
                        <select v-model="kmbRelativeForm.relation" class="form-input">
                          <option value="" disabled selected hidden>{{ locale === 'en' ? 'Select Relationship' : 'Pilih Hubungan' }}</option>
                          <option v-for="r in ['Orang Tua','Pasangan','Saudara Kandung','Paman/Bibi','Sepupu','Kerabat Lainnya']" :key="r" :value="r">
                            {{ locale === 'en' ? (r === 'Orang Tua' ? 'Parent' : r === 'Pasangan' ? 'Spouse' : r === 'Saudara Kandung' ? 'Sibling' : r === 'Paman/Bibi' ? 'Uncle / Aunt' : r === 'Sepupu' ? 'Cousin' : 'Other Relative') : r }}
                          </option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Subsection 2: Kontak Darurat -->
                <div>
                  <div class="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
                    {{ locale === 'en' ? '2. Emergency Contact' : '2. Kontak Darurat (Emergency Contact)' }}
                  </div>
                  <p class="text-xs text-slate-500 mb-4">{{ locale === 'en' ? 'Next of kin who can be reached immediately by the company during an emergency.' : 'Orang terdekat yang dapat segera dihubungi oleh perusahaan saat kondisi darurat.' }}</p>

                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label class="form-label">{{ locale === 'en' ? 'Full Name' : 'Nama Lengkap' }} <span class="text-red-500">*</span></label>
                      <input v-model="emergencyContactForm.name" class="form-input" :placeholder="locale === 'en' ? 'Emergency contact full name' : 'Nama kontak darurat'" />
                    </div>
                    <div>
                      <label class="form-label">{{ locale === 'en' ? 'Phone / WhatsApp No.' : 'Nomor HP / WhatsApp' }} <span class="text-red-500">*</span></label>
                      <input v-model="emergencyContactForm.phone" class="form-input" :placeholder="locale === 'en' ? 'e.g. 081234567890' : 'Contoh: 081234567890'" />
                    </div>
                    <div>
                      <label class="form-label">{{ locale === 'en' ? 'Relationship' : 'Hubungan' }} <span class="text-red-500">*</span></label>
                      <select v-model="emergencyContactForm.relation" class="form-input">
                        <option value="" disabled selected hidden>{{ locale === 'en' ? 'Select Relationship' : 'Pilih Hubungan' }}</option>
                        <option v-for="r in ['Orang Tua','Pasangan','Saudara Kandung','Kerabat Dekat','Lainnya']" :key="r" :value="r">
                          {{ locale === 'en' ? (r === 'Orang Tua' ? 'Parent' : r === 'Pasangan' ? 'Spouse' : r === 'Saudara Kandung' ? 'Sibling' : r === 'Kerabat Dekat' ? 'Close Relative' : 'Other') : r }}
                        </option>
                      </select>
                    </div>
                  </div>
                </div>

                <!-- Footer Actions -->
                <div class="flex items-center justify-between mt-8 pt-5 border-t border-slate-100">
                  <button
                    type="button"
                    class="btn-secondary inline-flex items-center gap-1.5"
                    @click="goToPrevSection"
                  >
                    <ChevronLeft class="w-4 h-4" />
                    <span>{{ locale === 'en' ? 'Previous' : 'Sebelumnya' }}</span>
                  </button>
                  <button
                    type="button"
                    class="btn-primary inline-flex items-center gap-2"
                    :disabled="isSaving"
                    @click="onSaveFamilySection(true)"
                  >
                    <span>{{ isSaving ? (locale === 'en' ? 'Saving...' : 'Menyimpan...') : (locale === 'en' ? 'Save & Continue' : 'Simpan & Lanjutkan') }}</span>
                    <ArrowRight class="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <!-- ══════ SECTION 6: SCREENING KESEHATAN ══════ -->
            <div v-show="activeSection === 'health'" class="space-y-5">
              <div class="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-7">
                <!-- Header -->
                <div class="border-b border-slate-100 pb-4 mb-6">
                  <div class="flex items-center justify-between mb-1">
                    <span class="text-[11px] font-bold text-red-600 uppercase tracking-wider">{{ locale === 'en' ? 'Step 06 / 07' : 'Langkah 06 / 07' }}</span>
                    <span
                      v-if="sectionDone('health_done')"
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md"
                    >
                      <Check class="w-3 h-3 stroke-[2.5]" /> {{ locale === 'en' ? 'Complete' : 'Terisi Lengkap' }}
                    </span>
                    <span
                      v-else
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-md"
                    >
                      <AlertCircle class="w-3 h-3 stroke-[2]" /> {{ locale === 'en' ? 'Incomplete' : 'Belum Lengkap' }}
                    </span>
                  </div>
                  <h2 class="text-lg font-bold text-slate-900">{{ locale === 'en' ? 'Health Screening' : 'Screening Riwayat Kesehatan' }}</h2>
                  <p class="text-xs text-slate-500 mt-0.5">{{ locale === 'en' ? 'Medical and physical condition declaration for employment placement.' : 'Deklarasi kondisi kesehatan dan fisik untuk penempatan kerja.' }}</p>
                </div>

                <div class="space-y-4">
                  <!-- 1. Riwayat Penyakit Kronis -->
                  <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div class="text-xs font-bold text-slate-800">
                          {{ locale === 'en' ? 'History of chronic/severe illness or routine medication?' : 'Memiliki riwayat penyakit kronis/berat atau pengobatan rutin?' }}
                        </div>
                        <p class="text-[11px] text-slate-500 mt-0.5">
                          {{ locale === 'en' ? 'Select Yes if you have ongoing medical condition or treatment' : 'Pilih Ya jika ada riwayat penyakit atau perawatan rutin yang dijalani' }}
                        </p>
                      </div>

                      <div class="inline-flex p-1 bg-white rounded-lg border border-slate-200 shrink-0 self-start sm:self-auto">
                        <button
                          type="button"
                          :class="['px-4 py-1.5 text-xs font-bold rounded cursor-pointer transition-colors', !hasChronicCondition ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                          @click="toggleHasChronic(false)"
                        >
                          {{ locale === 'en' ? 'No' : 'Tidak' }}
                        </button>
                        <button
                          type="button"
                          :class="['px-4 py-1.5 text-xs font-bold rounded cursor-pointer transition-colors', hasChronicCondition ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                          @click="toggleHasChronic(true)"
                        >
                          {{ locale === 'en' ? 'Yes' : 'Ya' }}
                        </button>
                      </div>
                    </div>

                    <!-- Input rincian penyakit bila Ya -->
                    <div v-if="hasChronicCondition" class="mt-3 pt-3 border-t border-slate-200">
                      <label class="form-label text-xs">
                        {{ locale === 'en' ? 'Specify your medical condition or treatment:' : 'Sebutkan riwayat penyakit atau obat rutin yang dijalani:' }}
                      </label>
                      <input
                        v-model="healthForm.treatment_notes"
                        type="text"
                        class="form-input text-xs"
                        :placeholder="locale === 'en' ? 'e.g. Asthma, Hypertension, Gastritis, etc.' : 'Contoh: Asma, Hipertensi, Maag kronis, dll.'"
                      />
                    </div>
                  </div>

                  <!-- 2. Kacamata & Buta Warna -->
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <!-- Kacamata -->
                    <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex items-center justify-between gap-3">
                      <div>
                        <div class="text-xs font-bold text-slate-800">
                          {{ locale === 'en' ? 'Eyeglasses / Contact Lenses' : 'Menggunakan Kacamata / Softlens' }}
                        </div>
                        <p class="text-[11px] text-slate-500 mt-0.5">
                          {{ locale === 'en' ? 'Visual aid' : 'Alat bantu penglihatan' }}
                        </p>
                      </div>
                      <div class="inline-flex p-1 bg-white rounded-lg border border-slate-200 shrink-0">
                        <button
                          type="button"
                          :class="['px-3 py-1.5 text-xs font-bold rounded cursor-pointer transition-colors', !healthForm.uses_glasses ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                          @click="toggleGlasses(false)"
                        >{{ locale === 'en' ? 'No' : 'Tidak' }}</button>
                        <button
                          type="button"
                          :class="['px-3 py-1.5 text-xs font-bold rounded cursor-pointer transition-colors', healthForm.uses_glasses ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                          @click="toggleGlasses(true)"
                        >{{ locale === 'en' ? 'Yes' : 'Ya' }}</button>
                      </div>
                    </div>

                    <!-- Buta Warna -->
                    <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex items-center justify-between gap-3">
                      <div>
                        <div class="text-xs font-bold text-slate-800">
                          {{ locale === 'en' ? 'Color Blindness' : 'Riwayat Buta Warna' }}
                        </div>
                        <p class="text-[11px] text-slate-500 mt-0.5">
                          {{ locale === 'en' ? 'Partial or total' : 'Parsial maupun total' }}
                        </p>
                      </div>
                      <div class="inline-flex p-1 bg-white rounded-lg border border-slate-200 shrink-0">
                        <button
                          type="button"
                          :class="['px-3 py-1.5 text-xs font-bold rounded cursor-pointer transition-colors', !healthForm.color_blind ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                          @click="healthForm.color_blind = false"
                        >{{ locale === 'en' ? 'No' : 'Tidak' }}</button>
                        <button
                          type="button"
                          :class="['px-3 py-1.5 text-xs font-bold rounded cursor-pointer transition-colors', healthForm.color_blind ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                          @click="healthForm.color_blind = true"
                        >{{ locale === 'en' ? 'Yes' : 'Ya' }}</button>
                      </div>
                    </div>
                  </div>

                  <!-- 3. Catatan Medis Tambahan (Opsional) -->
                  <div>
                    <label class="form-label text-xs">
                      {{ locale === 'en' ? 'Other Medical Notes (Optional)' : 'Catatan Medis Tambahan (Bila Ada / Opsional)' }}
                    </label>
                    <input
                      v-model="healthForm.additional_notes"
                      type="text"
                      class="form-input text-xs"
                      :placeholder="locale === 'en' ? 'e.g. Allergy to penicillin, etc. (leave blank if none)' : 'Contoh: Alergi antibiotik tertentu, riwayat operasi, dll. (kosongkan bila tidak ada)'"
                    />
                  </div>
                </div>

                <!-- Footer Actions -->
                <div class="flex items-center justify-between mt-8 pt-5 border-t border-slate-100">
                  <button
                    type="button"
                    class="btn-secondary inline-flex items-center gap-1.5"
                    @click="goToPrevSection"
                  >
                    <ChevronLeft class="w-4 h-4" />
                    <span>{{ locale === 'en' ? 'Previous' : 'Sebelumnya' }}</span>
                  </button>
                  <button
                    type="button"
                    class="btn-primary inline-flex items-center gap-2"
                    :disabled="isSaving"
                    @click="onSaveHealth(true)"
                  >
                    <span>{{ isSaving ? (locale === 'en' ? 'Saving...' : 'Menyimpan...') : (locale === 'en' ? 'Save & Continue' : 'Simpan & Lanjutkan') }}</span>
                    <ArrowRight class="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            <!-- ══════ SECTION 7: INFORMASI TAMBAHAN & DOKUMEN ══════ -->
            <div v-show="activeSection === 'additional'" class="space-y-5">
              <div class="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-7">
                <!-- Header -->
                <div class="border-b border-slate-100 pb-4 mb-6">
                  <div class="flex items-center justify-between mb-1">
                    <span class="text-[11px] font-bold text-red-600 uppercase tracking-wider">{{ locale === 'en' ? 'Step 07 / 07' : 'Langkah 07 / 07' }}</span>
                    <span
                      v-if="sectionDone('additional_done')"
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md"
                    >
                      <Check class="w-3 h-3 stroke-[2.5]" /> {{ locale === 'en' ? 'Complete' : 'Terisi Lengkap' }}
                    </span>
                    <span
                      v-else
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-md"
                    >
                      <AlertCircle class="w-3 h-3 stroke-[2]" /> {{ locale === 'en' ? 'Incomplete' : 'Belum Lengkap' }}
                    </span>
                  </div>
                  <h2 class="text-lg font-bold text-slate-900">{{ locale === 'en' ? 'File Documents & Job Preferences' : 'Dokumen Berkas & Preferensi Kerja' }}</h2>
                  <p class="text-xs text-slate-500 mt-0.5">{{ locale === 'en' ? 'Upload your CV and diploma files, and confirm your work preferences.' : 'Unggah berkas CV dan ijazah, serta konfirmasi preferensi kerja Anda.' }}</p>
                </div>

                <!-- Subsection 1: Dokumen Upload -->
                <div class="mb-8">
                  <div class="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
                    {{ locale === 'en' ? '1. Mandatory Documents (.PDF Max 2MB)' : '1. Berkas Wajib (.PDF Maksimal 2MB)' }}
                  </div>

                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <!-- CV Box -->
                    <div>
                      <div class="flex items-center justify-between mb-1">
                        <label class="form-label mb-0">Curriculum Vitae (CV) <span class="text-red-500">*</span></label>
                        <span class="text-[10px] text-slate-400">{{ locale === 'en' ? 'PDF, max 2MB' : 'PDF, maks 2MB' }}</span>
                      </div>
                      <div
                        class="border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all hover:border-red-400 hover:bg-slate-50"
                        :class="cvDisplayFilename ? 'border-emerald-300 bg-emerald-50/40' : 'border-slate-200'"
                        @click="cvInputRef?.click()"
                      >
                        <div class="w-10 h-10 rounded-full mx-auto mb-2 flex items-center justify-center" :class="cvDisplayFilename ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'">
                          <FileText class="w-5 h-5" />
                        </div>
                        <div class="text-xs font-bold text-slate-800 break-words px-2">
                          {{ cvDisplayFilename || (locale === 'en' ? 'Select CV file (.pdf)' : 'Pilih berkas CV (.pdf)') }}
                        </div>
                        <div class="text-[11px] text-slate-400 mt-1">
                          {{ cvDisplayFilename ? (locale === 'en' ? 'Click to change file' : 'Klik untuk mengganti berkas') : (locale === 'en' ? 'Click or drag file here' : 'Klik atau tarik file ke sini') }}
                        </div>
                        <input ref="cvInputRef" type="file" accept=".pdf" class="hidden" @change="onCvChange" />
                      </div>
                    </div>

                    <!-- Ijazah Box -->
                    <div>
                      <div class="flex items-center justify-between mb-1">
                        <label class="form-label mb-0">{{ locale === 'en' ? 'Diploma & Academic Transcript' : 'Ijazah & Transkrip Nilai' }} <span class="text-red-500">*</span></label>
                        <span class="text-[10px] text-slate-400">{{ locale === 'en' ? 'PDF, max 2MB' : 'PDF, maks 2MB' }}</span>
                      </div>
                      <div
                        class="border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all hover:border-red-400 hover:bg-slate-50"
                        :class="ijazahDisplayFilename ? 'border-emerald-300 bg-emerald-50/40' : 'border-slate-200'"
                        @click="ijazahInputRef?.click()"
                      >
                        <div class="w-10 h-10 rounded-full mx-auto mb-2 flex items-center justify-center" :class="ijazahDisplayFilename ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'">
                          <GraduationCap class="w-5 h-5" />
                        </div>
                        <div class="text-xs font-bold text-slate-800 break-words px-2">
                          {{ ijazahDisplayFilename || (locale === 'en' ? 'Select Diploma file (.pdf)' : 'Pilih berkas Ijazah (.pdf)') }}
                        </div>
                        <div class="text-[11px] text-slate-400 mt-1">
                          {{ ijazahDisplayFilename ? (locale === 'en' ? 'Click to change file' : 'Klik untuk mengganti berkas') : (locale === 'en' ? 'Click or drag file here' : 'Klik atau tarik file ke sini') }}
                        </div>
                        <input ref="ijazahInputRef" type="file" accept=".pdf" class="hidden" @change="onIjazahChange" />
                      </div>
                    </div>
                  </div>

                  <!-- Portofolio Link -->
                  <div class="mt-4 p-4 rounded-xl border border-slate-200 bg-slate-50/70">
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                      <label class="form-label mb-0 flex items-center gap-1.5 text-xs font-bold text-slate-800">
                        <Link2 class="w-4 h-4 text-slate-500" />
                        <span>{{ locale === 'en' ? 'Portfolio Link' : 'Link Portofolio' }}</span>
                      </label>
                      <span class="text-[10px] text-slate-400">
                        {{ locale === 'en' ? 'Google Drive, Behance, GitHub, Website, etc.' : 'Google Drive, Behance, GitHub, Website, dll.' }}
                      </span>
                    </div>

                    <div class="relative flex items-center">
                      <input
                        v-model="addlForm.portfolio_url"
                        type="url"
                        class="form-input pr-24 text-xs bg-white"
                        :placeholder="locale === 'en' ? 'https://yourportfolio.com or Google Drive link' : 'https://portofolio-anda.com atau link Google Drive'"
                      />
                      <a
                        v-if="addlForm.portfolio_url && addlForm.portfolio_url.trim()"
                        :href="getExternalLink(addlForm.portfolio_url)"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="absolute right-2 px-2.5 py-1 text-[11px] font-semibold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 rounded-md flex items-center gap-1 transition-colors border border-red-200/60"
                        title="Uji buka tautan portofolio"
                      >
                        <span>{{ locale === 'en' ? 'Test Link' : 'Uji Link' }}</span>
                        <ExternalLink class="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>

                <!-- Subsection 2: Pertanyaan Tambahan -->
                <div class="mb-8">
                  <div class="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
                    {{ locale === 'en' ? '2. Readiness & Recruitment History' : '2. Kesiapan & Riwayat Rekrutmen' }}
                  </div>

                  <div class="space-y-4">
                    <!-- Shift -->
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl border border-slate-100 bg-slate-50">
                      <span class="text-xs font-semibold text-slate-700">{{ locale === 'en' ? 'Willing to work shift patterns?' : 'Bersedia bekerja dalam pola shift?' }} <span class="text-red-500">*</span></span>
                      <div class="inline-flex p-1 bg-white rounded-lg border border-slate-200">
                        <button
                          type="button"
                          :class="['px-3 py-1 text-xs font-bold rounded cursor-pointer transition-colors', addlForm.willing_shift ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                          @click="addlForm.willing_shift = true"
                        >{{ locale === 'en' ? 'Yes' : 'Ya' }}</button>
                        <button
                          type="button"
                          :class="['px-3 py-1 text-xs font-bold rounded cursor-pointer transition-colors', !addlForm.willing_shift ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                          @click="addlForm.willing_shift = false"
                        >{{ locale === 'en' ? 'No' : 'Tidak' }}</button>
                      </div>
                    </div>

                    <!-- Available in -->
                    <div>
                      <label class="form-label">{{ locale === 'en' ? 'When are you available to join?' : 'Kapan Anda siap untuk mulai bergabung?' }} <span class="text-red-500">*</span></label>
                      <select v-model="addlForm.available_in" class="form-input max-w-sm">
                        <option value="" disabled selected hidden>{{ locale === 'en' ? 'Select availability to join' : 'Pilih kesiapan waktu bergabung' }}</option>
                        <option v-for="o in availableInOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
                      </select>
                    </div>

                    <!-- Pernah bekerja di Kencana -->
                    <div class="p-3 rounded-xl border border-slate-100 bg-slate-50">
                      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <span class="text-xs font-semibold text-slate-700">{{ locale === 'en' ? 'Have you worked at PT Kencana Maju Bersama before?' : 'Pernah bekerja di PT Kencana Maju Bersama sebelumnya?' }} <span class="text-red-500">*</span></span>
                        <div class="inline-flex p-1 bg-white rounded-lg border border-slate-200">
                          <button
                            type="button"
                            :class="['px-3 py-1 text-xs font-bold rounded cursor-pointer transition-colors', addlForm.worked_at_kmb_before ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                            @click="addlForm.worked_at_kmb_before = true"
                          >{{ locale === 'en' ? 'Yes' : 'Ya' }}</button>
                          <button
                            type="button"
                            :class="['px-3 py-1 text-xs font-bold rounded cursor-pointer transition-colors', !addlForm.worked_at_kmb_before ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                            @click="addlForm.worked_at_kmb_before = false"
                          >{{ locale === 'en' ? 'No' : 'Tidak' }}</button>
                        </div>
                      </div>
                      <div v-if="addlForm.worked_at_kmb_before" class="mt-3 pt-3 border-t border-slate-200">
                        <label class="form-label">{{ locale === 'en' ? 'Describe Previous Work History at Kencana' : 'Jelaskan Riwayat Kerja Sebelumnya di Kencana' }} <span class="text-red-500">*</span></label>
                        <input v-model="addlForm.kmb_history_detail" class="form-input" :placeholder="locale === 'en' ? 'Specify division/position and period of employment' : 'Tuliskan divisi/posisi dan periode masa kerja sebelumnya'" />
                      </div>
                    </div>

                    <!-- Willing relocate -->
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl border border-slate-100 bg-slate-50">
                      <span class="text-xs font-semibold text-slate-700">{{ locale === 'en' ? 'Willing to be placed across all Kencana operational branches?' : 'Bersedia ditempatkan di seluruh wilayah operasional Kencana?' }} <span class="text-red-500">*</span></span>
                      <div class="inline-flex p-1 bg-white rounded-lg border border-slate-200">
                        <button
                          type="button"
                          :class="['px-3 py-1 text-xs font-bold rounded cursor-pointer transition-colors', addlForm.willing_relocate ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                          @click="addlForm.willing_relocate = true"
                        >{{ locale === 'en' ? 'Yes' : 'Ya' }}</button>
                        <button
                          type="button"
                          :class="['px-3 py-1 text-xs font-bold rounded cursor-pointer transition-colors', !addlForm.willing_relocate ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                          @click="addlForm.willing_relocate = false"
                        >{{ locale === 'en' ? 'No' : 'Tidak' }}</button>
                      </div>
                    </div>

                    <!-- Pernah ikut proses seleksi -->
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl border border-slate-100 bg-slate-50">
                      <span class="text-xs font-semibold text-slate-700">{{ locale === 'en' ? 'Have you participated in Kencana recruitment selection before?' : 'Pernah mengikuti proses seleksi di Kencana sebelumnya?' }} <span class="text-red-500">*</span></span>
                      <div class="inline-flex p-1 bg-white rounded-lg border border-slate-200">
                        <button
                          type="button"
                          :class="['px-3 py-1 text-xs font-bold rounded cursor-pointer transition-colors', addlForm.interviewed_at_kmb_before ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                          @click="addlForm.interviewed_at_kmb_before = true"
                        >{{ locale === 'en' ? 'Yes' : 'Ya' }}</button>
                        <button
                          type="button"
                          :class="['px-3 py-1 text-xs font-bold rounded cursor-pointer transition-colors', !addlForm.interviewed_at_kmb_before ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                          @click="addlForm.interviewed_at_kmb_before = false"
                        >{{ locale === 'en' ? 'No' : 'Tidak' }}</button>
                      </div>
                    </div>

                    <!-- Referensi Karyawan Kencana -->
                    <div class="p-3 rounded-xl border border-slate-100 bg-slate-50">
                      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <span class="text-xs font-semibold text-slate-700">{{ locale === 'en' ? 'Referred by a current Kencana employee?' : 'Mendapatkan referensi dari karyawan Kencana?' }} <span class="text-red-500">*</span></span>
                        <div class="inline-flex p-1 bg-white rounded-lg border border-slate-200">
                          <button
                            type="button"
                            :class="['px-3 py-1 text-xs font-bold rounded cursor-pointer transition-colors', addlForm.recommended_by_employee ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                            @click="addlForm.recommended_by_employee = true"
                          >{{ locale === 'en' ? 'Yes' : 'Ya' }}</button>
                          <button
                            type="button"
                            :class="['px-3 py-1 text-xs font-bold rounded cursor-pointer transition-colors', !addlForm.recommended_by_employee ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                            @click="addlForm.recommended_by_employee = false"
                          >{{ locale === 'en' ? 'No' : 'Tidak' }}</button>
                        </div>
                      </div>
                      <div v-if="addlForm.recommended_by_employee" class="mt-3 pt-3 border-t border-slate-200">
                        <label class="form-label">{{ locale === 'en' ? 'Referring Employee Name' : 'Nama Karyawan yang Merekomendasikan' }} <span class="text-red-500">*</span></label>
                        <input v-model="addlForm.recommender_name" class="form-input" :placeholder="locale === 'en' ? 'Full name of Kencana employee' : 'Nama lengkap karyawan Kencana'" />
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Subsection 3: Preferensi Kategori Pekerjaan -->
                <div class="mb-8">
                  <div class="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1">
                    {{ locale === 'en' ? '3. Preferred Job Categories' : '3. Kategori Pekerjaan yang Diminati' }}
                  </div>
                  <p class="text-xs text-slate-500 mb-3">{{ locale === 'en' ? 'Select up to 3 fields in order of your interest.' : 'Pilih maksimal 3 bidang berurutan sesuai prioritas minat Anda.' }}</p>

                  <div class="flex flex-wrap gap-2">
                    <button
                      type="button"
                      v-for="cat in jobCategoryOptions"
                      :key="cat"
                      :class="[
                        'px-3 py-1.5 rounded-lg text-xs font-medium border transition-all flex items-center gap-1.5 cursor-pointer',
                        (addlForm.job_interests || []).includes(cat)
                          ? 'bg-red-50 text-red-700 border-red-300 font-semibold'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      ]"
                      @click="toggleJobInterest(cat)"
                    >
                      <span
                        v-if="(addlForm.job_interests || []).includes(cat)"
                        class="w-4 h-4 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0"
                      >
                        {{ (addlForm.job_interests || []).indexOf(cat) + 1 }}
                      </span>
                      <span>{{ formatJobCategory(cat) }}</span>
                    </button>
                  </div>
                </div>

                <!-- Job Alert Subscription -->
                <div class="pt-4 border-t border-slate-100 flex items-center gap-2.5">
                  <input
                    id="subJobAlert"
                    type="checkbox"
                    v-model="addlForm.subscribe_job_alert"
                    class="w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500 cursor-pointer"
                  />
                  <label for="subJobAlert" class="text-xs font-medium text-slate-700 cursor-pointer">
                    {{ locale === 'en' ? 'I would like to receive career opportunity alerts and latest recruitment updates from PT Kencana Maju Bersama via email.' : 'Saya ingin menerima informasi lowongan karir dan pembaruan rekrutmen terbaru dari PT Kencana Maju Bersama via email.' }}
                  </label>
                </div>

                <!-- Footer Actions -->
                <div class="flex items-center justify-between mt-8 pt-5 border-t border-slate-100">
                  <button
                    type="button"
                    class="btn-secondary inline-flex items-center gap-1.5"
                    @click="goToPrevSection"
                  >
                    <ChevronLeft class="w-4 h-4" />
                    <span>{{ locale === 'en' ? 'Previous' : 'Sebelumnya' }}</span>
                  </button>
                  <button
                    type="button"
                    class="btn-primary inline-flex items-center gap-2 px-6"
                    :disabled="isSaving"
                    @click="onSaveAddl"
                  >
                    <span>{{ isSaving ? (locale === 'en' ? 'Saving...' : 'Menyimpan...') : (locale === 'en' ? 'Save All Data' : 'Simpan Semua Data') }}</span>
                    <Check class="w-4 h-4 stroke-[2.5]" />
                  </button>
                </div>
              </div>
            </div>
          </template>
        </main>

        <!-- Quick Job Vacancies CTA Card (Mobile View Only: Placed at the very bottom so it doesn't disturb form filling) -->
        <div class="lg:hidden col-span-1 mt-2 mb-4">
          <div class="bg-slate-900 text-white rounded-2xl p-5 shadow-sm">
            <h4 class="text-sm font-bold tracking-tight">{{ locale === 'en' ? 'Explore Career Opportunities' : 'Cari Peluang Karir' }}</h4>
            <p class="text-xs text-slate-300 mt-1 leading-relaxed">
              {{ locale === 'en' ? 'Browse open positions and apply directly once your profile is ready.' : 'Lihat posisi yang sedang dibuka dan lamar secara langsung begitu profil Anda siap.' }}
            </p>
            <div class="mt-4">
              <button
                v-if="!profile?.is_eligible_to_apply"
                type="button"
                @click="isIncompleteModalOpen = true"
                class="w-full text-center py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-bold transition-all shadow-sm shadow-red-600/20 cursor-pointer"
              >
                {{ locale === 'en' ? 'View Job Openings' : 'Lihat Lowongan Pekerjaan' }}
              </button>
              <NuxtLink
                v-else
                to="/karir"
                class="block w-full text-center py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-bold transition-all shadow-sm shadow-red-600/20"
              >
                {{ locale === 'en' ? 'View Job Openings' : 'Lihat Lowongan Pekerjaan' }}
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ════════ MODALS ════════ -->

    <!-- Modal Pendidikan -->
    <Teleport to="body">
      <div v-if="educationModal" class="modal-overlay" @click.self="educationModal = false">
        <div class="modal-card">
          <div class="modal-header">
            <h3 class="text-sm font-bold text-slate-900">
              {{ editingEducation ? (locale === 'en' ? 'Edit Education History' : 'Edit Riwayat Pendidikan') : (locale === 'en' ? 'Add Education History' : 'Tambah Riwayat Pendidikan') }}
            </h3>
            <button @click="educationModal = false" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
              <X class="w-4 h-4" />
            </button>
          </div>
          <div class="p-5 space-y-3.5 max-h-[75vh] overflow-y-auto">
            <div>
              <label class="form-label">{{ locale === 'en' ? 'Education Level' : 'Jenjang Pendidikan' }} <span class="text-red-500">*</span></label>
              <select v-model="eduForm.level" class="form-input">
                <option value="" disabled selected hidden>{{ locale === 'en' ? 'Select Level' : 'Pilih Jenjang' }}</option>
                <option v-for="l in educationLevels" :key="l">{{ l }}</option>
              </select>
            </div>
            <div>
              <label class="form-label">{{ locale === 'en' ? 'Educational Institution Name' : 'Nama Instansi Pendidikan' }} <span class="text-red-500">*</span></label>
              <input v-model="eduForm.institution_name" class="form-input" :placeholder="locale === 'en' ? 'School / University name' : 'Nama sekolah / universitas'" />
            </div>
            <div>
              <label class="form-label">{{ locale === 'en' ? 'Major / Study Program' : 'Jurusan / Program Studi' }} <span class="text-red-500">*</span></label>
              <input v-model="eduForm.major" class="form-input" :placeholder="locale === 'en' ? 'e.g. Mechanical Engineering / Science' : 'Contoh: Teknik Mesin / IPA'" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="form-label">{{ locale === 'en' ? 'Start Year' : 'Tahun Masuk' }} <span class="text-red-500">*</span></label>
                <select v-model.number="eduForm.start_year" class="form-input">
                  <option value="" disabled selected hidden>{{ locale === 'en' ? 'Select Year' : 'Pilih Tahun' }}</option>
                  <option v-for="y in yearsList" :key="y" :value="y">{{ y }}</option>
                </select>
              </div>
              <div>
                <label class="form-label">{{ locale === 'en' ? 'Graduation Year' : 'Tahun Lulus' }} <span v-if="!eduForm.is_current" class="text-red-500">*</span></label>
                <select v-model.number="eduForm.end_year" class="form-input" :disabled="eduForm.is_current">
                  <option value="" disabled selected hidden>{{ locale === 'en' ? 'Select Year' : 'Pilih Tahun' }}</option>
                  <option v-for="y in yearsList" :key="y" :value="y">{{ y }}</option>
                </select>
              </div>
            </div>
            <div class="flex items-center gap-2 pt-0.5">
              <input id="isCurrentEdu" type="checkbox" v-model="eduForm.is_current" class="w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500 cursor-pointer" />
              <label for="isCurrentEdu" class="text-xs text-slate-700 cursor-pointer">{{ locale === 'en' ? 'Currently pursuing studies (not yet graduated)' : 'Saat ini masih menempuh studi (belum lulus)' }}</label>
            </div>
            <div class="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label class="form-label">{{ locale === 'en' ? 'Grade / GPA' : 'Nilai / IPK' }} <span class="text-red-500">*</span></label>
                <input v-model.number="eduForm.gpa" type="number" step="0.01" class="form-input" :placeholder="locale === 'en' ? 'e.g. 3.50' : 'Contoh: 3.50'" />
                <div class="text-[10px] text-slate-400 mt-1">{{ locale === 'en' ? 'Use decimal point (.)' : 'Gunakan tanda titik (.)' }}</div>
              </div>
              <div>
                <label class="form-label">{{ locale === 'en' ? 'Maximum Scale' : 'Skala Maksimal' }} <span class="text-red-500">*</span></label>
                <input v-model.number="eduForm.gpa_max" type="number" step="0.01" class="form-input" :placeholder="locale === 'en' ? 'e.g. 4.00' : 'Contoh: 4.00'" />
                <div class="text-[10px] text-slate-400 mt-1">{{ locale === 'en' ? 'Standard 4.00 or 100' : 'Standar 4.00 atau 100' }}</div>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn-secondary" @click="educationModal = false">{{ locale === 'en' ? 'Cancel' : 'Batal' }}</button>
            <button class="btn-primary" :disabled="isSaving" @click="onSaveEducation">
              {{ isSaving ? (locale === 'en' ? 'Saving...' : 'Menyimpan...') : (locale === 'en' ? 'Save Data' : 'Simpan Data') }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Modal Pengalaman Kerja / Organisasi -->
    <Teleport to="body">
      <div v-if="experienceModal" class="modal-overlay" @click.self="experienceModal = false">
        <div class="modal-card max-w-lg">
          <div class="modal-header">
            <h3 class="text-sm font-bold text-slate-900">
              {{ editingExperience ? (locale === 'en' ? 'Edit' : 'Edit') : (locale === 'en' ? 'Add' : 'Tambah') }} {{ expForm.type === 'work' ? (locale === 'en' ? 'Work Experience' : 'Pengalaman Kerja') : (locale === 'en' ? 'Organizational Experience' : 'Pengalaman Organisasi') }}
            </h3>
            <button @click="experienceModal = false" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
              <X class="w-4 h-4" />
            </button>
          </div>

          <!-- Body Pengalaman Kerja -->
          <div v-if="expForm.type === 'work'" class="p-5 space-y-3.5 max-h-[75vh] overflow-y-auto">
            <div>
              <label class="form-label">{{ locale === 'en' ? 'Employment Status' : 'Status Hubungan Kerja' }} <span class="text-red-500">*</span></label>
              <select v-model="expForm.employment_type" class="form-input">
                <option value="" disabled selected hidden>{{ locale === 'en' ? 'Select Employment Status' : 'Pilih Status Hubungan Kerja' }}</option>
                <option v-for="t in ['Tetap','Kontrak','Magang','Paruh Waktu','Freelance']" :key="t" :value="t">
                  {{ locale === 'en' ? (t === 'Tetap' ? 'Permanent' : t === 'Kontrak' ? 'Contract' : t === 'Magang' ? 'Internship' : t === 'Paruh Waktu' ? 'Part-Time' : 'Freelance') : t }}
                </option>
              </select>
            </div>

            <div>
              <label class="form-label">{{ locale === 'en' ? 'Company Name' : 'Nama Perusahaan' }} <span class="text-red-500">*</span></label>
              <input v-model="expForm.company_name" class="form-input" :placeholder="locale === 'en' ? 'Company name or workplace' : 'Nama perusahaan atau tempat bekerja'" />
            </div>

            <div>
              <label class="form-label">{{ locale === 'en' ? 'Company Industry Type' : 'Tipe Industri Perusahaan' }} <span class="text-red-500">*</span></label>
              <input v-model="expForm.industry" class="form-input" :placeholder="locale === 'en' ? 'e.g. Manufacturing, Retail, IT, Logistics' : 'Contoh: Manufaktur, Retail, IT, Logistik'" />
            </div>

            <div>
              <label class="form-label">{{ locale === 'en' ? 'Position / Role' : 'Jabatan / Posisi' }} <span class="text-red-500">*</span></label>
              <input v-model="expForm.position" class="form-input" :placeholder="locale === 'en' ? 'e.g. Logistics Staff, Sales Supervisor' : 'Contoh: Staff Logistik, Sales Supervisor'" />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="form-label">{{ locale === 'en' ? 'Last Salary Amount' : 'Besaran Gaji Terakhir' }} <span class="text-red-500">*</span></label>
                <input v-model.number="expForm.last_salary" type="number" class="form-input font-mono" :placeholder="locale === 'en' ? 'Amount (numeric)' : 'Nominal (angka)'" />
              </div>
              <div>
                <label class="form-label">{{ locale === 'en' ? 'Salary Frequency' : 'Periode Gaji' }} <span class="text-red-500">*</span></label>
                <select v-model="expForm.salary_type" class="form-input">
                  <option value="Bulanan">{{ locale === 'en' ? 'Monthly' : 'Bulanan' }}</option>
                  <option value="Tahunan">{{ locale === 'en' ? 'Yearly' : 'Tahunan' }}</option>
                  <option value="Harian">{{ locale === 'en' ? 'Daily' : 'Harian' }}</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="form-label">{{ locale === 'en' ? 'Start Date' : 'Tanggal Mulai' }} <span class="text-red-500">*</span></label>
                <input v-model="expForm.start_date" type="date" class="form-input" />
              </div>
              <div>
                <label class="form-label">{{ locale === 'en' ? 'End Date' : 'Tanggal Berakhir' }} <span v-if="!expForm.is_current" class="text-red-500">*</span></label>
                <input v-model="expForm.end_date" type="date" class="form-input" :disabled="expForm.is_current" />
              </div>
            </div>

            <div class="flex items-center gap-2">
              <input id="expWorkCurrent" type="checkbox" v-model="expForm.is_current" class="w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500 cursor-pointer" />
              <label for="expWorkCurrent" class="text-xs text-slate-700 cursor-pointer">{{ locale === 'en' ? 'Still actively working here to present' : 'Masih aktif bekerja di sini sampai saat ini' }}</label>
            </div>

            <div>
              <label class="form-label">{{ locale === 'en' ? 'Job Description & Responsibilities' : 'Deskripsi Pekerjaan & Tanggung Jawab' }} <span class="text-red-500">*</span></label>
              <textarea v-model="expForm.description" class="form-input" rows="3" :placeholder="locale === 'en' ? 'Details of key duties and achievements...' : 'Rincian tugas pokok dan pencapaian selama bekerja...'" />
            </div>

            <div v-if="!expForm.is_current">
              <label class="form-label">{{ locale === 'en' ? 'Reason for Leaving' : 'Alasan Mengundurkan Diri' }} <span class="text-red-500">*</span></label>
              <textarea v-model="expForm.leave_reason" class="form-input" rows="2" :placeholder="locale === 'en' ? 'Reason for resigning or seeking new opportunities...' : 'Alasan berhenti atau mencari peluang baru...'" />
            </div>

            <!-- Referensi -->
            <div class="pt-3 border-t border-slate-100">
              <div class="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">{{ locale === 'en' ? 'Work Reference Contact' : 'Kontak Referensi Kerja' }}</div>
              <div class="space-y-3">
                <div>
                  <label class="form-label">{{ locale === 'en' ? 'Reference Full Name' : 'Nama Lengkap Referensi' }}</label>
                  <input v-model="expForm.ref_name" class="form-input" :placeholder="locale === 'en' ? 'Supervisor / colleague name' : 'Nama atasan / rekan kerja'" />
                </div>
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="form-label">{{ locale === 'en' ? 'Phone / WhatsApp No.' : 'No. Telepon / WhatsApp' }}</label>
                    <input v-model="expForm.ref_phone" class="form-input" placeholder="081234567890" />
                  </div>
                  <div>
                    <label class="form-label">{{ locale === 'en' ? 'Professional Relationship' : 'Hubungan Profesional' }}</label>
                    <select v-model="expForm.ref_relation" class="form-input">
                      <option value="" disabled selected hidden>{{ locale === 'en' ? 'Select' : 'Pilih' }}</option>
                      <option v-for="r in ['Atasan Langsung','Rekan Kerja','HRD Perusahaan','Lainnya']" :key="r" :value="r">
                        {{ locale === 'en' ? (r === 'Atasan Langsung' ? 'Direct Supervisor' : r === 'Rekan Kerja' ? 'Colleague' : r === 'HRD Perusahaan' ? 'Company HR' : 'Other') : r }}
                      </option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Body Pengalaman Organisasi -->
          <div v-else class="p-5 space-y-3.5 max-h-[75vh] overflow-y-auto">
            <div>
              <label class="form-label">{{ locale === 'en' ? 'Organization / Institution Name' : 'Nama Organisasi / Lembaga' }} <span class="text-red-500">*</span></label>
              <input v-model="expForm.company_name" class="form-input" :placeholder="locale === 'en' ? 'e.g. Student Council, Coding Community' : 'Contoh: BEM Fakultas, Komunitas Coding'" />
            </div>

            <div>
              <label class="form-label">{{ locale === 'en' ? 'Role / Position' : 'Jabatan / Peran' }} <span class="text-red-500">*</span></label>
              <input v-model="expForm.position" class="form-input" :placeholder="locale === 'en' ? 'e.g. Head of Department, Event Coordinator' : 'Contoh: Ketua Departemen, Koordinator Acara'" />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="form-label">{{ locale === 'en' ? 'Start Period' : 'Periode Mulai' }} <span class="text-red-500">*</span></label>
                <input v-model="expForm.start_date" type="date" class="form-input" />
              </div>
              <div>
                <label class="form-label">{{ locale === 'en' ? 'End Period' : 'Periode Selesai' }} <span v-if="!expForm.is_current" class="text-red-500">*</span></label>
                <input v-model="expForm.end_date" type="date" class="form-input" :disabled="expForm.is_current" />
              </div>
            </div>

            <div class="flex items-center gap-2">
              <input id="expOrgCurrent" type="checkbox" v-model="expForm.is_current" class="w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500 cursor-pointer" />
              <label for="expOrgCurrent" class="text-xs text-slate-700 cursor-pointer">{{ locale === 'en' ? 'Still active in this organization' : 'Masih aktif dalam organisasi ini' }}</label>
            </div>

            <div>
              <label class="form-label">{{ locale === 'en' ? 'Activity Description & Contributions' : 'Deskripsi Kegiatan & Kontribusi' }} <span class="text-red-500">*</span></label>
              <textarea v-model="expForm.description" class="form-input" rows="3" :placeholder="locale === 'en' ? 'Responsibilities and implemented programs...' : 'Tanggung jawab dan program yang dijalankan...'" />
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn-secondary" @click="experienceModal = false">{{ locale === 'en' ? 'Cancel' : 'Batal' }}</button>
            <button class="btn-primary" :disabled="isSaving" @click="onSaveExperience">
              {{ isSaving ? (locale === 'en' ? 'Saving...' : 'Menyimpan...') : (locale === 'en' ? 'Save Data' : 'Simpan Data') }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Modal Kompetensi -->
    <Teleport to="body">
      <div v-if="compModal" class="modal-overlay" @click.self="compModal = false">
        <div class="modal-card">
          <div class="modal-header">
            <h3 class="text-sm font-bold text-slate-900">{{ editingCompetency ? (locale === 'en' ? 'Edit Competency' : 'Edit Kompetensi') : (locale === 'en' ? 'Add Competency' : 'Tambah Kompetensi') }}</h3>
            <button @click="compModal = false" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
              <X class="w-4 h-4" />
            </button>
          </div>
          <div class="p-5 space-y-3.5">
            <div>
              <label class="form-label">{{ locale === 'en' ? 'Competency Category' : 'Kategori Kompetensi' }} <span class="text-red-500">*</span></label>
              <select v-model="compForm.type" class="form-input">
                <option value="skill">{{ locale === 'en' ? 'Technical Skill (Hard Skill)' : 'Keahlian Teknis (Hard Skill)' }}</option>
                <option value="software">{{ locale === 'en' ? 'Software & Workplace Tools' : 'Software & Alat Kerja' }}</option>
                <option value="language">{{ locale === 'en' ? 'Foreign Language Proficiency' : 'Penguasaan Bahasa Asing' }}</option>
              </select>
            </div>
            <div>
              <label class="form-label">{{ locale === 'en' ? 'Skill / Tool Name' : 'Nama Keahlian / Alat Kerja' }} <span class="text-red-500">*</span></label>
              <input v-model="compForm.name" class="form-input" :placeholder="locale === 'en' ? 'e.g. AutoCAD, Microsoft Excel, English' : 'Contoh: AutoCAD, Microsoft Excel, Bahasa Inggris'" />
            </div>
            <div>
              <label class="form-label">{{ locale === 'en' ? 'Proficiency Level' : 'Tingkat Penguasaan' }} <span class="text-red-500">*</span></label>
              <div class="flex items-center gap-1.5 mt-2">
                <button
                  type="button"
                  v-for="i in 5"
                  :key="i"
                  :class="[
                    'w-9 h-9 rounded-lg font-bold text-xs border transition-all cursor-pointer flex items-center justify-center',
                    i <= (compForm.level ?? 0)
                      ? 'bg-red-600 text-white border-red-600 shadow-sm'
                      : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                  ]"
                  @click="compForm.level = i"
                >
                  {{ i }}
                </button>
                <span class="ml-2 text-xs font-semibold text-slate-700">{{ levelLabel(compForm.level) }}</span>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn-secondary" @click="compModal = false">{{ locale === 'en' ? 'Cancel' : 'Batal' }}</button>
            <button class="btn-primary" :disabled="isSaving" @click="onSaveComp">
              {{ isSaving ? (locale === 'en' ? 'Saving...' : 'Menyimpan...') : (locale === 'en' ? 'Save Data' : 'Simpan Data') }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Modal Sertifikasi -->
    <Teleport to="body">
      <div v-if="certModal" class="modal-overlay" @click.self="certModal = false">
        <div class="modal-card">
          <div class="modal-header">
            <h3 class="text-sm font-bold text-slate-900">{{ editingCompetency ? (locale === 'en' ? 'Edit Certification' : 'Edit Sertifikasi') : (locale === 'en' ? 'Add Certification' : 'Tambah Sertifikasi') }}</h3>
            <button @click="certModal = false" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
              <X class="w-4 h-4" />
            </button>
          </div>
          <div class="p-5 space-y-3.5">
            <div>
              <label class="form-label">{{ locale === 'en' ? 'Certification / Training Name' : 'Nama Sertifikasi / Pelatihan' }} <span class="text-red-500">*</span></label>
              <input v-model="certForm.name" class="form-input" :placeholder="locale === 'en' ? 'e.g. Occupational Health & Safety Specialist, TOEFL' : 'Contoh: Ahli K3 Umum, Sertifikasi TOEFL'" />
            </div>
            <div>
              <label class="form-label">{{ locale === 'en' ? 'Issuing Organization' : 'Lembaga Penerbit Sertifikasi' }} <span class="text-red-500">*</span></label>
              <input v-model="certForm.issuer" class="form-input" :placeholder="locale === 'en' ? 'e.g. Ministry of Manpower, BNSP, ETS' : 'Contoh: Kemnaker RI, BNSP, ETS'" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="form-label">{{ locale === 'en' ? 'Issue Date' : 'Tanggal Penerbitan' }} <span class="text-red-500">*</span></label>
                <input v-model="certForm.issued_date" type="date" class="form-input" />
              </div>
              <div>
                <label class="form-label">{{ locale === 'en' ? 'Expiry Date' : 'Berlaku Sampai' }}</label>
                <input v-model="certForm.expiry_date" type="date" class="form-input" :disabled="certForm.no_expiry" />
              </div>
            </div>
            <div class="flex items-center gap-2">
              <input id="certNoExpiry" type="checkbox" v-model="certForm.no_expiry" class="w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500 cursor-pointer" />
              <label for="certNoExpiry" class="text-xs text-slate-700 cursor-pointer">{{ locale === 'en' ? 'Certificate has lifetime validity / no expiration' : 'Sertifikat berlaku seumur hidup / tanpa batas masa berlaku' }}</label>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn-secondary" @click="certModal = false">{{ locale === 'en' ? 'Cancel' : 'Batal' }}</button>
            <button class="btn-primary" :disabled="isSaving" @click="onSaveCert">
              {{ isSaving ? (locale === 'en' ? 'Saving...' : 'Menyimpan...') : (locale === 'en' ? 'Save Data' : 'Simpan Data') }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Modal Photo Preview (Lihat Foto Profil Original) -->
    <Teleport to="body">
      <div v-if="photoPreviewModal && currentPhotoUrl" class="modal-overlay" @click.self="photoPreviewModal = false">
        <div class="bg-white rounded-2xl shadow-xl max-w-md w-full p-5 border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <div class="flex items-center gap-2">
              <Camera class="w-4 h-4 text-red-600" />
              <h3 class="text-sm font-bold text-slate-900">{{ locale === 'en' ? 'View Profile Photo' : 'Lihat Foto Profil' }}</h3>
            </div>
            <button @click="photoPreviewModal = false" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors">
              <X class="w-4 h-4" />
            </button>
          </div>

          <!-- Original Photo Container (Full Aspect Ratio) -->
          <div class="max-h-[60vh] rounded-xl overflow-hidden border border-slate-200 bg-slate-950/5 flex items-center justify-center mb-4 p-2 shadow-inner">
            <img :src="currentPhotoUrl" :alt="locale === 'en' ? 'Profile Photo' : 'Foto Profil'" class="max-h-[55vh] max-w-full w-auto h-auto rounded-lg object-contain mx-auto shadow-sm" />
          </div>

          <div class="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              class="px-3.5 py-2 bg-red-50 text-red-600 hover:bg-red-100 text-xs font-semibold rounded-xl border border-red-200 transition-colors cursor-pointer"
              @click="onDeletePhoto"
            >
              {{ locale === 'en' ? 'Delete Photo' : 'Hapus Foto' }}
            </button>
            <div class="flex gap-2">
              <button
                type="button"
                class="btn-secondary text-xs"
                @click="photoInputRef?.click(); photoPreviewModal = false"
              >
                {{ locale === 'en' ? 'Change File' : 'Ganti File' }}
              </button>
              <button
                type="button"
                class="btn-primary text-xs"
                @click="photoPreviewModal = false"
              >
                {{ locale === 'en' ? 'Close' : 'Tutup' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- ════════ CV AUTO-FILL MODAL ════════ -->
    <Teleport to="body">
      <div
        v-if="isCvModalOpen"
        class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto"
        @click.self="closeCvAutoFillModal"
      >
        <div class="bg-white rounded-3xl shadow-2xl max-w-2xl w-full border border-slate-200/90 overflow-hidden my-8">
          
          <!-- Modal Header -->
          <div class="px-6 py-5 bg-gradient-to-r from-red-700 via-red-600 to-red-500 text-white flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-xs flex items-center justify-center border border-white/25">
                <Sparkles class="w-5 h-5 text-white/90" />
              </div>
              <div>
                <h3 class="text-base font-bold text-white tracking-tight flex items-center gap-2">
                  <span>{{ locale === 'en' ? 'Auto-Fill Profile from CV' : 'Isi Profil Otomatis dari CV' }}</span>
                  <span class="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-white/20 text-white border border-white/30">
                    AI Parser
                  </span>
                </h3>
                <p class="text-xs text-red-100/90 mt-0.5">
                  {{ locale === 'en' ? 'Extract personal, education, and career details directly from your PDF' : 'Ekstrak data diri, pendidikan, dan pengalaman kerja langsung dari berkas PDF Anda' }}
                </p>
              </div>
            </div>
            <button
              v-if="!isParsingCv && !isApplyingCv"
              type="button"
              @click="closeCvAutoFillModal"
              class="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X class="w-4 h-4" />
            </button>
          </div>

          <!-- Modal Body -->
          <div class="p-6">
            
            <!-- STEP 1: Upload Dropzone (When not parsed yet) -->
            <div v-if="!parsedCvData && !isParsingCv">
              <div
                @dragover="onCvDragOver"
                @dragleave="onCvDragLeave"
                @drop="onCvDrop"
                @click="autoFillCvInputRef?.click()"
                :class="[
                  'border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3 group',
                  isDraggingCv
                    ? 'border-red-500 bg-red-50/70 scale-[0.99]'
                    : 'border-slate-300 hover:border-red-400 bg-slate-50/60 hover:bg-red-50/20'
                ]"
              >
                <input
                  ref="autoFillCvInputRef"
                  type="file"
                  accept=".pdf,application/pdf"
                  class="hidden"
                  @change="onCvFileChange"
                />

                <div class="w-16 h-16 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shadow-inner group-hover:scale-105 group-hover:bg-red-600 group-hover:text-white transition-all">
                  <UploadCloud class="w-8 h-8" />
                </div>

                <div>
                  <p class="text-sm font-bold text-slate-800 group-hover:text-red-600 transition-colors">
                    {{ locale === 'en' ? 'Click to select or drag & drop your CV file' : 'Klik untuk memilih atau seret berkas CV ke sini' }}
                  </p>
                  <p class="text-xs text-slate-500 mt-1">
                    {{ locale === 'en' ? 'PDF format only, maximum size 5 MB' : 'Format PDF resmi, ukuran maksimal 5 MB' }}
                  </p>
                </div>

                <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-white border border-slate-200 text-slate-600 shadow-2xs mt-1">
                  <FileText class="w-3.5 h-3.5 text-red-600" />
                  <span>{{ locale === 'en' ? 'Standard or Canva PDF supported' : 'Mendukung format PDF standar, LinkedIn, maupun Canva' }}</span>
                </div>
              </div>

              <!-- Notice on how it works -->
              <div class="mt-4 p-4 rounded-xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-3 text-xs text-amber-900 leading-relaxed">
                <AlertCircle class="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span class="font-bold">{{ locale === 'en' ? 'How it works:' : 'Catatan penting:' }}</span>
                  {{ locale === 'en' 
                    ? 'Data found in your CV will fill the profile inputs. Private details not found in CVs (such as NIK KTP, emergency contacts, and health declarations) will stay blank and must be filled manually.'
                    : 'Informasi yang ada di CV akan otomatis masuk ke formulir. Data pribadi yang biasanya tidak dicantumkan di CV (seperti NIK KTP, kontak keluarga/darurat, dan formulir kesehatan) tetap harus Anda lengkapi secara manual.' }}
                </div>
              </div>
            </div>

            <!-- STEP 2: Loading State (AI Parsing in progress) -->
            <div v-else-if="isParsingCv" class="py-12 px-6 flex flex-col items-center justify-center text-center">
              <div class="relative w-20 h-20 mb-6">
                <div class="absolute inset-0 rounded-full border-4 border-red-100 animate-ping opacity-60" />
                <div class="w-20 h-20 rounded-full border-4 border-red-600 border-t-transparent animate-spin flex items-center justify-center">
                  <Sparkles class="w-8 h-8 text-red-600 animate-pulse" />
                </div>
              </div>

              <h4 class="text-base font-bold text-slate-900 mb-1">
                {{ locale === 'en' ? 'Analyzing your CV with AI...' : 'Menganalisis berkas CV Anda...' }}
              </h4>
              <p class="text-xs text-slate-500 max-w-sm leading-relaxed mb-4">
                {{ cvFileSelected?.name || 'CV Document' }}
              </p>

              <div class="w-full max-w-xs space-y-2 text-left bg-slate-50 p-4 rounded-xl border border-slate-200/80 text-xs text-slate-600">
                <div class="flex items-center gap-2">
                  <CheckCircle2 class="w-4 h-4 text-emerald-600" />
                  <span>{{ locale === 'en' ? 'Reading PDF structure' : 'Membaca struktur dokumen PDF' }}</span>
                </div>
                <div class="flex items-center gap-2">
                  <div class="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
                  <span class="font-semibold text-slate-800">{{ locale === 'en' ? 'Extracting personal & work history' : 'Mengekstrak data diri & riwayat kerja' }}</span>
                </div>
                <div class="flex items-center gap-2 text-slate-400">
                  <div class="w-3.5 h-3.5 rounded-full border border-slate-300" />
                  <span>{{ locale === 'en' ? 'Mapping form fields' : 'Menyiapkan isian formulir profil' }}</span>
                </div>
              </div>
            </div>

            <!-- STEP 3: Preview Extracted Data & Confirmation -->
            <div v-else-if="parsedCvData" class="space-y-5">
              
              <div class="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
                <CheckCircle2 class="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div class="text-xs text-emerald-900 flex-1">
                  <div class="flex items-center justify-between gap-2 flex-wrap">
                    <p class="font-bold text-emerald-950 text-sm">
                      {{ locale === 'en' ? 'CV Successfully Parsed!' : 'Dokumen CV Berhasil Diekstrak!' }}
                    </p>
                    <span
                      v-if="parsedCvData.provider === 'gemini'"
                      class="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-600 text-white"
                    >
                      <Sparkles class="w-3 h-3 text-amber-300" />
                      Google Gemini AI
                    </span>
                    <span
                      v-else-if="parsedCvData.provider === 'groq'"
                      class="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-violet-600 text-white"
                    >
                      <Zap class="w-3 h-3 text-amber-300" />
                      Groq Llama 3.3
                    </span>
                    <span
                      v-else
                      class="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-slate-200 text-slate-700"
                    >
                      <FileText class="w-3 h-3 text-red-600" />
                      Smart ATS Parser
                    </span>
                  </div>
                  <p class="mt-0.5">
                    {{ locale === 'en' 
                      ? 'Review the extracted information below. Click "Apply to Profile" to automatically fill your career form.' 
                      : 'Berikut rangkuman data yang ditemukan di CV Anda. Klik "Terapkan ke Formulir" untuk memasukkan data secara otomatis.' }}
                  </p>
                </div>
              </div>

              <!-- Summary Cards Grid -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
                
                <!-- Data Diri Card -->
                <div class="bg-slate-50 rounded-xl p-3.5 border border-slate-200">
                  <div class="flex items-center gap-2 mb-2 pb-2 border-b border-slate-200">
                    <User class="w-4 h-4 text-red-600" />
                    <span class="text-xs font-bold text-slate-900">{{ locale === 'en' ? 'Personal Data' : 'Data Diri' }}</span>
                  </div>
                  <div class="space-y-1 text-xs text-slate-600">
                    <div><span class="font-semibold text-slate-800">{{ locale === 'en' ? 'Name:' : 'Nama:' }}</span> {{ parsedCvData.parsed.personal_data?.full_name || '-' }}</div>
                    <div><span class="font-semibold text-slate-800">{{ locale === 'en' ? 'Phone:' : 'No HP:' }}</span> {{ parsedCvData.parsed.personal_data?.phone || '-' }}</div>
                    <div><span class="font-semibold text-slate-800">{{ locale === 'en' ? 'Email:' : 'Email:' }}</span> {{ parsedCvData.parsed.personal_data?.email || '-' }}</div>
                    <div><span class="font-semibold text-slate-800">{{ locale === 'en' ? 'Location:' : 'Domisili:' }}</span> {{ parsedCvData.parsed.personal_data?.city ? `${parsedCvData.parsed.personal_data.city}, ${parsedCvData.parsed.personal_data.province || ''}` : '-' }}</div>
                    <div v-if="parsedCvData.parsed.personal_data?.description" class="line-clamp-2 text-[11px] text-slate-500 italic mt-1 bg-white p-1.5 rounded border border-slate-200">
                      "{{ parsedCvData.parsed.personal_data.description }}"
                    </div>
                  </div>
                </div>

                <!-- Pendidikan Card -->
                <div class="bg-slate-50 rounded-xl p-3.5 border border-slate-200">
                  <div class="flex items-center justify-between mb-2 pb-2 border-b border-slate-200">
                    <div class="flex items-center gap-2">
                      <GraduationCap class="w-4 h-4 text-red-600" />
                      <span class="text-xs font-bold text-slate-900">{{ locale === 'en' ? 'Education' : 'Pendidikan' }}</span>
                    </div>
                    <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                      {{ parsedCvData.parsed.educations?.length || 0 }} {{ locale === 'en' ? 'Items' : 'Data' }}
                    </span>
                  </div>
                  <div v-if="parsedCvData.parsed.educations && parsedCvData.parsed.educations.length > 0" class="space-y-1.5 text-xs text-slate-600">
                    <div v-for="(edu, idx) in parsedCvData.parsed.educations.slice(0, 3)" :key="idx" class="border-l-2 border-red-500 pl-2">
                      <div class="font-bold text-slate-800">{{ edu.institution_name }}</div>
                      <div class="text-[11px] text-slate-500">
                        {{ edu.level }}
                        <span v-if="edu.major">· {{ edu.major }}</span>
                        <span v-if="edu.start_year || edu.end_year"> ({{ edu.start_year ? `${edu.start_year} - ` : '' }}{{ edu.is_current ? 'Sekarang' : (edu.end_year || '') }})</span>
                        <span v-if="edu.gpa" class="font-semibold text-emerald-700"> · IPK {{ edu.gpa }}</span>
                      </div>
                    </div>
                    <div v-if="parsedCvData.parsed.educations.length > 3" class="text-[11px] text-slate-400 italic">
                      +{{ parsedCvData.parsed.educations.length - 3 }} {{ locale === 'en' ? 'more entries' : 'pendidikan lainnya' }}
                    </div>
                  </div>
                  <div v-else class="text-xs text-slate-400 italic">
                    {{ locale === 'en' ? 'No education history detected' : 'Tidak ada riwayat pendidikan terdeteksi' }}
                  </div>
                </div>

                <!-- Pengalaman Kerja Card -->
                <div class="bg-slate-50 rounded-xl p-3.5 border border-slate-200">
                  <div class="flex items-center justify-between mb-2 pb-2 border-b border-slate-200">
                    <div class="flex items-center gap-2">
                      <Briefcase class="w-4 h-4 text-red-600" />
                      <span class="text-xs font-bold text-slate-900">{{ locale === 'en' ? 'Work Experience' : 'Pengalaman Kerja' }}</span>
                    </div>
                    <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                      {{ parsedCvData.parsed.experiences?.length || 0 }} {{ locale === 'en' ? 'Items' : 'Data' }}
                    </span>
                  </div>
                  <div v-if="parsedCvData.parsed.experiences && parsedCvData.parsed.experiences.length > 0" class="space-y-1.5 text-xs text-slate-600">
                    <div v-for="(exp, idx) in parsedCvData.parsed.experiences.slice(0, 3)" :key="idx" class="border-l-2 border-red-500 pl-2">
                      <div class="font-bold text-slate-800">{{ exp.position }}</div>
                      <div class="text-[11px] text-slate-500">{{ exp.company_name }} <span v-if="exp.employment_type">({{ exp.employment_type }})</span></div>
                    </div>
                    <div v-if="parsedCvData.parsed.experiences.length > 3" class="text-[11px] text-slate-400 italic">
                      +{{ parsedCvData.parsed.experiences.length - 3 }} {{ locale === 'en' ? 'more experiences' : 'pengalaman lainnya' }}
                    </div>
                  </div>
                  <div v-else class="text-xs text-slate-400 italic">
                    {{ locale === 'en' ? 'Fresh Graduate / No experience found' : 'Tidak ada riwayat kerja terdeteksi' }}
                  </div>
                </div>

                <!-- Keahlian Card -->
                <div class="bg-slate-50 rounded-xl p-3.5 border border-slate-200">
                  <div class="flex items-center justify-between mb-2 pb-2 border-b border-slate-200">
                    <div class="flex items-center gap-2">
                      <Award class="w-4 h-4 text-red-600" />
                      <span class="text-xs font-bold text-slate-900">{{ locale === 'en' ? 'Competencies' : 'Keahlian' }}</span>
                    </div>
                    <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                      {{ parsedCvData.parsed.competencies?.length || 0 }} {{ locale === 'en' ? 'Skills' : 'Keahlian' }}
                    </span>
                  </div>
                  <div v-if="parsedCvData.parsed.competencies && parsedCvData.parsed.competencies.length > 0" class="flex flex-wrap gap-1.5">
                    <span
                      v-for="(comp, idx) in parsedCvData.parsed.competencies.slice(0, 6)"
                      :key="idx"
                      class="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-white border border-slate-200 text-slate-700"
                    >
                      {{ comp.name }}
                    </span>
                    <span v-if="parsedCvData.parsed.competencies.length > 6" class="text-[11px] text-slate-400 self-center">
                      +{{ parsedCvData.parsed.competencies.length - 6 }} {{ locale === 'en' ? 'more' : 'lainnya' }}
                    </span>
                  </div>
                  <div v-else class="text-xs text-slate-400 italic">
                    {{ locale === 'en' ? 'No skills detected' : 'Tidak ada keahlian terdeteksi' }}
                  </div>
                </div>

              </div>

              <!-- Missing Checklist (Kolom yang Tidak Ada di CV dan Wajib Diisi Pelamar) -->
              <div class="p-4 rounded-xl bg-amber-50/90 border border-amber-200">
                <div class="flex items-center gap-2 text-xs font-bold text-amber-900 mb-2">
                  <AlertTriangle class="w-4 h-4 text-amber-600" />
                  <span>{{ locale === 'en' ? 'Information NOT in CV (Must be completed manually):' : 'Data yang TIDAK ADA di CV (Wajib Anda lengkapi secara manual):' }}</span>
                </div>
                <ul class="text-xs text-amber-800 space-y-1 pl-6 list-disc">
                  <li><strong>NIK (KTP 16 digit)</strong> {{ locale === 'en' ? 'in Step 01 (Required)' : 'pada Langkah 01 Data Diri (Wajib)' }}</li>
                  <li><strong>{{ locale === 'en' ? 'Profile Photo' : 'Foto Profil Resmi' }}</strong> {{ locale === 'en' ? 'in Step 01 (Required)' : 'pada Langkah 01 Data Diri (Wajib)' }}</li>
                  <li><strong>{{ locale === 'en' ? 'Family & Emergency Contacts' : 'Hubungan Keluarga & Kontak Darurat' }}</strong> {{ locale === 'en' ? 'in Step 05' : 'pada Langkah 05' }}</li>
                  <li><strong>{{ locale === 'en' ? 'Health Screening (19 items)' : 'Screening Kesehatan (19 Pertanyaan)' }}</strong> {{ locale === 'en' ? 'in Step 06' : 'pada Langkah 06' }}</li>
                  <li><strong>{{ locale === 'en' ? 'Salary Expectation & Willingness' : 'Ekspektasi Gaji & Kesiapan Kerja' }}</strong> {{ locale === 'en' ? 'in Step 07' : 'pada Langkah 07' }}</li>
                </ul>
              </div>

              <!-- Options -->
              <div class="flex items-center gap-2 pt-1">
                <input
                  id="replaceExistingCheckbox"
                  type="checkbox"
                  v-model="replaceExistingOnApply"
                  class="rounded border-slate-300 text-red-600 focus:ring-red-500 cursor-pointer"
                />
                <label for="replaceExistingCheckbox" class="text-xs text-slate-600 cursor-pointer select-none">
                  {{ locale === 'en' ? 'Replace existing education and work entries with this CV data' : 'Ganti riwayat pendidikan & pengalaman lama dengan data dari CV ini' }}
                </label>
              </div>

            </div>

          </div>

          <!-- Modal Footer -->
          <div class="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
            <button
              v-if="parsedCvData"
              type="button"
              @click="parsedCvData = null; cvFileSelected = null"
              class="text-xs font-bold text-slate-600 hover:text-slate-800 px-3 py-2 rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer"
            >
              {{ locale === 'en' ? 'Upload Different CV' : 'Ganti Berkas CV' }}
            </button>
            <div v-else />

            <div class="flex items-center gap-2">
              <button
                type="button"
                @click="closeCvAutoFillModal"
                :disabled="isParsingCv || isApplyingCv"
                class="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-50"
              >
                {{ locale === 'en' ? 'Cancel' : 'Batal' }}
              </button>

              <button
                v-if="parsedCvData"
                type="button"
                @click="onApplyParsedCv"
                :disabled="isApplyingCv"
                class="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 active:scale-95 text-xs font-bold text-white transition-all shadow-md shadow-red-600/20 flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <div v-if="isApplyingCv" class="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <Sparkles v-else class="w-4 h-4 text-amber-300" />
                <span>{{ locale === 'en' ? 'Apply to Profile Form' : 'Terapkan & Isi Formulir Otomatis' }}</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </Teleport>

    <!-- Incomplete Checklist Modal -->
    <CareerIncompleteModal v-model="isIncompleteModalOpen" :items="incompleteItemsList" />
  </div>
</template>

<style scoped>
.form-label {
  @apply block text-xs font-semibold text-slate-700 tracking-wide uppercase mb-1.5;
}
.form-input {
  @apply w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 bg-white outline-none focus:border-red-600 focus:ring-2 focus:ring-red-500/10 transition-all;
}
.btn-primary {
  @apply px-4 py-2.5 bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs sm:text-sm font-bold rounded-xl transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer;
}
.btn-secondary {
  @apply px-3.5 py-2.5 bg-white border border-slate-200 text-slate-700 text-xs sm:text-sm font-semibold rounded-xl hover:bg-slate-50 hover:border-slate-300 hover:text-red-600 transition-colors cursor-pointer;
}
.modal-overlay {
  @apply fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4;
}
.modal-card {
  @apply bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[85vh] overflow-hidden flex flex-col border border-slate-200;
}
.modal-header {
  @apply flex items-center justify-between px-5 py-4 border-b border-slate-100;
}
.modal-footer {
  @apply flex items-center justify-end gap-2.5 px-5 py-3.5 border-t border-slate-100 bg-slate-50/50;
}

@keyframes toastCountdown {
  from { width: 100%; }
  to { width: 0%; }
}
.toast-slide-enter-active, .toast-slide-leave-active {
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
.toast-slide-enter-from {
  transform: translateX(100%) scale(0.95);
  opacity: 0;
}
.toast-slide-leave-to {
  transform: translateX(60%) scale(0.95);
  opacity: 0;
}
</style>
