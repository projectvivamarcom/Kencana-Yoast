import { ref, computed, onMounted } from 'vue'
import type { JobPosting, CareerApplication } from '../types/career.types'
import { careerService } from '../services/career.service'

export function useCareers() {
  const activeTab = ref<'overview' | 'jobs' | 'applicants'>('overview')

  // ─── STATE: JOBS ──────────────────────────────────────────
  const jobs = ref<JobPosting[]>([])
  const isJobsLoading = ref(false)
  const jobStats = ref<any>({})
  const jobFilters = ref({
    search: '',
    department: 'all',
    status: 'all',
  })

  // ─── STATE: APPLICANTS ────────────────────────────────────
  const applications = ref<CareerApplication[]>([])
  const isAppsLoading = ref(false)
  const appStats = ref<any>({})
  const selectedAppIds = ref<number[]>([])
  const appFilters = ref({
    search: '',
    job_posting_id: 'all',
    status: 'all',
    source: 'all', // 'all', 'member', 'legacy_wordpress'
  })

  // ─── MODAL STATES ─────────────────────────────────────────
  const isJobModalOpen = ref(false)
  const jobToEdit = ref<JobPosting | null>(null)

  const isCloseJobModalOpen = ref(false)
  const jobToClose = ref<JobPosting | null>(null)

  const isExtendModalOpen = ref(false)
  const jobToExtend = ref<JobPosting | null>(null)

  const isDeleteModalOpen = ref(false)
  const jobToDelete = ref<JobPosting | null>(null)

  const isDeleteApplicantModalOpen = ref(false)
  const applicantToDelete = ref<CareerApplication | null>(null)
  const isBulkDeleteAppModalOpen = ref(false)

  const isCandidateModalOpen = ref(false)
  const selectedCandidateId = ref<number | null>(null)

  const isEmailModalOpen = ref(false)
  const candidateForEmail = ref<CareerApplication | null>(null)

  const noticeMessage = ref<string | null>(null)

  // ─── FETCH JOBS ───────────────────────────────────────────
  async function fetchJobs() {
    isJobsLoading.value = true
    try {
      const params: any = {}
      if (jobFilters.value.search) params.search = jobFilters.value.search
      if (jobFilters.value.department !== 'all') params.department = jobFilters.value.department
      if (jobFilters.value.status !== 'all') params.status = jobFilters.value.status

      const res = await careerService.getJobs(params)
      jobs.value = res.data
      jobStats.value = res.stats || {}
    } catch (err) {
      console.error('Failed to fetch jobs', err)
    } finally {
      isJobsLoading.value = false
    }
  }

  // ─── FETCH APPLICANTS ─────────────────────────────────────
  async function fetchApplications(options?: any) {
    const isSilent = options === true || (typeof options === 'object' && options !== null && !(options instanceof Event) && Boolean(options.silent))
    if (!isSilent) isAppsLoading.value = true
    try {
      const params: any = {}
      if (appFilters.value.search) params.search = appFilters.value.search
      if (appFilters.value.job_posting_id !== 'all') params.job_posting_id = appFilters.value.job_posting_id
      if (appFilters.value.status !== 'all') params.status = appFilters.value.status
      if (appFilters.value.source !== 'all') params.source = appFilters.value.source

      const res = await careerService.getApplications(params)
      applications.value = res.data
      appStats.value = res.stats || {}
    } catch (err) {
      console.error('Failed to fetch applications', err)
    } finally {
      if (!isSilent) isAppsLoading.value = false
    }
  }

  // ─── ACTIONS: JOBS ────────────────────────────────────────
  function openNewJobModal() {
    jobToEdit.value = null
    isJobModalOpen.value = true
  }

  function openEditJobModal(job: JobPosting) {
    jobToEdit.value = job
    isJobModalOpen.value = true
  }

  function openCloseJobModal(job: JobPosting) {
    jobToClose.value = job
    isCloseJobModalOpen.value = true
  }

  function openExtendModal(job: JobPosting) {
    jobToExtend.value = job
    isExtendModalOpen.value = true
  }

  function requestDeleteJob(job: JobPosting) {
    jobToDelete.value = job
    isDeleteModalOpen.value = true
  }

  async function confirmDeleteJob() {
    if (!jobToDelete.value) return
    try {
      await careerService.deleteJob(jobToDelete.value.id)
      noticeMessage.value = `Lowongan "${jobToDelete.value.title}" berhasil dihapus.`
      isDeleteModalOpen.value = false
      jobToDelete.value = null
      await fetchJobs()
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal menghapus lowongan.')
    }
  }

  function onJobSaved() {
    noticeMessage.value = 'Data lowongan berhasil disimpan.'
    fetchJobs()
  }

  function onJobClosed(res: any) {
    noticeMessage.value = res.message || 'Lowongan berhasil ditutup.'
    fetchJobs()
    if (activeTab.value === 'applicants') {
      fetchApplications()
    }
  }

  function onJobExtended() {
    noticeMessage.value = 'Batas waktu lowongan berhasil diperpanjang.'
    fetchJobs()
  }

  // ─── ACTIONS: APPLICANTS ──────────────────────────────────
  function viewCandidate(id: number) {
    selectedCandidateId.value = id
    isCandidateModalOpen.value = true
  }

  function openEmailModal(candidate: CareerApplication) {
    candidateForEmail.value = candidate
    isEmailModalOpen.value = true
  }

  function requestDeleteApplicant(app: CareerApplication) {
    applicantToDelete.value = app
    isDeleteApplicantModalOpen.value = true
  }

  async function confirmDeleteApplicant() {
    if (!applicantToDelete.value) return
    const app = applicantToDelete.value
    try {
      const res = await careerService.deleteApplication(app.id)
      noticeMessage.value = res.message || `Data lamaran "${app.full_name}" berhasil dihapus.`
      isDeleteApplicantModalOpen.value = false
      selectedAppIds.value = selectedAppIds.value.filter(id => id !== app.id)
      applicantToDelete.value = null
      await fetchApplications()
      await fetchJobs()
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal menghapus data lamaran.')
    }
  }

  function requestBulkDeleteApplicants() {
    if (selectedAppIds.value.length === 0) return
    isBulkDeleteAppModalOpen.value = true
  }

  async function confirmBulkDeleteApplicants() {
    if (selectedAppIds.value.length === 0) return
    const count = selectedAppIds.value.length
    try {
      const res = await careerService.bulkDeleteApplications(selectedAppIds.value)
      noticeMessage.value = res.message || `Sebanyak ${count} data lamaran berhasil dihapus.`
      isBulkDeleteAppModalOpen.value = false
      selectedAppIds.value = []
      await fetchApplications()
      await fetchJobs()
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal menghapus data pelamar terpilih.')
    }
  }

  async function handleBulkStatusChange(status: string) {
    if (selectedAppIds.value.length === 0) return

    const count = selectedAppIds.value.length
    if (!confirm(`Yakin ingin mengubah status ${count} pelamar terpilih menjadi '${status}'?`)) {
      return
    }

    try {
      const res = await careerService.bulkUpdateStatus(selectedAppIds.value, status)
      noticeMessage.value = res.message || `Berhasil memperbarui ${count} pelamar.`
      await fetchApplications()
      await fetchJobs()
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal memperbarui status pelamar massal.')
    }
  }

  async function handleSingleStatusChange(id: number, status: string) {
    try {
      const updated = await careerService.updateStatus(id, { status })
      noticeMessage.value = `Status pelamar berhasil diperbarui menjadi '${status}'.`
      onStatusChanged(updated)
      await fetchJobs()
    } catch (err: any) {
      alert(err.response?.data?.message || 'Gagal mengubah status pelamar.')
    }
  }

  function onStatusChanged(updated?: CareerApplication) {
    if (updated) {
      const idx = applications.value.findIndex(a => a.id === updated.id)
      if (idx > -1) {
        applications.value[idx] = { ...applications.value[idx], ...updated }
      }
    }
    fetchApplications()
  }

  function onEmailSent() {
    noticeMessage.value = 'Email berhasil terkirim dan tercatat di riwayat.'
    fetchApplications()
  }

  onMounted(() => {
    fetchJobs()
    fetchApplications()
  })

  return {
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

    // Methods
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
  }
}
