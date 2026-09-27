<script setup lang="ts">
import { ref } from 'vue'
import { 
  Plus, 
  Briefcase, 
  Users, 
  Eye, 
  TrendingUp, 
  Search, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Database, 
  Mail, 
  ShieldCheck 
} from 'lucide-vue-next'
import { useCareers } from './composables/useCareers'
import PageHeader from '../../components/common/PageHeader.vue'
import AdminNotice from '../../components/common/AdminNotice.vue'
import ConfirmDeleteModal from '../../components/common/ConfirmDeleteModal.vue'

import CareerTable from './components/CareerTable.vue'
import ApplicantTable from './components/ApplicantTable.vue'
import JobFormModal from './components/JobFormModal.vue'
import CloseJobModal from './components/CloseJobModal.vue'
import ExtendDeadlineModal from './components/ExtendDeadlineModal.vue'
import CandidateModal from './components/CandidateModal.vue'
import SendEmailModal from './components/SendEmailModal.vue'

const candidateModalRef = ref<any>(null)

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

function handleEmailSent(result: any) {
  onEmailSent()
  candidateModalRef.value?.reloadEmailLogs?.()
}
</script>

<template>
  <div class="space-y-5">
    
    <!-- ─── PAGE HEADER ─── -->
    <PageHeader 
      title="Karir & Rekrutmen (ATS)" 
      :total-count="activeTab === 'jobs' ? (jobStats.total || jobs.length) : (appStats.total || applications.length)" 
      :total-label="activeTab === 'jobs' ? 'Lowongan' : 'Pelamar'"
    >
      <template #actions>
        <button 
          @click="openNewJobModal"
          class="wp-btn-primary text-xs py-1.5 px-3 flex items-center space-x-1.5 cursor-pointer shadow-xs"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>Post New Job</span>
        </button>
      </template>
    </PageHeader>

    <!-- ─── NOTICE ALERT ─── -->
    <AdminNotice 
      :message="noticeMessage" 
      type="success" 
      @dismiss="noticeMessage = null" 
    />

    <!-- ─── DUAL TAB NAVIGATION ─── -->
    <div class="flex items-center space-x-2 border-b border-gray-200">
      <button 
        type="button"
        @click="activeTab = 'jobs'"
        class="pb-3 px-4 text-xs font-bold border-b-2 flex items-center space-x-2 cursor-pointer transition-all"
        :class="activeTab === 'jobs' ? 'border-red-600 text-red-600' : 'border-transparent text-gray-500 hover:text-gray-800'"
      >
        <Briefcase class="w-4 h-4" />
        <span>Daftar Lowongan Kerja</span>
        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 text-gray-700">
          {{ jobStats.total || jobs.length }}
        </span>
      </button>

      <button 
        type="button"
        @click="activeTab = 'applicants'"
        class="pb-3 px-4 text-xs font-bold border-b-2 flex items-center space-x-2 cursor-pointer transition-all"
        :class="activeTab === 'applicants' ? 'border-red-600 text-red-600' : 'border-transparent text-gray-500 hover:text-gray-800'"
      >
        <Users class="w-4 h-4" />
        <span>Kelola Pelamar (ATS Pipeline)</span>
        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700">
          {{ appStats.total || applications.length }}
        </span>
      </button>
    </div>

    <!-- ═════════════════════════════════════════════════════════════ -->
    <!-- TAB 1: LOWONGAN KERJA (JOB POSTINGS)                         -->
    <!-- ═════════════════════════════════════════════════════════════ -->
    <div v-if="activeTab === 'jobs'" class="space-y-4">
      
      <!-- Top Metrics Cards -->
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div class="bg-white p-4 rounded-xl border border-wp-border shadow-xs">
          <span class="text-[11px] text-gray-500 font-medium block">Total Lowongan</span>
          <span class="text-xl font-black text-gray-900">{{ jobStats.total || jobs.length }}</span>
        </div>
        <div class="bg-white p-4 rounded-xl border border-wp-border shadow-xs">
          <span class="text-[11px] text-emerald-600 font-medium block">Lowongan Aktif (Open)</span>
          <span class="text-xl font-black text-emerald-700">{{ jobStats.open || 0 }}</span>
        </div>
        <div class="bg-white p-4 rounded-xl border border-wp-border shadow-xs">
          <span class="text-[11px] text-blue-600 font-medium block">Total Tayangan (Views)</span>
          <span class="text-xl font-black text-blue-700">{{ jobStats.total_views || 0 }}</span>
        </div>
        <div class="bg-white p-4 rounded-xl border border-wp-border shadow-xs">
          <span class="text-[11px] text-purple-600 font-medium block">Total Lamaran Masuk</span>
          <span class="text-xl font-black text-purple-700">{{ jobStats.total_apps || 0 }}</span>
        </div>
        <div class="bg-white p-4 rounded-xl border border-wp-border shadow-xs">
          <span class="text-[11px] text-amber-600 font-medium block">Rata-Rata Konversi</span>
          <span class="text-xl font-black text-amber-700">{{ jobStats.avg_conversion || 0 }}%</span>
        </div>
      </div>

      <!-- Filters & Search Toolbar -->
      <div class="bg-white p-3.5 rounded-xl border border-wp-border shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div class="flex flex-wrap items-center gap-2">
          <!-- Status Filter -->
          <select 
            v-model="jobFilters.status"
            @change="fetchJobs"
            class="px-2.5 py-1.5 border border-gray-300 rounded-lg bg-white outline-none focus:ring-1 focus:ring-red-500"
          >
            <option value="all">Semua Status</option>
            <option value="open">🟢 Aktif (Open)</option>
            <option value="draft">🟡 Draft</option>
            <option value="closed">🔴 Ditutup (Closed)</option>
          </select>
        </div>

        <!-- Search Input -->
        <div class="relative w-full sm:w-64">
          <input 
            v-model="jobFilters.search"
            @input="fetchJobs"
            type="text"
            placeholder="Cari lowongan / lokasi..."
            class="w-full pl-8 pr-3 py-1.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-red-500 text-xs"
          />
          <Search class="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
    <!-- TAB 2: KELOLA PELAMAR (ATS CANDIDATE PIPELINE)               -->
    <!-- ═════════════════════════════════════════════════════════════ -->
    <div v-else class="space-y-4">
      
      <!-- Top Applicant Metrics Cards -->
      <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        <div class="bg-white p-3 rounded-xl border border-wp-border shadow-xs">
          <span class="text-[10px] text-gray-500 font-medium block">Total Pelamar</span>
          <span class="text-lg font-black text-gray-900">{{ appStats.total || applications.length }}</span>
        </div>
        <div class="bg-white p-3 rounded-xl border border-wp-border shadow-xs">
          <span class="text-[10px] text-emerald-600 font-medium block">Member 100%</span>
          <span class="text-lg font-black text-emerald-700">{{ appStats.members || 0 }}</span>
        </div>
        <div class="bg-white p-3 rounded-xl border border-wp-border shadow-xs">
          <span class="text-[10px] text-blue-600 font-medium block">Arsip WordPress</span>
          <span class="text-lg font-black text-blue-700">{{ appStats.wp_legacy || 0 }}</span>
        </div>
        <div class="bg-white p-3 rounded-xl border border-wp-border shadow-xs">
          <span class="text-[10px] text-amber-600 font-medium block">Menunggu Review</span>
          <span class="text-lg font-black text-amber-700">{{ appStats.pending || 0 }}</span>
        </div>
        <div class="bg-white p-3 rounded-xl border border-wp-border shadow-xs">
          <span class="text-[10px] text-purple-600 font-medium block">Wawancara</span>
          <span class="text-lg font-black text-purple-700">{{ appStats.interview || 0 }}</span>
        </div>
        <div class="bg-white p-3 rounded-xl border border-wp-border shadow-xs">
          <span class="text-[10px] text-emerald-600 font-medium block">Diterima (Hired)</span>
          <span class="text-lg font-black text-emerald-700">{{ appStats.accepted || 0 }}</span>
        </div>
        <div class="bg-white p-3 rounded-xl border border-wp-border shadow-xs">
          <span class="text-[10px] text-rose-600 font-medium block">Ditolak</span>
          <span class="text-lg font-black text-rose-700">{{ appStats.rejected || 0 }}</span>
        </div>
      </div>

      <!-- Applicant Filters Toolbar -->
      <div class="bg-white p-3.5 rounded-xl border border-wp-border shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div class="flex flex-wrap items-center gap-2">
          <!-- Filter Posisi Lowongan -->
          <select 
            v-model="appFilters.job_posting_id"
            @change="fetchApplications"
            class="px-2.5 py-1.5 border border-gray-300 rounded-lg bg-white outline-none focus:ring-1 focus:ring-red-500 max-w-[200px]"
          >
            <option value="all">Semua Posisi Lowongan</option>
            <option v-for="j in jobs" :key="j.id" :value="j.id">{{ j.title }}</option>
          </select>

          <!-- Filter Sumber / Tipe -->
          <select 
            v-model="appFilters.source"
            @change="fetchApplications"
            class="px-2.5 py-1.5 border border-gray-300 rounded-lg bg-white outline-none focus:ring-1 focus:ring-red-500"
          >
            <option value="all">Semua Sumber</option>
            <option value="member">Member Terverifikasi 100%</option>
            <option value="legacy_wordpress">Arsip WordPress (Tamu)</option>
          </select>

          <!-- Filter Status Pipeline -->
          <select 
            v-model="appFilters.status"
            @change="fetchApplications"
            class="px-2.5 py-1.5 border border-gray-300 rounded-lg bg-white outline-none focus:ring-1 focus:ring-red-500"
          >
            <option value="all">Semua Status</option>
            <option value="pending">Pending</option>
            <option value="reviewed">Ditinjau</option>
            <option value="interview">Wawancara</option>
            <option value="offering">Offering</option>
            <option value="accepted">Diterima</option>
            <option value="rejected">Ditolak</option>
          </select>
        </div>

        <!-- Search Applicant -->
        <div class="relative w-full sm:w-64">
          <input 
            v-model="appFilters.search"
            @input="fetchApplications"
            type="text"
            placeholder="Cari nama, email, no HP..."
            class="w-full pl-8 pr-3 py-1.5 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-red-500 text-xs"
          />
          <Search class="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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

    <!-- 5. Full Candidate Details Modal (7 sections for members or contact+CV for WP) -->
    <CandidateModal 
      ref="candidateModalRef"
      :is-open="isCandidateModalOpen"
      :candidate-id="selectedCandidateId"
      @close="isCandidateModalOpen = false"
      @status-changed="onStatusChanged"
      @open-email="openEmailModal"
    />

    <!-- 6. Manual Send Email Modal (HRD controlled) -->
    <SendEmailModal 
      :is-open="isEmailModalOpen"
      :candidate="candidateForEmail"
      @close="isEmailModalOpen = false"
      @sent="handleEmailSent"
    />

  </div>
</template>

