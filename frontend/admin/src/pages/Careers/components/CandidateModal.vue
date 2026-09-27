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
  FileCheck, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  Send,
  MessageSquare,
  ShieldCheck,
  Calendar,
  MapPin,
  Car,
  CreditCard,
  Copy,
  Check,
  Save,
  FileBadge,
  Activity,
  PhoneCall,
  Sparkles,
  Info,
  ChevronRight,
  Stethoscope,
  Eye,
  FileDown,
  Star
} from 'lucide-vue-next'
import type { CareerApplication, CareerProfileDetails, CareerEmailLog } from '../types/career.types'
import { careerService } from '../services/career.service'

const props = defineProps<{
  isOpen: boolean
  candidateId: number | null
}>()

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

async function fetchCandidateDetails() {
  if (!props.candidateId) return
  isLoading.value = true
  statusFeedback.value = null
  notesFeedback.value = null
  try {
    const data = await careerService.getApplication(props.candidateId)
    application.value = data.application
    profile.value = data.career_profile
    emailLogs.value = data.email_logs || []
    hrNotes.value = data.application?.hr_notes || ''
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

function formatStorageUrl(path?: string | null): string {
  if (!path) return '#'
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  const clean = path.replace(/^\/?storage\/?/, '')
  return `http://127.0.0.1:8080/storage/${clean}`
}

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

// Chronic diseases checklist items
const chronicDiseasesList = computed(() => {
  const h = profile.value?.health_screening || {}
  return [
    { label: 'Tekanan Darah Tinggi', hasHistory: !!h.blood_pressure },
    { label: 'Penyakit Jantung', hasHistory: !!h.heart_disease },
    { label: 'Paru-paru / Asma / TBC', hasHistory: !!h.lung_disease },
    { label: 'Diabetes Melitus', hasHistory: !!h.diabetes },
    { label: 'Gangguan Ginjal', hasHistory: !!h.kidney_disease },
    { label: 'Tulang / Sendi / Otot', hasHistory: !!h.bone_disorder },
    { label: 'Gangguan Mental / Psikis', hasHistory: !!h.mental_disorder },
    { label: 'Penyakit Kulit Menahun', hasHistory: !!h.skin_disease },
    { label: 'Zat Adiktif / Alkohol', hasHistory: !!h.substance_abuse },
    { label: 'Saluran Pencernaan Kronis', hasHistory: !!h.digestive_disorder },
  ]
})

defineExpose({
  reloadEmailLogs,
  fetchCandidateDetails
})
</script>

<template>
  <div v-if="isOpen" class="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5">
    <div class="bg-white rounded-2xl shadow-2xl border border-gray-100 max-w-4xl lg:max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
      
      <!-- ─── LOADING STATE ─── -->
      <div v-if="isLoading" class="p-16 text-center space-y-4 my-auto">
        <div class="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <div class="space-y-1">
          <p class="text-sm font-bold text-gray-800">Memuat Rekam Jejak Pelamar...</p>
          <p class="text-xs text-gray-400">Sinkronisasi data profil member dan riwayat rekrutmen</p>
        </div>
      </div>

      <!-- ─── MAIN MODAL CONTENT ─── -->
      <template v-else-if="application">
        
        <!-- ─── 1. EXECUTIVE HEADER PROFILE BAR ─── -->
        <div class="p-5 sm:p-6 border-b border-gray-200 bg-gradient-to-r from-gray-50/90 via-white to-gray-50/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div class="flex items-start space-x-4">
            
            <!-- Photo Avatar -->
            <div class="relative shrink-0">
              <img 
                v-if="profile?.photo_path" 
                :src="formatStorageUrl(profile.photo_path)" 
                alt="Foto Profil" 
                class="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover border-2 border-white shadow-sm ring-1 ring-gray-200"
              />
              <div 
                v-else 
                class="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-tr from-red-600 via-rose-600 to-amber-500 text-white font-black text-2xl flex items-center justify-center shadow-sm uppercase"
              >
                {{ application.full_name ? application.full_name.charAt(0) : '?' }}
              </div>

              <!-- Completion Badge if member -->
              <span 
                v-if="profile?.completion_pct"
                class="absolute -bottom-1 -right-1 px-1.5 py-0.2 rounded-full text-[9px] font-black bg-emerald-600 text-white border border-white shadow-xs"
                title="Kelengkapan Profil"
              >
                {{ profile.completion_pct }}%
              </span>
            </div>

            <!-- Profile Overview Info -->
            <div class="space-y-1.5 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-base sm:text-xl font-bold text-gray-900 truncate">
                  {{ application.full_name }}
                </h2>

                <!-- Source Badge -->
                <span 
                  class="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border tracking-wide uppercase"
                  :class="application.source === 'member' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-blue-50 text-blue-700 border-blue-200'"
                >
                  <ShieldCheck v-if="application.source === 'member'" class="w-3 h-3 text-emerald-600" />
                  <span>{{ application.source === 'member' ? 'Member Terverifikasi' : 'Arsip WordPress (Tamu)' }}</span>
                </span>
              </div>

              <!-- Applied Job Role -->
              <div class="flex flex-wrap items-center gap-1.5 text-xs">
                <span class="text-gray-500 font-medium">Melamar posisi:</span>
                <span class="font-bold text-red-700 bg-red-50 border border-red-200/80 px-2 py-0.5 rounded-md">
                  {{ application.job_title }}
                </span>
                <span v-if="application.job_posting?.location || profile?.personal_data?.city" class="text-gray-400 font-medium text-[11px] inline-flex items-center gap-0.5 ml-1">
                  <MapPin class="w-3 h-3 text-gray-400" />
                  {{ application.job_posting?.location || profile?.personal_data?.city }}
                </span>
              </div>

              <!-- Quick Contact Links -->
              <div class="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <!-- WhatsApp Link -->
                <a 
                  :href="formatWaUrl(application.phone)"
                  target="_blank"
                  class="inline-flex items-center space-x-1 text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-lg font-semibold transition-all shadow-2xs cursor-pointer"
                  title="Kirim pesan WhatsApp langsung"
                >
                  <Phone class="w-3 h-3" />
                  <span>{{ application.phone }}</span>
                </a>

                <!-- Email Link -->
                <a 
                  :href="'mailto:' + application.email"
                  class="inline-flex items-center space-x-1 text-gray-700 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 border border-gray-200 px-2.5 py-1 rounded-lg font-medium transition-all shadow-2xs"
                  title="Kirim email"
                >
                  <Mail class="w-3 h-3 text-gray-400" />
                  <span class="truncate max-w-[160px] sm:max-w-none">{{ application.email }}</span>
                </a>

                <span class="text-gray-400 hidden sm:inline">&bull;</span>
                
                <!-- Applied Date -->
                <span class="text-gray-500 text-[11px] inline-flex items-center gap-1">
                  <Calendar class="w-3 h-3 text-gray-400" />
                  <span>{{ formatDateIndo(application.created_at) }}</span>
                </span>
              </div>
            </div>
          </div>

          <!-- Status Pipeline Changer & Close Button -->
          <div class="flex sm:flex-col items-center sm:items-end justify-between gap-2.5 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-200">
            <button 
              type="button"
              @click="emit('close')"
              class="order-2 sm:order-1 text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
              title="Tutup Modal (Esc)"
            >
              <X class="w-5 h-5" />
            </button>

            <!-- Status Pipeline Selector -->
            <div class="order-1 sm:order-2 flex items-center space-x-2 bg-white px-3 py-1.5 rounded-xl border border-gray-200 shadow-2xs">
              <span class="text-[11px] font-bold text-gray-500 uppercase tracking-wider">Status:</span>
              <div class="relative">
                <select 
                  :value="application.status"
                  :disabled="isUpdatingStatus"
                  @change="handleStatusChange(($event.target as HTMLSelectElement).value)"
                  class="text-xs font-bold py-1 pl-2 pr-7 rounded-lg border-0 bg-transparent outline-none cursor-pointer focus:ring-0"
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

        <!-- ─── STATUS FEEDBACK BANNER ─── -->
        <div 
          v-if="statusFeedback" 
          class="px-6 py-2.5 text-xs font-semibold flex items-center space-x-2 border-b animate-in fade-in duration-200"
          :class="statusFeedback.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'"
        >
          <CheckCircle2 v-if="statusFeedback.type === 'success'" class="w-4 h-4 text-emerald-600 shrink-0" />
          <AlertCircle v-else class="w-4 h-4 text-rose-600 shrink-0" />
          <span>{{ statusFeedback.message }}</span>
        </div>

        <!-- ─── 2. MODERN HORIZONTAL SCROLLABLE TAB NAVIGATION ─── -->
        <div class="overflow-x-auto scrollbar-none flex items-center gap-1.5 px-4 sm:px-6 pt-3 bg-gray-50/70 border-b border-gray-200 select-none">
          
          <!-- Tab 1: Data Diri -->
          <button 
            type="button"
            @click="activeProfileTab = 'personal'"
            class="pb-2.5 pt-2 px-3 text-xs flex items-center space-x-1.5 cursor-pointer transition-all border-b-2 whitespace-nowrap"
            :class="activeProfileTab === 'personal' ? 'border-red-600 text-red-600 font-bold' : 'border-transparent text-gray-600 hover:text-gray-900 font-medium'"
          >
            <User class="w-3.5 h-3.5" />
            <span>Data Pribadi</span>
          </button>

          <!-- Tab 2: Pendidikan -->
          <button 
            type="button"
            @click="activeProfileTab = 'education'"
            class="pb-2.5 pt-2 px-3 text-xs flex items-center space-x-1.5 cursor-pointer transition-all border-b-2 whitespace-nowrap"
            :class="activeProfileTab === 'education' ? 'border-red-600 text-red-600 font-bold' : 'border-transparent text-gray-600 hover:text-gray-900 font-medium'"
          >
            <GraduationCap class="w-3.5 h-3.5" />
            <span>Pendidikan</span>
            <span class="px-1.5 py-0.2 rounded-full text-[10px] font-bold" :class="activeProfileTab === 'education' ? 'bg-red-100 text-red-700' : 'bg-gray-200 text-gray-700'">
              {{ profile?.educations?.length || 0 }}
            </span>
          </button>

          <!-- Tab 3: Pengalaman -->
          <button 
            type="button"
            @click="activeProfileTab = 'experience'"
            class="pb-2.5 pt-2 px-3 text-xs flex items-center space-x-1.5 cursor-pointer transition-all border-b-2 whitespace-nowrap"
            :class="activeProfileTab === 'experience' ? 'border-red-600 text-red-600 font-bold' : 'border-transparent text-gray-600 hover:text-gray-900 font-medium'"
          >
            <Briefcase class="w-3.5 h-3.5" />
            <span>Pengalaman</span>
            <span class="px-1.5 py-0.2 rounded-full text-[10px] font-bold" :class="activeProfileTab === 'experience' ? 'bg-red-100 text-red-700' : 'bg-gray-200 text-gray-700'">
              {{ profile?.experiences?.length || 0 }}
            </span>
          </button>

          <!-- Tab 4: Keahlian & Bahasa -->
          <button 
            type="button"
            @click="activeProfileTab = 'competency'"
            class="pb-2.5 pt-2 px-3 text-xs flex items-center space-x-1.5 cursor-pointer transition-all border-b-2 whitespace-nowrap"
            :class="activeProfileTab === 'competency' ? 'border-red-600 text-red-600 font-bold' : 'border-transparent text-gray-600 hover:text-gray-900 font-medium'"
          >
            <Award class="w-3.5 h-3.5" />
            <span>Keahlian &amp; Bahasa</span>
            <span class="px-1.5 py-0.2 rounded-full text-[10px] font-bold" :class="activeProfileTab === 'competency' ? 'bg-red-100 text-red-700' : 'bg-gray-200 text-gray-700'">
              {{ profile?.competencies?.length || 0 }}
            </span>
          </button>

          <!-- Tab 5: Keluarga & Kontak Darurat -->
          <button 
            type="button"
            @click="activeProfileTab = 'family'"
            class="pb-2.5 pt-2 px-3 text-xs flex items-center space-x-1.5 cursor-pointer transition-all border-b-2 whitespace-nowrap"
            :class="activeProfileTab === 'family' ? 'border-red-600 text-red-600 font-bold' : 'border-transparent text-gray-600 hover:text-gray-900 font-medium'"
          >
            <Users class="w-3.5 h-3.5" />
            <span>Keluarga &amp; Darurat</span>
            <span class="px-1.5 py-0.2 rounded-full text-[10px] font-bold" :class="activeProfileTab === 'family' ? 'bg-red-100 text-red-700' : 'bg-gray-200 text-gray-700'">
              {{ profile?.families?.length || 0 }}
            </span>
          </button>

          <!-- Tab 6: Skrining Kesehatan -->
          <button 
            type="button"
            @click="activeProfileTab = 'health'"
            class="pb-2.5 pt-2 px-3 text-xs flex items-center space-x-1.5 cursor-pointer transition-all border-b-2 whitespace-nowrap"
            :class="activeProfileTab === 'health' ? 'border-red-600 text-red-600 font-bold' : 'border-transparent text-gray-600 hover:text-gray-900 font-medium'"
          >
            <Stethoscope class="w-3.5 h-3.5" />
            <span>Skrining Kesehatan</span>
          </button>

          <!-- Tab 7: Berkas & Preferensi -->
          <button 
            type="button"
            @click="activeProfileTab = 'additional'"
            class="pb-2.5 pt-2 px-3 text-xs flex items-center space-x-1.5 cursor-pointer transition-all border-b-2 whitespace-nowrap"
            :class="activeProfileTab === 'additional' ? 'border-red-600 text-red-600 font-bold' : 'border-transparent text-gray-600 hover:text-gray-900 font-medium'"
          >
            <FileText class="w-3.5 h-3.5" />
            <span>Berkas &amp; Preferensi</span>
          </button>

          <!-- Tab 8: Riwayat Email & Catatan HRD -->
          <button 
            type="button"
            @click="activeProfileTab = 'communication'"
            class="pb-2.5 pt-2 px-3 text-xs flex items-center space-x-1.5 cursor-pointer transition-all border-b-2 whitespace-nowrap"
            :class="activeProfileTab === 'communication' ? 'border-red-600 text-red-600 font-bold' : 'border-transparent text-gray-600 hover:text-gray-900 font-medium'"
          >
            <Mail class="w-3.5 h-3.5" />
            <span>Komunikasi &amp; Catatan</span>
            <span class="px-1.5 py-0.2 rounded-full text-[10px] font-bold" :class="activeProfileTab === 'communication' ? 'bg-red-100 text-red-700' : 'bg-gray-200 text-gray-700'">
              {{ emailLogs.length }}
            </span>
          </button>

        </div>

        <!-- ─── 3. TAB CONTENT BODY ─── -->
        <div class="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 text-xs bg-white">
          
          <!-- ═════════════════════════════════════════════════════════════ -->
          <!-- CASE A: LEGACY WORDPRESS APPLICANT (SIMPLIFIED ARSIP VIEW)    -->
          <!-- ═════════════════════════════════════════════════════════════ -->
          <div v-if="application.source === 'legacy_wordpress' && activeProfileTab !== 'communication'" class="space-y-4">
            
            <div class="p-4 rounded-xl bg-blue-50/70 border border-blue-200 space-y-1.5">
              <div class="flex items-center space-x-2 font-bold text-blue-900 text-sm">
                <FileText class="w-4 h-4 text-blue-600" />
                <span>Arsip Lamaran dari Formulir WordPress Terdahulu</span>
              </div>
              <p class="text-xs text-blue-800 leading-relaxed">
                Pelamar ini terdaftar melalui plugin karir WordPress terdahulu. Data yang tersedia meliputi data kontak, CV terlampir, dan pesan surat lamaran.
              </p>
            </div>

            <!-- CV Download Card -->
            <div v-if="application.cv_path" class="p-4 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-between">
              <div class="flex items-center space-x-3.5">
                <div class="w-11 h-11 rounded-xl bg-red-100 text-red-600 flex items-center justify-center font-black text-xs shadow-2xs">
                  PDF
                </div>
                <div>
                  <h4 class="font-bold text-gray-900 text-xs">Curriculum Vitae (CV Pelamar)</h4>
                  <p class="text-[11px] text-gray-500 font-mono mt-0.5 truncate max-w-xs sm:max-w-md">
                    {{ application.cv_filename || 'Dokumen_CV.pdf' }}
                  </p>
                </div>
              </div>
              <a 
                :href="formatStorageUrl(application.cv_path)" 
                target="_blank"
                class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg flex items-center space-x-1.5 shadow-xs transition-colors cursor-pointer text-xs"
              >
                <span>Buka CV</span>
                <ExternalLink class="w-3.5 h-3.5" />
              </a>
            </div>

            <!-- Cover Letter / Bio -->
            <div class="space-y-1.5">
              <label class="font-bold text-gray-800 block text-xs uppercase tracking-wider">
                Surat Pengantar / Catatan Pelamar:
              </label>
              <div class="p-4 rounded-xl bg-gray-50 border border-gray-200 text-gray-700 break-all break-words overflow-hidden whitespace-pre-line leading-relaxed font-sans">
                {{ application.bio || 'Tidak ada catatan atau surat pengantar yang dilampirkan.' }}
              </div>
            </div>

          </div>

          <!-- ═════════════════════════════════════════════════════════════ -->
          <!-- CASE B: MEMBER APPLICANT WITH 7 COMPLETE SECTIONS             -->
          <!-- ═════════════════════════════════════════════════════════════ -->

          <!-- TAB 1: DATA PRIBADI (PERSONAL DATA) -->
          <div v-else-if="activeProfileTab === 'personal'" class="space-y-4">
            
            <!-- Card 1: Identitas Pokok -->
            <div class="p-4 sm:p-5 bg-gray-50/80 rounded-xl border border-gray-200 space-y-4">
              <div class="flex items-center justify-between border-b border-gray-200 pb-2.5">
                <h4 class="font-bold text-gray-900 text-xs flex items-center gap-1.5 uppercase tracking-wider">
                  <User class="w-3.5 h-3.5 text-red-600" />
                  <span>Identitas &amp; Data Kependudukan</span>
                </h4>
                <span class="text-[11px] text-gray-400">Verifikasi KTP / Dokumen</span>
              </div>

              <div class="grid grid-cols-2 sm:grid-cols-3 gap-y-3.5 gap-x-4">
                <!-- Nama Lengkap -->
                <div>
                  <span class="text-gray-400 block text-[11px] font-medium">Nama Lengkap</span>
                  <span class="font-bold text-gray-900 text-xs sm:text-sm">
                    {{ profile?.personal_data?.full_name || application.full_name }}
                  </span>
                </div>

                <!-- NIK KTP -->
                <div>
                  <span class="text-gray-400 block text-[11px] font-medium">Nomor Induk Kependudukan (NIK)</span>
                  <div class="flex items-center space-x-1.5 mt-0.5">
                    <span class="font-mono font-bold text-gray-900 text-xs">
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
                  <span class="text-gray-400 block text-[11px] font-medium">Tempat, Tanggal Lahir</span>
                  <span class="font-semibold text-gray-900">
                    {{ profile?.personal_data?.birth_place || '-' }}, 
                    {{ formatDateIndo(profile?.personal_data?.birth_date) }}
                    <span class="text-red-600 font-bold ml-1">
                      {{ calculateAge(profile?.personal_data?.birth_date) }}
                    </span>
                  </span>
                </div>

                <!-- Jenis Kelamin -->
                <div>
                  <span class="text-gray-400 block text-[11px] font-medium">Jenis Kelamin</span>
                  <span class="font-semibold text-gray-900">
                    {{ profile?.personal_data?.gender === 'female' ? 'Perempuan' : (profile?.personal_data?.gender === 'male' ? 'Laki-laki' : '-') }}
                  </span>
                </div>

                <!-- Status Pernikahan -->
                <div>
                  <span class="text-gray-400 block text-[11px] font-medium">Status Pernikahan</span>
                  <span class="font-semibold text-gray-900">{{ profile?.personal_data?.marital_status || '-' }}</span>
                </div>

                <!-- Agama -->
                <div>
                  <span class="text-gray-400 block text-[11px] font-medium">Agama</span>
                  <span class="font-semibold text-gray-900">{{ profile?.personal_data?.religion || '-' }}</span>
                </div>

                <!-- Golongan Darah -->
                <div>
                  <span class="text-gray-400 block text-[11px] font-medium">Golongan Darah</span>
                  <span class="inline-flex items-center gap-1 font-bold text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-md mt-0.5">
                    {{ profile?.personal_data?.blood_type || '-' }}
                  </span>
                </div>

                <!-- Tinggi / Berat Badan & BMI -->
                <div>
                  <span class="text-gray-400 block text-[11px] font-medium">Tinggi &amp; Berat Badan</span>
                  <span class="font-semibold text-gray-900">
                    {{ profile?.personal_data?.height_cm ? `${profile.personal_data.height_cm} cm` : '-' }} / 
                    {{ profile?.personal_data?.weight_kg ? `${profile.personal_data.weight_kg} kg` : '-' }}
                    <span class="text-gray-500 font-normal ml-1 text-[11px]">
                      {{ calculateBmi(profile?.personal_data?.height_cm, profile?.personal_data?.weight_kg) }}
                    </span>
                  </span>
                </div>

                <!-- Kewarganegaraan -->
                <div>
                  <span class="text-gray-400 block text-[11px] font-medium">Kewarganegaraan</span>
                  <span class="font-semibold text-gray-900">{{ profile?.personal_data?.nationality || 'WNI' }}</span>
                </div>
              </div>
            </div>

            <!-- Card 2: Alamat & Domisili -->
            <div class="p-4 sm:p-5 bg-gray-50/80 rounded-xl border border-gray-200 space-y-3">
              <h4 class="font-bold text-gray-900 text-xs flex items-center gap-1.5 uppercase tracking-wider border-b border-gray-200 pb-2.5">
                <MapPin class="w-3.5 h-3.5 text-red-600" />
                <span>Alamat Tempat Tinggal &amp; Domisili</span>
              </h4>

              <div class="space-y-1.5 text-xs">
                <p class="font-semibold text-gray-900 leading-relaxed whitespace-pre-line">
                  {{ profile?.personal_data?.address || '-' }}
                </p>
                <div class="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] text-gray-600">
                  <span v-if="profile?.personal_data?.village" class="bg-white border px-2 py-0.5 rounded-md font-medium">Desa/Kel: {{ profile.personal_data.village }}</span>
                  <span v-if="profile?.personal_data?.district" class="bg-white border px-2 py-0.5 rounded-md font-medium">Kec: {{ profile.personal_data.district }}</span>
                  <span v-if="profile?.personal_data?.city" class="bg-white border px-2 py-0.5 rounded-md font-medium">Kota: {{ profile.personal_data.city }}</span>
                  <span v-if="profile?.personal_data?.province" class="bg-white border px-2 py-0.5 rounded-md font-medium">Provinsi: {{ profile.personal_data.province }}</span>
                  <span v-if="profile?.personal_data?.postal_code" class="bg-white border px-2 py-0.5 rounded-md font-mono font-bold">Kodepos: {{ profile.personal_data.postal_code }}</span>
                </div>
              </div>
            </div>

            <!-- Card 3: Transportasi & SIM -->
            <div v-if="profile?.personal_data?.vehicles?.length || profile?.personal_data?.sim_types?.length" class="p-4 sm:p-5 bg-gray-50/80 rounded-xl border border-gray-200">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                <!-- Kendaraan -->
                <div v-if="profile?.personal_data?.vehicles?.length">
                  <span class="text-gray-400 block text-[11px] mb-2 font-medium flex items-center gap-1">
                    <Car class="w-3 h-3 text-gray-500" />
                    <span>Kepemilikan Kendaraan:</span>
                  </span>
                  <div class="flex flex-wrap gap-1.5">
                    <span 
                      v-for="v in profile.personal_data.vehicles" 
                      :key="v" 
                      class="px-2.5 py-1 bg-white border border-gray-200 text-gray-800 rounded-lg font-semibold text-xs shadow-2xs"
                    >
                      {{ v }}
                    </span>
                  </div>
                </div>

                <!-- SIM -->
                <div v-if="profile?.personal_data?.sim_types?.length">
                  <span class="text-gray-400 block text-[11px] mb-2 font-medium flex items-center gap-1">
                    <CreditCard class="w-3 h-3 text-red-600" />
                    <span>Surat Izin Mengemudi (SIM):</span>
                  </span>
                  <div class="flex flex-wrap gap-1.5">
                    <span 
                      v-for="s in profile.personal_data.sim_types" 
                      :key="s" 
                      class="px-2.5 py-1 bg-red-50 border border-red-200 text-red-700 rounded-lg font-bold text-xs shadow-2xs"
                    >
                      SIM {{ s }}
                    </span>
                  </div>
                </div>

              </div>
            </div>

            <!-- Card 4: Ringkasan Pribadi / Bio (With break-all fix!) -->
            <div v-if="profile?.personal_data?.description || application.bio" class="p-4 sm:p-5 bg-gray-50/80 rounded-xl border border-gray-200 space-y-2">
              <span class="text-gray-400 block text-[11px] font-medium flex items-center gap-1">
                <Info class="w-3.5 h-3.5 text-gray-400" />
                <span>Ringkasan Profil &amp; Tentang Saya:</span>
              </span>
              <p class="text-gray-800 leading-relaxed font-normal text-xs bg-white p-3.5 rounded-lg border border-gray-200 break-all break-words overflow-hidden whitespace-pre-line">
                {{ profile?.personal_data?.description || application.bio }}
              </p>
            </div>

            <!-- Card 5: Sosial Media -->
            <div v-if="profile?.personal_data?.social_media || profile?.personal_data?.linkedin_url" class="p-4 bg-gray-50/80 rounded-xl border border-gray-200 flex flex-wrap items-center gap-3">
              <span class="text-gray-500 font-medium text-xs">Tautan Profil Sosial:</span>
              <span v-if="profile?.personal_data?.social_media?.instagram" class="px-2 py-0.5 bg-white border border-gray-200 rounded-md font-semibold text-[11px]">
                Instagram: @{{ profile.personal_data.social_media.instagram }}
              </span>
              <a 
                v-if="profile?.personal_data?.linkedin_url || profile?.personal_data?.social_media?.linkedin"
                :href="profile?.personal_data?.linkedin_url || profile?.personal_data?.social_media?.linkedin"
                target="_blank"
                class="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-md font-semibold text-[11px] inline-flex items-center gap-1"
              >
                <span>LinkedIn</span>
                <ExternalLink class="w-3 h-3" />
              </a>
            </div>

          </div>

          <!-- TAB 2: PENDIDIKAN (EDUCATIONS) -->
          <div v-else-if="activeProfileTab === 'education'" class="space-y-3">
            <div 
              v-for="(edu, idx) in profile?.educations || []" 
              :key="idx" 
              class="p-4 sm:p-5 bg-gray-50/80 rounded-xl border border-gray-200 space-y-2 hover:border-gray-300 transition-colors"
            >
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                <div class="flex items-center space-x-2.5">
                  <div class="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center font-bold shrink-0">
                    <GraduationCap class="w-4 h-4" />
                  </div>
                  <div>
                    <div class="flex items-center gap-2">
                      <span class="px-2 py-0.5 bg-red-50 border border-red-200 text-red-700 font-black rounded text-[10px]">
                        {{ edu.level }}
                      </span>
                      <h4 class="font-bold text-gray-900 text-sm">
                        {{ edu.institution_name }}
                      </h4>
                    </div>
                    <p class="text-xs text-gray-600 font-medium mt-0.5">
                      Jurusan: <span class="font-bold text-gray-800">{{ edu.major || '-' }}</span>
                    </p>
                  </div>
                </div>

                <div class="flex items-center space-x-3 text-right">
                  <span v-if="edu.gpa" class="px-2.5 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg font-black text-xs">
                    IPK: {{ edu.gpa }} / {{ edu.gpa_max || '4.00' }}
                  </span>
                  <span class="text-gray-500 font-medium text-xs">
                    {{ edu.start_year }} &mdash; {{ edu.is_current ? 'Sekarang' : (edu.end_year || '-') }}
                  </span>
                </div>
              </div>

              <div v-if="edu.achievement" class="pt-2 border-t border-gray-200/80 text-xs text-gray-700">
                <span class="font-bold text-gray-900">Prestasi / Keterangan:</span> {{ edu.achievement }}
              </div>
            </div>

            <div v-if="!profile?.educations?.length" class="text-center py-12 text-gray-400 bg-gray-50 rounded-xl border border-dashed border-gray-200 space-y-2">
              <GraduationCap class="w-8 h-8 mx-auto text-gray-300" />
              <p class="font-semibold text-xs">Belum ada riwayat pendidikan yang dicantumkan.</p>
            </div>
          </div>

          <!-- TAB 3: PENGALAMAN KERJA (EXPERIENCES) -->
          <div v-else-if="activeProfileTab === 'experience'" class="space-y-3">
            
            <div 
              v-for="(exp, idx) in profile?.experiences || []" 
              :key="idx" 
              class="p-4 sm:p-5 bg-gray-50/80 rounded-xl border border-gray-200 space-y-3 hover:border-gray-300 transition-colors"
            >
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-gray-200 pb-2.5">
                <div class="flex items-center space-x-2.5">
                  <div class="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center font-bold shrink-0">
                    <Briefcase class="w-4 h-4" />
                  </div>
                  <div>
                    <h4 class="font-bold text-gray-900 text-sm">
                      {{ exp.position }}
                    </h4>
                    <p class="text-xs font-semibold text-gray-600 mt-0.5">
                      {{ exp.company_name }}
                      <span v-if="exp.employment_type" class="text-gray-400 font-normal">
                        &bull; {{ exp.employment_type }}
                      </span>
                    </p>
                  </div>
                </div>

                <div class="text-xs text-gray-500 font-medium">
                  {{ formatDateIndo(exp.start_date) }} &mdash; {{ exp.is_current ? 'Sekarang (Aktif)' : formatDateIndo(exp.end_date) }}
                </div>
              </div>

              <!-- Job Responsibilities / Description -->
              <div class="space-y-1 text-xs">
                <span class="text-gray-400 block text-[11px] font-medium">Deskripsi &amp; Tanggung Jawab:</span>
                <p class="text-gray-800 leading-relaxed whitespace-pre-line bg-white p-3 rounded-lg border border-gray-200 break-all break-words">
                  {{ exp.description || 'Tidak ada deskripsi rinci.' }}
                </p>
              </div>

              <div class="flex flex-wrap items-center gap-4 text-xs text-gray-600 pt-1">
                <div v-if="exp.leave_reason">
                  <span class="text-gray-400 font-medium">Alasan Berhenti:</span> 
                  <span class="font-semibold text-gray-800 ml-1">{{ exp.leave_reason }}</span>
                </div>
                <div v-if="exp.last_salary">
                  <span class="text-gray-400 font-medium">Gaji Terakhir:</span> 
                  <span class="font-semibold text-gray-800 ml-1">{{ formatRupiah(exp.last_salary) }}</span>
                </div>
              </div>
            </div>

            <div v-if="!profile?.experiences?.length" class="text-center py-12 text-gray-400 bg-gray-50 rounded-xl border border-dashed border-gray-200 space-y-2">
              <Briefcase class="w-8 h-8 mx-auto text-gray-300" />
              <p class="font-semibold text-xs">Belum ada riwayat pengalaman kerja (Fresh Graduate).</p>
            </div>
          </div>

          <!-- TAB 4: KEAHLIAN & BAHASA (COMPETENCIES) -->
          <div v-else-if="activeProfileTab === 'competency'" class="space-y-4">
            
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div 
                v-for="(comp, idx) in profile?.competencies || []" 
                :key="idx" 
                class="p-4 bg-gray-50/80 rounded-xl border border-gray-200 flex items-center justify-between"
              >
                <div class="space-y-1">
                  <div class="flex items-center gap-2">
                    <span 
                      class="px-2 py-0.5 rounded text-[10px] font-black uppercase"
                      :class="comp.type === 'language' ? 'bg-purple-50 text-purple-700 border border-purple-200' : 'bg-red-50 text-red-700 border border-red-200'"
                    >
                      {{ comp.type }}
                    </span>
                    <span class="font-bold text-gray-900 text-xs">{{ comp.name }}</span>
                  </div>
                  
                  <!-- Language level or Skill level -->
                  <div v-if="comp.type === 'language'" class="text-[11px] text-gray-500">
                    Bicara: <strong class="text-gray-700 capitalize">{{ comp.speaking_level || 'Aktif' }}</strong> &bull; 
                    Menulis: <strong class="text-gray-700 capitalize">{{ comp.writing_level || 'Aktif' }}</strong>
                  </div>
                  <div v-else class="text-[11px] text-gray-500">
                    Tingkat Kemampuan: <strong class="text-red-600 font-bold">Level {{ comp.level || '5' }} / 5</strong>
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

            <div v-if="!profile?.competencies?.length" class="text-center py-12 text-gray-400 bg-gray-50 rounded-xl border border-dashed border-gray-200 space-y-2">
              <Award class="w-8 h-8 mx-auto text-gray-300" />
              <p class="font-semibold text-xs">Belum ada daftar keahlian atau kompetensi yang dicantumkan.</p>
            </div>
          </div>

          <!-- TAB 5: KELUARGA & KONTAK DARURAT (FAMILY) -->
          <div v-else-if="activeProfileTab === 'family'" class="space-y-3">
            
            <div 
              v-for="(fam, idx) in profile?.families || []" 
              :key="idx" 
              class="p-4 bg-gray-50/80 rounded-xl border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div class="space-y-1">
                <div class="flex items-center gap-2">
                  <span class="font-bold text-gray-900 text-xs sm:text-sm">{{ fam.name }}</span>
                  <span class="px-2 py-0.5 bg-gray-200 text-gray-700 rounded-md font-semibold text-[10px] capitalize">
                    {{ fam.relation }}
                  </span>
                  <span 
                    v-if="fam.is_emergency_contact" 
                    class="px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-md font-bold text-[10px]"
                  >
                    Kontak Darurat
                  </span>
                </div>
                <div class="text-xs text-gray-500">
                  <span>Pekerjaan: <strong class="text-gray-700">{{ fam.occupation || '-' }}</strong></span>
                  <span v-if="fam.address" class="block text-[11px] text-gray-400 mt-0.5">Alamat: {{ fam.address }}</span>
                </div>
              </div>

              <!-- Phone & WA action -->
              <div v-if="fam.phone" class="flex items-center space-x-2 shrink-0">
                <a 
                  :href="formatWaUrl(fam.phone)"
                  target="_blank"
                  class="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 rounded-lg font-semibold flex items-center space-x-1 transition-colors"
                >
                  <Phone class="w-3 h-3" />
                  <span>{{ fam.phone }}</span>
                </a>
              </div>
            </div>

            <div v-if="!profile?.families?.length" class="text-center py-12 text-gray-400 bg-gray-50 rounded-xl border border-dashed border-gray-200 space-y-2">
              <Users class="w-8 h-8 mx-auto text-gray-300" />
              <p class="font-semibold text-xs">Belum ada data anggota keluarga atau kontak darurat.</p>
            </div>
          </div>

          <!-- TAB 6: SKRINING KESEHATAN (HEALTH SCREENING) -->
          <div v-else-if="activeProfileTab === 'health'" class="space-y-4">
            
            <!-- Sensorik & Fisik -->
            <div class="p-4 sm:p-5 bg-gray-50/80 rounded-xl border border-gray-200 space-y-3">
              <h4 class="font-bold text-gray-900 text-xs flex items-center gap-1.5 uppercase tracking-wider border-b border-gray-200 pb-2.5">
                <HeartPulse class="w-3.5 h-3.5 text-red-600" />
                <span>Kondisi Fisik, Penglihatan, &amp; Pendengaran</span>
              </h4>

              <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div class="p-2.5 bg-white rounded-lg border border-gray-200">
                  <span class="text-gray-400 block text-[10px]">Mata Kiri</span>
                  <span class="font-bold text-gray-900 capitalize">{{ profile?.health_screening?.vision_left || 'Normal' }}</span>
                </div>
                <div class="p-2.5 bg-white rounded-lg border border-gray-200">
                  <span class="text-gray-400 block text-[10px]">Mata Kanan</span>
                  <span class="font-bold text-gray-900 capitalize">{{ profile?.health_screening?.vision_right || 'Normal' }}</span>
                </div>
                <div class="p-2.5 bg-white rounded-lg border border-gray-200">
                  <span class="text-gray-400 block text-[10px]">Gunakan Kacamata</span>
                  <span class="font-bold text-gray-900">{{ profile?.health_screening?.uses_glasses ? 'Ya' : 'Tidak' }}</span>
                </div>
                <div class="p-2.5 bg-white rounded-lg border border-gray-200">
                  <span class="text-gray-400 block text-[10px]">Buta Warna</span>
                  <span class="font-bold" :class="profile?.health_screening?.color_blind ? 'text-red-600' : 'text-emerald-700'">
                    {{ profile?.health_screening?.color_blind ? 'Ya (Buta Warna)' : 'Tidak (Normal)' }}
                  </span>
                </div>
                <div class="p-2.5 bg-white rounded-lg border border-gray-200">
                  <span class="text-gray-400 block text-[10px]">Pendengaran Kiri</span>
                  <span class="font-bold text-gray-900 capitalize">{{ profile?.health_screening?.hearing_left || 'Normal' }}</span>
                </div>
                <div class="p-2.5 bg-white rounded-lg border border-gray-200">
                  <span class="text-gray-400 block text-[10px]">Pendengaran Kanan</span>
                  <span class="font-bold text-gray-900 capitalize">{{ profile?.health_screening?.hearing_right || 'Normal' }}</span>
                </div>
                <div class="p-2.5 bg-white rounded-lg border border-gray-200 col-span-2">
                  <span class="text-gray-400 block text-[10px]">Disabilitas Fisik</span>
                  <span class="font-bold text-gray-900">
                    {{ profile?.health_screening?.physical_disability ? `Ya (${profile?.health_screening?.disability_detail || 'Ada disabilitas'})` : 'Tidak Ada' }}
                  </span>
                </div>
              </div>

              <!-- Surgery & Allergy Details -->
              <div v-if="profile?.health_screening?.surgery_history || profile?.health_screening?.allergy" class="pt-2 border-t border-gray-200 space-y-1.5 text-xs">
                <div v-if="profile?.health_screening?.surgery_history" class="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-amber-900">
                  <strong>Riwayat Operasi:</strong> {{ profile?.health_screening?.surgery_detail || 'Pernah menjalani tindakan operasi' }}
                </div>
                <div v-if="profile?.health_screening?.allergy" class="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-amber-900">
                  <strong>Riwayat Alergi:</strong> {{ profile?.health_screening?.allergy_detail || 'Ada alergi tertentu' }}
                </div>
                <div v-if="profile?.health_screening?.treatment_notes" class="p-2.5 bg-blue-50 border border-blue-200 rounded-lg text-blue-900">
                  <strong>Catatan Pengobatan:</strong> {{ profile?.health_screening?.treatment_notes }}
                </div>
              </div>
            </div>

            <!-- Chronic Disease Grid -->
            <div class="p-4 sm:p-5 bg-gray-50/80 rounded-xl border border-gray-200 space-y-3">
              <h4 class="font-bold text-gray-900 text-xs uppercase tracking-wider">
                Skrining Riwayat 10 Penyakit Kronis:
              </h4>

              <div class="grid grid-cols-2 sm:grid-cols-5 gap-2">
                <div 
                  v-for="(item, idx) in chronicDiseasesList" 
                  :key="idx"
                  class="p-2.5 rounded-lg border flex flex-col justify-between space-y-1"
                  :class="item.hasHistory ? 'bg-red-50 border-red-200 text-red-900' : 'bg-white border-gray-200 text-gray-700'"
                >
                  <span class="text-[11px] font-semibold leading-tight">{{ item.label }}</span>
                  <span 
                    class="text-[10px] font-bold px-2 py-0.5 rounded w-fit"
                    :class="item.hasHistory ? 'bg-red-600 text-white' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'"
                  >
                    {{ item.hasHistory ? 'Ada Riwayat' : 'Bebas' }}
                  </span>
                </div>
              </div>
            </div>

          </div>

          <!-- TAB 7: BERKAS DOKUMEN & PREFERENSI (DOCUMENTS & PREFERENCES) -->
          <div v-else-if="activeProfileTab === 'additional'" class="space-y-4">
            
            <!-- Dokumen Berkas Unduhan -->
            <div class="p-4 sm:p-5 bg-gray-50/80 rounded-xl border border-gray-200 space-y-3">
              <h4 class="font-bold text-gray-900 text-xs flex items-center gap-1.5 uppercase tracking-wider border-b border-gray-200 pb-2.5">
                <FileDown class="w-3.5 h-3.5 text-red-600" />
                <span>Dokumen Berkas Lamaran Resmi</span>
              </h4>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <!-- CV Document Card -->
                <div class="p-4 bg-white rounded-xl border border-gray-200 flex items-center justify-between shadow-2xs">
                  <div class="flex items-center space-x-3">
                    <div class="w-10 h-10 rounded-lg bg-red-100 text-red-600 flex items-center justify-center font-black text-xs">
                      PDF
                    </div>
                    <div>
                      <span class="font-bold text-gray-900 text-xs block">Curriculum Vitae (CV)</span>
                      <span class="text-[10px] text-gray-400 font-mono truncate max-w-[150px] block">
                        {{ profile?.additional_info?.cv_filename || application?.cv_filename || 'Dokumen_CV.pdf' }}
                      </span>
                    </div>
                  </div>
                  <a 
                    v-if="profile?.additional_info?.cv_path || application?.cv_path"
                    :href="formatStorageUrl(profile?.additional_info?.cv_path || application?.cv_path)"
                    target="_blank"
                    class="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg flex items-center space-x-1 shadow-xs cursor-pointer text-xs transition-colors"
                  >
                    <span>Buka CV</span>
                    <ExternalLink class="w-3 h-3" />
                  </a>
                  <span v-else class="text-xs text-gray-400">Tidak ada berkas</span>
                </div>

                <!-- Ijazah Document Card -->
                <div class="p-4 bg-white rounded-xl border border-gray-200 flex items-center justify-between shadow-2xs">
                  <div class="flex items-center space-x-3">
                    <div class="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-black text-xs">
                      PDF
                    </div>
                    <div>
                      <span class="font-bold text-gray-900 text-xs block">Ijazah &amp; Transkrip</span>
                      <span class="text-[10px] text-gray-400 font-mono truncate max-w-[150px] block">
                        {{ profile?.additional_info?.ijazah_filename || 'Dokumen_Ijazah.pdf' }}
                      </span>
                    </div>
                  </div>
                  <a 
                    v-if="profile?.additional_info?.ijazah_path"
                    :href="formatStorageUrl(profile.additional_info.ijazah_path)"
                    target="_blank"
                    class="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-lg flex items-center space-x-1 shadow-xs cursor-pointer text-xs transition-colors"
                  >
                    <span>Buka Ijazah</span>
                    <ExternalLink class="w-3 h-3" />
                  </a>
                  <span v-else class="text-xs text-gray-400">Tidak ada berkas</span>
                </div>
              </div>
            </div>

            <!-- Preferensi Bekerja -->
            <div class="p-4 sm:p-5 bg-gray-50/80 rounded-xl border border-gray-200 space-y-3">
              <h4 class="font-bold text-gray-900 text-xs flex items-center gap-1.5 uppercase tracking-wider border-b border-gray-200 pb-2.5">
                <Briefcase class="w-3.5 h-3.5 text-red-600" />
                <span>Preferensi Kerja &amp; Kesiapan</span>
              </h4>

              <div class="grid grid-cols-2 sm:grid-cols-3 gap-3.5 text-xs">
                <div>
                  <span class="text-gray-500 block text-[11px] font-medium">Gaji yang Diharapkan</span>
                  <span class="font-bold text-gray-900 text-sm">
                    {{ formatRupiah(profile?.additional_info?.expected_salary) }}
                  </span>
                </div>
                <div>
                  <span class="text-gray-500 block text-[11px] font-medium">Kesiapan Bergabung</span>
                  <span class="font-semibold text-gray-900">
                    {{ profile?.additional_info?.available_in || 'Segera' }}
                  </span>
                </div>
                <div>
                  <span class="text-gray-500 block text-[11px] font-medium">Sumber Lowongan</span>
                  <span class="font-semibold text-gray-900 capitalize">
                    {{ profile?.additional_info?.info_source || 'Website Karir Kencana' }}
                  </span>
                </div>
                <div>
                  <span class="text-gray-500 block text-[11px] font-medium mb-1">Bersedia Kerja Shift</span>
                  <span 
                    class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold"
                    :class="profile?.additional_info?.willing_shift ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-gray-100 text-gray-600 border border-gray-200'"
                  >
                    {{ profile?.additional_info?.willing_shift ? 'Bersedia' : 'Tidak' }}
                  </span>
                </div>
                <div>
                  <span class="text-gray-500 block text-[11px] font-medium mb-1">Bersedia Relokasi</span>
                  <span 
                    class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold"
                    :class="profile?.additional_info?.willing_relocate ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-gray-100 text-gray-600 border border-gray-200'"
                  >
                    {{ profile?.additional_info?.willing_relocate ? 'Bersedia' : 'Tidak' }}
                  </span>
                </div>
                <div>
                  <span class="text-gray-500 block text-[11px] font-medium mb-1">Bersedia Lembur</span>
                  <span 
                    class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold"
                    :class="profile?.additional_info?.willing_overtime ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-gray-100 text-gray-600 border border-gray-200'"
                  >
                    {{ profile?.additional_info?.willing_overtime ? 'Bersedia' : 'Tidak' }}
                  </span>
                </div>
              </div>

              <!-- Riwayat KMB & Rekomendasi -->
              <div v-if="profile?.additional_info?.worked_at_kmb_before || profile?.additional_info?.recommended_by_employee" class="pt-2 border-t border-gray-200 space-y-1 text-xs">
                <div v-if="profile?.additional_info?.worked_at_kmb_before" class="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-amber-900">
                  <strong>Pernah Bekerja di KMB Sebelumnya:</strong> {{ profile?.additional_info?.kmb_history_detail || 'Ya' }}
                </div>
                <div v-if="profile?.additional_info?.recommended_by_employee" class="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-emerald-900">
                  <strong>Rekomendasi Internal:</strong> {{ profile?.additional_info?.recommender_name || 'Ada rekomendasi karyawan' }}
                </div>
              </div>
            </div>

          </div>

          <!-- TAB 8: RIWAYAT EMAIL & CATATAN HRD (COMMUNICATION & HR NOTES) -->
          <div v-else-if="activeProfileTab === 'communication'" class="space-y-4">
            
            <!-- 1. Internal HR Notes Card -->
            <div class="p-4 sm:p-5 bg-amber-50/50 rounded-xl border border-amber-200 space-y-3">
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-2">
                  <MessageSquare class="w-4 h-4 text-amber-700" />
                  <h4 class="font-bold text-amber-950 text-xs uppercase tracking-wider">
                    Catatan Internal Rekruter (HR Notes)
                  </h4>
                </div>
                <span class="text-[10px] text-amber-700 font-medium bg-amber-100/80 px-2 py-0.5 rounded-full">
                  Privat &bull; Hanya Terlihat oleh HRD
                </span>
              </div>

              <textarea 
                v-model="hrNotes"
                rows="3"
                placeholder="Tuliskan catatan hasil review berkas, impresi wawancara, catatan referensi, atau ekspektasi gaji kandidat..."
                class="w-full p-3 rounded-lg border border-amber-300 bg-white text-xs outline-none focus:ring-2 focus:ring-amber-500 leading-relaxed"
              ></textarea>

              <div class="flex items-center justify-between">
                <span v-if="notesFeedback" class="text-xs font-bold text-emerald-700 animate-in fade-in">
                  {{ notesFeedback }}
                </span>
                <span v-else class="text-[11px] text-gray-400">
                  Catatan akan tersimpan otomatis di rekam lamaran ini.
                </span>

                <button 
                  type="button"
                  @click="saveHrNotes"
                  :disabled="isSavingNotes"
                  class="px-4 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg shadow-2xs flex items-center space-x-1.5 text-xs cursor-pointer transition-colors"
                >
                  <Save class="w-3.5 h-3.5" />
                  <span>{{ isSavingNotes ? 'Menyimpan...' : 'Simpan Catatan' }}</span>
                </button>
              </div>
            </div>

            <!-- 2. Email History List -->
            <div class="p-4 sm:p-5 bg-gray-50/80 rounded-xl border border-gray-200 space-y-3">
              <div class="flex items-center justify-between border-b border-gray-200 pb-3">
                <div class="flex items-center space-x-2">
                  <Mail class="w-4 h-4 text-red-600" />
                  <h4 class="font-bold text-gray-900 text-xs uppercase tracking-wider">
                    Log Komunikasi Email Pelamar ({{ emailLogs.length }})
                  </h4>
                </div>

                <button 
                  type="button"
                  @click="emit('open-email', application)"
                  class="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg flex items-center space-x-1.5 text-xs shadow-xs cursor-pointer transition-colors"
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
                  class="p-4 bg-white rounded-xl border border-gray-200 text-xs space-y-1.5 shadow-2xs"
                >
                  <div class="flex items-center justify-between">
                    <span class="font-bold text-gray-900 text-xs text-red-700">
                      {{ log.subject }}
                    </span>
                    <span class="text-gray-400 font-medium text-[11px]">
                      {{ formatDateIndo(log.sent_at) }}
                    </span>
                  </div>

                  <p class="text-gray-600 font-mono text-[11px] leading-relaxed whitespace-pre-line bg-gray-50 p-2.5 rounded-lg border border-gray-100 max-h-24 overflow-y-auto">
                    {{ log.body }}
                  </p>

                  <div class="flex items-center justify-between text-[10px] text-gray-400 pt-1">
                    <span>Pengirim: {{ log.sender_name || log.sender_email }} &rarr; {{ log.recipient_email }}</span>
                    <span class="px-2 py-0.5 rounded-full bg-gray-100 font-bold uppercase tracking-wider text-gray-600">
                      {{ log.template_type }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Empty email state -->
              <div v-else class="p-8 text-center text-gray-400 space-y-2 bg-white rounded-xl border border-dashed border-gray-200">
                <Mail class="w-8 h-8 mx-auto text-gray-300" />
                <p class="font-semibold text-xs text-gray-600">Belum ada email yang dikirim ke kandidat ini.</p>
                <p class="text-[11px] text-gray-400">
                  Gunakan tombol "Tulis Email Baru" untuk mengirim undangan wawancara, tes, atau penawaran kerja.
                </p>
                <button 
                  type="button"
                  @click="emit('open-email', application)"
                  class="mt-2 px-3.5 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 font-bold rounded-lg border border-red-200 text-xs transition-colors cursor-pointer"
                >
                  Kirim Undangan Sekarang
                </button>
              </div>
            </div>

          </div>

        </div>

        <!-- ─── 4. EXECUTIVE MODAL FOOTER ─── -->
        <div class="px-6 py-3.5 border-t border-gray-200 bg-gray-50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div class="flex items-center space-x-2 text-[11px] text-gray-500">
            <span>ID Pelamar: <strong class="font-mono text-gray-800">#{{ application.id }}</strong></span>
            <span>&bull;</span>
            <span>Status Terkini: <strong class="font-bold capitalize" :class="getStatusBadgeClass(application.status)">{{ getStatusLabel(application.status) }}</strong></span>
          </div>

          <div class="flex items-center space-x-2.5 w-full sm:w-auto justify-end">
            <!-- Tulis Email Button -->
            <button 
              type="button"
              @click="emit('open-email', application)"
              class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-xs flex items-center space-x-1.5 cursor-pointer text-xs transition-colors"
            >
              <Mail class="w-3.5 h-3.5" />
              <span>Tulis Email ke Kandidat</span>
            </button>

            <!-- Tutup Modal Button -->
            <button 
              type="button"
              @click="emit('close')"
              class="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold rounded-xl cursor-pointer text-xs transition-colors"
            >
              Tutup
            </button>
          </div>
        </div>

      </template>

    </div>
  </div>
</template>
