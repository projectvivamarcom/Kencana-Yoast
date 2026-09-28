<script setup lang="ts">
import { ref, computed } from 'vue'
import { Plus, Search, MailCheck, CheckCircle2, X } from 'lucide-vue-next'
import { useCareers } from './composables/useCareers'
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
  onJobSaved,
  onJobClosed,
  onJobExtended,
  viewCandidate,
  openEmailModal,
  handleBulkStatusChange,
  onStatusChanged,
  onEmailSent,
} = useCareers()

const candidateModalRef = ref<any>(null)
const emailToast = ref<{ show: boolean; candidateName: string; email: string; subject?: string } | null>(null)

function handleEmailSent(data?: any) {
  onEmailSent()
  candidateModalRef.value?.reloadEmailLogs?.()
  
  const name = data?.candidate?.full_name || 'Kandidat'
  const email = data?.candidate?.email || ''
  const subject = data?.subject || 'Undangan Rekrutmen'

  emailToast.value = {
    show: true,
    candidateName: name,
    email: email,
    subject: subject
  }

  setTimeout(() => {
    if (emailToast.value) emailToast.value.show = false
  }, 6500)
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

// Quick stage filter click helper
function setAppStatusFilter(status: string) {
  appFilters.value.status = status
  fetchApplications()
}
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto pb-10">
    
    <!-- ─── MODERN ATS HEADER ─── -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
      <div>
        <div class="flex items-center gap-2.5">
          <h1 class="text-xl font-bold text-slate-900 tracking-tight">Karir &amp; Rekrutmen</h1>
        </div>
        <p class="text-xs text-slate-500 mt-0.5">
          Kelola lowongan aktif, pantau proses seleksi pelamar, dan tinjau performa rekrutmen Kencana.
        </p>
      </div>

      <div class="flex items-center space-x-2.5">
        <button 
          type="button"
          @click="openNewJobModal"
          class="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl text-xs inline-flex items-center space-x-1.5 shadow-xs transition-colors cursor-pointer"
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
        @click="activeTab = 'jobs'"
        class="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs hover:border-slate-300 transition-all cursor-pointer"
      >
        <span class="text-[11px] font-medium text-slate-400 block mb-1">Lowongan Aktif</span>
        <div class="flex items-baseline gap-1.5">
          <span class="text-2xl font-bold font-mono text-slate-900">{{ jobStats.open ?? jobs.filter(j => j.status === 'open').length }}</span>
          <span class="text-xs text-slate-400 font-mono">/ {{ jobStats.total ?? jobs.length }} total</span>
        </div>
        <span class="text-[11px] text-slate-500 mt-1 block">Posisi sedang menerima pelamar</span>
      </div>

      <!-- 2. Total Pelamar -->
      <div 
        @click="activeTab = 'applicants'"
        class="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs hover:border-slate-300 transition-all cursor-pointer"
      >
        <span class="text-[11px] font-medium text-slate-400 block mb-1">Total Pelamar</span>
        <div class="flex items-baseline gap-1.5">
          <span class="text-2xl font-bold font-mono text-slate-900">{{ appStats.total ?? applications.length }}</span>
          <span class="text-xs text-emerald-600 font-mono font-medium">({{ appStats.members ?? 0 }} member)</span>
        </div>
        <span class="text-[11px] text-slate-500 mt-1 block">Seluruh berkas yang terdaftar</span>
      </div>

      <!-- 3. Sedang Diproses -->
      <div 
        @click="activeTab = 'applicants'"
        class="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs hover:border-slate-300 transition-all cursor-pointer"
      >
        <span class="text-[11px] font-medium text-slate-400 block mb-1">Kandidat Diproses</span>
        <div class="flex items-baseline gap-1.5">
          <span class="text-2xl font-bold font-mono text-slate-900">
            {{ (appStats.pending || 0) + (appStats.reviewed || 0) + (appStats.interview || 0) + (appStats.offering || 0) }}
          </span>
          <span class="text-xs text-slate-400 font-mono">aktif</span>
        </div>
        <span class="text-[11px] text-slate-500 mt-1 block">Review, wawancara, &amp; offering</span>
      </div>

      <!-- 4. Diterima (Hired) -->
      <div 
        @click="activeTab = 'applicants'"
        class="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs hover:border-slate-300 transition-all cursor-pointer"
      >
        <span class="text-[11px] font-medium text-slate-400 block mb-1">Diterima (Hired)</span>
        <div class="flex items-baseline gap-1.5">
          <span class="text-2xl font-bold font-mono text-emerald-700">{{ appStats.accepted ?? 0 }}</span>
          <span class="text-xs text-slate-400 font-mono">kandidat</span>
        </div>
        <span class="text-[11px] text-slate-500 mt-1 block">Resmi bergabung di tim KMB</span>
      </div>
    </div>

    <!-- ─── RECRUITMENT NAVIGATION TABS ─── -->
    <div class="flex items-center space-x-1 border-b border-slate-200">
      <!-- Tab 1: Overview & Analytics -->
      <button 
        type="button"
        @click="activeTab = 'overview'"
        class="pb-3 px-4 text-xs font-semibold border-b-2 transition-all cursor-pointer flex items-center space-x-2"
        :class="activeTab === 'overview' ? 'border-red-600 text-red-600' : 'border-transparent text-slate-500 hover:text-slate-900'"
      >
        <span>Ringkasan &amp; Analisis</span>
      </button>

      <!-- Tab 2: Lowongan Kerja -->
      <button 
        type="button"
        @click="activeTab = 'jobs'"
        class="pb-3 px-4 text-xs font-semibold border-b-2 transition-all cursor-pointer flex items-center space-x-2"
        :class="activeTab === 'jobs' ? 'border-red-600 text-red-600' : 'border-transparent text-slate-500 hover:text-slate-900'"
      >
        <span>Daftar Lowongan</span>
        <span 
          class="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold"
          :class="activeTab === 'jobs' ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-600'"
        >
          {{ jobStats.total ?? jobs.length }}
        </span>
      </button>

      <!-- Tab 3: Kelola Pelamar -->
      <button 
        type="button"
        @click="activeTab = 'applicants'"
        class="pb-3 px-4 text-xs font-semibold border-b-2 transition-all cursor-pointer flex items-center space-x-2"
        :class="activeTab === 'applicants' ? 'border-red-600 text-red-600' : 'border-transparent text-slate-500 hover:text-slate-900'"
      >
        <span>Daftar Pelamar</span>
        <span 
          class="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold"
          :class="activeTab === 'applicants' ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-600'"
        >
          {{ appStats.total ?? applications.length }}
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
        @navigate-tab="activeTab = $event"
        @filter-status="setAppStatusFilter"
      />
    </div>

    <!-- ═════════════════════════════════════════════════════════════ -->
    <!-- TAB 2: DAFTAR LOWONGAN KERJA                                  -->
    <!-- ═════════════════════════════════════════════════════════════ -->
    <div v-else-if="activeTab === 'jobs'" class="space-y-4">
      
      <!-- Filters Toolbar -->
      <div class="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div class="flex flex-wrap items-center gap-2.5">
          <!-- Status Filter -->
          <select 
            v-model="jobFilters.status"
            @change="fetchJobs"
            class="px-3 py-1.5 border border-slate-200 rounded-xl bg-white text-slate-700 outline-none focus:ring-1 focus:ring-red-500 font-medium cursor-pointer"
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
            class="px-3 py-1.5 border border-slate-200 rounded-xl bg-white text-slate-700 outline-none focus:ring-1 focus:ring-red-500 font-medium cursor-pointer max-w-[200px]"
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
            class="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-red-500 text-xs text-slate-800 placeholder:text-slate-400"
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
          class="px-3 py-1.5 rounded-xl font-medium transition-colors cursor-pointer shrink-0"
          :class="appFilters.status === 'all' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'"
        >
          Semua ({{ appStats.total ?? applications.length }})
        </button>
        <button
          type="button"
          @click="setAppStatusFilter('pending')"
          class="px-3 py-1.5 rounded-xl font-medium transition-colors cursor-pointer shrink-0"
          :class="appFilters.status === 'pending' ? 'bg-amber-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'"
        >
          Pending ({{ appStats.pending ?? 0 }})
        </button>
        <button
          type="button"
          @click="setAppStatusFilter('reviewed')"
          class="px-3 py-1.5 rounded-xl font-medium transition-colors cursor-pointer shrink-0"
          :class="appFilters.status === 'reviewed' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'"
        >
          Ditinjau ({{ appStats.reviewed ?? 0 }})
        </button>
        <button
          type="button"
          @click="setAppStatusFilter('interview')"
          class="px-3 py-1.5 rounded-xl font-medium transition-colors cursor-pointer shrink-0"
          :class="appFilters.status === 'interview' ? 'bg-violet-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'"
        >
          Wawancara ({{ appStats.interview ?? 0 }})
        </button>
        <button
          type="button"
          @click="setAppStatusFilter('offering')"
          class="px-3 py-1.5 rounded-xl font-medium transition-colors cursor-pointer shrink-0"
          :class="appFilters.status === 'offering' ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'"
        >
          Offering ({{ appStats.offering ?? 0 }})
        </button>
        <button
          type="button"
          @click="setAppStatusFilter('accepted')"
          class="px-3 py-1.5 rounded-xl font-medium transition-colors cursor-pointer shrink-0"
          :class="appFilters.status === 'accepted' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'"
        >
          Diterima ({{ appStats.accepted ?? 0 }})
        </button>
        <button
          type="button"
          @click="setAppStatusFilter('rejected')"
          class="px-3 py-1.5 rounded-xl font-medium transition-colors cursor-pointer shrink-0"
          :class="appFilters.status === 'rejected' ? 'bg-rose-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'"
        >
          Ditolak ({{ appStats.rejected ?? 0 }})
        </button>
      </div>

      <!-- Applicant Filters Toolbar -->
      <div class="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div class="flex flex-wrap items-center gap-2.5">
          <!-- Filter Posisi Lowongan -->
          <select 
            v-model="appFilters.job_posting_id"
            @change="fetchApplications"
            class="px-3 py-1.5 border border-slate-200 rounded-xl bg-white text-slate-700 outline-none focus:ring-1 focus:ring-red-500 font-medium max-w-[220px] cursor-pointer"
          >
            <option value="all">Semua Posisi Lowongan</option>
            <option v-for="j in jobs" :key="j.id" :value="j.id">{{ j.title }}</option>
          </select>

          <!-- Filter Sumber -->
          <select 
            v-model="appFilters.source"
            @change="fetchApplications"
            class="px-3 py-1.5 border border-slate-200 rounded-xl bg-white text-slate-700 outline-none focus:ring-1 focus:ring-red-500 font-medium cursor-pointer"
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
            class="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-xl outline-none focus:ring-1 focus:ring-red-500 text-xs text-slate-800 placeholder:text-slate-400"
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
      />
    </div>

    <!-- ═════════════════════════════════════════════════════════════ -->
    <!-- ALL ATS MODALS                                                -->
    <!-- ═════════════════════════════════════════════════════════════ -->

    <!-- 1. Post New / Edit Job Modal -->
    <JobFormModal 
      :is-open="isJobModalOpen"
      :job-to-edit="jobToEdit"
      @close="isJobModalOpen = false"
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

    <!-- 5. Full Candidate Details Modal -->
    <CandidateModal 
      ref="candidateModalRef"
      :is-open="isCandidateModalOpen"
      :candidate-id="selectedCandidateId"
      @close="isCandidateModalOpen = false"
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

    <!-- ─── FLOATING EMAIL TOAST POPUP (TOP-RIGHT Z-[100]) ─── -->
    <Teleport to="body">
      <div 
        v-if="emailToast?.show"
        class="fixed top-6 right-6 z-[100] max-w-sm w-full bg-slate-900/95 backdrop-blur-md text-white p-4 rounded-2xl shadow-2xl border border-slate-700/80 flex items-start space-x-3 animate-in slide-in-from-top-4 fade-in duration-300"
      >
        <div class="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30 shadow-xs">
          <MailCheck class="w-5 h-5 text-emerald-400" />
        </div>
        <div class="flex-1 min-w-0 pr-1">
          <h4 class="font-bold text-sm text-emerald-400 flex items-center gap-1.5">
            <span>Email Berhasil Dikirim!</span>
          </h4>
          <p class="text-xs text-slate-300 mt-1 leading-snug">
            Pesan undangan resmi telah terkirim ke <strong class="text-white">{{ emailToast.candidateName }}</strong>
            <span v-if="emailToast.email" class="block font-mono text-[11px] text-slate-400 truncate mt-0.5">{{ emailToast.email }}</span>
          </p>
        </div>
        <button 
          type="button" 
          @click="emailToast.show = false"
          class="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X class="w-4 h-4" />
        </button>
      </div>
    </Teleport>

  </div>
</template>
