<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { 
  X, 
  Mail, 
  Phone, 
  ExternalLink, 
  FileText, 
  User, 
  GraduationCap, 
  Briefcase, 
  Award, 
  Users, 
  HeartPulse, 
  CheckCircle2, 
  AlertCircle,
  Send,
  MessageSquare,
  ShieldCheck,
  Calendar,
  MapPin,
  CreditCard,
  Copy,
  Check,
  Save,
  Info,
  Eye,
  FileDown,
  Star,
  Globe,
  Building2,
  FileCheck,
  Edit3
} from 'lucide-vue-next'
import type { CareerApplication, CareerProfileDetails, CareerEmailLog } from '../types/career.types'
import { careerService } from '../services/career.service'
import CandidateResumeModal from './CandidateResumeModal.vue'

const props = defineProps<{
  isOpen: boolean
  candidateId: number | null
}>()

const showResumeModal = ref(false)

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'status-changed', candidate: CareerApplication): void
  (e: 'open-email', candidate: CareerApplication): void
}>()

const isLoading = ref(true)
const application = ref<CareerApplication | null>(null)
const profile = ref<CareerProfileDetails | null>(null)
const emailLogs = ref<CareerEmailLog[]>([])
const activeProfileTab = ref<'personal' | 'education' | 'experience' | 'competency' | 'family' | 'health' | 'additional' | 'communication'>('personal')
const isUpdatingStatus = ref(false)
const statusFeedback = ref<{ type: 'success' | 'error'; message: string } | null>(null)

// Internal HR Notes
const hrNotes = ref('')
const isSavingNotes = ref(false)
const notesFeedback = ref<string | null>(null)
const copiedNik = ref(false)
const avatarImgError = ref(false)
const photoCardImgError = ref(false)

// Cover Note (Bio) Editing
const isEditingBio = ref(false)
const editBioText = ref('')
const isSavingBio = ref(false)
const bioFeedback = ref<string | null>(null)

function startEditBio() {
  editBioText.value = application.value?.bio || ''
  isEditingBio.value = true
}

function cancelEditBio() {
  isEditingBio.value = false
  editBioText.value = application.value?.bio || ''
}

async function saveBio() {
  if (!application.value) return
  isSavingBio.value = true
  bioFeedback.value = null
  try {
    const updated = await careerService.updateStatus(application.value.id, {
      bio: editBioText.value
    })
    application.value.bio = updated.bio
    isEditingBio.value = false
    bioFeedback.value = 'Pesan pengantar berhasil diperbarui & tersinkron!'
    emit('status-changed', updated)
    setTimeout(() => { bioFeedback.value = null }, 3000)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan pesan pengantar.')
  } finally {
    isSavingBio.value = false
  }
}

async function fetchCandidateDetails() {
  if (!props.candidateId) return
  isLoading.value = true
  statusFeedback.value = null
  notesFeedback.value = null
  bioFeedback.value = null
  isEditingBio.value = false
  avatarImgError.value = false
  photoCardImgError.value = false
  try {
    const data = await careerService.getApplication(props.candidateId)
    application.value = data.application
    profile.value = data.career_profile
    emailLogs.value = data.email_logs || []
    hrNotes.value = data.application?.hr_notes || ''
    editBioText.value = data.application?.bio || ''
  } catch (err) {
    console.error('Failed to load candidate details', err)
  } finally {
    isLoading.value = false
  }
}

async function reloadEmailLogs() {
  if (!application.value) return
  try {
    const logs = await careerService.getEmailLogs(application.value.id)
    emailLogs.value = logs
  } catch (err) {
    console.error('Failed to reload email logs', err)
  }
}

watch(() => props.isOpen, (open) => {
  if (open && props.candidateId) {
    activeProfileTab.value = 'personal'
    fetchCandidateDetails()
  }
})

// Update candidate ATS pipeline status
async function handleStatusChange(newStatus: string) {
  if (!application.value) return
  isUpdatingStatus.value = true
  statusFeedback.value = null
  try {
    const updated = await careerService.updateStatus(application.value.id, { 
      status: newStatus,
      hr_notes: hrNotes.value || undefined
    })
    application.value.status = updated.status
    statusFeedback.value = {
      type: 'success',
      message: `Status berhasil diubah menjadi: ${getStatusLabel(newStatus)}`
    }
    emit('status-changed', updated)
    setTimeout(() => {
      if (statusFeedback.value?.type === 'success') {
        statusFeedback.value = null
      }
    }, 3000)
  } catch (err: any) {
    statusFeedback.value = {
      type: 'error',
      message: err.response?.data?.message || 'Gagal memperbarui status lamaran'
    }
  } finally {
    isUpdatingStatus.value = false
  }
}

// Save HR Notes
async function saveHrNotes() {
  if (!application.value) return
  isSavingNotes.value = true
  notesFeedback.value = null
  try {
    await careerService.updateStatus(application.value.id, {
      status: application.value.status,
      hr_notes: hrNotes.value
    })
    if (application.value) {
      application.value.hr_notes = hrNotes.value
    }
    notesFeedback.value = 'Catatan internal HRD berhasil disimpan!'
    setTimeout(() => { notesFeedback.value = null }, 2500)
  } catch (err: any) {
    alert(err.response?.data?.message || 'Gagal menyimpan catatan HRD.')
  } finally {
    isSavingNotes.value = false
  }
}

function copyNik(nik: string) {
  if (!nik) return
  navigator.clipboard.writeText(nik)
  copiedNik.value = true
  setTimeout(() => { copiedNik.value = false }, 2000)
}

// ─── HELPERS ────────────────────────────────────────────────
function formatDateIndo(dateStr?: string | null): string {
  if (!dateStr) return '-'
  try {
    const d = new Date(dateStr)
    if (isNaN(d.getTime())) return dateStr
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
  } catch {
    return dateStr
  }
}

function calculateAge(birthDateStr?: string | null): string {
  if (!birthDateStr) return ''
  try {
    const birth = new Date(birthDateStr)
    if (isNaN(birth.getTime())) return ''
    const today = new Date()
    let age = today.getFullYear() - birth.getFullYear()
    const m = today.getMonth() - birth.getMonth()
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
      age--
    }
    return age > 0 ? `(${age} Thn)` : ''
  } catch {
    return ''
  }
}

function calculateBmi(heightCm?: number | null, weightKg?: number | null): string {
  if (!heightCm || !weightKg) return ''
  const m = heightCm / 100
  const bmi = weightKg / (m * m)
  if (isNaN(bmi) || bmi <= 0) return ''
  let label = 'Normal'
  if (bmi < 18.5) label = 'Underweight'
  else if (bmi >= 25 && bmi < 30) label = 'Overweight'
  else if (bmi >= 30) label = 'Obesitas'
  return `(BMI: ${bmi.toFixed(1)} - ${label})`
}

function formatRupiah(amount?: number | string | null): string {
  if (!amount) return '-'
  const num = Number(amount)
  if (isNaN(num) || num === 0) return '-'
  return `Rp ${num.toLocaleString('id-ID')}`
}

function formatWaUrl(phone: string): string {
  if (!phone) return '#'
  let cleaned = phone.replace(/[^0-9]/g, '')
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.slice(1)
  }
  return `https://wa.me/${cleaned}`
}

const apiBase = import.meta.env.VITE_LARAVEL_API_BASE_URL || ''

function formatStorageUrl(path?: string | null): string {
  if (!path) return '#'
  if (path.includes('/storage/')) {
    const clean = path.substring(path.indexOf('/storage/')).replace(/^\/?storage\/?/, '')
    return `${apiBase}/storage/${clean}`
  }
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  const clean = path.replace(/^\/?storage\/?/, '')
  return `${apiBase}/storage/${clean}`
}

function formatExternalUrl(url?: string | null): string {
  if (!url) return '#'
  if (url.startsWith('http://') || url.startsWith('https://')) return url
  return `https://${url}`
}

const cleanSimTypes = computed(() => {
  const raw = profile.value?.personal_data?.sim_types
  if (!raw || !Array.isArray(raw)) return []
  const set = new Set<string>()
  for (const item of raw) {
    if (!item) continue
    const cleaned = String(item).trim().replace(/^SIM\s*/i, '').toUpperCase()
    if (cleaned) set.add(cleaned)
  }
  return Array.from(set).sort().map(s => `SIM ${s}`)
})

const candidateName = computed(() => {
  return profile.value?.personal_data?.full_name?.trim() || application.value?.full_name?.trim() || application.value?.user?.name?.trim() || 'Pelamar'
})

const candidatePhone = computed(() => {
  return profile.value?.personal_data?.phone?.trim() || application.value?.phone?.trim() || ''
})

const candidateEmail = computed(() => {
  return application.value?.user?.email || application.value?.email || ''
})

function getStatusLabel(status: string): string {
  switch (status) {
    case 'accepted': return 'Diterima (Hired)'
    case 'interview': return 'Wawancara (Interview)'
    case 'offering': return 'Offering (Penawaran)'
    case 'reviewed': return 'Ditinjau (Reviewed)'
    case 'rejected': return 'Ditolak'
    default: return 'Pending (Baru Masuk)'
  }
}

function getStatusBadgeClass(status: string): string {
  switch (status) {
    case 'accepted': return 'bg-emerald-50 text-emerald-700 border-emerald-300'
    case 'interview': return 'bg-purple-50 text-purple-700 border-purple-300'
    case 'offering': return 'bg-indigo-50 text-indigo-700 border-indigo-300'
    case 'reviewed': return 'bg-blue-50 text-blue-700 border-blue-300'
    case 'rejected': return 'bg-rose-50 text-rose-700 border-rose-300'
    default: return 'bg-amber-50 text-amber-700 border-amber-300'
  }
}

// ─── TAB NAVIGATION DATA (RESPONSIVE NO-SCROLL) ─────────────
const tabList = computed(() => [
  { id: 'personal' as const, label: 'Data Diri', icon: User },
  { id: 'education' as const, label: 'Pendidikan', icon: GraduationCap, count: profile.value?.educations?.length || 0 },
  { id: 'experience' as const, label: 'Pengalaman', icon: Briefcase, count: profile.value?.experiences?.length || 0 },
  { id: 'competency' as const, label: 'Kompetensi', icon: Award, count: profile.value?.competencies?.length || 0 },
  { id: 'family' as const, label: 'Keluarga', icon: Users, count: profile.value?.families?.length || 0 },
  { id: 'health' as const, label: 'Kesehatan', icon: HeartPulse },
  { id: 'additional' as const, label: 'Dokumen', icon: FileText },
  { id: 'communication' as const, label: 'Catatan HRD', icon: MessageSquare, count: emailLogs.value.length },
])

// ─── COMPUTED DATA SECTIONS MATCHING APPLICANT INPUT FORM ────
const workExperiences = computed(() => {
  return (profile.value?.experiences || []).filter((e: any) => e.type === 'work' && !e.is_fresh_graduate)
})

const orgExperiences = computed(() => {
  return (profile.value?.experiences || []).filter((e: any) => e.type === 'organization')
})

const isFreshGraduate = computed(() => {
  return !!profile.value?.is_fresh_graduate || !!profile.value?.experiences?.some((e: any) => e.is_fresh_graduate)
})

const skillAndSoftwareList = computed(() => {
  return (profile.value?.competencies || []).filter((c: any) => c.type === 'skill' || c.type === 'software')
})

const languageList = computed(() => {
  return (profile.value?.competencies || []).filter((c: any) => c.type === 'language')
})

const certificationList = computed(() => {
  return (profile.value?.competencies || []).filter((c: any) => c.type === 'certification')
})

const kmbRelative = computed(() => {
  return profile.value?.families?.find((f: any) => f.works_at_kmb) || null
})

const emergencyContact = computed(() => {
  return profile.value?.families?.find((f: any) => f.is_emergency_contact) || null
})

const otherFamilyMembers = computed(() => {
  return (profile.value?.families || []).filter((f: any) => !f.works_at_kmb && !f.is_emergency_contact)
})

// Evaluasi status riwayat penyakit kronis / perawatan rutin
const hasChronicIllness = computed(() => {
  const h = profile.value?.health_screening
  if (!h) return false
  if (h.has_chronic_illness !== undefined && h.has_chronic_illness !== null) {
    return Boolean(h.has_chronic_illness)
  }
  if (h.treatment_notes && h.treatment_notes.trim() !== '') {
    return true
  }
  const legacyKeys = [
    'blood_pressure', 'stroke', 'lung_disease', 'liver_gallbladder',
    'kidney_disease', 'bone_disorder', 'skin_disease', 'hemorrhoid_prostate',
    'mental_disorder', 'substance_abuse', 'blood_disorder', 'vertigo_headache',
    'heart_disease', 'diabetes', 'digestive_disorder', 'epilepsy_nerve',
    'tumor_growth', 'severe_injury', 'reproductive_disorder',
  ]
  return legacyKeys.some(k => Boolean(h[k]))
})

defineExpose({
  reloadEmailLogs,
  fetchCandidateDetails
})
</script>

<template>
  <div v-if="isOpen" class="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5">
    <div class="bg-white dark:bg-slate-900 rounded-lg shadow-2xl border border-gray-100 dark:border-slate-800 max-w-5xl lg:max-w-6xl w-full h-[88vh] min-h-[580px] max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
      
      <!-- ─── LOADING STATE ─── -->
      <div v-if="isLoading" class="p-16 text-center space-y-4 my-auto">
        <div class="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <div class="space-y-1">
          <p class="text-sm font-semibold text-gray-800 dark:text-slate-100">Memuat Rekam Jejak Pelamar...</p>
          <p class="text-xs text-gray-400">Sinkronisasi data profil member dan riwayat rekrutmen</p>
        </div>
      </div>

      <!-- ─── MAIN MODAL CONTENT ─── -->
      <template v-else-if="application">
        
        <!-- ─── 1. EXECUTIVE HEADER PROFILE BAR ─── -->
        <div class="p-4 sm:p-5 border-b border-gray-200 bg-gradient-to-r from-gray-50/90 via-white to-gray-50/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
          <div class="flex items-center space-x-3.5">
            
            <!-- Avatar Thumbnail -->
            <div class="relative shrink-0">
              <img 
                v-if="profile?.photo_path && !avatarImgError" 
                :src="formatStorageUrl(profile.photo_path)" 
                alt="Foto Profil" 
                class="w-12 h-12 sm:w-14 sm:h-14 rounded-lg object-cover border-2 border-white shadow-sm ring-1 ring-gray-200"
                @error="avatarImgError = true"
              />
              <div 
                v-else 
                class="w-12 h-12 sm:w-14 sm:h-14 rounded-lg bg-gradient-to-tr from-red-600 to-rose-600 text-white font-semibold text-xl flex items-center justify-center shadow-sm uppercase"
              >
                {{ candidateName.charAt(0) }}
              </div>

              <!-- Completion Badge if member -->
              <span 
                v-if="profile?.completion_pct"
                class="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-emerald-600 text-white border border-white shadow-xs"
                title="Kelengkapan Profil"
              >
                {{ profile.completion_pct }}%
              </span>
            </div>

            <!-- Profile Overview Info -->
            <div class="space-y-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-base sm:text-lg font-semibold text-gray-900 truncate dark:text-white">
                  {{ candidateName }}
                </h2>

                <!-- Source Badge -->
                <span 
                  class="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border tracking-wide uppercase"
                  :class="application.source === 'member' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-blue-50 text-blue-700 border-blue-200'"
                >
                  <ShieldCheck v-if="application.source === 'member'" class="w-3 h-3 text-emerald-600" />
                  <span>{{ application.source === 'member' ? 'Member Terverifikasi' : 'Arsip WordPress' }}</span>
                </span>
              </div>

              <!-- Applied Job Role -->
              <div class="flex flex-wrap items-center gap-1.5 text-xs">
                <span class="text-gray-500 font-medium dark:text-slate-400">Melamar posisi:</span>
                <span class="font-semibold text-red-700 bg-red-50 border border-red-200/80 px-2 py-0.5 rounded-md dark:bg-red-950/40 dark:border-red-900/60 dark:text-red-300">
                  {{ application.job_title }}
                </span>
                <span v-if="application.job_posting?.location || profile?.personal_data?.city" class="text-gray-400 font-medium text-[11px] inline-flex items-center gap-0.5 ml-1">
                  <MapPin class="w-3 h-3 text-gray-400" />
                  {{ application.job_posting?.location || profile?.personal_data?.city }}
                </span>
              </div>

              <!-- Quick Contact Links -->
              <div class="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
                <a 
                  :href="formatWaUrl(candidatePhone)"
                  target="_blank"
                  class="inline-flex items-center space-x-1 text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-0.5 rounded-lg font-semibold transition-all text-[11px] cursor-pointer dark:bg-emerald-950/40 dark:hover:bg-emerald-950/60 dark:border-emerald-900/60 dark:text-emerald-300"
                >
                  <Phone class="w-3 h-3" />
                  <span>{{ candidatePhone }}</span>
                </a>

                <a 
                  :href="'mailto:' + candidateEmail"
                  class="inline-flex items-center space-x-1 text-gray-700 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 border border-gray-200 px-2 py-0.5 rounded-lg font-medium transition-all text-[11px] dark:bg-slate-800 dark:hover:bg-slate-700 dark:border-slate-700/80 dark:text-slate-300 dark:hover:text-white"
                >
                  <Mail class="w-3 h-3 text-gray-400" />
                  <span class="truncate max-w-[160px] sm:max-w-none">{{ candidateEmail }}</span>
                </a>

                <span class="text-gray-400 hidden sm:inline">&bull;</span>
                
                <span class="text-gray-500 text-[11px] inline-flex items-center gap-1 dark:text-slate-400">
                  <Calendar class="w-3 h-3 text-gray-400" />
                  <span>{{ formatDateIndo(application.created_at) }}</span>
                </span>
              </div>
            </div>
          </div>

          <!-- Status Pipeline Changer & Close Button -->
          <div class="flex sm:flex-col items-center sm:items-end justify-between gap-2.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-200 dark:border-slate-700/80">
            <button 
              type="button"
              @click="emit('close')"
              class="order-2 sm:order-1 text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer dark:hover:bg-slate-800 dark:hover:text-white"
              title="Tutup Modal (Esc)"
            >
              <X class="w-5 h-5" />
            </button>

            <!-- Status Pipeline Selector & Resume Button -->
            <div class="order-1 sm:order-2 flex items-center space-x-2">
              <button 
                type="button"
                @click="showResumeModal = true"
                class="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-lg text-xs flex items-center space-x-1.5 shadow-2xs transition-colors cursor-pointer"
                title="Buka & Unduh Resume CV PDF"
              >
                <FileDown class="w-3.5 h-3.5 text-red-400" />
                <span class="hidden sm:inline">Resume PDF</span>
              </button>

              <div class="flex items-center space-x-2 bg-white dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-slate-700 shadow-2xs">
                <span class="text-[11px] font-semibold text-gray-500 uppercase tracking-wider dark:text-slate-400">Status:</span>
              <div class="relative">
                <select 
                  :value="application.status"
                  :disabled="isUpdatingStatus"
                  @change="handleStatusChange(($event.target as HTMLSelectElement).value)"
                  class="text-xs font-semibold py-1 pl-2 pr-7 rounded-lg border-0 bg-transparent outline-none cursor-pointer focus:ring-0 text-slate-800 dark:text-slate-100"
                  :class="getStatusBadgeClass(application.status)"
                >
                  <option value="pending">Pending (Masuk)</option>
                  <option value="reviewed">Ditinjau (Reviewed)</option>
                  <option value="interview">Wawancara (Interview)</option>
                  <option value="offering">Offering (Penawaran)</option>
                  <option value="accepted">Diterima (Hired)</option>
                  <option value="rejected">Ditolak</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

        <!-- ─── STATUS FEEDBACK BANNER ─── -->
        <div 
          v-if="statusFeedback" 
          class="px-6 py-2 text-xs font-semibold flex items-center space-x-2 border-b animate-in fade-in duration-200"
          :class="statusFeedback.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'"
        >
          <CheckCircle2 v-if="statusFeedback.type === 'success'" class="w-4 h-4 text-emerald-600 shrink-0" />
          <AlertCircle v-else class="w-4 h-4 text-rose-600 shrink-0" />
          <span>{{ statusFeedback.message }}</span>
        </div>

        <!-- ─── 2. TAB NAVIGATION (FULL-WIDTH GRID, ZERO HORIZONTAL SCROLL) ─── -->
        <div class="grid grid-cols-4 lg:grid-cols-8 gap-1.5 p-2 sm:p-2.5 bg-gray-50/90 border-b border-gray-200 select-none shrink-0 dark:bg-slate-800/60 dark:border-slate-700/80">
          <button 
            v-for="tab in tabList"
            :key="tab.id"
            type="button"
            @click="activeProfileTab = tab.id"
            class="flex items-center justify-center gap-1.5 py-2 px-1 rounded-lg text-center transition-all cursor-pointer border text-xs"
            :class="activeProfileTab === tab.id 
              ? 'bg-red-600 text-white font-semibold border-red-600 shadow-xs' 
              : 'bg-white dark:bg-slate-850 hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-700 dark:text-slate-300 border-gray-200 dark:border-slate-700 font-medium'"
          >
            <component :is="tab.icon" class="w-3.5 h-3.5 shrink-0" />
            <span class="truncate">{{ tab.label }}</span>
            <span 
              v-if="tab.count !== undefined" 
              class="text-[10px] font-semibold px-1.5 py-0.5 rounded-full shrink-0"
              :class="activeProfileTab === tab.id ? 'bg-white/20 text-white' : 'bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300'"
            >
              {{ tab.count }}
            </span>
          </button>
        </div>

        <!-- ─── 3. TAB CONTENT BODY (SCROLLABLE VERTICALLY) ─── -->
        <div class="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-5 text-xs bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
          
          <!-- ─── PESAN / PENGANTAR SINGKAT PELAMAR (COVER NOTE) ─── -->
          <div class="p-4 rounded-lg bg-amber-50/70 border border-amber-200/90 shadow-2xs space-y-2.5 dark:bg-amber-950/40 dark:border-amber-900/60">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <div class="flex items-center space-x-2 font-semibold text-amber-950 text-xs dark:text-amber-300">
                <div class="w-6 h-6 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center dark:bg-amber-950/60 dark:text-amber-300">
                  <MessageSquare class="w-3.5 h-3.5" />
                </div>
                <span>Pesan / Pengantar Singkat Pelamar</span>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-[10px] text-amber-800 bg-amber-100 font-semibold px-2 py-0.5 rounded-full border border-amber-200/60 dark:bg-amber-950/60 dark:border-amber-900/60 dark:text-amber-300">
                  Khusus Posisi: {{ application.job_title }}
                </span>
                <button
                  type="button"
                  @click="isEditingBio ? cancelEditBio() : startEditBio()"
                  class="text-[10px] text-amber-800 hover:text-amber-950 font-semibold px-2 py-0.5 bg-amber-100 hover:bg-amber-200 rounded-md border border-amber-300/80 flex items-center gap-1 transition-colors cursor-pointer dark:bg-amber-950/60 dark:border-amber-900/60 dark:text-amber-300"
                  title="Sesuaikan atau perbaiki pesan pengantar"
                >
                  <Edit3 class="w-3 h-3" />
                  <span>{{ isEditingBio ? 'Batal' : 'Edit Pesan' }}</span>
                </button>
              </div>
            </div>

            <!-- Feedback Notification -->
            <div v-if="bioFeedback" class="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg animate-in fade-in dark:bg-emerald-950/40 dark:border-emerald-900/60 dark:text-emerald-300">
              {{ bioFeedback }}
            </div>

            <!-- Edit Mode -->
            <div v-if="isEditingBio" class="space-y-2 pt-1">
              <textarea
                v-model="editBioText"
                rows="3"
                maxlength="500"
                class="w-full text-xs text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-800 p-3 rounded-lg border border-amber-300 dark:border-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-500/30 leading-relaxed resize-none shadow-inner"
                placeholder="Tuliskan atau sesuaikan pesan pengantar pelamar..."
              />
              <div class="flex items-center justify-between text-[11px]">
                <span class="text-slate-400 font-mono">{{ editBioText.length }} / 500 karakter</span>
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    @click="cancelEditBio"
                    class="px-2.5 py-1 text-slate-600 hover:text-slate-800 font-medium text-xs rounded-lg cursor-pointer transition-colors dark:text-slate-300 dark:hover:text-white"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    @click="saveBio"
                    :disabled="isSavingBio"
                    class="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg text-xs flex items-center gap-1 cursor-pointer transition-colors shadow-2xs disabled:opacity-50"
                  >
                    <Save class="w-3 h-3" />
                    <span>{{ isSavingBio ? 'Menyimpan...' : 'Simpan Perubahan' }}</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- View Mode -->
            <div v-else class="text-xs text-amber-950 dark:text-amber-200 font-normal leading-relaxed whitespace-pre-line bg-white/95 dark:bg-amber-950/40 p-3.5 rounded-lg border border-amber-200/70 dark:border-amber-900/60 shadow-2xs">
              {{ application.bio || 'Tidak ada pesan atau pengantar khusus yang dilampirkan pelamar.' }}
            </div>
          </div>
          
          <!-- ═════════════════════════════════════════════════════════════ -->
          <!-- CASE A: LEGACY WORDPRESS APPLICANT (ARSIP VIEW)               -->
          <!-- ═════════════════════════════════════════════════════════════ -->
          <div v-if="application.source === 'legacy_wordpress' && activeProfileTab !== 'communication'" class="space-y-4">
            
            <div class="p-4 rounded-lg bg-blue-50/70 border border-blue-200 space-y-1.5 dark:bg-blue-950/40 dark:border-blue-900/60">
              <div class="flex items-center space-x-2 font-semibold text-blue-900 text-sm dark:text-blue-300">
                <FileText class="w-4 h-4 text-blue-600" />
                <span>Arsip Lamaran dari Formulir WordPress Terdahulu</span>
              </div>
              <p class="text-xs text-blue-800 leading-relaxed dark:text-blue-300">
                Pelamar ini terdaftar melalui plugin karir WordPress terdahulu. Data yang tersedia meliputi data kontak, CV terlampir, dan pesan surat lamaran.
              </p>
            </div>

            <!-- CV Download Card -->
            <div v-if="application.cv_path" class="p-4 rounded-lg bg-gray-50 border border-gray-200 flex items-center justify-between dark:bg-slate-800/60 dark:border-slate-700/80">
              <div class="flex items-center space-x-3.5">
                <div class="w-11 h-11 rounded-lg bg-red-100 text-red-600 flex items-center justify-center font-semibold text-xs shadow-2xs dark:bg-red-950/60">
                  PDF
                </div>
                <div>
                  <h4 class="font-semibold text-gray-900 text-xs dark:text-white">Curriculum Vitae (CV Pelamar)</h4>
                  <p class="text-[11px] text-gray-500 font-mono mt-0.5 truncate max-w-xs sm:max-w-md dark:text-slate-400">
                    {{ application.cv_filename || 'Dokumen_CV.pdf' }}
                  </p>
                </div>
              </div>
              <a 
                :href="formatStorageUrl(application.cv_path)" 
                target="_blank"
                class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg flex items-center space-x-1.5 shadow-xs transition-colors cursor-pointer text-xs"
              >
                <span>Buka CV</span>
                <ExternalLink class="w-3.5 h-3.5" />
              </a>
            </div>

            <!-- Cover Letter / Bio -->
            <div class="space-y-1.5">
              <label class="font-semibold text-gray-800 block text-xs uppercase tracking-wider dark:text-slate-100">
                Surat Pengantar / Catatan Pelamar:
              </label>
              <div class="p-4 rounded-lg bg-gray-50 border border-gray-200 text-gray-700 break-all break-words overflow-hidden whitespace-pre-line leading-relaxed font-sans dark:bg-slate-800/60 dark:border-slate-700/80 dark:text-slate-300">
                {{ application.bio || 'Tidak ada catatan atau surat pengantar yang dilampirkan.' }}
              </div>
            </div>

          </div>

          <!-- ═════════════════════════════════════════════════════════════ -->
          <!-- CASE B: MEMBER APPLICANT WITH COMPLETE SECTIONS               -->
          <!-- ═════════════════════════════════════════════════════════════ -->

          <!-- TAB 1: DATA DIRI (TERMASUK FOTO PROFIL RESMI & IDENTITAS LENGKAP) -->
          <div v-else-if="activeProfileTab === 'personal'" class="space-y-4">
            
            <!-- Card 1: Foto Profil Resmi & Identitas Kependudukan (Sesuai Form Input) -->
            <div class="p-4 sm:p-5 bg-gray-50/80 rounded-lg border border-gray-200 dark:bg-slate-800/60 dark:border-slate-700/80">
              <div class="flex flex-col md:flex-row gap-5">
                
                <!-- Foto Profil Pas Foto Formal -->
                <div class="w-full md:w-44 shrink-0 flex flex-col items-center text-center p-4 bg-white dark:bg-slate-850 rounded-lg border border-gray-200 dark:border-slate-800 shadow-2xs">
                  <div class="w-32 h-40 rounded-lg overflow-hidden border-2 border-gray-200 bg-gray-100 shadow-sm relative group mb-3 dark:bg-slate-800 dark:border-slate-700/80">
                    <img 
                      v-if="profile?.photo_path && !photoCardImgError" 
                      :src="formatStorageUrl(profile.photo_path)" 
                      alt="Foto Profil Pelamar" 
                      class="w-full h-full object-cover"
                      @error="photoCardImgError = true"
                    />
                    <div v-else class="w-full h-full flex flex-col items-center justify-center text-gray-400 bg-gray-50 dark:bg-slate-800/60">
                      <User class="w-12 h-12 text-gray-300 mb-1" />
                      <span class="text-[10px] font-medium">Tidak Ada Foto</span>
                    </div>
                  </div>
                  
                  <span class="text-xs font-semibold text-gray-900 mb-1 dark:text-white">Foto Profil Resmi</span>
                  <span 
                    v-if="profile?.photo_path" 
                    class="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full mb-2 dark:bg-emerald-950/40 dark:border-emerald-900/60 dark:text-emerald-300"
                  >
                    <Check class="w-3 h-3 text-emerald-600" /> Terverifikasi
                  </span>
                  
                  <!-- Tombol Lihat Foto Ukuran Asli -->
                  <a 
                    v-if="profile?.photo_path"
                    :href="formatStorageUrl(profile.photo_path)"
                    target="_blank"
                    class="w-full py-1.5 px-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-[11px] rounded-lg transition-colors flex items-center justify-center gap-1 cursor-pointer dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-300"
                  >
                    <Eye class="w-3.5 h-3.5" />
                    <span>Lihat Foto Penuh</span>
                  </a>
                </div>

                <!-- Identitas Pokok KTP Sesuai Form Input -->
                <div class="flex-1 space-y-3">
                  <div class="flex items-center justify-between border-b border-gray-200 pb-2 dark:border-slate-700/80">
                    <h4 class="font-semibold text-gray-900 text-xs flex items-center gap-1.5 uppercase tracking-wider dark:text-white">
                      <User class="w-3.5 h-3.5 text-red-600" />
                      <span>Identitas &amp; Data Kependudukan</span>
                    </h4>
                    <span class="text-[11px] text-gray-400">Verifikasi Dokumen KTP</span>
                  </div>

                  <div class="grid grid-cols-2 sm:grid-cols-3 gap-y-3.5 gap-x-4">
                    <!-- Nama Lengkap -->
                    <div>
                      <span class="text-gray-500 block text-[11px] font-medium dark:text-slate-400">Nama Lengkap</span>
                      <span class="font-semibold text-gray-900 text-xs sm:text-sm dark:text-white">
                        {{ candidateName }}
                      </span>
                    </div>

                    <!-- NIK KTP -->
                    <div>
                      <span class="text-gray-500 block text-[11px] font-medium dark:text-slate-400">Nomor Induk Kependudukan (NIK)</span>
                      <div class="flex items-center space-x-1.5 mt-0.5">
                        <span class="font-mono font-semibold text-gray-900 text-xs dark:text-white">
                          {{ profile?.personal_data?.nik || '-' }}
                        </span>
                        <button 
                          v-if="profile?.personal_data?.nik"
                          type="button" 
                          @click="copyNik(profile.personal_data.nik)"
                          class="text-gray-400 hover:text-red-600 transition-colors p-0.5"
                          title="Salin NIK"
                        >
                          <Check v-if="copiedNik" class="w-3.5 h-3.5 text-emerald-600" />
                          <Copy v-else class="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <!-- Tempat, Tanggal Lahir & Usia -->
                    <div>
                      <span class="text-gray-500 block text-[11px] font-medium dark:text-slate-400">Tempat, Tanggal Lahir</span>
                      <span class="font-semibold text-gray-900 dark:text-white">
                        {{ profile?.personal_data?.birth_place || '-' }}, 
                        {{ formatDateIndo(profile?.personal_data?.birth_date) }}
                        <span class="text-red-600 font-semibold ml-1">
                          {{ calculateAge(profile?.personal_data?.birth_date) }}
                        </span>
                      </span>
                    </div>

                    <!-- Jenis Kelamin -->
                    <div>
                      <span class="text-gray-500 block text-[11px] font-medium dark:text-slate-400">Jenis Kelamin</span>
                      <span class="font-semibold text-gray-900 dark:text-white">
                        {{ profile?.personal_data?.gender === 'female' ? 'Perempuan' : (profile?.personal_data?.gender === 'male' ? 'Laki-laki' : '-') }}
                      </span>
                    </div>

                    <!-- Status Pernikahan -->
                    <div>
                      <span class="text-gray-500 block text-[11px] font-medium dark:text-slate-400">Status Pernikahan</span>
                      <span class="font-semibold text-gray-900 dark:text-white">{{ profile?.personal_data?.marital_status || '-' }}</span>
                    </div>

                    <!-- Agama -->
                    <div>
                      <span class="text-gray-500 block text-[11px] font-medium dark:text-slate-400">Agama</span>
                      <span class="font-semibold text-gray-900 dark:text-white">{{ profile?.personal_data?.religion || '-' }}</span>
                    </div>

                    <!-- Golongan Darah -->
                    <div>
                      <span class="text-gray-500 block text-[11px] font-medium dark:text-slate-400">Golongan Darah</span>
                      <span class="inline-flex items-center gap-1 font-semibold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-md mt-0.5 dark:bg-red-950/40 dark:border-red-900/60 dark:text-red-300">
                        {{ profile?.personal_data?.blood_type || '-' }}
                      </span>
                    </div>

                    <!-- Tinggi / Berat Badan & BMI -->
                    <div>
                      <span class="text-gray-500 block text-[11px] font-medium dark:text-slate-400">Tinggi &amp; Berat Badan</span>
                      <span class="font-semibold text-gray-900 dark:text-white">
                        {{ profile?.personal_data?.height_cm ? `${profile.personal_data.height_cm} cm` : '-' }} / 
                        {{ profile?.personal_data?.weight_kg ? `${profile.personal_data.weight_kg} kg` : '-' }}
                        <span class="text-gray-500 font-normal ml-1 text-[11px] dark:text-slate-400">
                          {{ calculateBmi(profile?.personal_data?.height_cm, profile?.personal_data?.weight_kg) }}
                        </span>
                      </span>
                    </div>

                    <!-- Kewarganegaraan -->
                    <div>
                      <span class="text-gray-500 block text-[11px] font-medium dark:text-slate-400">Kewarganegaraan</span>
                      <span class="font-semibold text-gray-900 dark:text-white">{{ profile?.personal_data?.nationality || 'WNI' }}</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            <!-- Card 2: Kontak & Alamat Domisili Lengkap -->
            <div class="p-4 sm:p-5 bg-gray-50/80 rounded-lg border border-gray-200 space-y-3 dark:bg-slate-800/60 dark:border-slate-700/80">
              <h4 class="font-semibold text-gray-900 text-xs flex items-center gap-1.5 uppercase tracking-wider border-b border-gray-200 pb-2.5 dark:border-slate-700/80 dark:text-white">
                <MapPin class="w-3.5 h-3.5 text-red-600" />
                <span>Kontak &amp; Alamat Domisili Lengkap</span>
              </h4>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-2 border-b border-gray-200 dark:border-slate-700/80">
                <div>
                  <span class="text-gray-500 block text-[11px] font-medium dark:text-slate-400">No. HP / WhatsApp</span>
                  <a :href="formatWaUrl(candidatePhone)" target="_blank" class="font-semibold text-emerald-700 hover:underline inline-flex items-center gap-1 mt-0.5 dark:text-emerald-300">
                    <Phone class="w-3.5 h-3.5" />
                    <span>{{ candidatePhone }}</span>
                  </a>
                </div>
                <div>
                  <span class="text-gray-500 block text-[11px] font-medium dark:text-slate-400">Email Terdaftar</span>
                  <a :href="'mailto:' + candidateEmail" class="font-semibold text-gray-800 hover:text-red-600 hover:underline inline-flex items-center gap-1 mt-0.5 dark:text-slate-100">
                    <Mail class="w-3.5 h-3.5 text-gray-400" />
                    <span>{{ candidateEmail }}</span>
                  </a>
                </div>
              </div>

              <div class="space-y-1.5 text-xs">
                <span class="text-gray-500 block text-[11px] font-medium dark:text-slate-400">Alamat Tempat Tinggal Saat Ini:</span>
                <p class="font-semibold text-gray-900 dark:text-slate-100 leading-relaxed whitespace-pre-line bg-white dark:bg-slate-800 p-3 rounded-lg border border-gray-200 dark:border-slate-700">
                  {{ profile?.personal_data?.address || '-' }}
                </p>
                <div class="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] text-gray-600 dark:text-slate-300">
                  <span v-if="profile?.personal_data?.city" class="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 px-2.5 py-1 rounded-md font-medium">Kota/Kabupaten: <strong class="text-gray-800 dark:text-slate-100">{{ profile.personal_data.city }}</strong></span>
                  <span v-if="profile?.personal_data?.province" class="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 px-2.5 py-1 rounded-md font-medium">Provinsi: <strong class="text-gray-800 dark:text-slate-100">{{ profile.personal_data.province }}</strong></span>
                  <span v-if="profile?.personal_data?.postal_code" class="bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 px-2.5 py-1 rounded-md font-mono text-slate-800 dark:text-slate-200">Kode Pos: <strong class="text-gray-800 dark:text-slate-100">{{ profile.personal_data.postal_code }}</strong></span>
                </div>
              </div>
            </div>

            <!-- Card 3: Surat Izin Mengemudi (SIM) -->
            <div v-if="cleanSimTypes.length" class="p-4 sm:p-5 bg-gray-50/80 rounded-lg border border-gray-200 dark:bg-slate-800/60 dark:border-slate-700/80">
              <span class="text-gray-500 block text-[11px] mb-2 font-medium flex items-center gap-1 dark:text-slate-400">
                <CreditCard class="w-3.5 h-3.5 text-red-600" />
                <span>Surat Izin Mengemudi (SIM yang Dimiliki):</span>
              </span>
              <div class="flex flex-wrap gap-1.5">
                <span 
                  v-for="s in cleanSimTypes" 
                  :key="s" 
                  class="px-2.5 py-1 bg-red-50 border border-red-200 text-red-700 rounded-lg font-semibold text-xs shadow-2xs dark:bg-red-950/40 dark:border-red-900/60 dark:text-red-300"
                >
                  {{ s }}
                </span>
              </div>
            </div>

            <!-- Card 4: Deskripsi Diri Singkat (Data Profil Pelamar) -->
            <div v-if="profile?.personal_data?.description" class="p-4 sm:p-5 bg-gray-50/80 rounded-lg border border-gray-200 space-y-2 dark:bg-slate-800/60 dark:border-slate-700/80">
              <span class="text-gray-500 block text-[11px] font-medium flex items-center gap-1 dark:text-slate-400">
                <Info class="w-3.5 h-3.5 text-gray-400" />
                <span>Deskripsi Diri Singkat (Data Profil Pelamar):</span>
              </span>
              <p class="text-gray-800 dark:text-slate-200 leading-relaxed font-normal text-xs bg-white dark:bg-slate-800 p-3.5 rounded-lg border border-gray-200 dark:border-slate-700 break-all break-words overflow-hidden whitespace-pre-line">
                {{ profile.personal_data.description }}
              </p>
            </div>

            <!-- Card 5: Akun Sosial Media -->
            <div v-if="profile?.personal_data?.social_media || profile?.personal_data?.linkedin_url" class="p-4 bg-gray-50/80 rounded-lg border border-gray-200 flex flex-wrap items-center gap-3 dark:bg-slate-800/60 dark:border-slate-700/80">
              <span class="text-gray-600 font-semibold text-xs flex items-center gap-1 dark:text-slate-300">
                <Globe class="w-3.5 h-3.5 text-gray-500 dark:text-slate-400" />
                <span>Akun Media Sosial:</span>
              </span>
              <span v-if="profile?.personal_data?.social_media?.instagram" class="px-2.5 py-1 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg font-semibold text-[11px] text-slate-800 dark:text-slate-200">
                Instagram: @{{ profile.personal_data.social_media.instagram.replace(/^@/, '') }}
              </span>
              <a 
                v-if="profile?.personal_data?.linkedin_url || profile?.personal_data?.social_media?.linkedin"
                :href="formatExternalUrl(profile?.personal_data?.linkedin_url || profile?.personal_data?.social_media?.linkedin)"
                target="_blank"
                class="px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg font-semibold text-[11px] inline-flex items-center gap-1 hover:underline dark:bg-blue-950/40 dark:border-blue-900/60 dark:text-blue-300"
              >
                <span>LinkedIn</span>
                <ExternalLink class="w-3 h-3" />
              </a>
              <span v-if="profile?.personal_data?.social_media?.facebook" class="px-2.5 py-1 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg font-semibold text-[11px] text-slate-800 dark:text-slate-200">
                Facebook: {{ profile.personal_data.social_media.facebook }}
              </span>
              <span v-if="profile?.personal_data?.social_media?.tiktok" class="px-2.5 py-1 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg font-semibold text-[11px] text-slate-800 dark:text-slate-200">
                TikTok: @{{ profile.personal_data.social_media.tiktok.replace(/^@/, '') }}
              </span>
            </div>

          </div>

          <!-- TAB 2: PENDIDIKAN TERAKHIR (FORMULIR INPUT 02) -->
          <div v-else-if="activeProfileTab === 'education'" class="space-y-3">
            <div 
              v-for="(edu, idx) in profile?.educations || []" 
              :key="idx" 
              class="p-4 sm:p-5 bg-gray-50/80 rounded-lg border border-gray-200 space-y-2 hover:border-gray-300 transition-colors dark:bg-slate-800/60 dark:border-slate-700/80"
            >
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                <div class="flex items-center space-x-2.5">
                  <div class="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center font-semibold shrink-0 dark:bg-red-950/60">
                    <GraduationCap class="w-4 h-4" />
                  </div>
                  <div>
                    <div class="flex items-center gap-2">
                      <span class="px-2 py-0.5 bg-red-50 border border-red-200 text-red-700 font-semibold rounded text-[10px] dark:bg-red-950/40 dark:border-red-900/60 dark:text-red-300">
                        {{ edu.level?.toUpperCase() }}
                      </span>
                      <h4 class="font-semibold text-gray-900 text-sm dark:text-white">
                        {{ edu.institution_name }}
                      </h4>
                    </div>
                    <p class="text-xs text-gray-600 font-medium mt-0.5 dark:text-slate-300">
                      Jurusan / Program Studi: <span class="font-semibold text-gray-800 dark:text-slate-100">{{ edu.major || 'Semua Jurusan' }}</span>
                    </p>
                  </div>
                </div>

                <div class="flex items-center space-x-3 text-right">
                  <span v-if="edu.gpa" class="px-2.5 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg font-semibold text-xs dark:bg-emerald-950/40 dark:border-emerald-900/60 dark:text-emerald-300">
                    IPK / Nilai: {{ edu.gpa }} / {{ edu.gpa_max || '4.00' }}
                  </span>
                  <span class="text-gray-500 font-medium text-xs dark:text-slate-400">
                    {{ edu.start_year }} &mdash; {{ edu.is_current ? 'Masih Belajar' : (edu.end_year || '-') }}
                  </span>
                </div>
              </div>

              <div v-if="edu.achievement" class="pt-2 border-t border-gray-200/80 text-xs text-gray-700 dark:border-slate-700/80 dark:text-slate-300">
                <span class="font-semibold text-gray-900 dark:text-white">Prestasi / Keterangan:</span> {{ edu.achievement }}
              </div>
            </div>

            <div v-if="!profile?.educations?.length" class="text-center py-12 text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200 space-y-2 dark:bg-slate-800/60 dark:border-slate-700/80">
              <GraduationCap class="w-8 h-8 mx-auto text-gray-300" />
              <p class="font-semibold text-xs">Belum ada riwayat pendidikan yang dicantumkan.</p>
            </div>
          </div>

          <!-- TAB 3: PENGALAMAN KERJA & ORGANISASI (FORMULIR INPUT 03) -->
          <div v-else-if="activeProfileTab === 'experience'" class="space-y-4">
            
            <!-- Fresh Graduate Banner -->
            <div v-if="isFreshGraduate" class="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center gap-2.5 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-900/60 dark:text-emerald-300">
              <CheckCircle2 class="w-4 h-4 text-emerald-600 shrink-0" />
              <span class="text-xs font-semibold">Pelamar ini berstatus <strong>Fresh Graduate (Lulusan Baru)</strong>.</span>
            </div>

            <!-- Subsection 1: Pengalaman Kerja Formal -->
            <div class="space-y-3">
              <h4 class="font-semibold text-gray-900 text-xs uppercase tracking-wider flex items-center gap-1.5 border-b border-gray-200 pb-2 dark:border-slate-700/80 dark:text-white">
                <Briefcase class="w-3.5 h-3.5 text-red-600" />
                <span>Pengalaman Kerja Profesional ({{ workExperiences.length }})</span>
              </h4>

              <div 
                v-for="(exp, idx) in workExperiences" 
                :key="idx" 
                class="p-4 sm:p-5 bg-gray-50/80 rounded-lg border border-gray-200 space-y-3 hover:border-gray-300 transition-colors dark:bg-slate-800/60 dark:border-slate-700/80"
              >
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-gray-200 pb-2.5 dark:border-slate-700/80">
                  <div class="flex items-center space-x-2.5">
                    <div class="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-semibold shrink-0 dark:bg-blue-950/60">
                      <Briefcase class="w-4 h-4" />
                    </div>
                    <div>
                      <h4 class="font-semibold text-gray-900 text-sm dark:text-white">
                        {{ exp.position }}
                      </h4>
                      <p class="text-xs font-semibold text-gray-600 mt-0.5 dark:text-slate-300">
                        {{ exp.company_name }}
                        <span v-if="exp.industry" class="text-gray-400 font-normal">
                          &bull; {{ exp.industry }}
                        </span>
                        <span v-if="exp.employment_type" class="text-gray-400 font-normal capitalize">
                          &bull; {{ exp.employment_type }}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div class="text-xs text-gray-500 font-medium dark:text-slate-400">
                    {{ formatDateIndo(exp.start_date) }} &mdash; {{ exp.is_current ? 'Sekarang (Aktif)' : formatDateIndo(exp.end_date) }}
                  </div>
                </div>

                <!-- Job Responsibilities / Description -->
                <div class="space-y-1 text-xs">
                  <span class="text-gray-500 block text-[11px] font-medium dark:text-slate-400">Deskripsi Pekerjaan &amp; Tanggung Jawab:</span>
                  <p class="text-gray-800 dark:text-slate-200 leading-relaxed whitespace-pre-line bg-white dark:bg-slate-800 p-3 rounded-lg border border-gray-200 dark:border-slate-700 break-all break-words">
                    {{ exp.description || 'Tidak ada deskripsi rinci.' }}
                  </p>
                </div>

                <div class="flex flex-wrap items-center gap-4 text-xs text-gray-600 pt-1 dark:text-slate-300">
                  <div v-if="exp.last_salary">
                    <span class="text-gray-400 font-medium">Gaji Terakhir:</span> 
                    <span class="font-semibold text-gray-800 ml-1 dark:text-slate-100">{{ formatRupiah(exp.last_salary) }}</span>
                  </div>
                  <div v-if="exp.leave_reason">
                    <span class="text-gray-400 font-medium">Alasan Berhenti:</span> 
                    <span class="font-semibold text-gray-800 ml-1 dark:text-slate-100">{{ exp.leave_reason }}</span>
                  </div>
                  <div v-if="exp.reference?.name" class="w-full pt-1.5 border-t border-gray-100 flex items-center gap-2 text-[11px] text-gray-500 dark:border-slate-800 dark:text-slate-400">
                    <span class="font-semibold text-gray-700 dark:text-slate-300">Referensi:</span>
                    <span>{{ exp.reference.name }}</span>
                    <span v-if="exp.reference.position">({{ exp.reference.position }})</span>
                    <span v-if="exp.reference.phone">&bull; {{ exp.reference.phone }}</span>
                  </div>
                </div>
              </div>

              <div v-if="workExperiences.length === 0" class="text-center py-6 text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200 dark:bg-slate-800/60 dark:border-slate-700/80">
                <p class="text-xs">Tidak ada riwayat pekerjaan formal (Fresh Graduate).</p>
              </div>
            </div>

            <!-- Subsection 2: Pengalaman Organisasi -->
            <div class="space-y-3 pt-2">
              <h4 class="font-semibold text-gray-900 text-xs uppercase tracking-wider flex items-center gap-1.5 border-b border-gray-200 pb-2 dark:border-slate-700/80 dark:text-white">
                <Users class="w-3.5 h-3.5 text-blue-600" />
                <span>Pengalaman Organisasi &amp; Kepanitiaan ({{ orgExperiences.length }})</span>
              </h4>

              <div 
                v-for="(org, idx) in orgExperiences" 
                :key="idx" 
                class="p-4 bg-gray-50/80 rounded-lg border border-gray-200 space-y-2 hover:border-gray-300 transition-colors dark:bg-slate-800/60 dark:border-slate-700/80"
              >
                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-b border-gray-200 pb-2 dark:border-slate-700/80">
                  <div>
                    <h5 class="font-semibold text-gray-900 text-xs dark:text-white">{{ org.position }}</h5>
                    <p class="text-gray-600 text-[11px] dark:text-slate-300">{{ org.company_name }}</p>
                  </div>
                  <span class="text-gray-400 text-[11px]">
                    {{ formatDateIndo(org.start_date) }} &mdash; {{ org.is_current ? 'Sekarang' : formatDateIndo(org.end_date) }}
                  </span>
                </div>
                <p v-if="org.description" class="text-gray-700 dark:text-slate-300 text-xs bg-white dark:bg-slate-800 p-2.5 rounded-lg border border-gray-100 dark:border-slate-700">
                  {{ org.description }}
                </p>
              </div>

              <div v-if="orgExperiences.length === 0" class="text-center py-4 text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200 dark:bg-slate-800/60 dark:border-slate-700/80">
                <p class="text-[11px]">Tidak ada data organisasi yang dicantumkan.</p>
              </div>
            </div>

          </div>

          <!-- TAB 4: KEAHLIAN & BAHASA (FORMULIR INPUT 04) -->
          <div v-else-if="activeProfileTab === 'competency'" class="space-y-4">
            
            <!-- Keahlian & Software -->
            <div class="space-y-2">
              <h4 class="font-semibold text-gray-900 text-xs uppercase tracking-wider border-b border-gray-200 pb-2 flex items-center gap-1.5 dark:border-slate-700/80 dark:text-white">
                <Award class="w-3.5 h-3.5 text-red-600" />
                <span>Keahlian Teknis &amp; Penguasaan Software ({{ skillAndSoftwareList.length }})</span>
              </h4>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div 
                  v-for="(comp, idx) in skillAndSoftwareList" 
                  :key="idx" 
                  class="p-3.5 bg-gray-50/80 rounded-lg border border-gray-200 flex items-center justify-between dark:bg-slate-800/60 dark:border-slate-700/80"
                >
                  <div class="space-y-1">
                    <div class="flex items-center gap-2">
                      <span 
                        class="px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider"
                        :class="comp.type === 'software' ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-red-50 text-red-700 border border-red-200'"
                      >
                        {{ comp.type === 'software' ? 'Software' : 'Keahlian' }}
                      </span>
                      <span class="font-semibold text-gray-900 text-xs dark:text-white">{{ comp.name }}</span>
                    </div>
                    <div class="text-[11px] text-gray-500 dark:text-slate-400">
                      Tingkat Penguasaan: <strong class="text-red-700 font-semibold dark:text-red-300">Level {{ comp.level || '5' }} / 5</strong>
                    </div>
                  </div>

                  <!-- Star Rating Representation -->
                  <div v-if="comp.level" class="flex items-center space-x-0.5">
                    <Star 
                      v-for="n in 5" 
                      :key="n" 
                      class="w-3.5 h-3.5"
                      :class="n <= (comp.level || 5) ? 'text-amber-400 fill-amber-400' : 'text-gray-200'"
                    />
                  </div>
                </div>
              </div>

              <div v-if="skillAndSoftwareList.length === 0" class="text-center py-6 text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200 dark:bg-slate-800/60 dark:border-slate-700/80">
                <p class="text-xs">Belum ada keahlian atau software yang dicantumkan.</p>
              </div>
            </div>

            <!-- Kemampuan Bahasa -->
            <div class="space-y-2 pt-2">
              <h4 class="font-semibold text-gray-900 text-xs uppercase tracking-wider border-b border-gray-200 pb-2 flex items-center gap-1.5 dark:border-slate-700/80 dark:text-white">
                <Globe class="w-3.5 h-3.5 text-purple-600" />
                <span>Penguasaan Bahasa Asing ({{ languageList.length }})</span>
              </h4>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div 
                  v-for="(lang, idx) in languageList" 
                  :key="idx" 
                  class="p-3.5 bg-gray-50/80 rounded-lg border border-gray-200 flex items-center justify-between dark:bg-slate-800/60 dark:border-slate-700/80"
                >
                  <div class="space-y-1">
                    <span class="font-semibold text-gray-900 text-xs dark:text-white">{{ lang.name }}</span>
                    <div class="text-[11px] text-gray-600 dark:text-slate-300">
                      Bicara: <strong class="text-purple-700 capitalize dark:text-purple-300">{{ lang.speaking_level || 'Aktif' }}</strong> &bull; 
                      Menulis: <strong class="text-purple-700 capitalize dark:text-purple-300">{{ lang.writing_level || 'Aktif' }}</strong>
                    </div>
                  </div>
                  <span class="px-2 py-0.5 bg-purple-50 text-purple-700 border border-purple-200 rounded text-[10px] font-semibold uppercase dark:bg-purple-950/40 dark:border-purple-900/60 dark:text-purple-300">
                    Bahasa
                  </span>
                </div>
              </div>

              <div v-if="languageList.length === 0" class="text-center py-4 text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200 dark:bg-slate-800/60 dark:border-slate-700/80">
                <p class="text-[11px]">Belum ada data penguasaan bahasa yang dicantumkan.</p>
              </div>
            </div>

            <!-- Sertifikasi & Pelatihan -->
            <div class="space-y-2 pt-2">
              <h4 class="font-semibold text-gray-900 text-xs uppercase tracking-wider border-b border-gray-200 pb-2 flex items-center gap-1.5 dark:border-slate-700/80 dark:text-white">
                <FileCheck class="w-3.5 h-3.5 text-emerald-600" />
                <span>Sertifikasi &amp; Lisensi Profesional ({{ certificationList.length }})</span>
              </h4>

              <div class="space-y-2">
                <div 
                  v-for="(cert, idx) in certificationList" 
                  :key="idx" 
                  class="p-3.5 bg-gray-50/80 rounded-lg border border-gray-200 flex items-center justify-between dark:bg-slate-800/60 dark:border-slate-700/80"
                >
                  <div class="space-y-0.5">
                    <span class="font-semibold text-gray-900 text-xs dark:text-white">{{ cert.name }}</span>
                    <p class="text-gray-600 text-[11px] dark:text-slate-300">
                      Penerbit: <strong>{{ cert.issuer || '-' }}</strong>
                      <span v-if="cert.certificate_no" class="font-mono ml-2 text-gray-400">#{{ cert.certificate_no }}</span>
                    </p>
                    <p class="text-gray-400 text-[10px]">
                      Terbit: {{ formatDateIndo(cert.issued_date) }} &bull; {{ cert.no_expiry ? 'Berlaku Selamanya' : `s/d ${formatDateIndo(cert.expiry_date)}` }}
                    </p>
                  </div>
                </div>
              </div>

              <div v-if="certificationList.length === 0" class="text-center py-4 text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200 dark:bg-slate-800/60 dark:border-slate-700/80">
                <p class="text-[11px]">Belum ada sertifikasi atau lisensi yang dicantumkan.</p>
              </div>
            </div>

          </div>

          <!-- TAB 5: KELUARGA & KONTAK DARURAT (FORMULIR INPUT 05) -->
          <div v-else-if="activeProfileTab === 'family'" class="space-y-4">
            
            <!-- 1. Kerabat di Kencana -->
            <div class="p-4 sm:p-5 bg-gray-50/80 rounded-lg border border-gray-200 space-y-3 dark:bg-slate-800/60 dark:border-slate-700/80">
              <h4 class="font-semibold text-gray-900 text-xs uppercase tracking-wider flex items-center gap-1.5 border-b border-gray-200 pb-2.5 dark:border-slate-700/80 dark:text-white">
                <Building2 class="w-3.5 h-3.5 text-red-600" />
                <span>1. Kerabat di PT Kencana Maju Bersama</span>
              </h4>

              <div v-if="kmbRelative" class="p-3.5 bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <div class="flex items-center gap-2">
                    <span class="font-semibold text-gray-900 text-xs sm:text-sm dark:text-white">{{ kmbRelative.name }}</span>
                    <span class="px-2 py-0.5 bg-red-50 text-red-700 border border-red-200 rounded text-[10px] font-semibold dark:bg-red-950/40 dark:border-red-900/60 dark:text-red-300">
                      {{ kmbRelative.relation }}
                    </span>
                  </div>
                  <p class="text-xs text-gray-600 mt-1 dark:text-slate-300">
                    Jabatan / Departemen di KMB: <strong class="text-gray-900 dark:text-white">{{ kmbRelative.kmb_position || '-' }}</strong>
                  </p>
                </div>
                <span class="px-2.5 py-1 bg-red-100 text-red-800 rounded-md font-semibold text-[10px] dark:bg-red-950/60 dark:text-red-300">
                  Ada Kerabat Internal
                </span>
              </div>
              <div v-else class="p-3 bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 text-gray-500 dark:text-slate-400 text-xs">
                Pelamar menyatakan <strong>tidak memiliki kerabat</strong> yang bekerja di PT Kencana Maju Bersama.
              </div>
            </div>

            <!-- 2. Kontak Darurat -->
            <div class="p-4 sm:p-5 bg-gray-50/80 rounded-lg border border-gray-200 space-y-3 dark:bg-slate-800/60 dark:border-slate-700/80">
              <h4 class="font-semibold text-gray-900 text-xs uppercase tracking-wider flex items-center gap-1.5 border-b border-gray-200 pb-2.5 dark:border-slate-700/80 dark:text-white">
                <Phone class="w-3.5 h-3.5 text-rose-600" />
                <span>2. Kontak Darurat (Emergency Contact)</span>
              </h4>

              <div v-if="emergencyContact" class="p-4 bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="space-y-1">
                  <div class="flex items-center gap-2">
                    <span class="font-semibold text-gray-900 text-xs sm:text-sm dark:text-white">{{ emergencyContact.name }}</span>
                    <span class="px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-md font-semibold text-[10px] dark:bg-red-950/40 dark:border-red-900/60 dark:text-red-300">
                      {{ emergencyContact.relation }}
                    </span>
                  </div>
                  <p v-if="emergencyContact.occupation" class="text-xs text-gray-500 dark:text-slate-400">
                    Pekerjaan: {{ emergencyContact.occupation }}
                  </p>
                </div>

                <a 
                  v-if="emergencyContact.phone"
                  :href="formatWaUrl(emergencyContact.phone)"
                  target="_blank"
                  class="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 rounded-lg font-semibold flex items-center space-x-1.5 text-xs transition-colors shrink-0 dark:bg-emerald-950/40 dark:hover:bg-emerald-950/60 dark:border-emerald-900/60 dark:text-emerald-300"
                >
                  <Phone class="w-3.5 h-3.5" />
                  <span>{{ emergencyContact.phone }} (Hubungi Darurat)</span>
                </a>
              </div>
              <div v-else class="text-gray-400 text-xs">
                Belum ada kontak darurat yang dicantumkan.
              </div>
            </div>

            <!-- 3. Anggota Keluarga Lainnya -->
            <div v-if="otherFamilyMembers.length > 0" class="p-4 sm:p-5 bg-gray-50/80 rounded-lg border border-gray-200 space-y-3">
              <h4 class="font-semibold text-gray-900 text-xs uppercase tracking-wider border-b border-gray-200 pb-2.5 dark:border-slate-700/80 dark:text-white">
                3. Anggota Keluarga Lainnya ({{ otherFamilyMembers.length }})
              </h4>

              <div class="space-y-2">
                <div 
                  v-for="(fam, idx) in otherFamilyMembers" 
                  :key="idx"
                  class="p-3 bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 flex items-center justify-between text-xs"
                >
                  <div>
                    <span class="font-semibold text-gray-900 dark:text-white">{{ fam.name }}</span>
                    <span class="text-gray-400 ml-2 capitalize">({{ fam.relation }})</span>
                  </div>
                  <span class="text-gray-500 dark:text-slate-400">{{ fam.occupation || '-' }}</span>
                </div>
              </div>
            </div>

          </div>

          <!-- TAB 6: SKRINING KESEHATAN (FORMULIR INPUT 06) -->
          <div v-else-if="activeProfileTab === 'health'" class="space-y-4">
            
            <div v-if="!profile?.health_screening" class="p-8 text-center bg-gray-50 rounded-lg border border-dashed border-gray-300 dark:bg-slate-800/60 dark:border-slate-700/80">
              <HeartPulse class="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p class="text-sm font-semibold text-gray-600 dark:text-slate-300">Data screening kesehatan belum diisi oleh kandidat.</p>
            </div>

            <template v-else>
              <!-- Kartu Kontainer Screening Kesehatan -->
              <div class="p-4 sm:p-5 bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 shadow-2xs space-y-4">
                <div class="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-slate-800">
                  <div class="flex items-center gap-2">
                    <div class="w-8 h-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center font-semibold dark:bg-red-950/40">
                      <HeartPulse class="w-4 h-4" />
                    </div>
                    <div>
                      <h4 class="font-semibold text-gray-900 text-sm leading-tight dark:text-white">Screening Riwayat Kesehatan Pelamar</h4>
                      <p class="text-xs text-gray-500 dark:text-slate-400">Hasil deklarasi kondisi medis, penglihatan, dan fisik sesuai formulir kandidat</p>
                    </div>
                  </div>
                  <span 
                    class="px-2.5 py-1 text-xs font-semibold rounded-full inline-flex items-center gap-1.5"
                    :class="hasChronicIllness ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'"
                  >
                    <AlertCircle v-if="hasChronicIllness" class="w-3.5 h-3.5" />
                    <CheckCircle2 v-else class="w-3.5 h-3.5" />
                    <span>{{ hasChronicIllness ? 'Perlu Perhatian Medis' : 'Kondisi Prima / Bebas Kronis' }}</span>
                  </span>
                </div>

                <!-- 3 Kartu Pertanyaan Utama Screening -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                  
                  <!-- 1. Riwayat Penyakit Kronis / Rutin Berobat -->
                  <div 
                    class="p-4 rounded-lg border transition-all"
                    :class="hasChronicIllness ? 'bg-red-50/60 dark:bg-red-950/30 border-red-200 dark:border-red-900/60' : 'bg-gray-50/80 dark:bg-slate-800/60 border-gray-200 dark:border-slate-700'"
                  >
                    <div class="flex items-center justify-between gap-2 mb-2">
                      <span class="text-xs font-semibold text-gray-700 dark:text-slate-300">Penyakit Kronis / Rutin Obat</span>
                      <span 
                        class="text-[11px] font-semibold px-2 py-0.5 rounded uppercase"
                        :class="hasChronicIllness ? 'bg-red-600 text-white' : 'bg-emerald-100 text-emerald-800'"
                      >
                        {{ hasChronicIllness ? 'Ada Riwayat (Ya)' : 'Tidak Ada' }}
                      </span>
                    </div>
                    <p class="text-[11px] text-gray-500 mb-2.5 dark:text-slate-400">Riwayat penyakit berat atau perawatan rutin berkelanjutan.</p>
                    
                    <div v-if="profile?.health_screening?.treatment_notes" class="p-2.5 bg-white/90 dark:bg-red-950/40 rounded-lg border border-red-200/80 dark:border-red-900/60 text-xs text-red-900 dark:text-red-300 font-medium">
                      <span class="text-[10px] uppercase font-semibold text-red-700 block mb-0.5 dark:text-red-300">Rincian Obat / Penyakit:</span>
                      {{ profile.health_screening.treatment_notes }}
                    </div>
                    <div v-else-if="hasChronicIllness" class="p-2.5 bg-white/90 dark:bg-red-950/40 rounded-lg border border-red-200/80 dark:border-red-900/60 text-xs text-red-800 dark:text-red-300 italic">
                      Pelamar menyatakan memiliki riwayat medis/pengobatan.
                    </div>
                    <div v-else class="text-[11px] font-medium text-emerald-700 flex items-center gap-1 dark:text-emerald-300">
                      <Check class="w-3.5 h-3.5" /> Bebas penyakit kronis &amp; pengobatan rutin
                    </div>
                  </div>

                  <!-- 2. Alat Bantu Penglihatan (Kacamata / Softlens) -->
                  <div class="p-4 bg-gray-50/80 rounded-lg border border-gray-200 dark:bg-slate-800/60 dark:border-slate-700/80">
                    <div class="flex items-center justify-between gap-2 mb-2">
                      <span class="text-xs font-semibold text-gray-700 dark:text-slate-300">Kacamata / Softlens</span>
                      <span 
                        class="text-[11px] font-semibold px-2 py-0.5 rounded uppercase"
                        :class="profile?.health_screening?.uses_glasses ? 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-900/60' : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-slate-300'"
                      >
                        {{ profile?.health_screening?.uses_glasses ? 'Gunakan (Ya)' : 'Tidak' }}
                      </span>
                    </div>
                    <p class="text-[11px] text-gray-500 mb-2.5 dark:text-slate-400">Alat bantu penglihatan untuk aktivitas kerja harian.</p>
                    <div class="text-[11px] font-medium" :class="profile?.health_screening?.uses_glasses ? 'text-indigo-700' : 'text-gray-600'">
                      <span v-if="profile?.health_screening?.uses_glasses">Menggunakan kacamata atau lensa kontak</span>
                      <span v-else class="flex items-center gap-1 text-emerald-700 dark:text-emerald-300"><Check class="w-3.5 h-3.5" /> Penglihatan normal tanpa kacamata</span>
                    </div>
                  </div>

                  <!-- 3. Riwayat Buta Warna -->
                  <div 
                    class="p-4 rounded-lg border"
                    :class="profile?.health_screening?.color_blind ? 'bg-red-50/60 dark:bg-red-950/30 border-red-200 dark:border-red-900/60' : 'bg-gray-50/80 dark:bg-slate-800/60 border-gray-200 dark:border-slate-700'"
                  >
                    <div class="flex items-center justify-between gap-2 mb-2">
                      <span class="text-xs font-semibold text-gray-700 dark:text-slate-300">Riwayat Buta Warna</span>
                      <span 
                        class="text-[11px] font-semibold px-2 py-0.5 rounded uppercase"
                        :class="profile?.health_screening?.color_blind ? 'bg-red-600 text-white' : 'bg-emerald-100 text-emerald-800'"
                      >
                        {{ profile?.health_screening?.color_blind ? 'Buta Warna (Ya)' : 'Normal (Tidak)' }}
                      </span>
                    </div>
                    <p class="text-[11px] text-gray-500 mb-2.5 dark:text-slate-400">Kondisi persepsi warna parsial maupun total.</p>
                    <div class="text-[11px] font-medium" :class="profile?.health_screening?.color_blind ? 'text-red-700 font-semibold' : 'text-emerald-700 flex items-center gap-1'">
                      <span v-if="profile?.health_screening?.color_blind">Ada riwayat buta warna (parsial/total)</span>
                      <span v-else class="flex items-center gap-1"><Check class="w-3.5 h-3.5" /> Penglihatan warna normal (Bebas buta warna)</span>
                    </div>
                  </div>

                </div>

                <!-- 4. Catatan Medis Tambahan (Opsional) -->
                <div class="p-4 rounded-lg border border-gray-200 bg-gray-50/60 space-y-2 dark:bg-slate-800/60 dark:border-slate-700/80">
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-semibold text-gray-800 flex items-center gap-1.5 dark:text-slate-100">
                      <FileText class="w-3.5 h-3.5 text-gray-500 dark:text-slate-400" />
                      Catatan Medis Tambahan Pelamar (Opsional)
                    </span>
                    <span v-if="profile?.health_screening?.additional_notes" class="text-[10px] font-semibold text-gray-600 bg-white px-2 py-0.5 rounded border border-gray-200 dark:bg-slate-900 dark:border-slate-700/80 dark:text-slate-300">
                      Tersedia Catatan
                    </span>
                  </div>

                  <div v-if="profile?.health_screening?.additional_notes" class="p-3 bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 text-xs text-gray-800 dark:text-slate-200 leading-relaxed">
                    {{ profile.health_screening.additional_notes }}
                  </div>
                  <div v-else class="p-3 bg-white/70 dark:bg-slate-800/40 rounded-lg border border-dashed border-gray-200 dark:border-slate-700 text-xs text-gray-400 dark:text-slate-500 italic">
                    Tidak ada catatan medis tambahan (riwayat operasi, alergi khusus, dll.) yang dicantumkan oleh kandidat.
                  </div>

                  <!-- Legacy Fallback Info (bila ada riwayat lama) -->
                  <div 
                    v-if="profile?.health_screening?.surgery_detail || profile?.health_screening?.allergy_detail || profile?.health_screening?.disability_detail" 
                    class="pt-2 border-t border-gray-200 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs dark:border-slate-700/80"
                  >
                    <div v-if="profile?.health_screening?.surgery_detail" class="p-2 bg-amber-50 rounded border border-amber-200 text-amber-900 text-[11px] dark:bg-amber-950/40 dark:border-amber-900/60 dark:text-amber-300">
                      <strong>Riwayat Operasi:</strong> {{ profile.health_screening.surgery_detail }}
                    </div>
                    <div v-if="profile?.health_screening?.allergy_detail" class="p-2 bg-amber-50 rounded border border-amber-200 text-amber-900 text-[11px] dark:bg-amber-950/40 dark:border-amber-900/60 dark:text-amber-300">
                      <strong>Riwayat Alergi:</strong> {{ profile.health_screening.allergy_detail }}
                    </div>
                    <div v-if="profile?.health_screening?.disability_detail" class="p-2 bg-blue-50 rounded border border-blue-200 text-blue-900 text-[11px] dark:bg-blue-950/40 dark:border-blue-900/60 dark:text-blue-300">
                      <strong>Disabilitas:</strong> {{ profile.health_screening.disability_detail }}
                    </div>
                  </div>
                </div>

              </div>
            </template>

          </div>

          <!-- TAB 7: BERKAS DOKUMEN & PREFERENSI (FORMULIR INPUT 07) -->
          <div v-else-if="activeProfileTab === 'additional'" class="space-y-4">
            
            <!-- Dokumen Berkas Unduhan Resmi -->
            <div class="p-4 sm:p-5 bg-gray-50/80 rounded-lg border border-gray-200 space-y-3 dark:bg-slate-800/60 dark:border-slate-700/80">
              <h4 class="font-semibold text-gray-900 text-xs flex items-center gap-1.5 uppercase tracking-wider border-b border-gray-200 pb-2.5 dark:border-slate-700/80 dark:text-white">
                <FileDown class="w-3.5 h-3.5 text-red-600" />
                <span>Dokumen Berkas Lamaran Resmi (.PDF)</span>
              </h4>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <!-- CV Document Card -->
                <div class="p-4 bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 flex items-center justify-between shadow-2xs">
                  <div class="flex items-center space-x-3">
                    <div class="w-10 h-10 rounded-lg bg-red-100 text-red-600 flex items-center justify-center font-semibold text-xs dark:bg-red-950/60">
                      PDF
                    </div>
                    <div>
                      <span class="font-semibold text-gray-900 text-xs block dark:text-white">Curriculum Vitae (CV)</span>
                      <span class="text-[10px] text-gray-400 font-mono truncate max-w-[150px] block">
                        {{ profile?.additional_info?.cv_filename || application?.cv_filename || 'Dokumen_CV.pdf' }}
                      </span>
                    </div>
                  </div>
                  <a 
                    v-if="profile?.additional_info?.cv_path || application?.cv_path"
                    :href="formatStorageUrl(profile?.additional_info?.cv_path || application?.cv_path)"
                    target="_blank"
                    class="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg flex items-center space-x-1 shadow-xs cursor-pointer text-xs transition-colors"
                  >
                    <span>Buka CV</span>
                    <ExternalLink class="w-3 h-3" />
                  </a>
                  <span v-else class="text-xs text-gray-400">Tidak ada berkas</span>
                </div>

                <!-- Ijazah Document Card -->
                <div class="p-4 bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 flex items-center justify-between shadow-2xs">
                  <div class="flex items-center space-x-3">
                    <div class="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-semibold text-xs dark:bg-slate-800 dark:text-slate-300">
                      PDF
                    </div>
                    <div>
                      <span class="font-semibold text-gray-900 text-xs block dark:text-white">Ijazah &amp; Transkrip</span>
                      <span class="text-[10px] text-gray-400 font-mono truncate max-w-[150px] block">
                        {{ profile?.additional_info?.ijazah_filename || 'Dokumen_Ijazah.pdf' }}
                      </span>
                    </div>
                  </div>
                  <a 
                    v-if="profile?.additional_info?.ijazah_path"
                    :href="formatStorageUrl(profile.additional_info.ijazah_path)"
                    target="_blank"
                    class="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-lg flex items-center space-x-1 shadow-xs cursor-pointer text-xs transition-colors"
                  >
                    <span>Buka Ijazah</span>
                    <ExternalLink class="w-3 h-3" />
                  </a>
                  <span v-else class="text-xs text-gray-400">Tidak ada berkas</span>
                </div>

<!-- Portfolio Card -->
                <div v-if="profile?.additional_info?.portfolio_url" class="sm:col-span-2 p-4 bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 flex items-center justify-between shadow-2xs">
                  <div class="flex items-center space-x-3 min-w-0">
                    <div class="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 dark:bg-indigo-950/40">
                      <Globe class="w-5 h-5" />
                    </div>
                    <div class="min-w-0 pr-2">
                      <span class="font-semibold text-gray-900 text-xs block dark:text-white">Tautan Portofolio Pelamar</span>
                      <a
                        :href="formatExternalUrl(profile.additional_info.portfolio_url)"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="text-[11px] text-indigo-600 hover:text-indigo-800 font-medium truncate block hover:underline"
                      >
                        {{ profile.additional_info.portfolio_url }}
                      </a>
                    </div>
                  </div>
                  <a 
                    :href="formatExternalUrl(profile.additional_info.portfolio_url)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg flex items-center space-x-1 shadow-xs cursor-pointer text-xs transition-colors shrink-0"
                  >
                    <span>Buka Portofolio</span>
                    <ExternalLink class="w-3 h-3" />
                  </a>
                </div>

              </div>
            </div>

            <!-- Preferensi Bekerja & Kesiapan Rekrutmen -->
            <div class="p-4 sm:p-5 bg-gray-50/80 rounded-lg border border-gray-200 space-y-3 dark:bg-slate-800/60 dark:border-slate-700/80">
              <h4 class="font-semibold text-gray-900 text-xs flex items-center gap-1.5 uppercase tracking-wider border-b border-gray-200 pb-2.5 dark:border-slate-700/80 dark:text-white">
                <Briefcase class="w-3.5 h-3.5 text-red-600" />
                <span>Preferensi Kerja &amp; Kesiapan Bergabung</span>
              </h4>

              <div class="grid grid-cols-2 sm:grid-cols-3 gap-3.5 text-xs">
                <div>
                  <span class="text-gray-500 block text-[11px] font-medium dark:text-slate-400">Gaji yang Diharapkan</span>
                  <span class="font-semibold text-gray-900 text-sm dark:text-white">
                    {{ formatRupiah(profile?.additional_info?.expected_salary) }}
                  </span>
                </div>
                <div>
                  <span class="text-gray-500 block text-[11px] font-medium dark:text-slate-400">Kesiapan Waktu Bergabung</span>
                  <span class="font-semibold text-gray-900 dark:text-white">
                    {{ profile?.additional_info?.available_in || 'Segera' }}
                  </span>
                </div>
                <div>
                  <span class="text-gray-500 block text-[11px] font-medium dark:text-slate-400">Sumber Lowongan</span>
                  <span class="font-semibold text-gray-900 capitalize dark:text-white">
                    {{ profile?.additional_info?.info_source || 'Website Karir Kencana' }}
                  </span>
                </div>
                <div>
                  <span class="text-gray-500 block text-[11px] font-medium mb-1 dark:text-slate-400">Bersedia Kerja Shift</span>
                  <span 
                    class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold"
                    :class="profile?.additional_info?.willing_shift ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/60' : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-400 border border-gray-200 dark:border-slate-700'"
                  >
                    {{ profile?.additional_info?.willing_shift ? 'Bersedia' : 'Tidak' }}
                  </span>
                </div>
                <div>
                  <span class="text-gray-500 block text-[11px] font-medium mb-1 dark:text-slate-400">Bersedia Relokasi</span>
                  <span 
                    class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold"
                    :class="profile?.additional_info?.willing_relocate ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/60' : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-400 border border-gray-200 dark:border-slate-700'"
                  >
                    {{ profile?.additional_info?.willing_relocate ? 'Bersedia' : 'Tidak' }}
                  </span>
                </div>
                <div>
                  <span class="text-gray-500 block text-[11px] font-medium mb-1 dark:text-slate-400">Bersedia Lembur</span>
                  <span 
                    class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold"
                    :class="profile?.additional_info?.willing_overtime ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/60' : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-400 border border-gray-200 dark:border-slate-700'"
                  >
                    {{ profile?.additional_info?.willing_overtime ? 'Bersedia' : 'Tidak' }}
                  </span>
                </div>
              </div>

              <!-- Riwayat KMB & Rekomendasi Karyawan -->
              <div v-if="profile?.additional_info?.worked_at_kmb_before || profile?.additional_info?.recommended_by_employee" class="pt-2 border-t border-gray-200 space-y-1.5 text-xs dark:border-slate-700/80">
                <div v-if="profile?.additional_info?.worked_at_kmb_before" class="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 dark:bg-amber-950/40 dark:border-amber-900/60 dark:text-amber-300">
                  <strong>Pernah Bekerja di Kencana Sebelumnya:</strong> {{ profile?.additional_info?.kmb_history_detail || 'Ya' }}
                </div>
                <div v-if="profile?.additional_info?.recommended_by_employee" class="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-900/60 dark:text-emerald-300">
                  <strong>Rekomendasi Karyawan Internal:</strong> {{ profile?.additional_info?.recommender_name || 'Ada rekomendasi karyawan' }}
                </div>
              </div>

              <!-- Preferensi Minat Posisi & Langganan Email Alert (Dari Formulir Input 07) -->
              <div class="pt-3 border-t border-gray-200 space-y-3 dark:border-slate-700/80">
                <div v-if="profile?.additional_info?.job_interests && profile?.additional_info?.job_interests.length > 0">
                  <span class="text-gray-500 block text-[11px] font-medium mb-1.5 dark:text-slate-400">Kategori Pekerjaan yang Diminati (Prioritas):</span>
                  <div class="flex flex-wrap gap-1.5">
                    <span 
                      v-for="(cat, idx) in profile.additional_info.job_interests" 
                      :key="idx"
                      class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-red-50 text-red-700 border border-red-200/80 dark:bg-red-950/40 dark:border-red-900/60 dark:text-red-300"
                    >
                      <span class="w-3.5 h-3.5 rounded-full bg-red-600 text-white text-[9px] font-semibold flex items-center justify-center">
                        {{ idx + 1 }}
                      </span>
                      <span>{{ cat }}</span>
                    </span>
                  </div>
                </div>

                <!-- Status Langganan Email Alert -->
                <div class="p-3 rounded-lg border flex items-center justify-between" :class="profile?.additional_info?.subscribe_job_alert ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/60' : 'bg-gray-50 dark:bg-slate-800/60 border-gray-200 dark:border-slate-700'">
                  <div class="flex items-center space-x-2">
                    <Mail class="w-4 h-4" :class="profile?.additional_info?.subscribe_job_alert ? 'text-emerald-600' : 'text-gray-400'" />
                    <div>
                      <span class="font-semibold text-gray-900 text-xs block dark:text-white">Langganan Info Lowongan &amp; Karir via Email:</span>
                      <span class="text-[11px] text-gray-500 dark:text-slate-400">Menerima pembaruan lowongan resmi dan info seleksi PT Kencana Maju Bersama</span>
                    </div>
                  </div>
                  <span 
                    class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border shrink-0"
                    :class="profile?.additional_info?.subscribe_job_alert ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800' : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-400 border-gray-300 dark:border-slate-700'"
                  >
                    {{ profile?.additional_info?.subscribe_job_alert ? '✓ Aktif Berlangganan' : 'Tidak Berlangganan' }}
                  </span>
                </div>
              </div>
            </div>

          </div>

          <!-- TAB 8: RIWAYAT EMAIL & CATATAN HRD -->
          <div v-else-if="activeProfileTab === 'communication'" class="space-y-4">
            
            <!-- 1. Internal HR Notes Card -->
            <div class="p-4 sm:p-5 bg-amber-50/50 rounded-lg border border-amber-200 space-y-3 dark:bg-amber-950/40 dark:border-amber-900/60">
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-2">
                  <MessageSquare class="w-4 h-4 text-amber-700 dark:text-amber-300" />
                  <h4 class="font-semibold text-amber-950 text-xs uppercase tracking-wider dark:text-amber-300">
                    Catatan Internal Rekruter (HR Notes)
                  </h4>
                </div>
                <span class="text-[10px] text-amber-700 font-medium bg-amber-100/80 px-2 py-0.5 rounded-full dark:bg-amber-950/60 dark:text-amber-300">
                  Privat &bull; Hanya Terlihat oleh HRD
                </span>
              </div>

              <textarea 
                v-model="hrNotes"
                rows="3"
                placeholder="Tuliskan catatan hasil review berkas, impresi wawancara, catatan referensi, atau ekspektasi gaji kandidat..."
                class="w-full p-3 rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-800 text-xs text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-amber-500 leading-relaxed"
              ></textarea>

              <div class="flex items-center justify-between">
                <span v-if="notesFeedback" class="text-xs font-semibold text-emerald-700 animate-in fade-in dark:text-emerald-300">
                  {{ notesFeedback }}
                </span>
                <span v-else class="text-[11px] text-gray-400">
                  Catatan akan tersimpan otomatis di rekam lamaran ini.
                </span>

                <button 
                  type="button"
                  @click="saveHrNotes"
                  :disabled="isSavingNotes"
                  class="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg shadow-2xs flex items-center space-x-1.5 text-xs cursor-pointer transition-colors"
                >
                  <Save class="w-3.5 h-3.5" />
                  <span>{{ isSavingNotes ? 'Menyimpan...' : 'Simpan Catatan' }}</span>
                </button>
              </div>
            </div>

            <!-- 2. Email History List -->
            <div class="p-4 sm:p-5 bg-gray-50/80 rounded-lg border border-gray-200 space-y-3 dark:bg-slate-800/60 dark:border-slate-700/80">
              <div class="flex items-center justify-between border-b border-gray-200 pb-3 dark:border-slate-700/80">
                <div class="flex items-center space-x-2">
                  <Mail class="w-4 h-4 text-red-600" />
                  <h4 class="font-semibold text-gray-900 text-xs uppercase tracking-wider dark:text-white">
                    Log Komunikasi Email Pelamar ({{ emailLogs.length }})
                  </h4>
                </div>

                <button 
                  type="button"
                  @click="emit('open-email', application)"
                  class="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg flex items-center space-x-1.5 text-xs shadow-xs cursor-pointer transition-colors"
                >
                  <Send class="w-3 h-3" />
                  <span>Tulis Email Baru</span>
                </button>
              </div>

              <!-- List of sent emails -->
              <div v-if="emailLogs.length > 0" class="space-y-2.5">
                <div 
                  v-for="log in emailLogs" 
                  :key="log.id"
                  class="p-4 bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 text-xs space-y-1.5 shadow-2xs"
                >
                  <div class="flex items-center justify-between">
                    <span class="font-semibold text-gray-900 text-xs text-red-700 dark:text-white">
                      {{ log.subject }}
                    </span>
                    <span class="text-gray-400 font-medium text-[11px]">
                      {{ formatDateIndo(log.sent_at) }}
                    </span>
                  </div>

                  <div 
                    class="text-gray-700 text-[11px] leading-relaxed bg-gray-50 p-2.5 rounded-lg border border-gray-100 max-h-36 overflow-y-auto dark:bg-slate-800/60 dark:border-slate-800 dark:text-slate-300"
                    v-html="log.body"
                  ></div>

                  <div class="flex items-center justify-between text-[10px] text-gray-400 pt-1">
                    <span>Pengirim: {{ log.sender_name || log.sender_email }} &rarr; {{ log.recipient_email }}</span>
                    <span class="px-2 py-0.5 rounded-full bg-gray-100 font-semibold uppercase tracking-wider text-gray-600 dark:bg-slate-800 dark:text-slate-300">
                      {{ log.template_type }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Empty email state -->
              <div v-else class="p-8 text-center text-gray-400 dark:text-slate-500 space-y-2 bg-white dark:bg-slate-800/40 rounded-lg border border-dashed border-gray-200 dark:border-slate-700">
                <Mail class="w-8 h-8 mx-auto text-gray-300" />
                <p class="font-semibold text-xs text-gray-600 dark:text-slate-300">Belum ada email yang dikirim ke kandidat ini.</p>
                <p class="text-[11px] text-gray-400">
                  Gunakan tombol "Tulis Email Baru" untuk mengirim undangan wawancara, tes, atau penawaran kerja.
                </p>
                <button 
                  type="button"
                  @click="emit('open-email', application)"
                  class="mt-2 px-3.5 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 font-semibold rounded-lg border border-red-200 text-xs transition-colors cursor-pointer dark:bg-red-950/40 dark:hover:bg-red-950/60 dark:border-red-900/60"
                >
                  Kirim Undangan Sekarang
                </button>
              </div>
            </div>

          </div>

        </div>

        <!-- ─── 4. EXECUTIVE MODAL FOOTER ─── -->
        <div class="px-6 py-3.5 border-t border-gray-200 bg-gray-50 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0 dark:bg-slate-800/60 dark:border-slate-700/80">
          <div class="flex items-center space-x-2 text-[11px] text-gray-500 dark:text-slate-400">
            <span>ID Pelamar: <strong class="font-mono text-gray-800 dark:text-slate-100">#{{ application.id }}</strong></span>
            <span>&bull;</span>
            <span>Status Terkini: <strong class="font-semibold capitalize" :class="getStatusBadgeClass(application.status)">{{ getStatusLabel(application.status) }}</strong></span>
          </div>

          <div class="flex items-center space-x-2.5 w-full sm:w-auto justify-end">

            <!-- Tulis Email Button -->
            <button 
              type="button"
              @click="emit('open-email', application)"
              class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg shadow-xs flex items-center space-x-1.5 cursor-pointer text-xs transition-colors"
            >
              <Mail class="w-3.5 h-3.5" />
              <span>Tulis Email ke Kandidat</span>
            </button>

            <!-- Tutup Modal Button -->
            <button 
              type="button"
              @click="emit('close')"
              class="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold rounded-lg cursor-pointer text-xs transition-colors dark:bg-slate-700 dark:text-slate-300"
            >
              Tutup
            </button>
          </div>
        </div>

      </template>

      <!-- ─── RESUME PDF MODAL ─── -->
      <CandidateResumeModal
        :is-open="showResumeModal"
        :application="application"
        :profile="profile"
        @close="showResumeModal = false"
      />

    </div>
  </div>
</template>
