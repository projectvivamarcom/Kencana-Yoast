<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { 
  Briefcase, 
  MapPin, 
  Calendar, 
  Clock, 
  ChevronRight, 
  ArrowRight, 
  Check, 
  X, 
  FileText, 
  ExternalLink,
  Mail,
  Building2,
  CheckCircle2,
  AlertCircle,
  Phone,
  MessageCircle,
  Share2
} from 'lucide-vue-next'
import { useCareerProfile } from '~/composables/useCareerProfile'
import type { JobApplication } from '~/composables/useCareerProfile'
import { useMemberAuth } from '~/composables/useMemberAuth'

definePageMeta({ layout: 'default' })

useSeoMeta({
  title: 'Riwayat Lamaran Saya — PT Kencana Maju Bersama',
  description: 'Pantau status dan tahapan proses seleksi lamaran kerja Anda di PT Kencana Maju Bersama.',
})

const { isLoggedIn, openAuthModal, initAuth } = useMemberAuth()
const { fetchApplications, fetchApplication } = useCareerProfile()

// ── State ──────────────────────────────────────────────────
const applications = ref<JobApplication[]>([])
const stats = ref<Record<string, number>>({})
const isLoading = ref(true)
const activeFilter = ref<string>('all')
const selectedApp = ref<JobApplication | null>(null)
const isDrawerOpen = ref(false)
const isDetailLoading = ref(false)

// ── Pipeline steps config ──────────────────────────────────
const pipelineSteps = ['pending', 'reviewed', 'interview', 'offering', 'accepted']

interface StatusConfig {
  label: string
  dotClass: string
  badgeClass: string
  accentBorder: string
}

const statusConfig: Record<string, StatusConfig> = {
  pending: {
    label: 'Menunggu Review',
    dotClass: 'bg-slate-400',
    badgeClass: 'bg-slate-50 text-slate-700 border-slate-200',
    accentBorder: 'border-l-slate-400',
  },
  reviewed: {
    label: 'Seleksi Berkas',
    dotClass: 'bg-blue-600',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    accentBorder: 'border-l-blue-500',
  },
  interview: {
    label: 'Wawancara (Interview)',
    dotClass: 'bg-purple-600',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
    accentBorder: 'border-l-purple-500',
  },
  offering: {
    label: 'Penawaran Kerja',
    dotClass: 'bg-indigo-600',
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    accentBorder: 'border-l-indigo-500',
  },
  accepted: {
    label: 'Diterima (Hired)',
    dotClass: 'bg-emerald-600',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    accentBorder: 'border-l-emerald-500',
  },
  rejected: {
    label: 'Tidak Lolos',
    dotClass: 'bg-rose-500',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
    accentBorder: 'border-l-rose-400',
  },
}

const stepLabels: Record<string, string> = {
  pending: 'Terkirim',
  reviewed: 'Seleksi Berkas',
  interview: 'Wawancara',
  offering: 'Penawaran',
  accepted: 'Diterima',
}

const pipelineIndex = (status: string) => {
  if (status === 'rejected') return -1
  return pipelineSteps.indexOf(status)
}

const getStepState = (step: string, appStatus: string) => {
  if (appStatus === 'rejected') {
    const rejectedAt = pipelineSteps.indexOf('interview')
    const stepIdx = pipelineSteps.indexOf(step)
    if (stepIdx < rejectedAt) return 'done'
    if (step === 'interview') return 'rejected'
    return 'pending'
  }
  const appIdx = pipelineIndex(appStatus)
  const stepIdx = pipelineSteps.indexOf(step)
  if (step === 'accepted' && appStatus === 'accepted') return 'accepted'
  if (stepIdx < appIdx) return 'done'
  if (stepIdx === appIdx) return 'active'
  return 'pending'
}

// ── Filter tabs definition ─────────────────────────────────
const filterTabs = computed(() => [
  { key: 'all', label: 'Semua', count: stats.value.total ?? 0 },
  { key: 'pending', label: 'Menunggu', count: stats.value.pending ?? 0 },
  { key: 'reviewed', label: 'Seleksi Berkas', count: stats.value.reviewed ?? 0 },
  { key: 'interview', label: 'Wawancara', count: stats.value.interview ?? 0 },
  { key: 'offering', label: 'Penawaran', count: stats.value.offering ?? 0 },
  { key: 'accepted', label: 'Diterima', count: stats.value.accepted ?? 0 },
  { key: 'rejected', label: 'Tidak Lolos', count: stats.value.rejected ?? 0 },
])

// ── Filtered applications ──────────────────────────────────
const filteredApps = computed(() => {
  if (activeFilter.value === 'all') return applications.value
  return applications.value.filter(a => a.status === activeFilter.value)
})

// ── Fetch ──────────────────────────────────────────────────
const loadApplications = async () => {
  isLoading.value = true
  try {
    const res = await fetchApplications()
    applications.value = res.data
    stats.value = res.stats || {}
  } catch {
    applications.value = []
  } finally {
    isLoading.value = false
  }
}

const openDrawer = async (app: JobApplication) => {
  selectedApp.value = app
  isDrawerOpen.value = true
  isDetailLoading.value = true
  try {
    const detail = await fetchApplication(app.id)
    selectedApp.value = detail
  } catch {
    // Keep initial data if error
  } finally {
    isDetailLoading.value = false
  }
}

const closeDrawer = () => {
  isDrawerOpen.value = false
  setTimeout(() => { selectedApp.value = null }, 300)
}

// ── Helpers ────────────────────────────────────────────────
const formatDate = (d?: string) => {
  if (!d) return '-'
  return new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

const formatDatetime = (d?: string) => {
  if (!d) return '-'
  return new Date(d).toLocaleString('id-ID', { 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit', 
    timeZoneName: 'short' 
  })
}

const formatJobType = (type?: string | null) => {
  if (!type) return ''
  switch (type.toLowerCase()) {
    case 'full_time':
    case 'full time':
      return 'Full Time'
    case 'part_time':
    case 'part time':
      return 'Part Time'
    case 'contract':
    case 'kontrak':
      return 'Kontrak'
    case 'internship':
    case 'magang':
      return 'Magang'
    case 'freelance':
      return 'Freelance'
    default:
      return type
  }
}

const formatStorageUrl = (path?: string | null) => {
  if (!path) return '#'
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  const clean = path.replace(/^\/?storage\/?/, '')
  return `http://127.0.0.1:8080/storage/${clean}`
}

// ── Activity Timeline Generator ────────────────────────────
const getTimeline = (app: JobApplication) => {
  const events = []
  events.push({ 
    label: 'Lamaran Berhasil Dikirim', 
    desc: `Anda melamar posisi "${app.job_title}". Data profil telah tersimpan di sistem rekrutmen KMB.`, 
    time: app.created_at,
    status: 'done'
  })
  if (['reviewed', 'interview', 'offering', 'accepted', 'rejected'].includes(app.status)) {
    events.unshift({ 
      label: 'Tahap Seleksi Berkas', 
      desc: 'Berkas dan kualifikasi Anda sedang ditinjau secara berkala oleh tim HRD KMB.', 
      time: app.updated_at,
      status: 'done'
    })
  }
  if (['interview', 'offering', 'accepted'].includes(app.status)) {
    events.unshift({ 
      label: 'Undangan Wawancara Dijadwalkan', 
      desc: app.interview_at ? `${formatDatetime(app.interview_at)} · ${app.interview_location || 'Kantor KMB'}` : 'Jadwal wawancara telah diagendakan. Periksa email Anda.', 
      time: app.updated_at,
      status: 'active'
    })
  }
  if (app.status === 'offering') {
    events.unshift({ 
      label: 'Penawaran Kerja (Offering Letter)', 
      desc: 'Penawaran kerja resmi telah dikirimkan ke email Anda. Mohon pelajari rincian kompensasi dan konfirmasi kesediaan Anda.', 
      time: app.updated_at,
      status: 'active'
    })
  }
  if (app.status === 'accepted') {
    events.unshift({ 
      label: 'Selamat! Lamaran Diterima', 
      desc: 'Anda resmi dinyatakan diterima bergabung bersama PT Kencana Maju Bersama.', 
      time: app.updated_at,
      status: 'accepted'
    })
  }
  if (app.status === 'rejected') {
    events.unshift({ 
      label: 'Proses Lamaran Selesai', 
      desc: app.rejection_reason || 'Terima kasih atas partisipasi Anda. Saat ini kualifikasi Anda belum sesuai dengan kebutuhan formasi yang dibuka.', 
      time: app.updated_at,
      status: 'rejected'
    })
  }
  return events
}

onMounted(async () => {
  initAuth()
  if (!isLoggedIn.value) {
    openAuthModal({
      title: 'Masuk untuk Melihat Riwayat Lamaran',
      onSuccess: async () => {
        await loadApplications()
      },
    })
    return
  }
  await loadApplications()
})

watch(isLoggedIn, async (val) => {
  if (val) {
    await loadApplications()
  }
})
</script>

<template>
  <div class="min-h-screen bg-slate-50/60 pb-16">

    <!-- ─── BREADCRUMB ─── -->
    <div class="bg-white border-b border-gray-200 mt-16">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-2 text-xs font-medium text-gray-500">
        <NuxtLink to="/karir" class="text-red-600 hover:text-red-700 transition-colors">Karir</NuxtLink>
        <span class="text-gray-300">/</span>
        <span class="text-gray-800">Riwayat Lamaran Saya</span>
      </div>
    </div>

    <div class="max-w-5xl mx-auto px-4 sm:px-6 pt-8 pb-12 space-y-6">

      <!-- ─── PAGE HEADER ─── -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Riwayat Lamaran Saya
          </h1>
          <p class="text-xs sm:text-sm text-gray-500 mt-1">
            Pantau status dan tahapan proses seleksi lamaran kerja Anda di PT Kencana Maju Bersama.
          </p>
        </div>

        <NuxtLink 
          to="/karir" 
          class="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 text-white text-xs sm:text-sm font-bold rounded-xl hover:bg-red-700 transition-all shadow-xs shrink-0 cursor-pointer"
        >
          <span>Cari Lowongan Kerja</span>
          <ArrowRight class="w-4 h-4" />
        </NuxtLink>
      </div>

      <!-- ─── STATS SUMMARY BAR (CLEAN & MINIMALIST) ─── -->
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div class="bg-white p-3.5 rounded-xl border border-gray-200 shadow-2xs">
          <span class="text-[11px] font-medium text-gray-400 block">Total Lamaran</span>
          <span class="text-xl sm:text-2xl font-black text-gray-900 mt-0.5 block">
            {{ stats.total ?? 0 }}
          </span>
        </div>

        <div class="bg-white p-3.5 rounded-xl border border-gray-200 shadow-2xs">
          <span class="text-[11px] font-medium text-gray-400 block">Menunggu Review</span>
          <span class="text-xl sm:text-2xl font-black text-slate-700 mt-0.5 block">
            {{ stats.pending ?? 0 }}
          </span>
        </div>

        <div class="bg-white p-3.5 rounded-xl border border-gray-200 shadow-2xs">
          <span class="text-[11px] font-medium text-gray-400 block">Seleksi Berkas</span>
          <span class="text-xl sm:text-2xl font-black text-blue-600 mt-0.5 block">
            {{ stats.reviewed ?? 0 }}
          </span>
        </div>

        <div class="bg-white p-3.5 rounded-xl border border-gray-200 shadow-2xs">
          <span class="text-[11px] font-medium text-gray-400 block">Wawancara</span>
          <span class="text-xl sm:text-2xl font-black text-purple-600 mt-0.5 block">
            {{ stats.interview ?? 0 }}
          </span>
        </div>

        <div class="bg-white p-3.5 rounded-xl border border-gray-200 shadow-2xs">
          <span class="text-[11px] font-medium text-gray-400 block">Diterima</span>
          <span class="text-xl sm:text-2xl font-black text-emerald-600 mt-0.5 block">
            {{ stats.accepted ?? 0 }}
          </span>
        </div>

        <div class="bg-white p-3.5 rounded-xl border border-gray-200 shadow-2xs">
          <span class="text-[11px] font-medium text-gray-400 block">Tidak Lolos</span>
          <span class="text-xl sm:text-2xl font-black text-rose-600 mt-0.5 block">
            {{ stats.rejected ?? 0 }}
          </span>
        </div>
      </div>

      <!-- ─── FILTER TABS (CLEAN SEGMENTED CONTROL, NO EMOJIS) ─── -->
      <div class="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1">
        <button
          v-for="f in filterTabs" 
          :key="f.key"
          type="button"
          @click="activeFilter = f.key"
          class="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5"
          :class="activeFilter === f.key 
            ? 'bg-gray-900 text-white shadow-xs' 
            : 'bg-white text-gray-600 hover:text-gray-900 hover:bg-gray-100 border border-gray-200'"
        >
          <span>{{ f.label }}</span>
          <span 
            class="px-1.5 py-0.2 rounded-full text-[10px] font-bold"
            :class="activeFilter === f.key ? 'bg-gray-800 text-gray-200' : 'bg-gray-100 text-gray-600'"
          >
            {{ f.count }}
          </span>
        </button>
      </div>

      <!-- ─── LOADING STATE ─── -->
      <div v-if="isLoading" class="bg-white rounded-2xl p-16 text-center border border-gray-200 shadow-2xs space-y-3">
        <div class="w-10 h-10 border-3 border-red-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <div class="space-y-0.5">
          <p class="text-sm font-bold text-gray-800">Memuat Riwayat Lamaran...</p>
          <p class="text-xs text-gray-400">Sinkronisasi status rekrutmen terkini</p>
        </div>
      </div>

      <!-- ─── EMPTY STATE ─── -->
      <div v-else-if="!filteredApps.length" class="bg-white rounded-2xl p-12 sm:p-16 text-center border border-gray-200 shadow-2xs space-y-4">
        <div class="w-14 h-14 rounded-2xl bg-gray-100 text-gray-400 flex items-center justify-center mx-auto">
          <Briefcase class="w-7 h-7" />
        </div>
        <div class="space-y-1">
          <h3 class="text-base font-bold text-gray-900">
            {{ activeFilter === 'all' ? 'Belum Ada Lamaran yang Dikirimkan' : 'Tidak Ada Lamaran di Kategori Ini' }}
          </h3>
          <p class="text-xs text-gray-500 max-w-md mx-auto">
            {{ activeFilter === 'all' ? 'Anda belum pernah mengirim lamaran pekerjaan. Lengkapi profil karir dan temukan posisi yang cocok untuk Anda di PT Kencana Maju Bersama.' : 'Silakan pilih kategori filter status lainnya di atas.' }}
          </p>
        </div>
        <div class="flex items-center justify-center gap-3 pt-2">
          <NuxtLink 
            to="/profil-karir" 
            class="px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-xl text-xs font-bold transition-colors"
          >
            Lengkapi Profil Karir
          </NuxtLink>
          <NuxtLink 
            to="/karir" 
            class="px-4 py-2 bg-red-600 text-white hover:bg-red-700 rounded-xl text-xs font-bold transition-colors shadow-xs"
          >
            Lihat Lowongan Terbuka
          </NuxtLink>
        </div>
      </div>

      <!-- ─── APPLICATION CARDS LIST ─── -->
      <div v-else class="space-y-4">
        <div
          v-for="app in filteredApps" 
          :key="app.id"
          @click="openDrawer(app)"
          class="bg-white rounded-2xl border border-gray-200/90 shadow-2xs hover:shadow-md hover:border-gray-300 transition-all duration-200 cursor-pointer overflow-hidden"
        >
          <div class="p-5 sm:p-6 space-y-4">
            
            <!-- Card Header: Title, Status Badge, & Details Link -->
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
              <div class="space-y-1.5">
                <div class="flex flex-wrap items-center gap-2.5">
                  <h3 class="text-base sm:text-lg font-bold text-gray-900 group-hover:text-red-600 transition-colors">
                    {{ app.job_title }}
                  </h3>

                  <!-- Clean Status Badge with Small Dot -->
                  <span 
                    class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border"
                    :class="statusConfig[app.status]?.badgeClass"
                  >
                    <span class="w-1.5 h-1.5 rounded-full" :class="statusConfig[app.status]?.dotClass"></span>
                    <span>{{ statusConfig[app.status]?.label }}</span>
                  </span>
                </div>

                <!-- Job Meta Info (Department, Location, Type) -->
                <div class="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                  <span v-if="app.job_posting?.department" class="font-medium text-gray-700">
                    {{ app.job_posting.department }}
                  </span>
                  <span v-if="app.job_posting?.department && (app.job_posting?.location || app.job_posting?.type)" class="text-gray-300">&bull;</span>
                  
                  <span v-if="app.job_posting?.location" class="font-normal text-gray-600">
                    {{ app.job_posting.location }}
                  </span>
                  <span v-if="app.job_posting?.location && app.job_posting?.type" class="text-gray-300">&bull;</span>
                  
                  <span v-if="app.job_posting?.type" class="font-medium text-gray-700 bg-gray-100 px-2 py-0.2 rounded text-[11px]">
                    {{ formatJobType(app.job_posting.type) }}
                  </span>

                  <span class="text-gray-300">&bull;</span>
                  <span class="text-gray-400 text-[11px]">
                    Dilamar pada {{ formatDate(app.created_at) }}
                  </span>
                </div>
              </div>

              <!-- View Details Action -->
              <div class="flex items-center space-x-1 text-xs font-bold text-red-600 hover:text-red-700 shrink-0">
                <span>Lihat Detail</span>
                <ChevronRight class="w-4 h-4" />
              </div>
            </div>

            <!-- Pipeline Tracker (Clean, Modern Progress Track) -->
            <div class="bg-gray-50/80 rounded-xl p-4 sm:p-5 border border-gray-100">
              <div class="relative flex items-center justify-between">
                
                <!-- Track Line -->
                <div class="absolute left-6 right-6 top-3.5 h-0.5 bg-gray-200 -z-0">
                  <div 
                    class="h-full bg-emerald-500 transition-all duration-300"
                    :style="{ width: app.status === 'rejected' ? '30%' : (pipelineIndex(app.status) <= 0 ? '0%' : `${(pipelineIndex(app.status) / (pipelineSteps.length - 1)) * 100}%`) }"
                  ></div>
                </div>

                <!-- Steps -->
                <template v-for="(step, idx) in pipelineSteps" :key="step">
                  <div class="flex flex-col items-center flex-1 z-10">
                    
                    <!-- Step Dot -->
                    <div 
                      class="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-2xs"
                      :class="[
                        getStepState(step, app.status) === 'done' || getStepState(step, app.status) === 'accepted' ? 'bg-emerald-600 text-white' :
                        getStepState(step, app.status) === 'active' ? 'bg-red-600 text-white ring-4 ring-red-100' :
                        getStepState(step, app.status) === 'rejected' ? 'bg-rose-500 text-white' :
                        'bg-white text-gray-400 border-2 border-gray-300'
                      ]"
                    >
                      <Check v-if="getStepState(step, app.status) === 'done' || getStepState(step, app.status) === 'accepted'" class="w-3.5 h-3.5" />
                      <X v-else-if="getStepState(step, app.status) === 'rejected'" class="w-3.5 h-3.5" />
                      <span v-else class="text-[11px]">{{ idx + 1 }}</span>
                    </div>

                    <!-- Step Label -->
                    <div 
                      class="text-center mt-2 text-[11px] leading-tight px-1 transition-colors"
                      :class="[
                        getStepState(step, app.status) === 'done' ? 'text-gray-900 font-semibold' :
                        getStepState(step, app.status) === 'active' ? 'text-red-600 font-bold' :
                        getStepState(step, app.status) === 'accepted' ? 'text-emerald-700 font-bold' :
                        getStepState(step, app.status) === 'rejected' ? 'text-rose-600 font-bold' :
                        'text-gray-400 font-medium'
                      ]"
                    >
                      {{ stepLabels[step] }}
                    </div>

                  </div>
                </template>
              </div>
            </div>

            <!-- Contextual Banner: Interview Info -->
            <div 
              v-if="app.status === 'interview' && app.interview_at" 
              class="bg-purple-50/70 border border-purple-200 rounded-xl p-3.5 sm:p-4 text-xs space-y-2"
            >
              <div class="flex items-center gap-1.5 font-bold text-purple-900 text-xs uppercase tracking-wider">
                <Calendar class="w-4 h-4 text-purple-600" />
                <span>Jadwal Wawancara Kerja Telah Ditetapkan</span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-purple-950 font-medium pt-1">
                <div>
                  <span class="text-purple-600 text-[11px] block">Waktu Pelaksanaan:</span>
                  <span class="font-bold">{{ formatDatetime(app.interview_at) }}</span>
                </div>
                <div>
                  <span class="text-purple-600 text-[11px] block">Lokasi / Tautan Pertemuan:</span>
                  <span class="font-bold">{{ app.interview_location || 'Kantor Cabang KMB' }}</span>
                </div>
              </div>
            </div>

            <!-- Contextual Banner: Accepted -->
            <div 
              v-else-if="app.status === 'accepted'" 
              class="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 sm:p-4 flex items-start gap-3 text-xs"
            >
              <CheckCircle2 class="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div class="space-y-0.5">
                <span class="font-bold text-emerald-900 text-sm block">Selamat! Lamaran Anda Resmi Diterima</span>
                <p class="text-emerald-700 leading-relaxed">
                  Tim HR KMB telah mengirimkan rincian onboarding dan penawaran kerja ke email Anda. Silakan periksa inbox atau folder spam email Anda.
                </p>
              </div>
            </div>

            <!-- Contextual Banner: Rejected -->
            <div 
              v-else-if="app.status === 'rejected'" 
              class="bg-rose-50/80 border border-rose-200 rounded-xl p-3.5 sm:p-4 flex items-start gap-3 text-xs"
            >
              <AlertCircle class="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div class="space-y-0.5">
                <span class="font-bold text-rose-900 text-xs block">Tahapan Seleksi Belum Berhasil</span>
                <p class="text-rose-700 leading-relaxed">
                  {{ app.rejection_reason || 'Terima kasih telah berpartisipasi dalam proses seleksi KMB. Profil Anda tetap tersimpan dalam sistem kami untuk peluang karir di masa mendatang.' }}
                </p>
              </div>
            </div>

          </div>
        </div>
      </div>

    </div>

    <!-- ═════════════════════════════════════════════════════════════ -->
    <!-- DETAIL DRAWER (SLIDE OVER FROM RIGHT, CLEAN & PROFESSIONAL)  -->
    <!-- ═════════════════════════════════════════════════════════════ -->
    <Transition name="drawer-overlay">
      <div 
        v-if="isDrawerOpen" 
        class="fixed inset-0 bg-black/50 z-40 backdrop-blur-xs transition-opacity" 
        @click="closeDrawer" 
      />
    </Transition>

    <Transition name="drawer-slide">
      <div 
        v-if="isDrawerOpen" 
        class="fixed right-0 top-0 bottom-0 w-full max-w-lg bg-white z-50 shadow-2xl flex flex-col overflow-hidden"
      >

        <!-- Drawer Header -->
        <div class="px-6 py-5 border-b border-gray-200 bg-gray-50/80 flex items-start justify-between gap-3 shrink-0">
          <div class="space-y-1">
            <h3 class="text-base font-bold text-gray-900 leading-snug">
              {{ selectedApp?.job_title }}
            </h3>
            <p class="text-xs text-gray-500">
              {{ selectedApp?.job_posting?.department || 'Kencana Maju Bersama' }} &bull; {{ selectedApp?.job_posting?.location || 'Indonesia' }}
            </p>
          </div>
          <button 
            type="button"
            @click="closeDrawer" 
            class="text-gray-400 hover:text-gray-700 p-1 rounded-lg hover:bg-gray-200/60 transition-colors cursor-pointer"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Drawer Body -->
        <div class="flex-1 overflow-y-auto p-6 space-y-6 text-xs">

          <!-- Loading state in drawer -->
          <div v-if="isDetailLoading" class="py-20 text-center space-y-3">
            <div class="w-8 h-8 border-3 border-red-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p class="text-xs text-gray-400 font-medium">Memuat detail lamaran...</p>
          </div>

          <template v-else-if="selectedApp">

            <!-- Status Section -->
            <div class="space-y-2">
              <span class="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                Status Lamaran Saat Ini
              </span>
              <div class="flex items-center gap-2">
                <span 
                  class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border"
                  :class="statusConfig[selectedApp.status]?.badgeClass"
                >
                  <span class="w-2 h-2 rounded-full" :class="statusConfig[selectedApp.status]?.dotClass"></span>
                  <span>{{ statusConfig[selectedApp.status]?.label }}</span>
                </span>
                <span class="text-gray-400 text-[11px]">
                  Terakhir diperbarui: {{ formatDate(selectedApp.updated_at) }}
                </span>
              </div>
            </div>

            <!-- Interview Details if active -->
            <div 
              v-if="selectedApp.status === 'interview' && selectedApp.interview_at"
              class="p-4 bg-purple-50/70 border border-purple-200 rounded-xl space-y-3"
            >
              <div class="flex items-center gap-1.5 font-bold text-purple-900 text-xs uppercase tracking-wider">
                <Calendar class="w-4 h-4 text-purple-600" />
                <span>Informasi Jadwal Wawancara</span>
              </div>
              <div class="grid grid-cols-2 gap-2 text-xs">
                <div class="bg-white p-2.5 rounded-lg border border-purple-100">
                  <span class="text-[10px] text-gray-400 block font-medium">Tanggal &amp; Waktu</span>
                  <span class="font-bold text-gray-900 mt-0.5 block">{{ formatDatetime(selectedApp.interview_at) }}</span>
                </div>
                <div class="bg-white p-2.5 rounded-lg border border-purple-100">
                  <span class="text-[10px] text-gray-400 block font-medium">Tipe Wawancara</span>
                  <span class="font-bold text-gray-900 mt-0.5 block capitalize">{{ selectedApp.interview_type || 'Tatap Muka (Offline)' }}</span>
                </div>
                <div class="bg-white p-2.5 rounded-lg border border-purple-100 col-span-2">
                  <span class="text-[10px] text-gray-400 block font-medium">Lokasi / Link Pertemuan</span>
                  <span class="font-bold text-gray-900 mt-0.5 block">{{ selectedApp.interview_location || 'Kantor Cabang KMB' }}</span>
                </div>
              </div>
            </div>

            <!-- Summary Table of Application -->
            <div class="space-y-3 border-t border-gray-100 pt-5">
              <span class="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                Rincian Informasi Lamaran
              </span>
              <div class="bg-gray-50/80 rounded-xl p-4 border border-gray-200 space-y-2.5">
                <div class="flex justify-between items-center text-xs">
                  <span class="text-gray-500">Posisi</span>
                  <span class="font-bold text-gray-900">{{ selectedApp.job_title }}</span>
                </div>
                <div v-if="selectedApp.job_posting?.department" class="flex justify-between items-center text-xs">
                  <span class="text-gray-500">Departemen</span>
                  <span class="font-medium text-gray-900">{{ selectedApp.job_posting.department }}</span>
                </div>
                <div v-if="selectedApp.job_posting?.location" class="flex justify-between items-center text-xs">
                  <span class="text-gray-500">Lokasi Penempatan</span>
                  <span class="font-medium text-gray-900">{{ selectedApp.job_posting.location }}</span>
                </div>
                <div v-if="selectedApp.job_posting?.type" class="flex justify-between items-center text-xs">
                  <span class="text-gray-500">Tipe Kontrak</span>
                  <span class="font-medium text-gray-900">{{ formatJobType(selectedApp.job_posting.type) }}</span>
                </div>
                <div class="flex justify-between items-center text-xs">
                  <span class="text-gray-500">Tanggal Kirim</span>
                  <span class="font-medium text-gray-900">{{ formatDate(selectedApp.created_at) }}</span>
                </div>
                <div v-if="selectedApp.cv_path" class="flex justify-between items-center text-xs pt-1 border-t border-gray-200">
                  <span class="text-gray-500">Berkas CV Pelamar</span>
                  <a 
                    :href="formatStorageUrl(selectedApp.cv_path)" 
                    target="_blank"
                    class="font-bold text-red-600 hover:text-red-700 flex items-center gap-1 cursor-pointer"
                  >
                    <span>{{ selectedApp.cv_filename || 'Lihat Berkas CV' }}</span>
                    <ExternalLink class="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>

            <!-- Activity Log / Timeline -->
            <div class="space-y-3 border-t border-gray-100 pt-5">
              <span class="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">
                Riwayat Aktivitas &amp; Log Proses
              </span>
              
              <div class="space-y-4 relative pl-5 border-l-2 border-gray-200">
                <div 
                  v-for="(ev, idx) in getTimeline(selectedApp)" 
                  :key="idx"
                  class="relative"
                >
                  <!-- Timeline Dot -->
                  <div 
                    class="absolute -left-[27px] top-0.5 w-3.5 h-3.5 rounded-full bg-white border-2"
                    :class="[
                      ev.status === 'done' ? 'border-emerald-600 bg-emerald-600' :
                      ev.status === 'active' ? 'border-red-600 bg-red-600' :
                      ev.status === 'accepted' ? 'border-emerald-600 bg-emerald-600' :
                      ev.status === 'rejected' ? 'border-rose-500 bg-rose-500' :
                      'border-gray-300 bg-white'
                    ]"
                  ></div>

                  <div class="space-y-0.5">
                    <h5 class="font-bold text-gray-900 text-xs">{{ ev.label }}</h5>
                    <p class="text-gray-600 text-xs leading-relaxed">{{ ev.desc }}</p>
                    <span class="text-[10px] text-gray-400 block pt-0.5">{{ formatDatetime(ev.time) }}</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Contact HR Actions -->
            <div class="border-t border-gray-100 pt-5 space-y-2">
              <a 
                href="https://wa.me/6289507540555" 
                target="_blank"
                class="w-full py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-colors text-xs"
              >
                <MessageCircle class="w-4 h-4 text-emerald-600" />
                <span>Konsultasikan via WhatsApp HRD</span>
              </a>

              <a 
                href="mailto:recruitment@kencana.id"
                class="w-full py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 rounded-xl font-bold flex items-center justify-center gap-1.5 transition-colors text-xs"
              >
                <Mail class="w-4 h-4 text-gray-500" />
                <span>Kirim Pertanyaan via Email</span>
              </a>
            </div>

          </template>

        </div>

      </div>
    </Transition>

  </div>
</template>

<style scoped>
.drawer-overlay-enter-active, .drawer-overlay-leave-active { transition: opacity 0.25s ease; }
.drawer-overlay-enter-from, .drawer-overlay-leave-to { opacity: 0; }

.drawer-slide-enter-active, .drawer-slide-leave-active { transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1); }
.drawer-slide-enter-from, .drawer-slide-leave-to { transform: translateX(100%); }
</style>
