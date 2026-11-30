<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Plus, Search, Mail, MailOpen, CheckCheck, Volume2, VolumeX } from 'lucide-vue-next'
import { useCareers } from './composables/useCareers'
import { careerService } from './services/career.service'
import AdminNotice from '../../components/common/AdminNotice.vue'
import ConfirmDeleteModal from '../../components/common/ConfirmDeleteModal.vue'

import RecruitmentAnalytics from './components/RecruitmentAnalytics.vue'
import CareerTable from './components/CareerTable.vue'
import ApplicantTable from './components/ApplicantTable.vue'
import JobFormModal from './components/JobFormModal.vue'
import CloseJobModal from './components/CloseJobModal.vue'
import ExtendDeadlineModal from './components/ExtendDeadlineModal.vue'
import CandidateModal from './components/CandidateModal.vue'
import SendEmailModal from './components/SendEmailModal.vue'
import RequestSocmedModal from './components/RequestSocmedModal.vue'
import type { JobPosting } from './types/career.types'

const {
  activeTab,
  jobs,
  isJobsLoading,
  jobStats,
  jobFilters,
  applications,
  isAppsLoading,
  appStats,
  selectedAppIds,
  appFilters,
  noticeMessage,

  // Modals
  isJobModalOpen,
  jobToEdit,
  isCloseJobModalOpen,
  jobToClose,
  isExtendModalOpen,
  jobToExtend,
  isDeleteModalOpen,
  jobToDelete,
  isDeleteApplicantModalOpen,
  applicantToDelete,
  isBulkDeleteAppModalOpen,
  isCandidateModalOpen,
  selectedCandidateId,
  isEmailModalOpen,
  candidateForEmail,

  // Actions
  fetchJobs,
  fetchApplications,
  openNewJobModal,
  openEditJobModal,
  openCloseJobModal,
  openExtendModal,
  requestDeleteJob,
  confirmDeleteJob,
  requestDeleteApplicant,
  confirmDeleteApplicant,
  requestBulkDeleteApplicants,
  confirmBulkDeleteApplicants,
  onJobSaved,
  onJobClosed,
  onJobExtended,
  viewCandidate,
  openEmailModal,
  handleBulkStatusChange,
  handleSingleStatusChange,
  onStatusChanged,
  onEmailSent,
} = useCareers()

const candidateModalRef = ref<any>(null)

// ─── REQUEST KONTEN SOSMED (HR -> MEDSOS) ────────────────────
const isRequestSocmedOpen = ref(false)
const jobForSocmed = ref<JobPosting | null>(null)

function openRequestSocmed(job: JobPosting) {
  jobForSocmed.value = job
  isRequestSocmedOpen.value = true
}

function handleSocmedSuccess(msg: string) {
  noticeMessage.value = msg
  setTimeout(() => {
    if (noticeMessage.value === msg) {
      noticeMessage.value = null
    }
  }, 6000)
}

// ─── EMAIL NOTIFICATION CHIME & REALTIME DETECTION ──────────
const isSoundEnabled = ref(true)
const isInboxOpen = ref(false)
const previousPendingCount = ref<number | null>(null)
let autoPollTimer: any = null

const pendingApplications = computed(() => {
  return applications.value.filter(a => a.status === 'pending').slice(0, 6)
})

function handleGlobalClick(e: MouseEvent) {
  const target = e.target as HTMLElement
  if (!target.closest('[data-dropdown="career-inbox"]')) {
    isInboxOpen.value = false
  }
}

function playIncomingEmailChime() {
  if (!isSoundEnabled.value) return
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const now = ctx.currentTime
    
    // Note 1: 587.33 Hz (D5)
    const osc1 = ctx.createOscillator()
    const gain1 = ctx.createGain()
    osc1.type = 'sine'
    osc1.frequency.setValueAtTime(587.33, now)
    gain1.gain.setValueAtTime(0, now)
    gain1.gain.linearRampToValueAtTime(0.12, now + 0.05)
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35)
    osc1.connect(gain1)
    gain1.connect(ctx.destination)
    osc1.start(now)
    osc1.stop(now + 0.35)

    // Note 2: 880 Hz (A5)
    const osc2 = ctx.createOscillator()
    const gain2 = ctx.createGain()
    osc2.type = 'sine'
    osc2.frequency.setValueAtTime(880, now + 0.15)
    gain2.gain.setValueAtTime(0, now + 0.15)
    gain2.gain.linearRampToValueAtTime(0.15, now + 0.20)
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.60)
    osc2.connect(gain2)
    gain2.connect(ctx.destination)
    osc2.start(now + 0.15)
    osc2.stop(now + 0.60)
  } catch (e) {
    // Ignore audio policy error if browser restricts autoplay before user gesture
  }
}

watch(() => appStats.value.pending, (newVal) => {
  const current = Number(newVal || 0)
  if (previousPendingCount.value !== null && current > previousPendingCount.value) {
    playIncomingEmailChime()
    noticeMessage.value = `✉️ Berkas pelamar baru masuk! Terdapat ${current} lamaran menunggu aksi.`
  }
  previousPendingCount.value = current
}, { immediate: true })

async function markAllPendingReviewed() {
  const pendingApps = applications.value.filter(a => a.status === 'pending')
  if (pendingApps.length === 0) {
    alert('Tidak ada pelamar dengan status pending.')
    return
  }
  if (!confirm(`Tandai ${pendingApps.length} pelamar baru ini sebagai sudah ditinjau (reviewed)?`)) return
  try {
    const ids = pendingApps.map(a => a.id)
    await careerService.bulkUpdateStatus(ids, 'reviewed')
    noticeMessage.value = `Berhasil menandai ${pendingApps.length} pelamar sebagai telah ditinjau.`
    await fetchApplications()
    await fetchJobs()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menandai pelamar.')
  }
}

function handleEmailSent() {
  onEmailSent()
  candidateModalRef.value?.reloadEmailLogs?.()
}

// Extract distinct departments for job filters
const availableDepartments = computed(() => {
  const depts = new Set<string>()
  jobs.value.forEach(j => {
    if (j.department && j.department.trim()) {
      depts.add(j.department.trim())
    }
  })
  return Array.from(depts).sort()
})


const route = useRoute()
const router = useRouter()

function handleOpenNewJob() {
  activeTab.value = 'jobs'
  openNewJobModal()
}

function handleCloseJobModal() {
  isJobModalOpen.value = false
  if (route.query.jobId || route.query.action) {
    router.replace({ query: { ...route.query, jobId: undefined, action: undefined } })
  }
}

function handleCloseCandidateModal() {
  isCandidateModalOpen.value = false
  if (route.query.applicantId) {
    router.replace({ query: { ...route.query, applicantId: undefined } })
  }
}

function switchTab(tab: 'overview' | 'jobs' | 'applicants') {
  activeTab.value = tab
  router.replace({ query: { ...route.query, tab } })
}

function setAppStatusFilter(status: string) {
  appFilters.value.status = status
  router.replace({ query: { ...route.query, status: status === 'all' ? undefined : status } })
  fetchApplications()
}

function handleAnalyticsFilterStatus(status: string) {
  activeTab.value = 'applicants'
  setAppStatusFilter(status)
}

function handleViewJobApplicants(job: any) {
  activeTab.value = 'applicants'
  appFilters.value.job_posting_id = job.id
  appFilters.value.status = 'all'
  router.replace({ query: { ...route.query, tab: 'applicants', job_posting_id: job.id, status: undefined } })
  fetchApplications()
}

function processRouteParams() {
  const query = route.query

  // 1. Tab Navigation
  if (query.tab === 'applicants' || query.tab === 'candidates') {
    if (activeTab.value !== 'applicants') activeTab.value = 'applicants'
  } else if (query.tab === 'jobs' || query.tab === 'vacancies') {
    if (activeTab.value !== 'jobs') activeTab.value = 'jobs'
  } else if (query.tab === 'overview' || query.tab === 'analytics') {
    if (activeTab.value !== 'overview') activeTab.value = 'overview'
  }

  // 2. Action: Create New Job
  if (query.action === 'new' || query.action === 'create') {
    handleOpenNewJob()
    router.replace({ query: { ...route.query, action: undefined } })
  }

  // 3. Filter: Job Posting ID
  if (query.job_posting_id) {
    appFilters.value.job_posting_id = query.job_posting_id as string
  }

  // 4. Filter: Status Pelamar
  if (query.status && typeof query.status === 'string') {
    if (appFilters.value.status !== query.status) {
      appFilters.value.status = query.status
      fetchApplications(true)
    }
  }

  // 5. Deep-link: Open Candidate Modal
  if (query.applicantId) {
    activeTab.value = 'applicants'
    const appId = Number(query.applicantId)
    if (!isNaN(appId) && appId > 0) {
      viewCandidate(appId)
    }
  }

  // 6. Deep-link: Open Job Edit Modal
  if (query.jobId) {
    activeTab.value = 'jobs'
    const jId = Number(query.jobId)
    if (!isNaN(jId) && jId > 0) {
      const targetJob = jobs.value.find(j => j.id === jId)
      if (targetJob) {
        openEditJobModal(targetJob)
      }
    }
  }
}

onMounted(() => {
  processRouteParams()
  window.addEventListener('kencana:open-create-career', handleOpenNewJob)
  window.addEventListener('click', handleGlobalClick)
  autoPollTimer = setInterval(() => {
    fetchApplications(true)
  }, 30000)
})

onUnmounted(() => {
  window.removeEventListener('kencana:open-create-career', handleOpenNewJob)
  window.removeEventListener('click', handleGlobalClick)
  if (autoPollTimer) clearInterval(autoPollTimer)
})

watch(() => route.query, () => {
  processRouteParams()
}, { deep: true })

// If jobs were not loaded yet when query.jobId was present, open modal once jobs arrive
watch(jobs, (newJobs) => {
  if (route.query.jobId && !isJobModalOpen.value) {
    const jId = Number(route.query.jobId)
    const targetJob = newJobs.find(j => j.id === jId)
    if (targetJob) {
      openEditJobModal(targetJob)
    }
  }
})
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto pb-10">
    
    <!-- ─── MODERN ATS HEADER ─── -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
      <div>
        <div class="flex items-center gap-2.5">
          <h1 class="text-xl font-semibold text-slate-900 dark:text-white tracking-tight">Karir &amp; Rekrutmen</h1>
        </div>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Kelola lowongan aktif, pantau proses seleksi pelamar, dan tinjau performa rekrutmen Kencana.
        </p>
      </div>

      <div class="flex items-center space-x-2.5">
        <!-- EMAIL NOTIFICATION BUTTON / LOGO DI ATAS KANAN -->
        <div class="relative" data-dropdown="career-inbox">
          <button 
            type="button"
            @click="isInboxOpen = !isInboxOpen"
            class="relative px-3 py-2 rounded-lg border transition-all cursor-pointer flex items-center space-x-2 text-xs font-semibold shadow-2xs"
            :class="(appStats.pending || 0) > 0 
              ? 'bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/40 text-amber-900 dark:text-amber-200 border-amber-300 dark:border-amber-700/60' 
              : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'"
            title="Kotak Masuk Pelamar"
          >
            <div class="relative flex items-center">
              <Mail class="w-4 h-4" :class="(appStats.pending || 0) > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-500'" />
              <span 
                v-if="(appStats.pending || 0) > 0"
                class="absolute -top-2 -right-2.5 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-semibold bg-red-600 text-white flex items-center justify-center animate-pulse shadow-xs"
              >
                {{ appStats.pending }}
              </span>
            </div>
            <span class="hidden sm:inline">Kotak Masuk</span>
          </button>

          <!-- Dropdown Popover Kotak Masuk -->
          <div 
            v-if="isInboxOpen"
            class="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xl z-50 p-3.5 space-y-3 animate-in fade-in zoom-in-95 duration-150"
          >
            <div class="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
              <div class="flex items-center space-x-2">
                <div class="w-7 h-7 rounded-lg bg-amber-50 dark:bg-amber-950/60 flex items-center justify-center text-amber-600 dark:text-amber-400">
                  <Mail class="w-3.5 h-3.5" />
                </div>
                <div>
                  <h4 class="font-semibold text-xs text-slate-900 dark:text-white">Kotak Masuk Pelamar</h4>
                  <span class="text-[10px] text-slate-400">Pelamar baru menunggu aksi HR</span>
                </div>
              </div>
              <div class="flex items-center space-x-1.5">
                <span 
                  v-if="(appStats.pending || 0) > 0"
                  class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60"
                >
                  {{ appStats.pending }} baru
                </span>
                <button
                  type="button"
                  @click="isSoundEnabled = !isSoundEnabled; if (isSoundEnabled) playIncomingEmailChime()"
                  class="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                  :title="isSoundEnabled ? 'Bunyi notifikasi aktif (klik untuk senyap)' : 'Bunyi notifikasi senyap (klik untuk aktifkan)'"
                >
                  <Volume2 v-if="isSoundEnabled" class="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <VolumeX v-else class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <!-- List pelamar pending -->
            <div v-if="(appStats.pending || 0) > 0" class="space-y-1.5 max-h-60 overflow-y-auto">
              <div 
                v-for="pApp in pendingApplications" 
                :key="pApp.id"
                class="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/60 transition-colors flex items-center justify-between gap-2"
              >
                <div 
                  class="min-w-0 cursor-pointer flex-1"
                  @click="isInboxOpen = false; viewCandidate(pApp.id)"
                >
                  <div class="font-semibold text-xs text-slate-900 dark:text-white truncate">
                    {{ (pApp as any).career_profile?.personal_data?.full_name || pApp.full_name }}
                  </div>
                  <div class="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {{ pApp.job_title }}
                  </div>
                  <div class="text-[10px] text-slate-400 font-mono mt-0.5">
                    {{ new Date(pApp.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }) }}
                  </div>
                </div>

                <button 
                  type="button"
                  @click.stop="handleSingleStatusChange(pApp.id, 'reviewed')"
                  class="px-2 py-1 text-[10px] font-semibold rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:hover:bg-blue-900/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60 shrink-0 cursor-pointer"
                  title="Tandai Ditinjau"
                >
                  Tinjau
                </button>
              </div>
            </div>

            <div v-else class="text-center py-6 text-slate-400 text-xs">
              <CheckCheck class="w-6 h-6 mx-auto mb-1 text-emerald-500 opacity-80" />
              <p class="font-semibold text-slate-700 dark:text-slate-300">Semua lamaran sudah diberi aksi</p>
              <p class="text-[11px] text-slate-400 mt-0.5">Tidak ada berkas yang menunggu tindakan.</p>
            </div>

            <!-- Actions Footer -->
            <div v-if="(appStats.pending || 0) > 0" class="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              <button
                type="button"
                @click="isInboxOpen = false; switchTab('applicants'); setAppStatusFilter('pending')"
                class="text-xs font-semibold text-red-600 hover:text-red-700 cursor-pointer"
              >
                Lihat di Tabel Pelamar &rarr;
              </button>
              <button
                type="button"
                @click="markAllPendingReviewed(); isInboxOpen = false"
                class="text-[11px] text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer font-medium dark:text-slate-400"
              >
                Tandai Semua Ditinjau
              </button>
            </div>
          </div>
        </div>

        <button 
          type="button"
          @click="openNewJobModal"
          class="px-3.5 py-2 bg-[#C8102E] hover:bg-[#A80D26] text-white font-medium rounded-md text-xs inline-flex items-center space-x-1.5 transition-colors cursor-pointer"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>Buat Lowongan Baru</span>
        </button>
      </div>
    </div>

    <!-- ─── NOTICE ALERT ─── -->
    <AdminNotice 
      :message="noticeMessage" 
      type="success" 
      @dismiss="noticeMessage = null" 
    />

    <!-- ─── INDUSTRIAL RECRUITMENT KPI BAR ─── -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-3.5">
      <!-- 1. Lowongan Aktif -->
      <div 
        @click="switchTab('jobs')"
        class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer"
      >
        <span class="text-[11px] font-medium text-slate-400 block mb-1">Lowongan Aktif</span>
        <div class="flex items-baseline gap-1.5">
          <span class="text-2xl font-semibold font-mono text-slate-900 dark:text-white">{{ jobStats.open ?? jobs.filter(j => j.status === 'open').length }}</span>
          <span class="text-xs text-slate-400 font-mono">/ {{ jobStats.total ?? jobs.length }} total</span>
        </div>
        <span class="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block">Posisi sedang menerima pelamar</span>
      </div>

      <!-- 2. Total Pelamar -->
      <div 
        @click="switchTab('applicants'); setAppStatusFilter('all')"
        class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer"
      >
        <span class="text-[11px] font-medium text-slate-400 block mb-1">Total Pelamar</span>
        <div class="flex items-baseline gap-1.5">
          <span class="text-2xl font-semibold font-mono text-slate-900 dark:text-white">{{ appStats.total ?? applications.length }}</span>
          <span class="text-xs text-emerald-600 font-mono font-medium">({{ appStats.members ?? 0 }} member)</span>
        </div>
        <span class="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block">Seluruh berkas yang terdaftar</span>
      </div>

      <!-- 3. Sedang Diproses -->
      <div 
        @click="switchTab('applicants'); setAppStatusFilter('in_process')"
        class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer"
      >
        <span class="text-[11px] font-medium text-slate-400 block mb-1">Kandidat Diproses</span>
        <div class="flex items-baseline gap-1.5">
          <span class="text-2xl font-semibold font-mono text-slate-900 dark:text-white">
            {{ (appStats.in_process ?? ((appStats.pending || 0) + (appStats.reviewed || 0) + (appStats.interview || 0) + (appStats.offering || 0))) }}
          </span>
          <span class="text-xs text-slate-400 font-mono">aktif</span>
        </div>
        <span class="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block">Review, wawancara, &amp; offering</span>
      </div>

      <!-- 4. Diterima (Hired) -->
      <div 
        @click="switchTab('applicants'); setAppStatusFilter('accepted')"
        class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all cursor-pointer"
      >
        <span class="text-[11px] font-medium text-slate-400 block mb-1">Diterima (Hired)</span>
        <div class="flex items-baseline gap-1.5">
          <span class="text-2xl font-semibold font-mono text-emerald-700 dark:text-emerald-300">{{ appStats.accepted ?? 0 }}</span>
          <span class="text-xs text-slate-400 font-mono">kandidat</span>
        </div>
        <span class="text-[11px] text-slate-500 dark:text-slate-400 mt-1 block">Resmi bergabung di tim KMB</span>
      </div>
    </div>

    <!-- ─── RECRUITMENT NAVIGATION TABS ─── -->
    <div class="flex items-center space-x-1 border-b border-slate-200 dark:border-slate-800">
      <!-- Tab 1: Overview & Analytics -->
      <button 
        type="button"
        @click="switchTab('overview')"
        class="pb-3 px-4 text-xs font-semibold border-b-2 transition-all cursor-pointer flex items-center space-x-2"
        :class="activeTab === 'overview' ? 'border-red-600 dark:border-red-500 text-red-600 dark:text-red-400' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
      >
        <span>Ringkasan &amp; Analisis</span>
      </button>

      <!-- Tab 2: Lowongan Kerja -->
      <button 
        type="button"
        @click="switchTab('jobs')"
        class="pb-3 px-4 text-xs font-semibold border-b-2 transition-all cursor-pointer flex items-center space-x-2"
        :class="activeTab === 'jobs' ? 'border-red-600 dark:border-red-500 text-red-600 dark:text-red-400' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
      >
        <span>Daftar Lowongan</span>
        <span 
          class="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold"
          :class="activeTab === 'jobs' ? 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'"
        >
          {{ jobStats.total ?? jobs.length }}
        </span>
      </button>

      <!-- Tab 3: Kelola Pelamar -->
      <button 
        type="button"
        @click="switchTab('applicants')"
        class="pb-3 px-4 text-xs font-semibold border-b-2 transition-all cursor-pointer flex items-center space-x-2"
        :class="activeTab === 'applicants' ? 'border-red-600 dark:border-red-500 text-red-600 dark:text-red-400' : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'"
      >
        <span>Daftar Pelamar</span>
        <span 
          class="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold"
          :class="activeTab === 'applicants' ? 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'"
        >
          {{ appStats.total ?? applications.length }}
        </span>
        <!-- Email Unread Badge: jika ada pelamar belum diberi aksi (pending) -->
        <span 
          v-if="(appStats.pending || 0) > 0"
          class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500 dark:bg-amber-500/20 text-white dark:text-amber-300 border border-transparent dark:border-amber-500/40 flex items-center gap-1 shadow-2xs"
          title="Ada pelamar baru masuk belum diberi aksi"
        >
          <Mail class="w-3 h-3" />
          <span>{{ appStats.pending }} Baru</span>
        </span>
      </button>
    </div>

    <!-- ═════════════════════════════════════════════════════════════ -->
    <!-- TAB 1: RINGKASAN & ANALISIS (OVERVIEW / ATS FUNNEL)           -->
    <!-- ═════════════════════════════════════════════════════════════ -->
    <div v-if="activeTab === 'overview'">
      <RecruitmentAnalytics 
        :job-stats="jobStats"
        :app-stats="appStats"
        :jobs="jobs"
        :applications="applications"
        @navigate-tab="switchTab($event)"
        @filter-status="handleAnalyticsFilterStatus"
      />
    </div>

    <!-- ═════════════════════════════════════════════════════════════ -->
    <!-- TAB 2: DAFTAR LOWONGAN KERJA                                  -->
    <!-- ═════════════════════════════════════════════════════════════ -->
    <div v-else-if="activeTab === 'jobs'" class="space-y-4">
      
      <!-- Filters Toolbar -->
      <div class="bg-white dark:bg-slate-900 p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div class="flex flex-wrap items-center gap-2.5">
          <!-- Status Filter -->
          <select 
            v-model="jobFilters.status"
            @change="fetchJobs"
            class="px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 outline-none focus:ring-1 focus:ring-red-500 font-medium cursor-pointer"
          >
            <option value="all">Semua Status Lowongan</option>
            <option value="open">Aktif (Open)</option>
            <option value="draft">Draft</option>
            <option value="closed">Ditutup (Closed)</option>
          </select>

          <!-- Department Filter -->
          <select 
            v-model="jobFilters.department"
            @change="fetchJobs"
            class="px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 outline-none focus:ring-1 focus:ring-red-500 font-medium cursor-pointer max-w-[200px]"
          >
            <option value="all">Semua Departemen</option>
            <option v-for="d in availableDepartments" :key="d" :value="d">{{ d }}</option>
          </select>
        </div>

        <!-- Search Input -->
        <div class="relative w-full sm:w-72">
          <input 
            v-model="jobFilters.search"
            @input="fetchJobs"
            type="text"
            placeholder="Cari posisi atau lokasi..."
            class="w-full pl-8 pr-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-1 focus:ring-red-500 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 bg-white dark:bg-slate-800"
          />
          <Search class="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      <!-- Jobs Table -->
      <CareerTable 
        :jobs="jobs"
        @edit="openEditJobModal"
        @delete="requestDeleteJob"
        @close-job="openCloseJobModal"
        @extend-deadline="openExtendModal"
        @view-applicants="handleViewJobApplicants"
        @request-socmed="openRequestSocmed"
      />
    </div>

    <!-- ═════════════════════════════════════════════════════════════ -->
    <!-- TAB 3: KELOLA PELAMAR (ATS PIPELINE)                         -->
    <!-- ═════════════════════════════════════════════════════════════ -->
    <div v-else class="space-y-4">
      
      <!-- Quick Stage Filter Strip -->
      <div class="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <button
          type="button"
          @click="setAppStatusFilter('all')"
          class="px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer shrink-0"
          :class="appFilters.status === 'all' ? 'bg-slate-900 dark:bg-slate-700 text-white' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'"
        >
          Semua ({{ appStats.total ?? applications.length }})
        </button>
        <button
          type="button"
          @click="setAppStatusFilter('in_process')"
          class="px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer shrink-0"
          :class="appFilters.status === 'in_process' ? 'bg-purple-600 text-white' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'"
        >
          Diproses ({{ (appStats.in_process ?? ((appStats.pending || 0) + (appStats.reviewed || 0) + (appStats.interview || 0) + (appStats.offering || 0))) }})
        </button>
        <button
          type="button"
          @click="setAppStatusFilter('pending')"
          class="px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer shrink-0 flex items-center gap-1.5"
          :class="appFilters.status === 'pending' ? 'bg-amber-600 text-white font-semibold' : (appStats.pending || 0) > 0 ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 font-semibold' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'"
        >
          <Mail class="w-3 h-3" />
          <span>Pending (Belum Aksi)</span>
          <span 
            v-if="(appStats.pending || 0) > 0"
            class="px-1.5 py-0.5 rounded-full text-[10px] font-semibold"
            :class="appFilters.status === 'pending' ? 'bg-amber-700 text-white' : 'bg-amber-200 text-amber-900'"
          >
            {{ appStats.pending }}
          </span>
        </button>
        <button
          type="button"
          @click="setAppStatusFilter('reviewed')"
          class="px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer shrink-0"
          :class="appFilters.status === 'reviewed' ? 'bg-blue-600 text-white' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'"
        >
          Ditinjau ({{ appStats.reviewed ?? 0 }})
        </button>
        <button
          type="button"
          @click="setAppStatusFilter('interview')"
          class="px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer shrink-0"
          :class="appFilters.status === 'interview' ? 'bg-violet-600 text-white' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'"
        >
          Wawancara ({{ appStats.interview ?? 0 }})
        </button>
        <button
          type="button"
          @click="setAppStatusFilter('offering')"
          class="px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer shrink-0"
          :class="appFilters.status === 'offering' ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'"
        >
          Offering ({{ appStats.offering ?? 0 }})
        </button>
        <button
          type="button"
          @click="setAppStatusFilter('accepted')"
          class="px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer shrink-0"
          :class="appFilters.status === 'accepted' ? 'bg-emerald-600 text-white' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'"
        >
          Diterima ({{ appStats.accepted ?? 0 }})
        </button>
        <button
          type="button"
          @click="setAppStatusFilter('rejected')"
          class="px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer shrink-0"
          :class="appFilters.status === 'rejected' ? 'bg-rose-600 text-white' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'"
        >
          Ditolak ({{ appStats.rejected ?? 0 }})
        </button>
      </div>

      <!-- Applicant Filters Toolbar -->
      <div class="bg-white dark:bg-slate-900 p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div class="flex flex-wrap items-center gap-2.5">
          <!-- Filter Posisi Lowongan -->
          <select 
            v-model="appFilters.job_posting_id"
            @change="fetchApplications"
            class="px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 outline-none focus:ring-1 focus:ring-red-500 font-medium max-w-[220px] cursor-pointer"
          >
            <option value="all">Semua Posisi Lowongan</option>
            <option v-for="j in jobs" :key="j.id" :value="j.id">{{ j.title }}</option>
          </select>

          <!-- Filter Sumber -->
          <select 
            v-model="appFilters.source"
            @change="fetchApplications"
            class="px-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 outline-none focus:ring-1 focus:ring-red-500 font-medium cursor-pointer"
          >
            <option value="all">Semua Sumber</option>
            <option value="member">Member Terverifikasi 100%</option>
            <option value="legacy_wordpress">Arsip Tamu (WordPress)</option>
          </select>
        </div>

        <!-- Search Applicant -->
        <div class="relative w-full sm:w-72">
          <input 
            v-model="appFilters.search"
            @input="fetchApplications"
            type="text"
            placeholder="Cari nama, email, no HP..."
            class="w-full pl-8 pr-3 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-1 focus:ring-red-500 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 bg-white dark:bg-slate-800"
          />
          <Search class="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      <!-- Applicant Table -->
      <ApplicantTable 
        :applications="applications"
        v-model:selectedIds="selectedAppIds"
        :isLoading="isAppsLoading"
        @view-candidate="viewCandidate"
        @open-email="openEmailModal"
        @bulk-status="handleBulkStatusChange"
        @update-status="handleSingleStatusChange"
        @delete-applicant="requestDeleteApplicant"
        @bulk-delete="requestBulkDeleteApplicants"
      />
    </div>

    <!-- ═════════════════════════════════════════════════════════════ -->
    <!-- ALL ATS MODALS                                                -->
    <!-- ═════════════════════════════════════════════════════════════ -->

    <!-- 1. Post New / Edit Job Modal -->
    <JobFormModal 
      :is-open="isJobModalOpen"
      :job-to-edit="jobToEdit"
      @close="handleCloseJobModal"
      @saved="onJobSaved"
    />

    <!-- 2. Close Job & Auto-Reject Rest Modal -->
    <CloseJobModal 
      :is-open="isCloseJobModalOpen"
      :job="jobToClose"
      @close="isCloseJobModalOpen = false"
      @closed="onJobClosed"
    />

    <!-- 3. Extend Deadline Modal -->
    <ExtendDeadlineModal 
      :is-open="isExtendModalOpen"
      :job="jobToExtend"
      @close="isExtendModalOpen = false"
      @extended="onJobExtended"
    />

    <!-- 4. Delete Confirmation Modal -->
    <ConfirmDeleteModal 
      :is-open="isDeleteModalOpen"
      title="Hapus Lowongan Kerja"
      message="Apakah Anda yakin ingin menghapus lowongan ini?"
      :item-name="jobToDelete?.title"
      @confirm="confirmDeleteJob"
      @cancel="isDeleteModalOpen = false"
    />

    <!-- 4b. Delete Single Applicant Modal (Super Admin only) -->
    <ConfirmDeleteModal 
      :is-open="isDeleteApplicantModalOpen"
      title="Hapus Data Lamaran Pelamar"
      message="Apakah Anda yakin ingin menghapus data lamaran ini dari sistem? Berkas dan riwayat email terkait akan ikut terhapus."
      :item-name="applicantToDelete ? `${applicantToDelete.full_name} (${applicantToDelete.job_title})` : ''"
      confirm-label="Hapus Lamaran"
      @confirm="confirmDeleteApplicant"
      @cancel="isDeleteApplicantModalOpen = false"
    />

    <!-- 4c. Bulk Delete Applicants Modal (Super Admin only) -->
    <ConfirmDeleteModal 
      :is-open="isBulkDeleteAppModalOpen"
      title="Hapus Masal Data Lamaran"
      :message="`Apakah Anda yakin ingin menghapus seluruh ${selectedAppIds.length} data lamaran yang dipilih? Tindakan ini permanen dan tidak dapat dibatalkan.`"
      confirm-label="Hapus Seluruh Terpilih"
      @confirm="confirmBulkDeleteApplicants"
      @cancel="isBulkDeleteAppModalOpen = false"
    />

    <!-- 5. Full Candidate Details Modal -->
    <CandidateModal 
      ref="candidateModalRef"
      :is-open="isCandidateModalOpen"
      :candidate-id="selectedCandidateId"
      @close="handleCloseCandidateModal"
      @status-changed="onStatusChanged"
      @open-email="openEmailModal"
    />

    <!-- 6. Manual Send Email Modal -->
    <SendEmailModal 
      :is-open="isEmailModalOpen"
      :candidate="candidateForEmail"
      @close="isEmailModalOpen = false"
      @sent="handleEmailSent"
    />

    <!-- 7. Request Socmed Modal (HR to Socmed) -->
    <RequestSocmedModal 
      :is-open="isRequestSocmedOpen"
      :job="jobForSocmed"
      @close="isRequestSocmedOpen = false"
      @success="handleSocmedSuccess"
    />

  </div>
</template>
