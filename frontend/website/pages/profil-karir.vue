<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import {
  Camera, Upload, FileText, Check, Plus, Pencil, Trash2, X, Move,
  ChevronRight, ChevronLeft, ChevronDown, ArrowRight, AlertCircle, Info,
  ExternalLink, RefreshCw, Eye, Sparkles, User, GraduationCap,
  Briefcase, Award, Users, HeartPulse, ClipboardCheck
} from 'lucide-vue-next'
import { useCareerProfile } from '~/composables/useCareerProfile'
import type {
  CareerEducation, CareerExperience, CareerCompetency,
  CareerFamily, CareerHealthScreening, CareerAdditionalInfo, CareerPersonalData
} from '~/composables/useCareerProfile'
import { useMemberAuth } from '~/composables/useMemberAuth'

definePageMeta({ layout: 'default' })

useSeoMeta({
  title: 'Profil Karir Saya — PT Kencana Maju Bersama',
  description: 'Lengkapi profil karir Anda untuk melamar lowongan pekerjaan di PT Kencana Maju Bersama.',
})

const { isLoggedIn, user, openAuthModal, initAuth } = useMemberAuth()
const {
  profile, isLoading, isSaving, fetchProfile,
  toggleOpenToWork, toggleFreshGraduate, uploadPhoto, deletePhoto, getPhotoUrl,
  savePersonalData, addEducation, updateEducation, deleteEducation,
  addExperience, updateExperience, deleteExperience,
  addCompetency, updateCompetency, deleteCompetency,
  addFamily, updateFamily, deleteFamily,
  saveHealthScreening, saveAdditionalInfo
} = useCareerProfile()

// ── Section Navigation ────────────────────────────────────
interface SectionItem {
  key: string
  num: string
  label: string
  shortLabel: string
  flag: string
}

const sectionList: SectionItem[] = [
  { key: 'personal',    num: '01', label: 'Data Diri',                 shortLabel: 'Data Diri',    flag: 'personal_done' },
  { key: 'education',   num: '02', label: 'Pendidikan Terakhir',       shortLabel: 'Pendidikan',   flag: 'education_done' },
  { key: 'experience',  num: '03', label: 'Pengalaman Kerja',          shortLabel: 'Pengalaman',   flag: 'experience_done' },
  { key: 'competency',  num: '04', label: 'Kompetensi & Sertifikasi',  shortLabel: 'Kompetensi',   flag: 'competency_done' },
  { key: 'family',      num: '05', label: 'Hubungan Keluarga',        shortLabel: 'Keluarga',     flag: 'family_done' },
  { key: 'health',      num: '06', label: 'Screening Kesehatan',       shortLabel: 'Kesehatan',    flag: 'health_done' },
  { key: 'additional',  num: '07', label: 'Informasi Tambahan',        shortLabel: 'Info Tambahan',flag: 'additional_done' },
]

const activeSection = ref('personal')
const currentIndex = computed(() => sectionList.findIndex(s => s.key === activeSection.value))
const sectionDone = (flag: string) => {
  if (flag === 'personal_done') {
    return !!(profile.value?.sections as any)?.personal_done && !!profile.value?.photo_path
  }
  return !!(profile.value?.sections as any)?.[flag]
}

const completedSectionsCount = computed(() => {
  if (!profile.value?.sections) return 0
  return sectionList.filter(s => sectionDone(s.flag)).length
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
const levelLabel = (l?: number) => ['', 'Sangat Dasar', 'Dasar', 'Menengah', 'Mahir', 'Ahli'][l ?? 0] ?? '-'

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
const healthConditionsCol1 = [
  { key: 'blood_pressure', label: 'Tekanan darah (hipertensi / hipotensi)' },
  { key: 'stroke', label: 'Gangguan pembuluh darah otak (stroke)' },
  { key: 'lung_disease', label: 'Paru-paru, TBC, Asthma, bronkitis, sesak napas' },
  { key: 'liver_gallbladder', label: 'Hepatitis, batu empedu, infeksi kantung empedu' },
  { key: 'kidney_disease', label: 'Penyakit ginjal, batu ginjal, saluran kemih' },
  { key: 'bone_disorder', label: 'Penyakit tulang punggung, otot, sendi' },
  { key: 'skin_disease', label: 'Gangguan kulit menahun' },
  { key: 'hemorrhoid_prostate', label: 'Wasir, hernia, prostat, gangguan kelenjar' },
  { key: 'mental_disorder', label: 'Gangguan mental dan jiwa' },
  { key: 'substance_abuse', label: 'Ketergantungan obat / alkohol / zat adiktif' },
]

const healthConditionsCol2 = [
  { key: 'blood_disorder', label: 'Kelainan darah (anemia kronis, hemofilia)' },
  { key: 'vertigo_headache', label: 'Sakit kepala terus-menerus, vertigo akut' },
  { key: 'heart_disease', label: 'Penyakit jantung, nyeri dada kronis' },
  { key: 'diabetes', label: 'Kencing manis (diabetes mellitus)' },
  { key: 'digestive_disorder', label: 'Gangguan pencernaan, tukak lambung kronis' },
  { key: 'epilepsy_nerve', label: 'Gangguan saraf, kejang / epilepsi' },
  { key: 'tumor_growth', label: 'Tumor atau pertumbuhan abnormal' },
  { key: 'severe_injury', label: 'Cedera fisik berat yang membatasi gerak' },
  { key: 'reproductive_disorder', label: 'Gangguan sistem reproduksi' },
]

const healthForm = ref<Partial<CareerHealthScreening>>({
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

const initHealthForm = () => {
  const h = profile.value?.health_screening
  if (h) healthForm.value = { ...h }
}

const onSaveHealth = async (advanceToNext = true) => {
  const result = await saveHealthScreening(healthForm.value)
  if (result.success) {
    showToast('success', 'Screening kesehatan berhasil disimpan.')
    if (advanceToNext) {
      activeSection.value = 'additional'
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    return true
  } else {
    showToast('error', getErrorMessage(result, 'Gagal menyimpan data kesehatan.'))
    return false
  }
}

// ── SECTION 7: INFORMASI TAMBAHAN ─────────────────────────
const availableInOptions = [
  { value: 'Secepatnya', label: 'Secepatnya' },
  { value: '2 Minggu', label: '2 Minggu' },
  { value: '1 Bulan', label: '1 Bulan' },
  { value: '2 Bulan', label: '2 Bulan' },
  { value: '3 Bulan', label: '3 Bulan' },
]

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
})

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
  if (currentIndex.value < sectionList.length - 1) {
    activeSection.value = sectionList[currentIndex.value + 1].key
    if (typeof window !== 'undefined') {
      if (!scrollToFormOnMobile()) {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    }
  }
}

const goToPrevSection = () => {
  if (currentIndex.value > 0) {
    activeSection.value = sectionList[currentIndex.value - 1].key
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

    <div class="max-w-6xl mx-auto px-4 sm:px-6 pt-20 sm:pt-22">

      <!-- Breadcrumb Navigation -->
      <nav class="flex items-center gap-2 text-xs sm:text-sm mb-4" aria-label="Breadcrumb">
        <NuxtLink to="/karir" class="text-slate-500 hover:text-red-600 transition-colors font-medium">
          Karir
        </NuxtLink>
        <span class="text-slate-300">/</span>
        <span class="text-slate-900 font-semibold">Profil Karir Saya</span>
      </nav>

      <!-- Top Header Card (Modern Candidate Dashboard Hub) -->
      <div class="bg-white rounded-2xl border-t-4 border-t-red-600 border-x border-b border-slate-200/90 mb-6 shadow-sm overflow-hidden">
        <!-- Main Info Row -->
        <div class="p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div class="max-w-2xl">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold bg-red-50 text-red-700 tracking-wide mb-2.5 border border-red-200/60">
              <span class="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
              <span>PORTAL REKRUTMEN PT KENCANA MAJU BERSAMA</span>
            </div>
            <h1 class="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2 flex-wrap">
              <span>Formulir Profil Karir</span>
              <span v-if="applicantName && applicantName !== 'Pelamar'" class="text-slate-400 font-normal text-base hidden sm:inline">
                · {{ applicantName }}
              </span>
            </h1>
            <p class="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
              Lengkapi 7 langkah profil karir Anda secara akurat. Data yang valid akan otomatis digunakan oleh tim HRD Kencana saat Anda melamar lowongan.
            </p>
          </div>

          <!-- Progress Widget & Quick Action Button -->
          <div class="bg-slate-50/90 rounded-2xl border border-slate-200/90 p-4 sm:p-5 min-w-[280px] lg:max-w-xs w-full shadow-xs flex flex-col justify-between gap-3 shrink-0">
            <div>
              <div class="flex items-center justify-between mb-1.5">
                <span class="text-xs font-bold text-slate-800">Status Kelengkapan</span>
                <span class="text-xs font-extrabold text-red-600 font-mono">{{ profile?.completion_pct ?? 0 }}%</span>
              </div>
              <div class="h-2.5 bg-slate-200 rounded-full overflow-hidden p-0.5">
                <div
                  class="h-full bg-gradient-to-r from-red-600 to-red-500 rounded-full transition-all duration-500 shadow-xs"
                  :style="{ width: `${profile?.completion_pct ?? 0}%` }"
                />
              </div>
              <div class="flex items-center justify-between text-[11px] mt-1.5">
                <span class="text-slate-500 font-medium">{{ completedSectionsCount }} dari 7 bagian terisi</span>
                <span v-if="profile?.is_eligible_to_apply" class="text-emerald-700 font-bold flex items-center gap-1">
                  <Check class="w-3.5 h-3.5 stroke-[2.5]" /> Siap Melamar
                </span>
                <button
                  v-else
                  type="button"
                  class="font-semibold text-red-600 hover:text-red-700 underline cursor-pointer"
                  @click="isIncompleteModalOpen = true"
                >
                  Cek Kekurangan
                </button>
              </div>
            </div>

            <!-- Direct CTA Button inside Header -->
            <NuxtLink
              v-if="profile?.is_eligible_to_apply"
              to="/karir"
              class="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-bold transition-all shadow-sm shadow-red-600/30 flex items-center justify-center gap-2"
            >
              <span>Lamar Pekerjaan Sekarang</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </NuxtLink>
            <button
              v-else
              type="button"
              @click="isIncompleteModalOpen = true"
              class="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-bold transition-all shadow-sm shadow-red-600/30 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Lengkapi Profil ({{ 7 - completedSectionsCount }} Bagian Lagi)</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <!-- 7-Step Interactive Quick-Nav Strip -->
        <div class="bg-slate-50/70 border-t border-slate-200/80 px-4 sm:px-6 py-2.5 overflow-x-auto scrollbar-none">
          <div class="flex items-center gap-2 min-w-max">
            <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1 hidden sm:inline">
              Langkah:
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
                  title="Klik untuk melihat / mengganti foto profil"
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
                  title="Unggah Foto Profil"
                >
                  <Camera class="w-3 h-3" />
                </button>
                <input ref="photoInputRef" type="file" accept="image/jpg,image/jpeg,image/png" class="hidden" @change="onPhotoChange" />
              </div>

              <!-- Name & Email -->
              <div class="min-w-0 flex-1">
                <div class="text-sm font-bold text-slate-900 truncate">{{ user?.name || 'Pelamar' }}</div>
                <div class="text-xs text-slate-500 truncate mt-0.5">{{ user?.email }}</div>
                
                <!-- Micro Action Links -->
                <div class="flex items-center gap-2 mt-2">
                  <button
                    type="button"
                    @click="photoInputRef?.click()"
                    class="text-[11px] font-semibold text-red-600 hover:text-red-700 transition-colors cursor-pointer"
                  >
                    {{ currentPhotoUrl ? 'Ganti Foto' : '+ Unggah Foto' }}
                  </button>
                  <span v-if="currentPhotoUrl" class="text-slate-300">·</span>
                  <button
                    v-if="currentPhotoUrl"
                    type="button"
                    @click="onDeletePhoto"
                    class="text-[11px] font-semibold text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </div>

            <!-- Open To Work Switch -->
            <div class="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
              <div>
                <div class="text-xs font-semibold text-slate-800">Status Ketersediaan</div>
                <div class="text-[11px] text-slate-500">Siap bergabung dengan KMB</div>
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
                    profile?.is_open_to_work ? 'left-5.5' : 'left-0.5'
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
                  Daftar Bagian Formulir
                </span>
                <span class="lg:hidden text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full border border-red-200/60 font-mono">
                  Langkah {{ currentIndex + 1 }}/7
                </span>
              </div>
              <button
                type="button"
                class="lg:hidden text-[11px] font-bold text-slate-500 hover:text-red-600 flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span>{{ isMobileSectionMenuOpen ? 'Sembunyikan' : 'Buka Menu' }}</span>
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
                    title="Bagian ini sudah terisi lengkap"
                  >
                    <Check class="w-3 h-3 stroke-[2.5]" />
                  </span>
                  <span
                    v-else
                    class="w-5 h-5 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-200/80"
                    title="Bagian ini belum lengkap"
                  >
                    <AlertCircle class="w-3 h-3 stroke-[2.2]" />
                  </span>
                </div>
              </button>
            </nav>
          </div>

          <!-- Quick Job Vacancies CTA Card (Desktop View Only: Visible on large screens in sidebar) -->
          <div class="hidden lg:block bg-slate-900 text-white rounded-2xl p-5 shadow-sm">
            <h4 class="text-sm font-bold tracking-tight">Cari Peluang Karir</h4>
            <p class="text-xs text-slate-300 mt-1 leading-relaxed">
              Lihat posisi yang sedang dibuka dan lamar secara langsung begitu profil Anda siap.
            </p>
            <div class="mt-4">
              <button
                v-if="!profile?.is_eligible_to_apply"
                type="button"
                @click="isIncompleteModalOpen = true"
                class="w-full text-center py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Lihat Lowongan Pekerjaan
              </button>
              <NuxtLink
                v-else
                to="/karir"
                class="block w-full text-center py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors"
              >
                Lihat Lowongan Pekerjaan
              </NuxtLink>
            </div>
          </div>
        </aside>

        <!-- ════════ MAIN CONTENT AREA ════════ -->
        <main id="form-section-content" class="lg:col-span-8 min-w-0">

          <!-- Loading State -->
          <div v-if="isLoading" class="bg-white rounded-2xl p-16 text-center border border-slate-200/80 shadow-sm">
            <div class="w-8 h-8 border-3 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <div class="text-xs font-semibold text-slate-500">Memuat data profil karir...</div>
          </div>

          <template v-else>

            <!-- ══════ SECTION 1: DATA DIRI ══════ -->
            <div v-show="activeSection === 'personal'" class="space-y-5">
              <div class="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-7">
                <!-- Section Header -->
                <div class="border-b border-slate-100 pb-4 mb-6">
                  <div class="flex items-center justify-between mb-1">
                    <span class="text-[11px] font-bold text-red-600 uppercase tracking-wider">Langkah 01 / 07</span>
                    <span
                      v-if="sectionDone('personal_done')"
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md"
                    >
                      <Check class="w-3 h-3 stroke-[2.5]" /> Terisi Lengkap
                    </span>
                    <span
                      v-else
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-md"
                    >
                      <AlertCircle class="w-3 h-3 stroke-[2]" /> Belum Lengkap
                    </span>
                  </div>
                  <h2 class="text-lg font-bold text-slate-900">Data Diri & Identitas</h2>
                  <p class="text-xs text-slate-500 mt-0.5">Informasi identitas dasar sesuai KTP resmi yang masih berlaku.</p>
                </div>

                <!-- Upload Foto Profil (Ultra Clean & Modern) -->
                <div class="mb-5">
                  <div class="flex items-center justify-between mb-1.5 flex-wrap gap-1.5">
                    <label class="form-label mb-0">
                      Foto Profil <span class="text-red-500">*</span>
                    </label>
                    <span class="inline-flex items-center text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 px-2.5 py-0.5 rounded-md">
                      Ekstensi: JPG, JPEG, PNG (Maksimal 500 KB)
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
                      <span>{{ isUploadingPhoto ? 'Mengunggah...' : currentPhotoUrl ? 'Ganti File' : 'Pilih File' }}</span>
                    </button>

                    <!-- File Info & Status -->
                    <div class="flex-1 min-w-0 flex items-center justify-between gap-3 pr-1">
                      <!-- When Photo Exists -->
                      <div v-if="currentPhotoUrl" class="flex items-center gap-2.5 min-w-0">
                        <div
                          class="w-8 h-8 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0 cursor-pointer shadow-xs hover:ring-2 hover:ring-red-500/30 transition-all"
                          @click="photoPreviewModal = true"
                          title="Klik untuk melihat foto original"
                        >
                          <img :src="currentPhotoUrl" alt="Thumbnail Foto" class="w-full h-full object-cover" />
                        </div>
                        <div class="min-w-0">
                          <div class="text-xs font-bold text-slate-800 truncate">Foto profil aktif</div>
                          <div class="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                            <Check class="w-3 h-3 stroke-[2.5]" /> Dokumen terunggah
                          </div>
                        </div>
                      </div>

                      <!-- When Uploading -->
                      <div v-else-if="isUploadingPhoto" class="flex items-center gap-2 text-xs font-semibold text-red-600">
                        <div class="w-3.5 h-3.5 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
                        <span>Sedang mengunggah foto profil...</span>
                      </div>

                      <!-- When Empty -->
                      <div v-else class="text-xs sm:text-sm text-slate-400 select-none">
                        Belum ada file dipilih
                      </div>

                      <!-- Actions when Photo Exists -->
                      <div v-if="currentPhotoUrl" class="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          @click="photoPreviewModal = true"
                          class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 hover:text-red-600 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 transition-all cursor-pointer shadow-2xs"
                          title="Lihat foto profil original"
                        >
                          <Eye class="w-3.5 h-3.5 text-slate-500" />
                          <span>Lihat Foto</span>
                        </button>
                        <button
                          type="button"
                          @click="onDeletePhoto"
                          class="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Hapus foto profil"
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
                    <label class="form-label">Nama Lengkap <span class="text-red-500">*</span></label>
                    <input v-model="personalForm.full_name" type="text" class="form-input" placeholder="Sesuai KTP" />
                  </div>

                  <!-- Email (Read-only) -->
                  <div>
                    <label class="form-label">Email Terdaftar <span class="text-red-500">*</span></label>
                    <input :value="user?.email" type="email" class="form-input bg-slate-50 text-slate-400 cursor-not-allowed" disabled readonly />
                    <div class="text-[10px] text-slate-400 mt-1">Email akun login (tidak dapat diubah)</div>
                  </div>

                  <!-- No HP / WhatsApp -->
                  <div>
                    <label class="form-label">No. HP / WhatsApp <span class="text-red-500">*</span></label>
                    <input v-model="personalForm.phone" type="tel" class="form-input" placeholder="Contoh: 081234567890" />
                  </div>

                  <!-- NIK -->
                  <div>
                    <label class="form-label">NIK (Nomor Induk Kependudukan) <span class="text-red-500">*</span></label>
                    <input v-model="personalForm.nik" type="text" class="form-input font-mono" placeholder="16 digit angka" maxlength="16" />
                  </div>

                  <!-- Tempat Lahir -->
                  <div>
                    <label class="form-label">Tempat Lahir <span class="text-red-500">*</span></label>
                    <input v-model="personalForm.birth_place" type="text" class="form-input" placeholder="Kota / Kabupaten tempat lahir" />
                  </div>

                  <!-- Tanggal Lahir -->
                  <div>
                    <label class="form-label">Tanggal Lahir <span class="text-red-500">*</span></label>
                    <input v-model="personalForm.birth_date" type="date" class="form-input" />
                  </div>

                  <!-- Jenis Kelamin (Segmented Control) -->
                  <div>
                    <label class="form-label">Jenis Kelamin <span class="text-red-500">*</span></label>
                    <div class="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200/80 w-full mt-0.5">
                      <button
                        type="button"
                        :class="[
                          'flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer text-center',
                          personalForm.gender === 'male' ? 'bg-red-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                        ]"
                        @click="personalForm.gender = 'male'"
                      >
                        Laki-laki
                      </button>
                      <button
                        type="button"
                        :class="[
                          'flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer text-center',
                          personalForm.gender === 'female' ? 'bg-red-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                        ]"
                        @click="personalForm.gender = 'female'"
                      >
                        Perempuan
                      </button>
                    </div>
                  </div>

                  <!-- Agama -->
                  <div>
                    <label class="form-label">Agama <span class="text-red-500">*</span></label>
                    <select v-model="personalForm.religion" class="form-input">
                      <option value="" disabled selected hidden>Pilih Agama</option>
                      <option v-for="r in ['Islam','Kristen','Katolik','Hindu','Buddha','Konghucu']" :key="r">{{ r }}</option>
                    </select>
                  </div>

                  <!-- Status Pernikahan -->
                  <div>
                    <label class="form-label">Status Pernikahan <span class="text-red-500">*</span></label>
                    <select v-model="personalForm.marital_status" class="form-input">
                      <option value="" disabled selected hidden>Pilih Status Pernikahan</option>
                      <option v-for="m in ['Belum Menikah','Menikah','Cerai Hidup','Cerai Mati']" :key="m">{{ m }}</option>
                    </select>
                  </div>

                  <!-- Golongan Darah -->
                  <div>
                    <label class="form-label">Golongan Darah</label>
                    <select v-model="personalForm.blood_type" class="form-input">
                      <option value="" disabled selected hidden>Pilih Golongan Darah</option>
                      <option v-for="b in ['A+','A-','B+','B-','AB+','AB-','O+','O-']" :key="b">{{ b }}</option>
                    </select>
                  </div>

                  <!-- Tinggi Badan -->
                  <div>
                    <label class="form-label">Tinggi Badan (cm) <span class="text-red-500">*</span></label>
                    <input v-model.number="personalForm.height_cm" type="number" class="form-input" placeholder="Contoh: 170" />
                  </div>

                  <!-- Berat Badan -->
                  <div>
                    <label class="form-label">Berat Badan (kg) <span class="text-red-500">*</span></label>
                    <input v-model.number="personalForm.weight_kg" type="number" class="form-input" placeholder="Contoh: 65" />
                  </div>

                  <!-- Alamat Domisili -->
                  <div class="col-span-1 md:col-span-2">
                    <label class="form-label">Alamat Domisili Lengkap <span class="text-red-500">*</span></label>
                    <textarea v-model="personalForm.address" class="form-input" rows="2" placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan/kecamatan saat ini" />
                  </div>

                  <!-- Kota / Kabupaten -->
                  <div>
                    <label class="form-label">Kota / Kabupaten <span class="text-red-500">*</span></label>
                    <input v-model="personalForm.city" type="text" class="form-input" placeholder="Contoh: Surabaya" />
                  </div>

                  <!-- Provinsi -->
                  <div>
                    <label class="form-label">Provinsi <span class="text-red-500">*</span></label>
                    <select v-model="personalForm.province" class="form-input">
                      <option value="" disabled selected hidden>Pilih Provinsi</option>
                      <option v-for="p in provinces" :key="p">{{ p }}</option>
                    </select>
                  </div>

                  <!-- Kode Pos -->
                  <div>
                    <label class="form-label">Kode Pos</label>
                    <input v-model="personalForm.postal_code" type="text" class="form-input font-mono" placeholder="Contoh: 60111" maxlength="10" />
                  </div>

                  <!-- SIM yang Berlaku -->
                  <div class="col-span-1 md:col-span-2">
                    <label class="form-label">Surat Izin Mengemudi (SIM) yang Dimiliki</label>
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
                      <label class="form-label mb-0">Deskripsi Diri Singkat <span class="text-red-500">*</span></label>
                      <span class="text-[11px] text-slate-400 font-mono">
                        {{ personalForm.description?.length || 0 }} / 500
                      </span>
                    </div>
                    <textarea
                      v-model="personalForm.description"
                      class="form-input"
                      rows="3"
                      maxlength="500"
                      placeholder="Ceritakan latar belakang profesional, minat karir, serta keunggulan diri Anda secara ringkas..."
                    />
                  </div>

                  <!-- Username Sosial Media -->
                  <div class="col-span-1 md:col-span-2 pt-2">
                    <div class="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5">
                      Akun Sosial Media <span class="text-slate-400 font-normal normal-case">(Opsional)</span>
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
                    <span>{{ isSaving ? 'Menyimpan...' : 'Simpan & Lanjutkan' }}</span>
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
                      <span class="text-[11px] font-bold text-red-600 uppercase tracking-wider">Langkah 02 / 07</span>
                      <span
                        v-if="sectionDone('education_done')"
                        class="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md"
                      >
                        <Check class="w-3 h-3 stroke-[2.5]" /> Terisi Lengkap
                      </span>
                      <span
                        v-else
                        class="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-md"
                      >
                        <AlertCircle class="w-3 h-3 stroke-[2]" /> Belum Lengkap
                      </span>
                    </div>
                    <h2 class="text-lg font-bold text-slate-900">Riwayat Pendidikan</h2>
                    <p class="text-xs text-slate-500 mt-0.5">Cantumkan riwayat pendidikan formal dimulai dari jenjang pendidikan terakhir.</p>
                  </div>

                  <button
                    type="button"
                    class="btn-primary inline-flex items-center gap-1.5 self-start sm:self-center"
                    @click="openEduModal()"
                  >
                    <Plus class="w-4 h-4" />
                    <span>Tambah Pendidikan</span>
                  </button>
                </div>

                <!-- Info Guide Banner -->
                <div class="bg-amber-50/70 border border-amber-200/70 rounded-xl p-3.5 mb-5 flex items-start gap-2.5">
                  <Info class="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div class="text-xs text-amber-900 leading-relaxed">
                    Mohon masukkan minimal 1 riwayat pendidikan formal (terakhir) untuk memenuhi persyaratan berkas lamaran.
                  </div>
                </div>

                <!-- List of educations -->
                <div v-if="!profile?.educations?.length" class="text-center py-10 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                  <GraduationCap class="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <div class="text-xs font-bold text-slate-800">Belum ada riwayat pendidikan</div>
                  <div class="text-[11px] text-slate-400 mt-1">Cantumkan minimal 1 riwayat pendidikan formal terakhir Anda melalui tombol di atas.</div>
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
                      <div class="text-xs text-slate-600 mt-1 font-medium">{{ edu.major || 'Semua Jurusan' }}</div>
                      <div class="flex items-center gap-2 text-[11px] text-slate-500 mt-2 flex-wrap">
                        <span class="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                          {{ edu.start_year }} – {{ edu.is_current ? 'Masih Belajar' : (edu.end_year || '-') }}
                        </span>
                        <span v-if="edu.gpa" class="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium">
                          Nilai / IPK: <strong class="text-red-600">{{ edu.gpa }}</strong> / {{ edu.gpa_max || '4.00' }}
                        </span>
                      </div>
                    </div>

                    <div class="flex items-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                      <button
                        type="button"
                        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-red-300 hover:bg-red-50/40 text-slate-700 hover:text-red-700 text-xs font-semibold transition-colors cursor-pointer"
                        title="Edit Data"
                        @click="openEduModal(edu)"
                      >
                        <Pencil class="w-3.5 h-3.5 text-slate-500" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 bg-red-50/60 hover:bg-red-100 text-red-600 text-xs font-semibold transition-colors cursor-pointer"
                        title="Hapus Data"
                        @click="onDeleteEducation(edu.id)"
                      >
                        <Trash2 class="w-3.5 h-3.5" />
                        <span>Hapus</span>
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
                    <span>Sebelumnya</span>
                  </button>
                  <button
                    type="button"
                    class="btn-primary inline-flex items-center gap-2"
                    @click="goToNextSection"
                  >
                    <span>Lanjut ke Pengalaman</span>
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
                    <span class="text-[11px] font-bold text-red-600 uppercase tracking-wider">Langkah 03 / 07</span>
                    <span
                      v-if="sectionDone('experience_done')"
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md"
                    >
                      <Check class="w-3 h-3 stroke-[2.5]" /> Terisi Lengkap
                    </span>
                    <span
                      v-else
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-md"
                    >
                      <AlertCircle class="w-3 h-3 stroke-[2]" /> Belum Lengkap
                    </span>
                  </div>
                  <h2 class="text-lg font-bold text-slate-900">Pengalaman Kerja & Organisasi</h2>
                  <p class="text-xs text-slate-500 mt-0.5">Cantumkan riwayat pengalaman kerja profesional atau pengalaman berorganisasi.</p>
                </div>

                <!-- Fresh Graduate Switch Card -->
                <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between gap-4 mb-6">
                  <div>
                    <div class="text-xs font-bold text-slate-800">Status Fresh Graduate</div>
                    <div class="text-[11px] text-slate-500 mt-0.5">
                      Aktifkan opsi ini jika Anda lulusan baru dan belum memiliki pengalaman kerja formal.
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
                        profile?.is_fresh_graduate ? 'left-5.5' : 'left-0.5'
                      ]"
                    />
                  </button>
                </div>

                <!-- Fresh Graduate Notice -->
                <div v-if="profile?.is_fresh_graduate" class="bg-emerald-50/70 border border-emerald-200/70 rounded-xl p-3.5 mb-6 flex items-start gap-2.5">
                  <Check class="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div class="text-xs text-emerald-900 leading-relaxed">
                    Status <b>Fresh Graduate aktif</b>. Anda tidak diwajibkan mengisi riwayat pekerjaan formal untuk melamar di KMB. Namun, Anda tetap dapat menambahkan pengalaman magang atau organisasi di bawah ini.
                  </div>
                </div>

                <!-- Subsection 1: Pengalaman Kerja -->
                <div class="mb-8">
                  <div class="flex items-center justify-between mb-3">
                    <div>
                      <h3 class="text-sm font-bold text-slate-900">Pengalaman Kerja</h3>
                      <p class="text-[11px] text-slate-400">Pekerjaan tetap, kontrak, magang, atau paruh waktu</p>
                    </div>
                    <button
                      type="button"
                      class="btn-primary text-xs inline-flex items-center gap-1.5"
                      @click="openExpModal('work')"
                    >
                      <Plus class="w-3.5 h-3.5" />
                      <span>Tambah Pengalaman Kerja</span>
                    </button>
                  </div>

                  <div v-if="!profile?.experiences?.filter(e => e.type === 'work' && !e.is_fresh_graduate).length" class="text-center py-8 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                    <Briefcase class="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <div class="text-xs font-bold text-slate-700">Belum ada data pengalaman kerja</div>
                    <div class="text-[11px] text-slate-400 mt-1">Fresh graduate dapat mengosongkan jika belum memiliki pengalaman kerja formal.</div>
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
                          <span v-if="exp.is_current" class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Masih Aktif</span>
                          <span v-if="exp.employment_type" class="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-700">{{ exp.employment_type }}</span>
                        </div>
                        <div class="text-xs text-slate-600 mt-1 font-medium">{{ exp.company_name }} · {{ exp.industry || 'Industri Umum' }}</div>
                        <div class="text-[11px] text-slate-400 mt-1.5">
                          {{ exp.start_date?.slice(0, 10) }} s/d {{ exp.is_current ? 'Sekarang' : (exp.end_date?.slice(0, 10) || '-') }}
                        </div>
                      </div>

                      <div class="flex items-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        <button
                          type="button"
                          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-red-300 hover:bg-red-50/40 text-slate-700 hover:text-red-700 text-xs font-semibold transition-colors cursor-pointer"
                          title="Edit Data"
                          @click="openExpModal('work', exp)"
                        >
                          <Pencil class="w-3.5 h-3.5 text-slate-500" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 bg-red-50/60 hover:bg-red-100 text-red-600 text-xs font-semibold transition-colors cursor-pointer"
                          title="Hapus Data"
                          @click="onDeleteExperience(exp.id)"
                        >
                          <Trash2 class="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Subsection 2: Pengalaman Organisasi -->
                <div>
                  <div class="flex items-center justify-between mb-3">
                    <div>
                      <h3 class="text-sm font-bold text-slate-900">Pengalaman Organisasi</h3>
                      <p class="text-[11px] text-slate-400">Organisasi kampus, komunitas, atau kepanitiaan</p>
                    </div>
                    <button
                      type="button"
                      class="btn-primary text-xs inline-flex items-center gap-1.5"
                      @click="openExpModal('organization')"
                    >
                      <Plus class="w-3.5 h-3.5" />
                      <span>Tambah Pengalaman Organisasi</span>
                    </button>
                  </div>

                  <div v-if="!profile?.experiences?.filter(e => e.type === 'organization').length" class="text-center py-8 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                    <Users class="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <div class="text-xs font-bold text-slate-700">Belum ada data pengalaman organisasi</div>
                    <div class="text-[11px] text-slate-400 mt-1">Pengalaman kepanitiaan, kampus, atau komunitas kerja dapat ditambahkan melalui tombol di atas.</div>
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
                          <span v-if="exp.is_current" class="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Masih Aktif</span>
                        </div>
                        <div class="text-xs text-slate-600 mt-1 font-medium">{{ exp.company_name }}</div>
                        <div class="text-[11px] text-slate-400 mt-1.5">
                          {{ exp.start_date?.slice(0, 10) }} s/d {{ exp.is_current ? 'Sekarang' : (exp.end_date?.slice(0, 10) || '-') }}
                        </div>
                      </div>

                      <div class="flex items-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        <button
                          type="button"
                          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-red-300 hover:bg-red-50/40 text-slate-700 hover:text-red-700 text-xs font-semibold transition-colors cursor-pointer"
                          title="Edit Data"
                          @click="openExpModal('organization', exp)"
                        >
                          <Pencil class="w-3.5 h-3.5 text-slate-500" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 bg-red-50/60 hover:bg-red-100 text-red-600 text-xs font-semibold transition-colors cursor-pointer"
                          title="Hapus Data"
                          @click="onDeleteExperience(exp.id)"
                        >
                          <Trash2 class="w-3.5 h-3.5" />
                          <span>Hapus</span>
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
                    <span>Sebelumnya</span>
                  </button>
                  <button
                    type="button"
                    class="btn-primary inline-flex items-center gap-2"
                    @click="goToNextSection"
                  >
                    <span>Lanjut ke Kompetensi</span>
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
                    <span class="text-[11px] font-bold text-red-600 uppercase tracking-wider">Langkah 04 / 07</span>
                    <span
                      v-if="sectionDone('competency_done')"
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md"
                    >
                      <Check class="w-3 h-3 stroke-[2.5]" /> Terisi Lengkap
                    </span>
                    <span
                      v-else
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-md"
                    >
                      <AlertCircle class="w-3 h-3 stroke-[2]" /> Belum Lengkap
                    </span>
                  </div>
                  <h2 class="text-lg font-bold text-slate-900">Kompetensi & Sertifikasi</h2>
                  <p class="text-xs text-slate-500 mt-0.5">Keahlian teknis, penguasaan software/alat kerja, bahasa, dan sertifikasi resmi.</p>
                </div>

                <!-- Subsection 1: Kompetensi -->
                <div class="mb-8">
                  <div class="flex items-center justify-between mb-3">
                    <div>
                      <h3 class="text-sm font-bold text-slate-900">Keahlian & Kemampuan</h3>
                      <p class="text-[11px] text-slate-400">Keahlian teknis, bahasa asing, atau software pendukung</p>
                    </div>
                    <button
                      type="button"
                      class="btn-primary text-xs inline-flex items-center gap-1.5"
                      @click="openCompModal()"
                    >
                      <Plus class="w-3.5 h-3.5" />
                      <span>Tambah Kompetensi</span>
                    </button>
                  </div>

                  <div v-if="!skillAndSoftwareList.length" class="text-center py-8 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                    <Sparkles class="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <div class="text-xs font-bold text-slate-700">Belum ada kompetensi yang ditambahkan</div>
                    <div class="text-[11px] text-slate-400 mt-1">Tambahkan keahlian teknis atau software kerja yang Anda kuasai melalui tombol di atas.</div>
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
                            {{ comp.type === 'skill' ? 'Keahlian' : comp.type === 'language' ? 'Bahasa' : 'Software' }}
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
                          title="Edit"
                          @click="openCompModal(comp)"
                        >
                          <Pencil class="w-3.5 h-3.5 text-slate-500" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          class="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border border-red-200 bg-red-50/60 hover:bg-red-100 text-red-600 text-xs font-semibold transition-colors cursor-pointer"
                          title="Hapus"
                          @click="onDeleteCompetency(comp.id)"
                        >
                          <Trash2 class="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Subsection 2: Sertifikasi -->
                <div>
                  <div class="flex items-center justify-between mb-3">
                    <div>
                      <h3 class="text-sm font-bold text-slate-900">Sertifikasi & Pelatihan</h3>
                      <p class="text-[11px] text-slate-400">Sertifikat profesional, pelatihan kerja, atau lisensi keahlian</p>
                    </div>
                    <button
                      type="button"
                      class="btn-primary text-xs inline-flex items-center gap-1.5"
                      @click="openCertModal()"
                    >
                      <Plus class="w-3.5 h-3.5" />
                      <span>Tambah Sertifikasi</span>
                    </button>
                  </div>

                  <div v-if="!certificationList.length" class="text-center py-8 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                    <Award class="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <div class="text-xs font-bold text-slate-700">Belum ada sertifikasi yang ditambahkan</div>
                    <div class="text-[11px] text-slate-400 mt-1">Sertifikat pelatihan kursus, kompetensi profesi, atau lisensi resmi dapat ditambahkan melalui tombol di atas.</div>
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
                          Diterbitkan: {{ cert.issued_date?.slice(0, 10) }} · {{ cert.no_expiry ? 'Berlaku Selamanya' : `Berlaku s/d ${cert.expiry_date?.slice(0, 10)}` }}
                        </div>
                      </div>

                      <div class="flex items-center gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        <button
                          type="button"
                          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-red-300 hover:bg-red-50/40 text-slate-700 hover:text-red-700 text-xs font-semibold transition-colors cursor-pointer"
                          title="Edit"
                          @click="openCertModal(cert)"
                        >
                          <Pencil class="w-3.5 h-3.5 text-slate-500" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 bg-red-50/60 hover:bg-red-100 text-red-600 text-xs font-semibold transition-colors cursor-pointer"
                          title="Hapus"
                          @click="onDeleteCompetency(cert.id)"
                        >
                          <Trash2 class="w-3.5 h-3.5" />
                          <span>Hapus</span>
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
                    <span>Sebelumnya</span>
                  </button>
                  <button
                    type="button"
                    class="btn-primary inline-flex items-center gap-2"
                    @click="goToNextSection"
                  >
                    <span>Lanjut ke Keluarga</span>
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
                    <span class="text-[11px] font-bold text-red-600 uppercase tracking-wider">Langkah 05 / 07</span>
                    <span
                      v-if="sectionDone('family_done')"
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md"
                    >
                      <Check class="w-3 h-3 stroke-[2.5]" /> Terisi Lengkap
                    </span>
                    <span
                      v-else
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-md"
                    >
                      <AlertCircle class="w-3 h-3 stroke-[2]" /> Belum Lengkap
                    </span>
                  </div>
                  <h2 class="text-lg font-bold text-slate-900">Hubungan Keluarga & Kontak Darurat</h2>
                  <p class="text-xs text-slate-500 mt-0.5">Informasi hubungan kerabat internal dan kontak yang dapat dihubungi saat darurat.</p>
                </div>

                <!-- Subsection 1: Kerabat di Kencana -->
                <div class="mb-8 pb-8 border-b border-slate-100">
                  <div class="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
                    1. Kerabat di PT Kencana Maju Bersama
                  </div>

                  <div class="space-y-4">
                    <div>
                      <label class="form-label">Apakah Anda memiliki kerabat atau anggota keluarga yang bekerja di Kencana? <span class="text-red-500">*</span></label>
                      <div class="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200/80 max-w-xs w-full mt-1">
                        <button
                          type="button"
                          :class="[
                            'flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer text-center',
                            hasKmbRelative === 'tidak' ? 'bg-red-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                          ]"
                          @click="hasKmbRelative = 'tidak'"
                        >
                          Tidak Ada
                        </button>
                        <button
                          type="button"
                          :class="[
                            'flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer text-center',
                            hasKmbRelative === 'ya' ? 'bg-red-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                          ]"
                          @click="hasKmbRelative = 'ya'"
                        >
                          Ada Kerabat
                        </button>
                      </div>
                    </div>

                    <!-- Conditional Kerabat Fields -->
                    <div v-if="hasKmbRelative === 'ya'" class="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
                      <div>
                        <label class="form-label">Nama Kerabat <span class="text-red-500">*</span></label>
                        <input v-model="kmbRelativeForm.name" class="form-input" placeholder="Nama lengkap kerabat" />
                      </div>
                      <div>
                        <label class="form-label">Jabatan di Kencana <span class="text-red-500">*</span></label>
                        <input v-model="kmbRelativeForm.kmb_position" class="form-input" placeholder="Posisi / Departemen" />
                      </div>
                      <div>
                        <label class="form-label">Hubungan Kerabat <span class="text-red-500">*</span></label>
                        <select v-model="kmbRelativeForm.relation" class="form-input">
                          <option value="" disabled selected hidden>Pilih Hubungan</option>
                          <option v-for="r in ['Orang Tua','Pasangan','Saudara Kandung','Paman/Bibi','Sepupu','Kerabat Lainnya']" :key="r">{{ r }}</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Subsection 2: Kontak Darurat -->
                <div>
                  <div class="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
                    2. Kontak Darurat (Emergency Contact)
                  </div>
                  <p class="text-xs text-slate-500 mb-4">Orang terdekat yang dapat segera dihubungi oleh perusahaan saat kondisi darurat.</p>

                  <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label class="form-label">Nama Lengkap <span class="text-red-500">*</span></label>
                      <input v-model="emergencyContactForm.name" class="form-input" placeholder="Nama kontak darurat" />
                    </div>
                    <div>
                      <label class="form-label">Nomor HP / WhatsApp <span class="text-red-500">*</span></label>
                      <input v-model="emergencyContactForm.phone" class="form-input" placeholder="Contoh: 081234567890" />
                    </div>
                    <div>
                      <label class="form-label">Hubungan <span class="text-red-500">*</span></label>
                      <select v-model="emergencyContactForm.relation" class="form-input">
                        <option value="" disabled selected hidden>Pilih Hubungan</option>
                        <option v-for="r in ['Orang Tua','Pasangan','Saudara Kandung','Kerabat Dekat','Lainnya']" :key="r">{{ r }}</option>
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
                    <span>Sebelumnya</span>
                  </button>
                  <button
                    type="button"
                    class="btn-primary inline-flex items-center gap-2"
                    :disabled="isSaving"
                    @click="onSaveFamilySection(true)"
                  >
                    <span>{{ isSaving ? 'Menyimpan...' : 'Simpan & Lanjutkan' }}</span>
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
                    <span class="text-[11px] font-bold text-red-600 uppercase tracking-wider">Langkah 06 / 07</span>
                    <span
                      v-if="sectionDone('health_done')"
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md"
                    >
                      <Check class="w-3 h-3 stroke-[2.5]" /> Terisi Lengkap
                    </span>
                    <span
                      v-else
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-md"
                    >
                      <AlertCircle class="w-3 h-3 stroke-[2]" /> Belum Lengkap
                    </span>
                  </div>
                  <h2 class="text-lg font-bold text-slate-900">Screening Riwayat Kesehatan</h2>
                  <p class="text-xs text-slate-500 mt-0.5">Deklarasi riwayat kondisi medis untuk penempatan kerja yang aman dan sesuai.</p>
                </div>

                <!-- Guidance Note -->
                <div class="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 mb-6 flex items-start gap-2.5">
                  <Info class="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                  <div class="text-xs text-slate-600 leading-relaxed">
                    Geser sakelar ke kanan (hijau) jika Anda <strong>pernah atau sedang mengalami</strong> kondisi tersebut. Biarkan nonaktif (abu-abu) jika tidak pernah.
                  </div>
                </div>

                <!-- 19 Conditions Grid -->
                <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 mb-6">
                  <!-- Col 1 -->
                  <div class="space-y-2">
                    <div
                      v-for="item in healthConditionsCol1"
                      :key="item.key"
                      class="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors"
                    >
                      <span class="text-xs text-slate-700 pr-3 font-medium leading-snug">{{ item.label }}</span>
                      <button
                        type="button"
                        role="switch"
                        :aria-checked="(healthForm as any)[item.key]"
                        :class="[
                          'w-10 h-5 rounded-full relative transition-colors cursor-pointer shrink-0',
                          (healthForm as any)[item.key] ? 'bg-emerald-600' : 'bg-slate-200 hover:bg-slate-300'
                        ]"
                        @click="(healthForm as any)[item.key] = !(healthForm as any)[item.key]"
                      >
                        <span
                          :class="[
                            'absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform',
                            (healthForm as any)[item.key] ? 'left-5.5' : 'left-0.5'
                          ]"
                        />
                      </button>
                    </div>
                  </div>

                  <!-- Col 2 -->
                  <div class="space-y-2">
                    <div
                      v-for="item in healthConditionsCol2"
                      :key="item.key"
                      class="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors"
                    >
                      <span class="text-xs text-slate-700 pr-3 font-medium leading-snug">{{ item.label }}</span>
                      <button
                        type="button"
                        role="switch"
                        :aria-checked="(healthForm as any)[item.key]"
                        :class="[
                          'w-10 h-5 rounded-full relative transition-colors cursor-pointer shrink-0',
                          (healthForm as any)[item.key] ? 'bg-emerald-600' : 'bg-slate-200 hover:bg-slate-300'
                        ]"
                        @click="(healthForm as any)[item.key] = !(healthForm as any)[item.key]"
                      >
                        <span
                          :class="[
                            'absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform',
                            (healthForm as any)[item.key] ? 'left-5.5' : 'left-0.5'
                          ]"
                        />
                      </button>
                    </div>
                  </div>
                </div>

                <!-- Textarea Notes -->
                <div class="space-y-4 pt-4 border-t border-slate-100">
                  <div>
                    <label class="form-label">Penyakit / Kondisi Medis Lainnya (Bila Ada)</label>
                    <textarea
                      v-model="healthForm.additional_notes"
                      class="form-input"
                      rows="2"
                      placeholder="Sebutkan jika ada penyakit atau riwayat medis lainnya, atau biarkan kosong bila tidak ada"
                    />
                  </div>
                  <div>
                    <label class="form-label">Penjelasan Perawatan / Pengobatan yang Dijalani</label>
                    <textarea
                      v-model="healthForm.treatment_notes"
                      class="form-input"
                      rows="2"
                      placeholder="Jika menjawab 'Ya' pada kondisi di atas, jelaskan tindakan medis atau pengobatan yang pernah/sedang dijalani..."
                    />
                  </div>
                </div>

                <!-- Sensory & Physical Check -->
                <div class="mt-6 pt-5 border-t border-slate-100">
                  <div class="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">
                    Kondisi Fisik & Sensori
                  </div>

                  <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                    <div>
                      <label class="form-label">Penglihatan Kiri</label>
                      <select v-model="healthForm.vision_left" class="form-input">
                        <option value="normal">Normal</option>
                        <option value="minus">Minus</option>
                        <option value="plus">Plus</option>
                        <option value="silinder">Silinder</option>
                      </select>
                    </div>
                    <div>
                      <label class="form-label">Penglihatan Kanan</label>
                      <select v-model="healthForm.vision_right" class="form-input">
                        <option value="normal">Normal</option>
                        <option value="minus">Minus</option>
                        <option value="plus">Plus</option>
                        <option value="silinder">Silinder</option>
                      </select>
                    </div>
                    <div>
                      <label class="form-label">Pendengaran Kiri</label>
                      <select v-model="healthForm.hearing_left" class="form-input">
                        <option value="normal">Normal</option>
                        <option value="gangguan_ringan">Gangguan Ringan</option>
                        <option value="gangguan_sedang">Gangguan Sedang</option>
                        <option value="gangguan_berat">Gangguan Berat</option>
                      </select>
                    </div>
                    <div>
                      <label class="form-label">Pendengaran Kanan</label>
                      <select v-model="healthForm.hearing_right" class="form-input">
                        <option value="normal">Normal</option>
                        <option value="gangguan_ringan">Gangguan Ringan</option>
                        <option value="gangguan_sedang">Gangguan Sedang</option>
                        <option value="gangguan_berat">Gangguan Berat</option>
                      </select>
                    </div>
                  </div>

                  <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div class="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50">
                      <span class="text-xs font-medium text-slate-700">Menggunakan Kacamata / Softlens</span>
                      <button
                        type="button"
                        role="switch"
                        :class="[
                          'w-10 h-5 rounded-full relative transition-colors cursor-pointer shrink-0',
                          healthForm.uses_glasses ? 'bg-emerald-600' : 'bg-slate-200'
                        ]"
                        @click="healthForm.uses_glasses = !healthForm.uses_glasses"
                      >
                        <span
                          :class="[
                            'absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform',
                            healthForm.uses_glasses ? 'left-5.5' : 'left-0.5'
                          ]"
                        />
                      </button>
                    </div>

                    <div class="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50">
                      <span class="text-xs font-medium text-slate-700">Buta Warna (Parsial / Total)</span>
                      <button
                        type="button"
                        role="switch"
                        :class="[
                          'w-10 h-5 rounded-full relative transition-colors cursor-pointer shrink-0',
                          healthForm.color_blind ? 'bg-emerald-600' : 'bg-slate-200'
                        ]"
                        @click="healthForm.color_blind = !healthForm.color_blind"
                      >
                        <span
                          :class="[
                            'absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform',
                            healthForm.color_blind ? 'left-5.5' : 'left-0.5'
                          ]"
                        />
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
                    <span>Sebelumnya</span>
                  </button>
                  <button
                    type="button"
                    class="btn-primary inline-flex items-center gap-2"
                    :disabled="isSaving"
                    @click="onSaveHealth(true)"
                  >
                    <span>{{ isSaving ? 'Menyimpan...' : 'Simpan & Lanjutkan' }}</span>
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
                    <span class="text-[11px] font-bold text-red-600 uppercase tracking-wider">Langkah 07 / 07</span>
                    <span
                      v-if="sectionDone('additional_done')"
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md"
                    >
                      <Check class="w-3 h-3 stroke-[2.5]" /> Terisi Lengkap
                    </span>
                    <span
                      v-else
                      class="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-md"
                    >
                      <AlertCircle class="w-3 h-3 stroke-[2]" /> Belum Lengkap
                    </span>
                  </div>
                  <h2 class="text-lg font-bold text-slate-900">Dokumen Berkas & Preferensi Kerja</h2>
                  <p class="text-xs text-slate-500 mt-0.5">Unggah berkas CV dan ijazah, serta konfirmasi preferensi kerja Anda.</p>
                </div>

                <!-- Subsection 1: Dokumen Upload -->
                <div class="mb-8">
                  <div class="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
                    1. Berkas Wajib (.PDF Maksimal 2MB)
                  </div>

                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <!-- CV Box -->
                    <div>
                      <div class="flex items-center justify-between mb-1">
                        <label class="form-label mb-0">Curriculum Vitae (CV) <span class="text-red-500">*</span></label>
                        <span class="text-[10px] text-slate-400">PDF, maks 2MB</span>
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
                          {{ cvDisplayFilename || 'Pilih berkas CV (.pdf)' }}
                        </div>
                        <div class="text-[11px] text-slate-400 mt-1">
                          {{ cvDisplayFilename ? 'Klik untuk mengganti berkas' : 'Klik atau tarik file ke sini' }}
                        </div>
                        <input ref="cvInputRef" type="file" accept=".pdf" class="hidden" @change="onCvChange" />
                      </div>
                    </div>

                    <!-- Ijazah Box -->
                    <div>
                      <div class="flex items-center justify-between mb-1">
                        <label class="form-label mb-0">Ijazah & Transkrip Nilai <span class="text-red-500">*</span></label>
                        <span class="text-[10px] text-slate-400">PDF, maks 2MB</span>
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
                          {{ ijazahDisplayFilename || 'Pilih berkas Ijazah (.pdf)' }}
                        </div>
                        <div class="text-[11px] text-slate-400 mt-1">
                          {{ ijazahDisplayFilename ? 'Klik untuk mengganti berkas' : 'Klik atau tarik file ke sini' }}
                        </div>
                        <input ref="ijazahInputRef" type="file" accept=".pdf" class="hidden" @change="onIjazahChange" />
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Subsection 2: Pertanyaan Tambahan -->
                <div class="mb-8">
                  <div class="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3">
                    2. Kesiapan & Riwayat Rekrutmen
                  </div>

                  <div class="space-y-4">
                    <!-- Shift -->
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl border border-slate-100 bg-slate-50">
                      <span class="text-xs font-semibold text-slate-700">Bersedia bekerja dalam pola shift? <span class="text-red-500">*</span></span>
                      <div class="inline-flex p-1 bg-white rounded-lg border border-slate-200">
                        <button
                          type="button"
                          :class="['px-3 py-1 text-xs font-bold rounded cursor-pointer transition-colors', addlForm.willing_shift ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                          @click="addlForm.willing_shift = true"
                        >Ya</button>
                        <button
                          type="button"
                          :class="['px-3 py-1 text-xs font-bold rounded cursor-pointer transition-colors', !addlForm.willing_shift ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                          @click="addlForm.willing_shift = false"
                        >Tidak</button>
                      </div>
                    </div>

                    <!-- Available in -->
                    <div>
                      <label class="form-label">Kapan Anda siap untuk mulai bergabung? <span class="text-red-500">*</span></label>
                      <select v-model="addlForm.available_in" class="form-input max-w-sm">
                        <option value="" disabled selected hidden>Pilih kesiapan waktu bergabung</option>
                        <option v-for="o in availableInOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
                      </select>
                    </div>

                    <!-- Pernah bekerja di Kencana -->
                    <div class="p-3 rounded-xl border border-slate-100 bg-slate-50">
                      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <span class="text-xs font-semibold text-slate-700">Pernah bekerja di PT Kencana Maju Bersama sebelumnya? <span class="text-red-500">*</span></span>
                        <div class="inline-flex p-1 bg-white rounded-lg border border-slate-200">
                          <button
                            type="button"
                            :class="['px-3 py-1 text-xs font-bold rounded cursor-pointer transition-colors', addlForm.worked_at_kmb_before ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                            @click="addlForm.worked_at_kmb_before = true"
                          >Ya</button>
                          <button
                            type="button"
                            :class="['px-3 py-1 text-xs font-bold rounded cursor-pointer transition-colors', !addlForm.worked_at_kmb_before ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                            @click="addlForm.worked_at_kmb_before = false"
                          >Tidak</button>
                        </div>
                      </div>
                      <div v-if="addlForm.worked_at_kmb_before" class="mt-3 pt-3 border-t border-slate-200">
                        <label class="form-label">Jelaskan Riwayat Kerja Sebelumnya di Kencana <span class="text-red-500">*</span></label>
                        <input v-model="addlForm.kmb_history_detail" class="form-input" placeholder="Tuliskan divisi/posisi dan periode masa kerja sebelumnya" />
                      </div>
                    </div>

                    <!-- Willing relocate -->
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl border border-slate-100 bg-slate-50">
                      <span class="text-xs font-semibold text-slate-700">Bersedia ditempatkan di seluruh wilayah operasional Kencana? <span class="text-red-500">*</span></span>
                      <div class="inline-flex p-1 bg-white rounded-lg border border-slate-200">
                        <button
                          type="button"
                          :class="['px-3 py-1 text-xs font-bold rounded cursor-pointer transition-colors', addlForm.willing_relocate ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                          @click="addlForm.willing_relocate = true"
                        >Ya</button>
                        <button
                          type="button"
                          :class="['px-3 py-1 text-xs font-bold rounded cursor-pointer transition-colors', !addlForm.willing_relocate ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                          @click="addlForm.willing_relocate = false"
                        >Tidak</button>
                      </div>
                    </div>

                    <!-- Pernah ikut proses seleksi -->
                    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl border border-slate-100 bg-slate-50">
                      <span class="text-xs font-semibold text-slate-700">Pernah mengikuti proses seleksi di Kencana sebelumnya? <span class="text-red-500">*</span></span>
                      <div class="inline-flex p-1 bg-white rounded-lg border border-slate-200">
                        <button
                          type="button"
                          :class="['px-3 py-1 text-xs font-bold rounded cursor-pointer transition-colors', addlForm.interviewed_at_kmb_before ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                          @click="addlForm.interviewed_at_kmb_before = true"
                        >Ya</button>
                        <button
                          type="button"
                          :class="['px-3 py-1 text-xs font-bold rounded cursor-pointer transition-colors', !addlForm.interviewed_at_kmb_before ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                          @click="addlForm.interviewed_at_kmb_before = false"
                        >Tidak</button>
                      </div>
                    </div>

                    <!-- Referensi Karyawan Kencana -->
                    <div class="p-3 rounded-xl border border-slate-100 bg-slate-50">
                      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <span class="text-xs font-semibold text-slate-700">Mendapatkan referensi dari karyawan Kencana? <span class="text-red-500">*</span></span>
                        <div class="inline-flex p-1 bg-white rounded-lg border border-slate-200">
                          <button
                            type="button"
                            :class="['px-3 py-1 text-xs font-bold rounded cursor-pointer transition-colors', addlForm.recommended_by_employee ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                            @click="addlForm.recommended_by_employee = true"
                          >Ya</button>
                          <button
                            type="button"
                            :class="['px-3 py-1 text-xs font-bold rounded cursor-pointer transition-colors', !addlForm.recommended_by_employee ? 'bg-red-600 text-white' : 'text-slate-600 hover:text-slate-900']"
                            @click="addlForm.recommended_by_employee = false"
                          >Tidak</button>
                        </div>
                      </div>
                      <div v-if="addlForm.recommended_by_employee" class="mt-3 pt-3 border-t border-slate-200">
                        <label class="form-label">Nama Karyawan yang Merekomendasikan <span class="text-red-500">*</span></label>
                        <input v-model="addlForm.recommender_name" class="form-input" placeholder="Nama lengkap karyawan Kencana" />
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Subsection 3: Preferensi Kategori Pekerjaan -->
                <div class="mb-8">
                  <div class="text-xs font-bold text-slate-900 uppercase tracking-wider mb-1">
                    3. Kategori Pekerjaan yang Diminati
                  </div>
                  <p class="text-xs text-slate-500 mb-3">Pilih maksimal 3 bidang berurutan sesuai prioritas minat Anda.</p>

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
                      <span>{{ cat }}</span>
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
                    Saya ingin menerima informasi lowongan karir dan pembaruan rekrutmen terbaru dari PT Kencana Maju Bersama via email.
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
                    <span>Sebelumnya</span>
                  </button>
                  <button
                    type="button"
                    class="btn-primary inline-flex items-center gap-2 px-6"
                    :disabled="isSaving"
                    @click="onSaveAddl"
                  >
                    <span>{{ isSaving ? 'Menyimpan...' : 'Simpan Semua Data' }}</span>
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
            <h4 class="text-sm font-bold tracking-tight">Cari Peluang Karir</h4>
            <p class="text-xs text-slate-300 mt-1 leading-relaxed">
              Lihat posisi yang sedang dibuka dan lamar secara langsung begitu profil Anda siap.
            </p>
            <div class="mt-4">
              <button
                v-if="!profile?.is_eligible_to_apply"
                type="button"
                @click="isIncompleteModalOpen = true"
                class="w-full text-center py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-bold transition-all shadow-sm shadow-red-600/20 cursor-pointer"
              >
                Lihat Lowongan Pekerjaan
              </button>
              <NuxtLink
                v-else
                to="/karir"
                class="block w-full text-center py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-bold transition-all shadow-sm shadow-red-600/20"
              >
                Lihat Lowongan Pekerjaan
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
              {{ editingEducation ? 'Edit Riwayat Pendidikan' : 'Tambah Riwayat Pendidikan' }}
            </h3>
            <button @click="educationModal = false" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
              <X class="w-4 h-4" />
            </button>
          </div>
          <div class="p-5 space-y-3.5 max-h-[75vh] overflow-y-auto">
            <div>
              <label class="form-label">Jenjang Pendidikan <span class="text-red-500">*</span></label>
              <select v-model="eduForm.level" class="form-input">
                <option value="" disabled selected hidden>Pilih Jenjang</option>
                <option v-for="l in educationLevels" :key="l">{{ l }}</option>
              </select>
            </div>
            <div>
              <label class="form-label">Nama Instansi Pendidikan <span class="text-red-500">*</span></label>
              <input v-model="eduForm.institution_name" class="form-input" placeholder="Nama sekolah / universitas" />
            </div>
            <div>
              <label class="form-label">Jurusan / Program Studi <span class="text-red-500">*</span></label>
              <input v-model="eduForm.major" class="form-input" placeholder="Contoh: Teknik Mesin / IPA" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="form-label">Tahun Masuk <span class="text-red-500">*</span></label>
                <select v-model.number="eduForm.start_year" class="form-input">
                  <option value="" disabled selected hidden>Pilih Tahun</option>
                  <option v-for="y in yearsList" :key="y" :value="y">{{ y }}</option>
                </select>
              </div>
              <div>
                <label class="form-label">Tahun Lulus <span v-if="!eduForm.is_current" class="text-red-500">*</span></label>
                <select v-model.number="eduForm.end_year" class="form-input" :disabled="eduForm.is_current">
                  <option value="" disabled selected hidden>Pilih Tahun</option>
                  <option v-for="y in yearsList" :key="y" :value="y">{{ y }}</option>
                </select>
              </div>
            </div>
            <div class="flex items-center gap-2 pt-0.5">
              <input id="isCurrentEdu" type="checkbox" v-model="eduForm.is_current" class="w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500 cursor-pointer" />
              <label for="isCurrentEdu" class="text-xs text-slate-700 cursor-pointer">Saat ini masih menempuh studi (belum lulus)</label>
            </div>
            <div class="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label class="form-label">Nilai / IPK <span class="text-red-500">*</span></label>
                <input v-model.number="eduForm.gpa" type="number" step="0.01" class="form-input" placeholder="Contoh: 3.50" />
                <div class="text-[10px] text-slate-400 mt-1">Gunakan tanda titik (.)</div>
              </div>
              <div>
                <label class="form-label">Skala Maksimal <span class="text-red-500">*</span></label>
                <input v-model.number="eduForm.gpa_max" type="number" step="0.01" class="form-input" placeholder="Contoh: 4.00" />
                <div class="text-[10px] text-slate-400 mt-1">Standar 4.00 atau 100</div>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn-secondary" @click="educationModal = false">Batal</button>
            <button class="btn-primary" :disabled="isSaving" @click="onSaveEducation">
              {{ isSaving ? 'Menyimpan...' : 'Simpan Data' }}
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
              {{ editingExperience ? 'Edit' : 'Tambah' }} {{ expForm.type === 'work' ? 'Pengalaman Kerja' : 'Pengalaman Organisasi' }}
            </h3>
            <button @click="experienceModal = false" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
              <X class="w-4 h-4" />
            </button>
          </div>

          <!-- Body Pengalaman Kerja -->
          <div v-if="expForm.type === 'work'" class="p-5 space-y-3.5 max-h-[75vh] overflow-y-auto">
            <div>
              <label class="form-label">Status Hubungan Kerja <span class="text-red-500">*</span></label>
              <select v-model="expForm.employment_type" class="form-input">
                <option value="" disabled selected hidden>Pilih Status Hubungan Kerja</option>
                <option v-for="t in ['Tetap','Kontrak','Magang','Paruh Waktu','Freelance']" :key="t" :value="t">{{ t }}</option>
              </select>
            </div>

            <div>
              <label class="form-label">Nama Perusahaan <span class="text-red-500">*</span></label>
              <input v-model="expForm.company_name" class="form-input" placeholder="Nama perusahaan atau tempat bekerja" />
            </div>

            <div>
              <label class="form-label">Tipe Industri Perusahaan <span class="text-red-500">*</span></label>
              <input v-model="expForm.industry" class="form-input" placeholder="Contoh: Manufaktur, Retail, IT, Logistik" />
            </div>

            <div>
              <label class="form-label">Jabatan / Posisi <span class="text-red-500">*</span></label>
              <input v-model="expForm.position" class="form-input" placeholder="Contoh: Staff Logistik, Sales Supervisor" />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="form-label">Besaran Gaji Terakhir <span class="text-red-500">*</span></label>
                <input v-model.number="expForm.last_salary" type="number" class="form-input font-mono" placeholder="Nominal (angka)" />
              </div>
              <div>
                <label class="form-label">Periode Gaji <span class="text-red-500">*</span></label>
                <select v-model="expForm.salary_type" class="form-input">
                  <option value="Bulanan">Bulanan</option>
                  <option value="Tahunan">Tahunan</option>
                  <option value="Harian">Harian</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="form-label">Tanggal Mulai <span class="text-red-500">*</span></label>
                <input v-model="expForm.start_date" type="date" class="form-input" />
              </div>
              <div>
                <label class="form-label">Tanggal Berakhir <span v-if="!expForm.is_current" class="text-red-500">*</span></label>
                <input v-model="expForm.end_date" type="date" class="form-input" :disabled="expForm.is_current" />
              </div>
            </div>

            <div class="flex items-center gap-2">
              <input id="expWorkCurrent" type="checkbox" v-model="expForm.is_current" class="w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500 cursor-pointer" />
              <label for="expWorkCurrent" class="text-xs text-slate-700 cursor-pointer">Masih aktif bekerja di sini sampai saat ini</label>
            </div>

            <div>
              <label class="form-label">Deskripsi Pekerjaan & Tanggung Jawab <span class="text-red-500">*</span></label>
              <textarea v-model="expForm.description" class="form-input" rows="3" placeholder="Rincian tugas pokok dan pencapaian selama bekerja..." />
            </div>

            <div v-if="!expForm.is_current">
              <label class="form-label">Alasan Mengundurkan Diri <span class="text-red-500">*</span></label>
              <textarea v-model="expForm.leave_reason" class="form-input" rows="2" placeholder="Alasan berhenti atau mencari peluang baru..." />
            </div>

            <!-- Referensi -->
            <div class="pt-3 border-t border-slate-100">
              <div class="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">Kontak Referensi Kerja</div>
              <div class="space-y-3">
                <div>
                  <label class="form-label">Nama Lengkap Referensi</label>
                  <input v-model="expForm.ref_name" class="form-input" placeholder="Nama atasan / rekan kerja" />
                </div>
                <div class="grid grid-cols-2 gap-3">
                  <div>
                    <label class="form-label">No. Telepon / WhatsApp</label>
                    <input v-model="expForm.ref_phone" class="form-input" placeholder="081234567890" />
                  </div>
                  <div>
                    <label class="form-label">Hubungan Profesional</label>
                    <select v-model="expForm.ref_relation" class="form-input">
                      <option value="" disabled selected hidden>Pilih</option>
                      <option v-for="r in ['Atasan Langsung','Rekan Kerja','HRD Perusahaan','Lainnya']" :key="r">{{ r }}</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Body Pengalaman Organisasi -->
          <div v-else class="p-5 space-y-3.5 max-h-[75vh] overflow-y-auto">
            <div>
              <label class="form-label">Nama Organisasi / Lembaga <span class="text-red-500">*</span></label>
              <input v-model="expForm.company_name" class="form-input" placeholder="Contoh: BEM Fakultas, Komunitas Coding" />
            </div>

            <div>
              <label class="form-label">Jabatan / Peran <span class="text-red-500">*</span></label>
              <input v-model="expForm.position" class="form-input" placeholder="Contoh: Ketua Departemen, Koordinator Acara" />
            </div>

            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="form-label">Periode Mulai <span class="text-red-500">*</span></label>
                <input v-model="expForm.start_date" type="date" class="form-input" />
              </div>
              <div>
                <label class="form-label">Periode Selesai <span v-if="!expForm.is_current" class="text-red-500">*</span></label>
                <input v-model="expForm.end_date" type="date" class="form-input" :disabled="expForm.is_current" />
              </div>
            </div>

            <div class="flex items-center gap-2">
              <input id="expOrgCurrent" type="checkbox" v-model="expForm.is_current" class="w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500 cursor-pointer" />
              <label for="expOrgCurrent" class="text-xs text-slate-700 cursor-pointer">Masih aktif dalam organisasi ini</label>
            </div>

            <div>
              <label class="form-label">Deskripsi Kegiatan & Kontribusi <span class="text-red-500">*</span></label>
              <textarea v-model="expForm.description" class="form-input" rows="3" placeholder="Tanggung jawab dan program yang dijalankan..." />
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn-secondary" @click="experienceModal = false">Batal</button>
            <button class="btn-primary" :disabled="isSaving" @click="onSaveExperience">
              {{ isSaving ? 'Menyimpan...' : 'Simpan Data' }}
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
            <h3 class="text-sm font-bold text-slate-900">{{ editingCompetency ? 'Edit' : 'Tambah' }} Kompetensi</h3>
            <button @click="compModal = false" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
              <X class="w-4 h-4" />
            </button>
          </div>
          <div class="p-5 space-y-3.5">
            <div>
              <label class="form-label">Kategori Kompetensi <span class="text-red-500">*</span></label>
              <select v-model="compForm.type" class="form-input">
                <option value="skill">Keahlian Teknis (Hard Skill)</option>
                <option value="software">Software & Alat Kerja</option>
                <option value="language">Penguasaan Bahasa Asing</option>
              </select>
            </div>
            <div>
              <label class="form-label">Nama Keahlian / Alat Kerja <span class="text-red-500">*</span></label>
              <input v-model="compForm.name" class="form-input" placeholder="Contoh: AutoCAD, Microsoft Excel, Bahasa Inggris" />
            </div>
            <div>
              <label class="form-label">Tingkat Penguasaan <span class="text-red-500">*</span></label>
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
            <button class="btn-secondary" @click="compModal = false">Batal</button>
            <button class="btn-primary" :disabled="isSaving" @click="onSaveComp">
              {{ isSaving ? 'Menyimpan...' : 'Simpan Data' }}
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
            <h3 class="text-sm font-bold text-slate-900">{{ editingCompetency ? 'Edit' : 'Tambah' }} Sertifikasi</h3>
            <button @click="certModal = false" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
              <X class="w-4 h-4" />
            </button>
          </div>
          <div class="p-5 space-y-3.5">
            <div>
              <label class="form-label">Nama Sertifikasi / Pelatihan <span class="text-red-500">*</span></label>
              <input v-model="certForm.name" class="form-input" placeholder="Contoh: Ahli K3 Umum, Sertifikasi TOEFL" />
            </div>
            <div>
              <label class="form-label">Lembaga Penerbit Sertifikasi <span class="text-red-500">*</span></label>
              <input v-model="certForm.issuer" class="form-input" placeholder="Contoh: Kemnaker RI, BNSP, ETS" />
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="form-label">Tanggal Penerbitan <span class="text-red-500">*</span></label>
                <input v-model="certForm.issued_date" type="date" class="form-input" />
              </div>
              <div>
                <label class="form-label">Berlaku Sampai</label>
                <input v-model="certForm.expiry_date" type="date" class="form-input" :disabled="certForm.no_expiry" />
              </div>
            </div>
            <div class="flex items-center gap-2">
              <input id="certNoExpiry" type="checkbox" v-model="certForm.no_expiry" class="w-4 h-4 text-red-600 rounded border-slate-300 focus:ring-red-500 cursor-pointer" />
              <label for="certNoExpiry" class="text-xs text-slate-700 cursor-pointer">Sertifikat berlaku seumur hidup / tanpa batas masa berlaku</label>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn-secondary" @click="certModal = false">Batal</button>
            <button class="btn-primary" :disabled="isSaving" @click="onSaveCert">
              {{ isSaving ? 'Menyimpan...' : 'Simpan Data' }}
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
              <h3 class="text-sm font-bold text-slate-900">Lihat Foto Profil</h3>
            </div>
            <button @click="photoPreviewModal = false" class="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors">
              <X class="w-4 h-4" />
            </button>
          </div>

          <!-- Original Photo Container (Full Aspect Ratio) -->
          <div class="max-h-[60vh] rounded-xl overflow-hidden border border-slate-200 bg-slate-950/5 flex items-center justify-center mb-4 p-2 shadow-inner">
            <img :src="currentPhotoUrl" alt="Foto Profil" class="max-h-[55vh] max-w-full w-auto h-auto rounded-lg object-contain mx-auto shadow-sm" />
          </div>

          <div class="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              class="px-3.5 py-2 bg-red-50 text-red-600 hover:bg-red-100 text-xs font-semibold rounded-xl border border-red-200 transition-colors cursor-pointer"
              @click="onDeletePhoto"
            >
              Hapus Foto
            </button>
            <div class="flex gap-2">
              <button
                type="button"
                class="btn-secondary text-xs"
                @click="photoInputRef?.click(); photoPreviewModal = false"
              >
                Ganti File
              </button>
              <button
                type="button"
                class="btn-primary text-xs"
                @click="photoPreviewModal = false"
              >
                Tutup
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
