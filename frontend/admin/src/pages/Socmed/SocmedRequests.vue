<script setup lang="ts">
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import {
  Layers,
  Search,
  Filter,
  Plus,
  CheckCircle2,
  AlertCircle,
  Clock,
  Upload,
  Link as LinkIcon,
  MessageSquare,
  FileText,
  ChevronRight,
  ChevronLeft,
  ChevronsLeft,
  ChevronsRight,
  ChevronDown,
  ExternalLink,
  X,
  Send,
  Eye,
  Table as TableIcon,
  LayoutGrid,
  Calendar,
  User as UserIcon,
  Tag,
  AlertTriangle,
  RotateCcw,
  Check,
  Package,
  Sparkles,
  Users,
  UserPlus,
  Trash2,
  Loader2,
  Download
} from 'lucide-vue-next'
import { socmedApi } from '../../services/socmedApi'
import { useAuthStore } from '../../stores/authStore'
import PageHeader from '../../components/common/PageHeader.vue'

const authStore = useAuthStore()
const route = useRoute()

const loading = ref(true)
const detailLoading = ref(false)
const requests = ref<any[]>([])
const pillars = ref<any[]>([])
const productionTeam = ref<any[]>([])
const accounts = ref<any[]>([])

// State Modal Kelola Tim Produksi (PIC)
const showTeamModal = ref(false)
const teamLoading = ref(false)
const teamSubmitting = ref(false)
const teamError = ref<string | null>(null)
const teamSuccess = ref<string | null>(null)
const newPicForm = reactive({
  name: '',
  username: '',
  email: '',
  password: '',
  phone: '',
})

// View Mode: Table (default) vs Grid / Cards
const viewMode = ref<'table' | 'grid'>('table')

const statusOptions = [
  { value: 'request_baru', label: 'Request Baru' },
  { value: 'proses', label: 'Proses Produksi' },
  { value: 'selesai', label: 'Selesai' },
  { value: 'revisi', label: 'Perlu Revisi...' },
  { value: 'ready_to_post', label: 'Ready to Post' },
  { value: 'sudah_diposting', label: 'Sudah Diposting' },
  { value: 'dibatalkan', label: 'Dibatalkan' },
]

const filters = reactive({
  account_id: 'all',
  platform: 'all',
  pillar_id: 'all',
  source: 'all',
  division: 'all',
  status: 'all',
  overdue_only: false,
  unassigned_only: false,
  assigned_to_me: false,
  has_result: false,
  search: '',
  page: 1,
  per_page: 15,
})

const quickTab = ref<'all' | 'unassigned' | 'mine' | 'division' | 'has_result' | 'in_progress'>('all')

function selectQuickTab(tab: typeof quickTab.value) {
  quickTab.value = tab
  filters.unassigned_only = tab === 'unassigned'
  filters.assigned_to_me = tab === 'mine'
  filters.has_result = tab === 'has_result'
  filters.source = tab === 'division' ? 'request_divisi' : 'all'
  filters.status = tab === 'in_progress' ? 'proses' : 'all'
  filters.page = 1
  loadRequests()
}

const pagination = reactive({
  current_page: 1,
  last_page: 1,
  per_page: 15,
  total: 0,
  from: 0,
  to: 0,
})

const requestKpiStats = computed(() => {
  const total = pagination.total || requests.value.length
  let inProgress = 0
  let inRevision = 0
  let readyToPost = 0
  let overdue = 0
  
  requests.value.forEach(r => {
    if (r.status === 'proses') inProgress++
    if (r.status === 'revisi') inRevision++
    if (r.status === 'ready_to_post' || r.status === 'selesai' || r.status === 'sudah_diposting') readyToPost++
    if (isOverdue(r)) overdue++
  })

  return { total, inProgress, inRevision, readyToPost, overdue }
})

// Modal Buat Request Baru (Untuk Pemohon Divisi & Tim Internal)
const showCreateModal = ref(false)
const createLoading = ref(false)
const createError = ref<string | null>(null)

const divisionList = [
  'HR & People',
  'Sales & Marketing',
  'Project & B2B',
  'R&D & Produk',
  'Operasional & Jaringan Cabang',
  'Pabrik / Produksi',
  'Corporate Secretary & Legal',
  'Umum'
]

const requestForm = reactive({
  title: '',
  division: authStore.user?.division || 'Umum',
  objective: 'Edukasi Produk',
  platform: 'instagram',
  format: 'Reels / Video Vertikal',
  target_product: 'Baja Ringan Kencana',
  priority: 'normal',
  deadline_at: '',
  brief: '',
  references: [''],
})

function openCreateModal() {
  requestForm.title = ''
  requestForm.division = authStore.user?.division || 'Umum'
  requestForm.objective = 'Edukasi Produk'
  requestForm.platform = 'instagram'
  requestForm.format = 'Reels / Video Vertikal'
  requestForm.target_product = 'Baja Ringan Kencana'
  requestForm.priority = 'normal'
  const nextWeek = new Date()
  nextWeek.setDate(nextWeek.getDate() + 7)
  requestForm.deadline_at = nextWeek.toISOString().slice(0, 10)
  requestForm.brief = ''
  requestForm.references = ['']
  createError.value = null
  showCreateModal.value = true
}

function addReferenceField() {
  requestForm.references.push('')
}

function removeReferenceField(index: number) {
  if (requestForm.references.length > 1) {
    requestForm.references.splice(index, 1)
  } else {
    requestForm.references[0] = ''
  }
}

async function submitCreateRequest() {
  if (!requestForm.title.trim()) {
    createError.value = 'Judul / topik kebutuhan konten wajib diisi.'
    return
  }
  if (!requestForm.brief.trim()) {
    createError.value = 'Rincian brief atau poin pesan wajib diisi.'
    return
  }
  if (!requestForm.deadline_at) {
    createError.value = 'Tenggat waktu kebutuhan konten wajib diisi.'
    return
  }

  createLoading.value = true
  createError.value = null

  try {
    await socmedApi.createRequest({
      content_type: 'organik',
      title: requestForm.title.trim(),
      division: requestForm.division,
      objective: requestForm.objective,
      platform: requestForm.platform,
      format: requestForm.format,
      target_product: requestForm.target_product,
      priority: requestForm.priority,
      deadline_at: requestForm.deadline_at,
      brief: requestForm.brief.trim(),
      references: requestForm.references.filter(r => r.trim() !== ''),
    })

    showCreateModal.value = false
    await loadRequests()
  } catch (err: any) {
    createError.value = err.response?.data?.message || 'Gagal mengajukan request konten.'
  } finally {
    createLoading.value = false
  }
}

// Modal Review & Ganti Status
const showStatusModal = ref(false)
const selectedRequest = ref<any>(null)
const targetStatus = ref('proses')
const statusNote = ref('')
const statusSubmitting = ref(false)
const statusError = ref<string | null>(null)

// Modal & Inline Drawer Upload Hasil Produksi
const showUploadModal = ref(false)
const showDrawerUploadPanel = ref(false)
const drawerUploadSectionRef = ref<HTMLElement | null>(null)
const uploadTarget = ref<any>(null)
const uploadLink = ref('')
const uploadFile = ref<File | null>(null)
const uploadSubmitting = ref(false)

// Drawer Detail
const showDetailDrawer = ref(false)

// Search debounce
let searchDebounce: any = null
function handleSearchInput() {
  clearTimeout(searchDebounce)
  searchDebounce = setTimeout(() => {
    filters.page = 1
    loadRequests()
  }, 350)
}

function onFilterChange() {
  filters.page = 1
  loadRequests()
}

function goToPage(page: number) {
  if (page < 1 || page > pagination.last_page || page === pagination.current_page) return
  filters.page = page
  loadRequests()
}

// Compute visible page numbers with ellipses
const visiblePages = computed(() => {
  const current = pagination.current_page
  const last = pagination.last_page
  const delta = 1
  const pages: (number | string)[] = []

  for (let i = 1; i <= last; i++) {
    if (i === 1 || i === last || (i >= current - delta && i <= current + delta)) {
      pages.push(i)
    } else if (pages[pages.length - 1] !== '...') {
      pages.push('...')
    }
  }
  return pages
})

async function loadInitial() {
  try {
    const [pRes, teamRes, accRes] = await Promise.all([
      socmedApi.getPillars(),
      socmedApi.getProductionTeam().catch(() => []),
      socmedApi.getAccounts().catch(() => [])
    ])
    pillars.value = pRes
    productionTeam.value = teamRes || []
    accounts.value = accRes || []
  } catch (e) {
    console.error('Failed to load initial data:', e)
  }
}

async function loadProductionTeam() {
  teamLoading.value = true
  try {
    const res = await socmedApi.getProductionTeam()
    productionTeam.value = res || []
  } catch (e) {
    console.error('Failed to load production team:', e)
  } finally {
    teamLoading.value = false
  }
}

async function handlePicChange(item: any, event: Event) {
  const select = event.target as HTMLSelectElement
  const newPicId = select.value ? Number(select.value) : null
  const oldPicId = item.assigned_to

  if (newPicId === oldPicId) return

  item.updatingPic = true
  try {
    await socmedApi.assignRequestPic(item.id, newPicId)
    item.assigned_to = newPicId
    item.assignee = newPicId ? productionTeam.value.find(p => p.id === newPicId) || null : null

    if (showDetailDrawer.value && selectedRequest.value?.id === item.id) {
      selectedRequest.value.assigned_to = newPicId
      selectedRequest.value.assignee = item.assignee
    }
    loadProductionTeam()
  } catch (err: any) {
    select.value = oldPicId ? String(oldPicId) : ''
    alert('Gagal menugaskan PIC: ' + (err.response?.data?.message || err.message))
  } finally {
    item.updatingPic = false
  }
}

function openTeamModal() {
  teamError.value = null
  teamSuccess.value = null
  newPicForm.name = ''
  newPicForm.username = ''
  newPicForm.email = ''
  newPicForm.password = ''
  newPicForm.phone = ''
  showTeamModal.value = true
  loadProductionTeam()
}

async function submitCreatePic() {
  if (!newPicForm.name.trim()) {
    teamError.value = 'Nama anggota PIC wajib diisi.'
    return
  }

  teamSubmitting.value = true
  teamError.value = null
  teamSuccess.value = null
  try {
    await socmedApi.createProductionTeam(newPicForm)
    teamSuccess.value = `Anggota PIC '${newPicForm.name}' berhasil ditambahkan ke tim produksi.`
    newPicForm.name = ''
    newPicForm.username = ''
    newPicForm.email = ''
    newPicForm.password = ''
    newPicForm.phone = ''
    await loadProductionTeam()
    loadRequests()
  } catch (e: any) {
    teamError.value = e.response?.data?.message || 'Gagal menambahkan anggota PIC.'
  } finally {
    teamSubmitting.value = false
  }
}

async function handleDeletePic(member: any) {
  const confirmed = window.confirm(`Hapus '${member.name}' dari daftar tim produksi? Semua request konten yang sedang ditugaskan ke PIC ini akan dikosongkan penugasannya.`)
  if (!confirmed) return

  try {
    await socmedApi.deleteProductionTeam(member.id)
    await loadProductionTeam()
    loadRequests()
    if (selectedRequest.value?.assigned_to === member.id) {
      selectedRequest.value.assigned_to = null
      selectedRequest.value.assignee = null
    }
  } catch (e: any) {
    alert('Gagal menghapus anggota PIC: ' + (e.response?.data?.message || e.message))
  }
}

async function loadRequests(pageNumber?: number) {
  if (pageNumber) {
    filters.page = pageNumber
  }
  loading.value = true
  try {
    const res = await socmedApi.getRequests({
      account_id: filters.account_id,
      platform: filters.platform,
      pillar_id: filters.pillar_id,
      source: !authStore.isContentRequester && filters.source !== 'all' ? filters.source : undefined,
      division: !authStore.isContentRequester && filters.division !== 'all' ? filters.division : undefined,
      status: filters.status,
      overdue_only: filters.overdue_only,
      unassigned_only: !authStore.isContentRequester && filters.unassigned_only ? 1 : undefined,
      assigned_to_me: !authStore.isContentRequester && filters.assigned_to_me ? 1 : undefined,
      has_result: filters.has_result ? 1 : undefined,
      search: filters.search,
      page: filters.page,
      per_page: filters.per_page,
    })

    if (res && res.data && Array.isArray(res.data)) {
      requests.value = res.data
      pagination.current_page = res.current_page || filters.page
      pagination.last_page = res.last_page || 1
      pagination.total = res.total ?? res.data.length
      pagination.per_page = res.per_page || filters.per_page
      pagination.from = res.from ?? ((filters.page - 1) * filters.per_page + (res.data.length > 0 ? 1 : 0))
      pagination.to = res.to ?? (pagination.from + res.data.length - 1)
    } else if (Array.isArray(res)) {
      requests.value = res
      pagination.current_page = 1
      pagination.last_page = 1
      pagination.total = res.length
      pagination.per_page = res.length || filters.per_page
      pagination.from = res.length > 0 ? 1 : 0
      pagination.to = res.length
    }
  } catch (e) {
    console.error('Failed to load requests:', e)
  } finally {
    loading.value = false
  }
}

function openStatusChange(item: any, newStatus: string) {
  selectedRequest.value = item
  targetStatus.value = newStatus
  statusNote.value = ''
  statusError.value = null
  showStatusModal.value = true
}

// Handler Dropdown Status langsung di baris tabel / kartu
async function handleStatusDropdownChange(item: any, event: Event) {
  const select = event.target as HTMLSelectElement
  const newStatus = select.value
  const oldStatus = item.status

  if (newStatus === oldStatus) return

  // Status revisi WAJIB mengisi catatan perbaikan melalui modal
  if (newStatus === 'revisi') {
    select.value = oldStatus // kembalikan tampilan sementara
    openStatusChange(item, 'revisi')
    return
  }

  // Update status langsung secara reaktif
  item.updatingStatus = true
  try {
    await socmedApi.updateRequestStatus(item.id, newStatus)
    item.status = newStatus
    if (showDetailDrawer.value && selectedRequest.value?.id === item.id) {
      selectedRequest.value.status = newStatus
    }
  } catch (err: any) {
    select.value = oldStatus
    alert('Gagal mengubah status: ' + (err.response?.data?.message || err.message))
  } finally {
    item.updatingStatus = false
    loadRequests()
  }
}

async function submitStatusChange() {
  if (targetStatus.value === 'revisi' && !statusNote.value.trim()) {
    statusError.value = 'Catatan revisi WAJIB diisi agar tim produksi mengetahui hal yang perlu diperbaiki.'
    return
  }

  statusSubmitting.value = true
  statusError.value = null
  try {
    await socmedApi.updateRequestStatus(selectedRequest.value.id, targetStatus.value, statusNote.value)
    showStatusModal.value = false
    loadRequests()
    if (showDetailDrawer.value && selectedRequest.value) {
      try {
        const updated = await socmedApi.getRequest(selectedRequest.value.id)
        if (updated) selectedRequest.value = updated
      } catch {}
    }
  } catch (e: any) {
    statusError.value = e.response?.data?.message || 'Gagal mengubah status.'
  } finally {
    statusSubmitting.value = false
  }
}

function openUploadResult(item: any, inlineInDrawer = false) {
  uploadTarget.value = item
  uploadLink.value = item.result_link || ''
  uploadFile.value = null
  if (inlineInDrawer) {
    showUploadModal.value = false
    showDrawerUploadPanel.value = true
    nextTick(() => {
      drawerUploadSectionRef.value?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    })
  } else {
    showDrawerUploadPanel.value = false
    showUploadModal.value = true
  }
}

function handleFileChange(e: any) {
  if (e.target.files && e.target.files[0]) {
    uploadFile.value = e.target.files[0]
  }
}

async function submitUploadResult() {
  if (!uploadTarget.value) return
  if (!uploadLink.value && !uploadFile.value) {
    alert('Harap masukkan URL Google Drive atau pilih file hasil karya.')
    return
  }

  uploadSubmitting.value = true
  try {
    const formData = new FormData()
    if (uploadLink.value) formData.append('result_link', uploadLink.value)
    if (uploadFile.value) formData.append('result_file', uploadFile.value)

    await socmedApi.uploadResult(uploadTarget.value.id, formData)
    showUploadModal.value = false
    showDrawerUploadPanel.value = false
    loadRequests()
    if (showDetailDrawer.value && selectedRequest.value?.id === uploadTarget.value.id) {
      try {
        const updated = await socmedApi.getRequest(uploadTarget.value.id)
        if (updated) selectedRequest.value = updated
      } catch {}
    }
  } catch (e: any) {
    alert('Gagal mengunggah hasil karya: ' + (e.response?.data?.message || e.message))
  } finally {
    uploadSubmitting.value = false
  }
}

const downloadingId = ref<number | null>(null)
async function handleDownloadResult(item: any) {
  if (!item?.id || downloadingId.value === item.id) return
  downloadingId.value = item.id
  try {
    await socmedApi.downloadResult(item.id, item.title || `hasil-konten-${item.id}`)
  } catch (e: any) {
    alert('Gagal mengunduh file hasil karya: ' + (e.response?.data?.message || e.message))
  } finally {
    downloadingId.value = null
  }
}

async function openDetail(item: any) {
  selectedRequest.value = item
  showDrawerUploadPanel.value = false
  showDetailDrawer.value = true
  detailLoading.value = true
  try {
    const fullData = await socmedApi.getRequest(item.id)
    if (fullData) {
      selectedRequest.value = fullData
    }
  } catch (err) {
    console.warn('Could not load full detail, using item from list:', err)
  } finally {
    detailLoading.value = false
  }
}

function isOverdue(item: any) {
  if (!item?.deadline_at) return false
  if (['ready_to_post', 'sudah_diposting', 'tracking_selesai', 'dibatalkan'].includes(item.status)) return false
  return new Date(item.deadline_at) < new Date()
}

function formatDate(dateStr?: string) {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

function getPlatformBadge(platform: string) {
  switch (platform?.toLowerCase()) {
    case 'instagram':
      return { label: 'Instagram', class: 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/40 dark:text-pink-300 dark:border-pink-800' }
    case 'tiktok':
      return { label: 'TikTok', class: 'bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700' }
    case 'youtube':
      return { label: 'YouTube', class: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800' }
    default:
      return { label: platform || '-', class: 'bg-slate-50 text-slate-700 border-slate-200' }
  }
}

function getPriorityBadge(priority: string) {
  switch (priority) {
    case 'urgent': return { text: 'Urgent', color: 'bg-red-100 text-red-700 border-red-200 font-bold' }
    case 'high': return { text: 'Tinggi', color: 'bg-orange-100 text-orange-700 border-orange-200' }
    case 'normal': return { text: 'Normal', color: 'bg-blue-50 text-blue-700 border-blue-200' }
    case 'low': return { text: 'Rendah', color: 'bg-slate-100 text-slate-600 border-slate-200' }
    default: return { text: priority || 'Normal', color: 'bg-slate-100 text-slate-600 border-slate-200' }
  }
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'request_baru': return { text: 'Request Baru', color: 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800' }
    case 'proses': return { text: 'Proses Produksi', color: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800' }
    case 'selesai': return { text: 'Selesai', color: 'bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800' }
    case 'revisi': return { text: 'Perlu Revisi', color: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800' }
    case 'ready_to_post': return { text: 'Ready to Post', color: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800' }
    case 'sudah_diposting': return { text: 'Sudah Diposting', color: 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800' }
    case 'dibatalkan': return { text: 'Dibatalkan', color: 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800' }
    case 'tracking_selesai': return { text: 'Tracking Selesai', color: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700' }
    default: return { text: status, color: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700' }
  }
}

onMounted(() => {
  // Sync URL query parameters if present (e.g. ?overdue_only=true)
  if (route.query.overdue_only === 'true' || route.query.overdue_only === '1') {
    filters.overdue_only = true
  }
  if (route.query.status && typeof route.query.status === 'string') {
    filters.status = route.query.status
  }
  if (route.query.platform && typeof route.query.platform === 'string') {
    filters.platform = route.query.platform
  }
  loadInitial()
  loadRequests()
})
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto pb-12">
    <!-- Top Page Header -->
    <PageHeader
      :title="authStore.isContentRequester ? 'Pengajuan Konten Divisi' : 'Request &amp; Produksi Konten'"
      :subtitle="authStore.isContentRequester ? 'Ajukan kebutuhan konten media sosial divisi Anda dan pantau status produksi hingga tayang secara transparan' : 'Workflow visualitator & editorial: Request Baru → Proses → Selesai → Revisi → Ready to Post'"
      :totalCount="pagination.total"
      :totalLabel="authStore.isContentRequester ? 'Pengajuan' : 'Request'"
    >
      <template #actions>
        <!-- Tombol Buat Request Baru (Dapat diakses Pemohon Divisi, Analyst, dan Admin) -->
        <button
          v-if="!authStore.isProductionTeam"
          type="button"
          @click="openCreateModal"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Buat Request</span>
        </button>

        <!-- Tombol Kelola Tim PIC (Hanya untuk Analyst / Admin) -->
        <button
          v-if="!authStore.isProductionTeam && !authStore.isContentRequester"
          type="button"
          @click="openTeamModal"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 text-xs font-semibold shadow-xs transition cursor-pointer dark:hover:bg-slate-800"
          title="Kelola Tim PIC Produksi"
        >
          <Users class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
          <span>Tim PIC</span>
        </button>
      </template>

      <template #right>
        <button
          @click="() => loadRequests()"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-semibold transition cursor-pointer"
          title="Segarkan Data"
        >
          <RotateCcw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
          <span>Segarkan</span>
        </button>
      </template>
    </PageHeader>

    <!-- KPI Metric Cards Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- Total Antrean Request -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
          <Layers class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {{ authStore.isContentRequester ? 'Total Pengajuan' : 'Total Request' }}
          </div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ requestKpiStats.total }} <span class="text-xs font-normal text-slate-400">Item</span></div>
          <div class="text-xs text-slate-500 mt-1 dark:text-slate-400">
            <span>{{ authStore.isContentRequester ? 'Pengajuan divisi' : 'Antrean aktif' }}</span>
          </div>
        </div>
      </div>

      <!-- Sedang Diproses -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
          <Clock class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Sedang Diproses</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ requestKpiStats.inProgress }} <span class="text-xs font-normal text-blue-600 font-semibold">Proses</span></div>
          <div class="text-xs text-slate-500 mt-1 dark:text-slate-400">
            <span>Dikerjakan tim kreatif</span>
          </div>
        </div>
      </div>

      <!-- Perlu Revisi / Feedback -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
          <RotateCcw class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {{ authStore.isContentRequester ? 'Perlu Feedback' : 'Perlu Revisi' }}
          </div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ requestKpiStats.inRevision }} <span class="text-xs font-normal text-amber-600 font-semibold">Catatan</span></div>
          <div class="text-xs text-slate-500 mt-1 dark:text-slate-400">
            <span>{{ authStore.isContentRequester ? 'Perlu review pemohon' : 'Menunggu feedback' }}</span>
          </div>
        </div>
      </div>

      <!-- Card 4: Siap Tayang / Overdue -->
      <div v-if="authStore.isContentRequester" class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <CheckCircle2 class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Siap Tayang</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5 text-emerald-600">{{ requestKpiStats.readyToPost }} <span class="text-xs font-normal text-slate-400">Konten</span></div>
          <div class="text-xs text-slate-500 mt-1 dark:text-slate-400">
            <span class="text-emerald-700 font-semibold dark:text-emerald-300">Siap publikasi</span>
          </div>
        </div>
      </div>

      <div v-else class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
          <AlertTriangle class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Lewat Deadline</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5" :class="requestKpiStats.overdue > 0 ? 'text-rose-600' : ''">{{ requestKpiStats.overdue }} <span class="text-xs font-normal text-slate-400">Overdue</span></div>
          <div class="text-xs text-slate-500 mt-1 dark:text-slate-400">
            <span v-if="requestKpiStats.overdue > 0" class="text-rose-600 font-semibold">Perlu eskalasi</span>
            <span v-else class="text-emerald-700 font-semibold dark:text-emerald-300">SLA terpenuhi</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Filter & Toolbar Bar -->
    <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3">
        <!-- Search Input -->
        <div class="relative w-full sm:w-80">
          <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            v-model="filters.search"
            @input="handleSearchInput"
            type="text"
            placeholder="Cari brief, judul, target..."
            class="w-full bg-slate-50 dark:bg-slate-800 text-xs pl-9 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-red-500 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder-slate-500"
          />
        </div>

        <div class="flex items-center space-x-2">
          <!-- Overdue Checkbox Pill -->
          <label class="flex items-center space-x-2 text-xs font-medium cursor-pointer px-3 py-1.5 rounded-lg border transition" :class="filters.overdue_only ? 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800' : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'">
            <input type="checkbox" v-model="filters.overdue_only" @change="onFilterChange" class="rounded text-red-600 focus:ring-red-500 text-slate-800 dark:text-slate-100" />
            <span>Overdue</span>
          </label>

          <!-- View Switcher (Table vs Grid) -->
          <div class="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-lg border border-slate-200/80 dark:border-slate-700">
            <button
              type="button"
              @click="viewMode = 'table'"
              :class="viewMode === 'table' ? 'bg-white dark:bg-slate-700 text-[#C8102E] shadow-xs' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'"
              class="px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer"
              title="Tampilan Tabel"
            >
              <TableIcon class="w-3.5 h-3.5" />
              <span>Tabel</span>
            </button>
            <button
              type="button"
              @click="viewMode = 'grid'"
              :class="viewMode === 'grid' ? 'bg-white dark:bg-slate-700 text-[#C8102E] shadow-xs' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'"
              class="px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition cursor-pointer"
              title="Tampilan Kartu / Grid"
            >
              <LayoutGrid class="w-3.5 h-3.5" />
              <span>Kartu</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Quick Queue Tabs -->
      <div class="flex flex-wrap items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-slate-800 text-xs">
        <template v-if="authStore.isContentRequester">
          <button
            type="button"
            @click="selectQuickTab('all')"
            :class="quickTab === 'all' ? 'bg-slate-900 dark:bg-slate-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'"
            class="px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer"
          >
            Semua
          </button>
          <button
            type="button"
            @click="selectQuickTab('in_progress')"
            :class="quickTab === 'in_progress' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'"
            class="px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer"
          >
            Diproses
          </button>
          <button
            type="button"
            @click="selectQuickTab('has_result')"
            :class="quickTab === 'has_result' ? 'bg-teal-600 text-white' : 'bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300 border border-teal-200/70 dark:border-teal-800/60 hover:bg-teal-100'"
            class="px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer flex items-center gap-1.5"
          >
            <Download class="w-3.5 h-3.5" />
            <span>Hasil Siap</span>
          </button>
        </template>
        <template v-else>
          <button
            type="button"
            @click="selectQuickTab('all')"
            :class="quickTab === 'all' ? 'bg-slate-900 dark:bg-slate-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'"
            class="px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer"
          >
            Semua
          </button>
          <button
            type="button"
            @click="selectQuickTab('unassigned')"
            :class="quickTab === 'unassigned' ? 'bg-amber-600 text-white' : 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border border-amber-200/70 hover:bg-amber-100'"
            class="px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer"
          >
            Belum Ada PIC
          </button>
          <button
            type="button"
            @click="selectQuickTab('mine')"
            :class="quickTab === 'mine' ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'"
            class="px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer"
          >
            Tugas Saya
          </button>
          <button
            type="button"
            @click="selectQuickTab('division')"
            :class="quickTab === 'division' ? 'bg-[#C8102E] text-white' : 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 border border-rose-200/70 hover:bg-rose-100'"
            class="px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer"
          >
            Request Divisi
          </button>
          <button
            type="button"
            @click="selectQuickTab('has_result')"
            :class="quickTab === 'has_result' ? 'bg-teal-600 text-white' : 'bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-300 border border-teal-200/70 hover:bg-teal-100'"
            class="px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer flex items-center gap-1.5"
          >
            <Download class="w-3.5 h-3.5" />
            <span>Hasil Siap</span>
          </button>
        </template>
      </div>

      <!-- Second Line: Dropdowns -->
      <div class="flex flex-wrap items-center gap-2 pt-1 text-xs">
        <!-- Sumber Filter -->
        <select
          v-if="!authStore.isContentRequester"
          v-model="filters.source"
          @change="onFilterChange"
          class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium"
        >
          <option value="all">Semua Sumber</option>
          <option value="planning_internal">Planning Sosmed</option>
          <option value="request_divisi">Request Divisi</option>
        </select>

        <!-- Divisi Filter -->
        <select
          v-if="!authStore.isContentRequester"
          v-model="filters.division"
          @change="onFilterChange"
          class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium"
        >
          <option value="all">Semua Divisi</option>
          <option v-for="d in divisionList" :key="d" :value="d">{{ d }}</option>
        </select>

        <!-- Platform Filter -->
        <select
          v-model="filters.platform"
          @change="onFilterChange"
          class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium"
        >
          <option value="all">Semua Platform</option>
          <option value="instagram">Instagram</option>
          <option value="tiktok">TikTok</option>
          <option value="youtube">YouTube</option>
        </select>

        <!-- Akun Filter -->
        <select
          v-model="filters.account_id"
          @change="onFilterChange"
          class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium"
        >
          <option value="all">Semua Akun</option>
          <option v-for="acc in accounts" :key="acc.id" :value="acc.id">
            {{ acc.account_name }} ({{ acc.account_handle }})
          </option>
        </select>

        <!-- Status Filter -->
        <select
          v-model="filters.status"
          @change="onFilterChange"
          class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium"
        >
          <option value="all">Semua Status</option>
          <option value="request_baru">Request Baru</option>
          <option value="proses">Sedang Diproses</option>
          <option value="selesai">Selesai Produksi</option>
          <option value="revisi">Perlu Revisi</option>
          <option value="ready_to_post">Ready to Post</option>
          <option value="sudah_diposting">Sudah Diposting</option>
          <option value="dibatalkan">Dibatalkan</option>
        </select>

        <!-- Per-Page Selector -->
        <select
          v-model="filters.per_page"
          @change="onFilterChange"
          class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium"
          title="Jumlah baris per halaman"
        >
          <option :value="10">10 baris</option>
          <option :value="15">15 baris</option>
          <option :value="25">25 baris</option>
          <option :value="50">50 baris</option>
        </select>
      </div>
    </div>

    <!-- ============================================================= -->
    <!-- 1. TAMPILAN TABEL (PRIMARY VIEW DENGAN STATUS DROPDOWN) -->
    <!-- ============================================================= -->
    <div v-if="viewMode === 'table'" class="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-lg shadow-xs overflow-hidden">
      <!-- Card Header -->
      <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center shrink-0">
            <Layers class="w-4 h-4" />
          </div>
          <div>
            <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Daftar Request</h3>
          </div>
        </div>
      </div>
      <div class="overflow-x-auto min-h-[300px]">
        <table class="w-full text-left border-collapse text-xs">
          <thead class="bg-slate-50/80 dark:bg-slate-800/80 border-b border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 select-none">
            <tr>
              <th class="px-4 py-3.5 font-semibold w-12 text-center">#</th>
              <th class="px-4 py-3.5 font-semibold min-w-[240px]">Konten</th>
              <th class="px-4 py-3.5 font-semibold min-w-[140px]">Platform &amp; Pillar</th>
              <th class="px-3 py-3.5 font-semibold text-center">Format</th>
              <th class="px-4 py-3.5 font-semibold min-w-[130px]">PIC</th>
              <th class="px-4 py-3.5 font-semibold text-center min-w-[120px]">Deadline</th>
              <th class="px-4 py-3.5 font-semibold text-center min-w-[150px]">Status</th>
              <th class="px-4 py-3.5 font-semibold text-center min-w-[110px]">Hasil</th>
              <th class="px-4 py-3.5 font-semibold text-right min-w-[100px]">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800/60">
            <!-- Loading Row -->
            <tr v-if="loading">
              <td colspan="9" class="p-12 text-center text-slate-400">
                <div class="flex flex-col items-center justify-center space-y-2">
                  <div class="w-6 h-6 border-2 border-rose-500 border-t-transparent rounded-full animate-spin"></div>
                  <span class="text-xs">Memuat daftar pengerjaan konten...</span>
                </div>
              </td>
            </tr>

            <!-- Empty Row -->
            <tr v-else-if="requests.length === 0">
              <td colspan="9" class="p-12 text-center text-slate-400">
                <div class="flex flex-col items-center justify-center space-y-2">
                  <FileText class="w-8 h-8 text-slate-300 dark:text-slate-600" />
                  <span class="text-xs">Tidak ada request produksi yang ditemukan.</span>
                </div>
              </td>
            </tr>

            <!-- Data Rows -->
            <tr
              v-else
              v-for="(item, idx) in requests"
              :key="item.id"
              class="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors group"
              :class="isOverdue(item) ? 'bg-rose-50/20 dark:bg-rose-950/10' : ''"
            >
              <!-- Index Number -->
              <td class="px-4 py-3.5 text-center font-mono text-slate-400 text-xs">
                {{ (pagination.from || 1) + idx }}
              </td>

              <!-- Konten / Judul -->
              <td class="px-4 py-3.5">
                <div
                  @click="openDetail(item)"
                  class="font-semibold text-slate-900 dark:text-white group-hover:text-rose-600 dark:group-hover:text-rose-400 transition-colors cursor-pointer text-xs line-clamp-1"
                  :title="item.title"
                >
                  {{ item.title }}
                </div>
                <div v-if="item.objective || item.brief" class="text-xs text-slate-400 line-clamp-1 mt-0.5" :title="item.objective || item.brief">
                  {{ item.objective || item.brief }}
                </div>
                <div class="flex items-center gap-1.5 mt-1 flex-wrap">
                  <span
                    v-if="!authStore.isContentRequester"
                    class="inline-flex items-center text-xs font-semibold px-1.5 py-0.5 rounded border"
                    :class="(item.source === 'request_divisi' || item.division)
                      ? 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border-rose-200/60 dark:border-rose-900/60'
                      : 'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200/60 dark:border-indigo-900/60'"
                  >
                    {{ (item.source === 'request_divisi' || item.division) ? `Request Divisi${item.division ? ' · ' + item.division : ''}` : 'Planning Sosmed' }}
                  </span>
                  <span v-else-if="item.division" class="inline-flex items-center text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200/60 dark:border-rose-900/60 px-1.5 py-0.5 rounded">
                    {{ item.division }}
                  </span>
                  <span v-if="item.target_product" class="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded font-medium">
                    <Package class="w-3 h-3 text-slate-400" />
                    <span>{{ item.target_product }}</span>
                  </span>
                  <span v-if="item.priority && item.priority !== 'normal'" class="inline-flex items-center text-xs uppercase px-1.5 py-0.5 rounded border" :class="getPriorityBadge(item.priority).color">
                    {{ item.priority }}
                  </span>
                </div>
              </td>

              <!-- Platform & Pilar -->
              <td class="px-4 py-3.5">
                <div class="flex flex-col gap-1 items-start">
                  <div class="flex items-center gap-1 flex-wrap">
                    <span class="text-xs font-semibold uppercase px-2 py-0.5 rounded-md border" :class="getPlatformBadge(item.platform).class">
                      {{ item.platform }}
                    </span>
                    <span
                      v-if="item.account"
                      class="text-xs font-semibold px-1.5 py-0.5 rounded-md bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800"
                      :title="item.account.account_name"
                    >
                      {{ item.account.account_handle }}
                    </span>
                  </div>
                  <span
                    v-if="item.pillar?.name"
                    class="text-xs font-semibold px-2 py-0.5 rounded-md truncate max-w-[130px]"
                    :style="{ backgroundColor: `${item.pillar?.color || '#64748b'}15`, color: item.pillar?.color || '#64748b' }"
                    :title="item.pillar?.name"
                  >
                    {{ item.pillar?.name }}
                  </span>
                </div>
              </td>

              <!-- Format -->
              <td class="px-3 py-3.5 text-center">
                <span class="inline-block text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-md whitespace-nowrap">
                  {{ item.format }}
                </span>
              </td>

              <!-- PIC (Assignee) -->
              <td class="px-4 py-3.5">
                <div class="relative min-w-[150px]">
                  <div v-if="item.updatingPic" class="flex items-center space-x-1.5 text-xs text-slate-400 py-1">
                    <Loader2 class="w-3.5 h-3.5 animate-spin text-rose-500" />
                    <span>Menyimpan...</span>
                  </div>
                  <div v-else class="flex items-center space-x-1.5">
                    <div
                      v-if="item.assignee?.name"
                      class="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 flex items-center justify-center font-semibold text-xs shrink-0"
                    >
                      {{ item.assignee.name.charAt(0).toUpperCase() }}
                    </div>
                    <div
                      v-else
                      class="w-6 h-6 rounded-full bg-slate-50 dark:bg-slate-800/50 text-slate-400 border border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center text-xs shrink-0"
                    >
                      <UserIcon class="w-3 h-3" />
                    </div>

                    <!-- Display untuk Content Requester: Hanya baca PIC -->
                    <span v-if="authStore.isContentRequester" class="text-xs font-medium text-slate-700 dark:text-slate-300 truncate max-w-[135px]">
                      {{ item.assignee?.name || 'Menunggu PIC' }}
                    </span>

                    <!-- Dropdown Select PIC untuk Tim Internal / Analyst -->
                    <select
                      v-else
                      :value="item.assigned_to || ''"
                      @change="handlePicChange(item, $event)"
                      class="text-xs bg-slate-50/80 dark:bg-slate-800/80 py-1 pl-1.5 pr-6 rounded-lg border border-slate-200/60 dark:border-slate-700/60 hover:border-slate-300 dark:hover:border-slate-600 focus:border-rose-400 focus:bg-white dark:focus:bg-slate-800 focus:outline-hidden transition-all truncate cursor-pointer font-medium max-w-[135px] text-slate-800 dark:text-slate-100"
                      :class="item.assignee?.name ? 'text-slate-800 dark:text-slate-200' : 'text-slate-400 italic'"
                      :title="item.assignee?.name ? 'Ditugaskan: ' + item.assignee.name + ' (Klik untuk ubah)' : 'Belum ditugaskan (Klik untuk pilih PIC)'"
                    >
                      <option value="" class="text-slate-400 italic bg-white dark:bg-slate-800">
                        — Belum Ditugaskan —
                      </option>
                      <option
                        v-for="member in productionTeam"
                        :key="member.id"
                        :value="member.id"
                        class="text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800 font-normal"
                      >
                        {{ member.name }} ({{ member.active_tasks_count ?? 0 }} aktif)
                      </option>
                    </select>
                  </div>
                </div>
              </td>

              <!-- Deadline -->
              <td class="px-4 py-3.5 text-center whitespace-nowrap">
                <div class="text-xs font-medium" :class="isOverdue(item) ? 'text-rose-600 font-semibold' : 'text-slate-700 dark:text-slate-300'">
                  {{ formatDate(item.deadline_at) }}
                </div>
                <span v-if="isOverdue(item)" class="inline-block text-xs font-semibold px-1.5 py-0.5 rounded bg-rose-600 text-white mt-0.5">
                  OVERDUE
                </span>
              </td>

              <!-- ============================================================= -->
              <!-- STATUS WORKFLOW SEBAGAI DROPDOWN INTERAKTIF -->
              <!-- ============================================================= -->
              <td class="px-4 py-3.5 text-center whitespace-nowrap">
                <!-- Badge Statis untuk Pemohon Divisi -->
                <span
                  v-if="authStore.isContentRequester"
                  class="text-xs font-semibold py-1.5 px-3 rounded-lg border tracking-wide inline-block shadow-2xs"
                  :class="getStatusBadge(item.status).color"
                >
                  {{ getStatusBadge(item.status).text }}
                </span>

                <!-- Dropdown Aktif untuk Analyst & Produksi -->
                <div v-else class="relative inline-flex items-center">
                  <select
                    :value="item.status"
                    @change="handleStatusDropdownChange(item, $event)"
                    :disabled="item.updatingStatus"
                    class="text-xs font-semibold py-1.5 pl-3 pr-7 rounded-lg border cursor-pointer focus:outline-hidden transition-all appearance-none text-left tracking-wide bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                    :class="[
                      getStatusBadge(item.status).color,
                      item.updatingStatus ? 'opacity-50 cursor-wait' : 'hover:brightness-95 dark:hover:brightness-110 shadow-2xs'
                    ]"
                    title="Klik untuk mengubah status workflow secara langsung"
                  >
                    <option
                      v-for="opt in statusOptions"
                      :key="opt.value"
                      :value="opt.value"
                      class="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 py-1 font-semibold"
                    >
                      {{ opt.label }}
                    </option>
                  </select>
                  <div v-if="item.updatingStatus" class="w-3 h-3 absolute right-2 pointer-events-none border-2 border-slate-500 border-t-transparent rounded-full animate-spin"></div>
                  <ChevronDown v-else class="w-3.5 h-3.5 absolute right-2 pointer-events-none opacity-60" />
                </div>
              </td>

              <!-- Hasil Karya -->
              <td class="px-4 py-3.5 text-center whitespace-nowrap">
                <div v-if="item.result_link || item.result_file_path" class="flex items-center justify-center flex-wrap gap-1">
                  <button
                    v-if="item.result_file_path"
                    type="button"
                    @click="handleDownloadResult(item)"
                    :disabled="downloadingId === item.id"
                    class="inline-flex items-center space-x-1 text-white bg-teal-600 hover:bg-teal-700 font-semibold text-xs px-2.5 py-1 rounded-md transition cursor-pointer disabled:opacity-50"
                    title="Unduh File Hasil Produksi"
                  >
                    <Download class="w-3 h-3" />
                    <span>{{ downloadingId === item.id ? 'Mengunduh...' : 'Unduh' }}</span>
                  </button>
                  <a
                    v-if="item.result_link"
                    :href="item.result_link"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center space-x-1 text-teal-700 dark:text-teal-300 hover:text-teal-800 font-semibold text-xs bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800/60 px-2 py-1 rounded-md transition hover:bg-teal-100"
                    title="Buka Link Hasil Karya"
                  >
                    <span>Link</span>
                    <ExternalLink class="w-2.5 h-2.5" />
                  </a>
                  <button
                    v-if="!authStore.isContentRequester"
                    @click="openUploadResult(item)"
                    class="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                    title="Unggah Ulang Hasil Karya"
                  >
                    <Upload class="w-3 h-3" />
                  </button>
                </div>
                <span
                  v-else-if="authStore.isContentRequester"
                  class="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                >
                  Menunggu
                </span>
                <button
                  v-else
                  @click="openUploadResult(item)"
                  class="inline-flex items-center space-x-1 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 border border-dashed border-slate-300 dark:border-slate-700 px-2 py-1 rounded-md text-xs hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
                  title="Upload Hasil Produksi"
                >
                  <Upload class="w-3 h-3" />
                  <span>Upload</span>
                </button>
              </td>

              <!-- Aksi (Detail) -->
              <td class="px-4 py-3.5 text-right whitespace-nowrap">
                <div class="flex items-center justify-end space-x-1.5">
                  <button
                    @click="openDetail(item)"
                    class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs transition border border-slate-200/80 dark:border-slate-700 shadow-2xs"
                    title="Lihat Detail Lengkap"
                  >
                    <Eye class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                    <span>Detail</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ============================================================= -->
    <!-- 2. TAMPILAN KARTU (GRID VIEW ALTERNATE DENGAN DROPDOWN STATUS) -->
    <!-- ============================================================= -->
    <div v-else-if="viewMode === 'grid'">
      <div v-if="loading" class="p-12 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
        Memuat daftar pengerjaan konten...
      </div>

      <div v-else-if="requests.length === 0" class="p-12 text-center text-xs text-slate-400 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
        Tidak ada request produksi yang ditemukan.
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <div
          v-for="item in requests"
          :key="item.id"
          class="bg-white dark:bg-slate-900 rounded-lg border transition-all shadow-2xs hover:shadow-md flex flex-col justify-between"
          :class="isOverdue(item) 
            ? 'border-red-300 dark:border-red-900/60 bg-red-50/10' 
            : 'border-slate-200/80 dark:border-slate-800'"
        >
          <!-- Card Top -->
          <div class="p-5 space-y-3">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span v-if="item.division" class="text-xs font-semibold px-1.5 py-0.5 rounded-full bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200/60 dark:border-rose-900/60">
                  {{ item.division }}
                </span>
                <span class="text-xs font-semibold uppercase px-2 py-0.5 rounded-full" :style="{ backgroundColor: `${item.pillar?.color}15`, color: item.pillar?.color }">
                  {{ item.platform }} • {{ item.pillar?.name }}
                </span>
                <span v-if="item.account" class="text-xs font-semibold px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800">
                  {{ item.account.account_handle }}
                </span>
              </div>

              <!-- Status di Kartu: Statis untuk Requester, Dropdown untuk Staff -->
              <span
                v-if="authStore.isContentRequester"
                class="text-xs font-semibold py-1 px-2.5 rounded-lg border shadow-2xs shrink-0"
                :class="getStatusBadge(item.status).color"
              >
                {{ getStatusBadge(item.status).text }}
              </span>
              <div v-else class="relative inline-flex items-center shrink-0">
                <select
                  :value="item.status"
                  @change="handleStatusDropdownChange(item, $event)"
                  :disabled="item.updatingStatus"
                  class="text-xs font-semibold py-1 pl-2 pr-6 rounded-lg border cursor-pointer focus:outline-hidden transition-all appearance-none bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                  :class="[
                    getStatusBadge(item.status).color,
                    item.updatingStatus ? 'opacity-50 cursor-wait' : 'hover:brightness-95'
                  ]"
                  title="Klik untuk mengubah status"
                >
                  <option
                    v-for="opt in statusOptions"
                    :key="opt.value"
                    :value="opt.value"
                    class="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 py-1"
                  >
                    {{ opt.label }}
                  </option>
                </select>
                <ChevronDown class="w-3 h-3 absolute right-1.5 pointer-events-none opacity-60" />
              </div>
            </div>

            <div>
              <h3 @click="openDetail(item)" class="font-semibold text-sm text-slate-900 dark:text-white hover:text-rose-600 cursor-pointer line-clamp-2">
                {{ item.title }}
              </h3>
              <p class="text-xs text-slate-400 mt-1 line-clamp-2">
                {{ item.objective }}
              </p>
            </div>

            <!-- Brief Preview Snippet -->
            <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
              <div class="font-semibold text-xs text-slate-500 uppercase tracking-wider dark:text-slate-400">Brief</div>
              <p class="line-clamp-3 italic">{{ item.brief }}</p>
            </div>

            <!-- Meta Info -->
            <div class="grid grid-cols-2 gap-2 text-xs text-slate-500 dark:text-slate-400">
              <div>
                <span class="text-slate-400">Format:</span>
                <p class="font-medium text-slate-700 dark:text-slate-300">{{ item.format }}</p>
              </div>
              <div>
                <span class="text-slate-400">PIC:</span>
                <select
                  :value="item.assigned_to || ''"
                  @change="handlePicChange(item, $event)"
                  class="w-full mt-0.5 text-xs bg-slate-50 dark:bg-slate-800 py-1 px-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium cursor-pointer"
                >
                  <option value="">Belum Ditugaskan</option>
                  <option v-for="member in productionTeam" :key="member.id" :value="member.id">
                    {{ member.name }} ({{ member.active_tasks_count ?? 0 }} aktif)
                  </option>
                </select>
              </div>
              <div>
                <span class="text-slate-400">Deadline:</span>
                <p class="font-semibold" :class="isOverdue(item) ? 'text-rose-600 font-semibold' : 'text-slate-700 dark:text-slate-300'">
                  {{ formatDate(item.deadline_at) }}
                </p>
              </div>
              <div>
                <span class="text-slate-400">Produk:</span>
                <p class="font-medium text-slate-700 dark:text-slate-300">{{ item.target_product || '-' }}</p>
              </div>
            </div>

            <!-- Hasil link jika ada -->
            <div v-if="item.result_link || item.result_file_path" class="p-2.5 rounded-lg bg-teal-50 dark:bg-teal-950/20 border border-teal-200 text-teal-700 dark:text-teal-300 text-xs flex items-center justify-between gap-2 flex-wrap">
              <span class="font-semibold flex items-center space-x-1.5">
                <CheckCircle2 class="w-3.5 h-3.5" />
                <span>Hasil Siap</span>
              </span>
              <div class="flex items-center gap-2">
                <button
                  v-if="item.result_file_path"
                  type="button"
                  @click="handleDownloadResult(item)"
                  class="inline-flex items-center gap-1 font-semibold bg-teal-600 hover:bg-teal-700 text-white px-2 py-1 rounded-md cursor-pointer"
                >
                  <Download class="w-3 h-3" />
                  <span>Unduh</span>
                </button>
                <a
                  v-if="item.result_link"
                  :href="item.result_link"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="font-semibold underline hover:no-underline"
                >
                  Link &rarr;
                </a>
              </div>
            </div>
          </div>

          <!-- Workflow Action Bar (Footer) -->
          <div class="p-3.5 bg-slate-50/70 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 rounded-b-2xl flex items-center justify-between text-xs">
            <button
              v-if="!authStore.isContentRequester"
              @click="openUploadResult(item)"
              class="flex items-center space-x-1 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 font-medium p-1.5 rounded-lg hover:bg-slate-200/50 dark:hover:bg-slate-700"
              title="Unggah Hasil Produksi"
            >
              <Upload class="w-3.5 h-3.5" />
              <span>Upload</span>
            </button>
            <span v-else class="text-xs text-slate-400 font-medium">
              {{ (item.result_link || item.result_file_path) ? 'Siap diambil' : 'Diproses' }}
            </span>

            <!-- Tombol Detail -->
            <button
              @click="openDetail(item)"
              class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs border border-slate-200 dark:border-slate-700"
              title="Lihat Detail Lengkap"
            >
              <Eye class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              <span>Detail</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ============================================================= -->
    <!-- 3. PAGINATION BAR (JELAS, LENGKAP & MUDAH DIKLIK) -->
    <!-- ============================================================= -->
    <div
      v-if="pagination.total > 0"
      class="bg-white dark:bg-slate-900 px-5 py-3.5 rounded-lg border border-slate-200/80 dark:border-slate-800 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs"
    >
      <div class="text-slate-500 dark:text-slate-400">
        <span class="font-semibold text-slate-800 dark:text-slate-200">{{ pagination.from }}</span>–<span class="font-semibold text-slate-800 dark:text-slate-200">{{ pagination.to }}</span>
        dari
        <span class="font-semibold text-slate-800 dark:text-slate-200">{{ pagination.total }}</span>
      </div>

      <div class="flex items-center space-x-1 sm:space-x-1.5">
        <!-- First Page -->
        <button
          @click="goToPage(1)"
          :disabled="pagination.current_page <= 1"
          class="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed font-medium text-slate-600 dark:text-slate-300 transition"
          title="Halaman Pertama"
        >
          <ChevronsLeft class="w-3.5 h-3.5" />
        </button>

        <!-- Previous Page -->
        <button
          @click="goToPage(pagination.current_page - 1)"
          :disabled="pagination.current_page <= 1"
          class="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed font-medium text-slate-600 dark:text-slate-300 transition"
          title="Halaman Sebelumnya"
        >
          <ChevronLeft class="w-3.5 h-3.5" />
        </button>

        <!-- Numbered Pages -->
        <template v-for="(pageNum, pIdx) in visiblePages" :key="pIdx">
          <button
            v-if="typeof pageNum === 'number'"
            @click="goToPage(pageNum)"
            class="min-w-[32px] h-8 px-2 rounded-lg font-semibold transition flex items-center justify-center text-xs"
            :class="pageNum === pagination.current_page
              ? 'bg-[#C8102E] text-white shadow-xs'
              : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'"
          >
            {{ pageNum }}
          </button>
          <span v-else class="px-1 text-slate-400 font-semibold select-none">...</span>
        </template>

        <!-- Next Page -->
        <button
          @click="goToPage(pagination.current_page + 1)"
          :disabled="pagination.current_page >= pagination.last_page"
          class="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed font-medium text-slate-600 dark:text-slate-300 transition"
          title="Halaman Berikutnya"
        >
          <ChevronRight class="w-3.5 h-3.5" />
        </button>

        <!-- Last Page -->
        <button
          @click="goToPage(pagination.last_page)"
          :disabled="pagination.current_page >= pagination.last_page"
          class="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed font-medium text-slate-600 dark:text-slate-300 transition"
          title="Halaman Terakhir"
        >
          <ChevronsRight class="w-3.5 h-3.5" />
        </button>
      </div>
    </div>

    <!-- ============================================================= -->
    <!-- MODAL BUAT REQUEST KONTEN BARU (LINTAS DIVISI) -->
    <!-- ============================================================= -->
    <div
      v-if="showCreateModal"
      class="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
      @click.self="showCreateModal = false"
    >
      <div
        class="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-lg shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden transform transition-all animate-scale-in flex flex-col max-h-[90vh]"
        role="dialog"
        aria-modal="true"
      >
        <!-- Modal Header -->
        <div class="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0 bg-slate-50/50 dark:bg-slate-800/50">
          <div class="flex items-center space-x-3">
            <div class="w-9 h-9 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
              <Plus class="w-5 h-5" />
            </div>
            <h2 class="text-sm font-semibold text-slate-900 dark:text-white">
              Pengajuan Konten
            </h2>
          </div>
          <button
            @click="showCreateModal = false"
            class="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Modal Body (Scrollable) -->
        <form @submit.prevent="submitCreateRequest" class="p-6 space-y-5 overflow-y-auto text-xs">
          <!-- Error Alert -->
          <div v-if="createError" class="p-3.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs flex items-center space-x-2 dark:bg-red-950/40 dark:border-red-900/60 dark:text-red-300">
            <AlertCircle class="w-4 h-4 shrink-0" />
            <span>{{ createError }}</span>
          </div>

          <!-- Row 1: Divisi Pemohon & Target Produk -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="space-y-1.5">
              <label class="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-xs">
                Divisi Pemohon <span class="text-red-500">*</span>
              </label>
              <div
                v-if="authStore.isContentRequester && authStore.user?.division"
                class="w-full bg-slate-100 dark:bg-slate-800/80 px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                {{ authStore.user.division }}
              </div>
              <select
                v-else
                v-model="requestForm.division"
                required
                class="w-full bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:ring-1 focus:ring-red-500 font-medium text-slate-800 dark:text-slate-100"
              >
                <option v-for="divItem in divisionList" :key="divItem" :value="divItem">
                  {{ divItem }}
                </option>
              </select>
            </div>

            <div class="space-y-1.5">
              <label class="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-xs">
                Target Produk
              </label>
              <input
                v-model="requestForm.target_product"
                type="text"
                placeholder="Misal: Baja Ringan SNI, Genteng Metal Pasir"
                class="w-full bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:ring-1 focus:ring-red-500 font-medium placeholder:text-slate-400 text-slate-800 dark:text-slate-100 dark:placeholder-slate-500"
              />
            </div>
          </div>

          <!-- Row 2: Topik / Judul Kebutuhan -->
          <div class="space-y-1.5">
            <label class="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-xs">
              Judul Konten <span class="text-red-500">*</span>
            </label>
            <input
              v-model="requestForm.title"
              type="text"
              required
              placeholder="Misal: Video Tutorial Pemasangan Baja Ringan"
              class="w-full bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:ring-1 focus:ring-red-500 font-medium placeholder:text-slate-400 text-slate-800 dark:text-slate-100 dark:placeholder-slate-500"
            />
          </div>

          <!-- Row 3: Tujuan Konten & Prioritas -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="space-y-1.5">
              <label class="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-xs">
                Objective <span class="text-red-500">*</span>
              </label>
              <select
                v-model="requestForm.objective"
                required
                class="w-full bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:ring-1 focus:ring-red-500 font-medium text-slate-800 dark:text-slate-100"
              >
                <option value="Edukasi Produk">Edukasi Produk &amp; Teknis</option>
                <option value="Promosi & Penjualan">Promosi Produk &amp; Promo Spesial</option>
                <option value="Rekrutmen / Budaya Perusahaan">Rekrutmen &amp; Budaya Perusahaan (HR)</option>
                <option value="Liputan Event Cabang">Liputan Event &amp; Komunitas Cabang</option>
                <option value="Portofolio Proyek B2B">Portofolio Proyek Bangunan B2B</option>
                <option value="Pengumuman Resmi Perusahaan">Pengumuman Resmi Perusahaan</option>
              </select>
            </div>

            <div class="space-y-1.5">
              <label class="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-xs">
                Prioritas
              </label>
              <select
                v-model="requestForm.priority"
                class="w-full bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:ring-1 focus:ring-red-500 font-medium text-slate-800 dark:text-slate-100"
              >
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>

          <!-- Row 4: Platform, Format, & Deadline -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div class="space-y-1.5">
              <label class="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-xs">
                Platform <span class="text-red-500">*</span>
              </label>
              <select
                v-model="requestForm.platform"
                required
                class="w-full bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:ring-1 focus:ring-red-500 font-medium text-slate-800 dark:text-slate-100"
              >
                <option value="instagram">Instagram</option>
                <option value="tiktok">TikTok</option>
                <option value="youtube">YouTube</option>
              </select>
            </div>

            <div class="space-y-1.5">
              <label class="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-xs">
                Format <span class="text-red-500">*</span>
              </label>
              <select
                v-model="requestForm.format"
                required
                class="w-full bg-slate-50 dark:bg-slate-800 px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:ring-1 focus:ring-red-500 font-medium text-slate-800 dark:text-slate-100"
              >
                <option value="Reels / Video Vertikal">Reels / Video Vertikal (9:16)</option>
                <option value="Feed Carousel / Edukasi Multi-slide">Feed Carousel / Infografis</option>
                <option value="Single Post / Banner Pengumuman">Single Image / Poster</option>
                <option value="Story / Flyer Singkat">Instagram Story / Flyer</option>
                <option value="Video Panjang YouTube">Video Panjang YouTube (16:9)</option>
              </select>
            </div>

            <div class="space-y-1.5">
              <label class="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-xs">
                Deadline <span class="text-red-500">*</span>
              </label>
              <input
                v-model="requestForm.deadline_at"
                type="date"
                required
                class="w-full bg-slate-50 dark:bg-slate-800 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:ring-1 focus:ring-red-500 font-medium text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <!-- Row 5: Rincian Brief & Poin Penting -->
          <div class="space-y-1.5">
            <label class="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-xs">
              Brief &amp; Poin Wajib <span class="text-red-500">*</span>
            </label>
            <textarea
              v-model="requestForm.brief"
              rows="4"
              required
              placeholder="Konsep, poin wajib, nomor kontak/CTA, cabang, atau arahan visual..."
              class="w-full bg-slate-50 dark:bg-slate-800 p-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:ring-1 focus:ring-red-500 placeholder:text-slate-400 font-sans text-slate-800 dark:text-slate-100 dark:placeholder-slate-500"
            ></textarea>
          </div>

          <!-- Row 6: Tautan Materi Mentah / Referensi (Multi URL) -->
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <label class="block font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-xs">
                Link Materi / Referensi
              </label>
              <button
                type="button"
                @click="addReferenceField"
                class="inline-flex items-center space-x-1 text-xs font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
              >
                <Plus class="w-3.5 h-3.5" />
                <span>Tambah Link</span>
              </button>
            </div>

            <div v-for="(refLink, rIdx) in requestForm.references" :key="rIdx" class="flex items-center space-x-2">
              <div class="relative flex-1">
                <LinkIcon class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  v-model="requestForm.references[rIdx]"
                  type="url"
                  placeholder="https://drive.google.com/..."
                  title="Lampirkan link Google Drive terbuka (foto/video, logo, dokumen)"
                  class="w-full bg-slate-50 dark:bg-slate-800 text-xs pl-8 pr-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 focus:ring-1 focus:ring-red-500 placeholder:text-slate-400 text-slate-800 dark:text-slate-100 dark:placeholder-slate-500"
                />
              </div>
              <button
                type="button"
                @click="removeReferenceField(rIdx)"
                class="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                title="Hapus Link"
              >
                <Trash2 class="w-4 h-4" />
              </button>
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end space-x-2.5">
            <button
              type="button"
              @click="showCreateModal = false"
              class="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              :disabled="createLoading"
              class="inline-flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white px-5 py-2.5 rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
            >
              <Loader2 v-if="createLoading" class="w-4 h-4 animate-spin" />
              <span>{{ createLoading ? 'Mengirim...' : 'Kirim Pengajuan' }}</span>
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ============================================================= -->
    <!-- 4. MODAL STATUS CHANGE & REVISION NOTE -->
    <!-- ============================================================= -->
    <div v-if="showStatusModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-md rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-4">
        <h2 class="text-sm font-semibold text-slate-900 dark:text-white">
          Ubah Status Menjadi: <span class="capitalize text-rose-600">{{ targetStatus.replace('_', ' ') }}</span>
        </h2>
        <p class="text-xs text-slate-500 dark:text-slate-400">
          Konten: <strong>{{ selectedRequest?.title }}</strong>
        </p>

        <div v-if="statusError" class="p-3 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 text-xs dark:bg-red-950/40 dark:border-red-900/60 dark:text-red-300">
          {{ statusError }}
        </div>

        <div class="space-y-2 text-xs">
          <label class="block font-semibold text-slate-700 dark:text-slate-300">
            Catatan Perubahan <span v-if="targetStatus === 'revisi'" class="text-rose-600">* (Wajib untuk status Revisi)</span>
          </label>
          <textarea
            v-model="statusNote"
            rows="3"
            placeholder="Tuliskan catatan revisi atau instruksi pengerjaan..."
            class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden text-slate-800 dark:text-slate-100"
          ></textarea>
        </div>

        <div class="flex justify-end space-x-2 pt-2">
          <button @click="showStatusModal = false" class="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300">Batal</button>
          <button
            @click="submitStatusChange"
            :disabled="statusSubmitting"
            class="bg-[#C8102E] hover:bg-red-700 text-white px-5 py-2 rounded-lg text-xs font-semibold transition"
          >
            {{ statusSubmitting ? 'Memproses...' : 'Simpan Status' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ============================================================= -->
    <!-- 5. MODAL UPLOAD HASIL PRODUKSI -->
    <!-- ============================================================= -->
    <div v-if="showUploadModal" class="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-lg rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-4">
        <h2 class="text-sm font-semibold text-slate-900 dark:text-white flex items-center space-x-2">
          <Upload class="w-4 h-4 text-rose-600" />
          <span>Upload Hasil Produksi</span>
        </h2>
        <p class="text-xs text-slate-500 dark:text-slate-400">
          Konten: <strong>{{ uploadTarget?.title }}</strong>
        </p>

        <div class="space-y-3 text-xs">
          <div>
            <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Link Drive / Cloud</label>
            <input
              v-model="uploadLink"
              type="url"
              placeholder="https://drive.google.com/drive/folders/..."
              class="w-full bg-slate-50 dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100"
            />
          </div>

          <div class="text-center font-semibold text-slate-400 py-1">— ATAU —</div>

          <div>
            <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Upload File (maks 50MB)</label>
            <input
              type="file"
              @change="handleFileChange"
              accept="video/*,image/*,.pdf,.zip"
              class="w-full bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100"
            />
          </div>
        </div>

        <div class="flex justify-end space-x-2 pt-3">
          <button @click="showUploadModal = false" class="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300">Batal</button>
          <button
            @click="submitUploadResult"
            :disabled="uploadSubmitting"
            class="bg-[#C8102E] hover:bg-red-700 text-white px-5 py-2 rounded-lg text-xs font-semibold transition"
          >
            {{ uploadSubmitting ? 'Mengunggah...' : 'Simpan' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Kelola Tim Produksi (PIC) -->
    <div v-if="showTeamModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-xl rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl p-6 space-y-5">
        <div class="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white flex items-center space-x-2">
            <Users class="w-4 h-4 text-rose-500" />
            <span>Tim Produksi &amp; PIC</span>
          </h2>
          <button @click="showTeamModal = false" class="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Alert Error / Success -->
        <div v-if="teamError" class="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 text-xs dark:border-red-900/60">
          {{ teamError }}
        </div>
        <div v-if="teamSuccess" class="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 text-xs dark:border-emerald-900/60">
          {{ teamSuccess }}
        </div>

        <!-- Form Tambah PIC Baru -->
        <div class="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 space-y-3">
          <div class="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center space-x-1.5">
            <UserPlus class="w-3.5 h-3.5 text-rose-500" />
            <span>Tambah PIC</span>
          </div>

          <form @submit.prevent="submitCreatePic" class="space-y-3">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div>
                <label class="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Nama PIC *</label>
                <input
                  v-model="newPicForm.name"
                  type="text"
                  placeholder="Mis. Rian (Editor Video)"
                  class="w-full bg-white dark:bg-slate-900 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden focus:border-rose-500 text-slate-800 dark:text-slate-100"
                  required
                />
              </div>

              <div>
                <label class="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Username</label>
                <input
                  v-model="newPicForm.username"
                  type="text"
                  placeholder="rian_editor"
                  class="w-full bg-white dark:bg-slate-900 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden focus:border-rose-500 text-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label class="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Email</label>
                <input
                  v-model="newPicForm.email"
                  type="email"
                  placeholder="rian@kencana.id"
                  class="w-full bg-white dark:bg-slate-900 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden focus:border-rose-500 text-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label class="block font-semibold text-slate-600 dark:text-slate-300 mb-1">Password</label>
                <input
                  v-model="newPicForm.password"
                  type="text"
                  placeholder="Default: password123"
                  class="w-full bg-white dark:bg-slate-900 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden focus:border-rose-500 text-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <div class="flex justify-end pt-1">
              <button
                type="submit"
                :disabled="teamSubmitting"
                class="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs transition flex items-center space-x-1.5 shadow-xs"
              >
                <Loader2 v-if="teamSubmitting" class="w-3.5 h-3.5 animate-spin" />
                <UserPlus v-else class="w-3.5 h-3.5" />
                <span>{{ teamSubmitting ? 'Menyimpan...' : 'Simpan PIC' }}</span>
              </button>
            </div>
          </form>
        </div>

        <!-- Daftar Anggota Tim Produksi Aktif -->
        <div class="space-y-2">
          <div class="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center justify-between">
            <span>Daftar PIC ({{ productionTeam.length }})</span>
            <span v-if="teamLoading" class="text-xs text-slate-400 font-normal flex items-center space-x-1">
              <Loader2 class="w-3 h-3 animate-spin" />
              <span>Memperbarui...</span>
            </span>
          </div>

          <div class="max-h-56 overflow-y-auto space-y-1.5 pr-1">
            <div
              v-for="member in productionTeam"
              :key="member.id"
              class="flex items-center justify-between p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 bg-white dark:bg-slate-800/80 transition"
            >
              <div class="flex items-center space-x-2.5 min-w-0">
                <div class="w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 flex items-center justify-center font-semibold text-xs shrink-0">
                  {{ member.name.charAt(0).toUpperCase() }}
                </div>
                <div class="min-w-0">
                  <div class="text-xs font-semibold text-slate-900 dark:text-white truncate">
                    {{ member.name }}
                  </div>
                  <div class="text-xs text-slate-400 truncate">
                    @{{ member.username }} &bull; {{ member.email }}
                  </div>
                </div>
              </div>

              <div class="flex items-center space-x-2 shrink-0">
                <span
                  class="text-xs px-2 py-0.5 rounded-full font-medium"
                  :class="member.active_tasks_count > 0 ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 border border-amber-200/60' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'"
                >
                  {{ member.active_tasks_count || 0 }} tugas aktif
                </span>

                <button
                  type="button"
                  @click="handleDeletePic(member)"
                  class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                  title="Hapus PIC dari tim produksi"
                >
                  <Trash2 class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div v-if="productionTeam.length === 0" class="p-6 text-center text-xs text-slate-400 italic">
              Belum ada anggota tim produksi. Tambahkan anggota PIC menggunakan form di atas.
            </div>
          </div>
        </div>

        <div class="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            @click="showTeamModal = false"
            class="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs transition"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>

    <!-- ============================================================= -->
    <!-- 6. DETAIL DRAWER LENGKAP ("KLIK DETAIL") -->
    <!-- ============================================================= -->
    <div
      v-if="showDetailDrawer && selectedRequest"
      class="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-2xs transition-opacity"
      @click.self="showDetailDrawer = false"
    >
      <div class="bg-white dark:bg-slate-900 w-full max-w-2xl h-full shadow-2xl overflow-y-auto p-6 space-y-6 border-l border-slate-200 dark:border-slate-800 flex flex-col justify-between">
        <div class="space-y-6">
          <!-- Drawer Header -->
          <div class="flex items-start justify-between pb-4 border-b border-slate-100 dark:border-slate-800 gap-3">
            <div>
              <div class="flex flex-wrap items-center gap-2 mb-1.5">
                <span v-if="selectedRequest.division" class="text-xs font-semibold px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200/60 dark:border-rose-900/60">
                  Divisi: {{ selectedRequest.division }}
                </span>
                <span class="text-xs font-semibold uppercase px-2 py-0.5 rounded-md border" :class="getPlatformBadge(selectedRequest.platform).class">
                  {{ selectedRequest.platform }}
                </span>
                <span
                  v-if="selectedRequest.pillar?.name"
                  class="text-xs font-semibold px-2 py-0.5 rounded-md"
                  :style="{ backgroundColor: `${selectedRequest.pillar?.color || '#64748b'}15`, color: selectedRequest.pillar?.color || '#64748b' }"
                >
                  {{ selectedRequest.pillar?.name }}
                </span>
                <span class="text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-md">
                  {{ selectedRequest.format }}
                </span>
                <span v-if="selectedRequest.priority && selectedRequest.priority !== 'normal'" class="text-xs font-semibold uppercase px-2 py-0.5 rounded-md border" :class="getPriorityBadge(selectedRequest.priority).color">
                  {{ selectedRequest.priority }}
                </span>
              </div>
              <h2 class="text-base font-semibold text-slate-900 dark:text-white leading-snug">
                {{ selectedRequest.title }}
              </h2>
            </div>
            <button
              @click="showDetailDrawer = false"
              class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              title="Tutup (Esc)"
            >
              <X class="w-5 h-5" />
            </button>
          </div>

          <!-- Workflow Status Banner & Status Dropdown inside Detail -->
          <div class="p-4 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-3" :class="isOverdue(selectedRequest) ? 'bg-red-50/50 dark:bg-red-950/20 border-red-200 dark:border-red-800/80' : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-700/80'">
            <div>
              <div class="text-xs font-medium text-slate-500 dark:text-slate-400">Status</div>
              <div class="flex items-center space-x-2 mt-1">
                <!-- Status Badge untuk Pemohon Divisi -->
                <span
                  v-if="authStore.isContentRequester"
                  class="text-xs font-semibold py-1.5 px-3 rounded-lg border shadow-2xs inline-block"
                  :class="getStatusBadge(selectedRequest.status).color"
                >
                  {{ getStatusBadge(selectedRequest.status).text }}
                </span>

                <!-- Dropdown Status di dalam Drawer untuk Staff / Produksi -->
                <div v-else class="relative inline-flex items-center">
                  <select
                    :value="selectedRequest.status"
                    @change="handleStatusDropdownChange(selectedRequest, $event)"
                    :disabled="selectedRequest.updatingStatus"
                    class="text-xs font-semibold py-1.5 pl-3 pr-7 rounded-lg border cursor-pointer focus:outline-hidden transition-all appearance-none bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                    :class="[
                      getStatusBadge(selectedRequest.status).color,
                      selectedRequest.updatingStatus ? 'opacity-50 cursor-wait' : 'hover:brightness-95 shadow-2xs'
                    ]"
                  >
                    <option
                      v-for="opt in statusOptions"
                      :key="opt.value"
                      :value="opt.value"
                      class="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 py-1"
                    >
                      {{ opt.label }}
                    </option>
                  </select>
                  <ChevronDown class="w-3.5 h-3.5 absolute right-2 pointer-events-none opacity-60" />
                </div>

                <span v-if="isOverdue(selectedRequest)" class="text-xs font-semibold px-2 py-0.5 rounded bg-red-600 text-white">
                  OVERDUE
                </span>
              </div>
            </div>

            <!-- Action buttons inside Drawer -->
            <div class="flex flex-wrap items-center gap-1.5">
              <!-- Tombol Aksi Review untuk Pemohon Divisi jika Hasil Sudah Siap -->
              <template v-if="authStore.isContentRequester && (selectedRequest.result_link || selectedRequest.result_file_path)">
                <button
                  type="button"
                  @click="openStatusChange(selectedRequest, 'revisi')"
                  class="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 font-semibold text-xs transition cursor-pointer dark:bg-amber-950/40 dark:hover:bg-amber-950/60 dark:border-amber-900/60 dark:text-amber-300"
                >
                  <RotateCcw class="w-3.5 h-3.5 text-amber-600" />
                  <span>Minta Revisi</span>
                </button>
                <button
                  type="button"
                  @click="openStatusChange(selectedRequest, 'ready_to_post')"
                  class="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-xs transition cursor-pointer"
                >
                  <CheckCircle2 class="w-3.5 h-3.5 text-white" />
                  <span>Setujui (ACC)</span>
                </button>
              </template>

              <!-- Tombol Upload untuk Tim Produksi / Analyst -->
              <button
                v-if="!authStore.isContentRequester"
                @click="openUploadResult(selectedRequest, true)"
                class="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 text-slate-700 dark:text-slate-200 font-semibold text-xs transition cursor-pointer dark:hover:bg-slate-800"
              >
                <Upload class="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                <span>Upload Hasil</span>
              </button>
            </div>
          </div>

          <!-- Metadata 4-Box Grid -->
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div class="p-3 bg-slate-50/70 dark:bg-slate-800/40 rounded-lg border border-slate-100 dark:border-slate-800">
              <div class="text-xs uppercase font-semibold text-slate-400 mb-0.5">PIC</div>
              <select
                :value="selectedRequest.assigned_to || ''"
                @change="handlePicChange(selectedRequest, $event)"
                class="w-full text-xs font-semibold bg-transparent border-0 p-0 text-slate-800 dark:text-slate-200 focus:outline-hidden cursor-pointer"
              >
                <option value="" class="text-slate-400 italic bg-white dark:bg-slate-800">Belum Ditugaskan</option>
                <option v-for="member in productionTeam" :key="member.id" :value="member.id" class="text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-800">
                  {{ member.name }}
                </option>
              </select>
            </div>

            <div class="p-3 bg-slate-50/70 dark:bg-slate-800/40 rounded-lg border border-slate-100 dark:border-slate-800">
              <div class="text-xs uppercase font-semibold text-slate-400 mb-0.5">Deadline</div>
              <div class="font-semibold" :class="isOverdue(selectedRequest) ? 'text-rose-600 font-semibold' : 'text-slate-800 dark:text-slate-200'">
                {{ formatDate(selectedRequest.deadline_at) }}
              </div>
            </div>

            <div class="p-3 bg-slate-50/70 dark:bg-slate-800/40 rounded-lg border border-slate-100 dark:border-slate-800">
              <div class="text-xs uppercase font-semibold text-slate-400 mb-0.5">Produk</div>
              <div class="font-semibold text-slate-800 dark:text-slate-200 truncate" :title="selectedRequest.target_product">
                {{ selectedRequest.target_product || '-' }}
              </div>
            </div>

            <div class="p-3 bg-slate-50/70 dark:bg-slate-800/40 rounded-lg border border-slate-100 dark:border-slate-800">
              <div class="text-xs uppercase font-semibold text-slate-400 mb-0.5">Rencana Tayang</div>
              <div class="font-semibold text-slate-800 dark:text-slate-200">
                {{ formatDate(selectedRequest.planned_post_at) }}
              </div>
            </div>
          </div>

          <!-- Content Details Body -->
          <div class="space-y-4 text-xs">
            <!-- Objective / Sasaran -->
            <div v-if="selectedRequest.objective">
              <h3 class="font-semibold text-slate-900 dark:text-white mb-1.5 flex items-center space-x-1.5">
                <Sparkles class="w-4 h-4 text-amber-500" />
                <span>Objective</span>
              </h3>
              <div class="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 border border-slate-100 dark:border-slate-800 leading-relaxed">
                {{ selectedRequest.objective }}
              </div>
            </div>

            <!-- Headline / Subheadline if any -->
            <div v-if="selectedRequest.headline || selectedRequest.subheadline" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div v-if="selectedRequest.headline" class="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800">
                <span class="text-xs font-semibold text-slate-400 uppercase">Headline</span>
                <p class="font-semibold text-slate-900 dark:text-white mt-0.5">{{ selectedRequest.headline }}</p>
              </div>
              <div v-if="selectedRequest.subheadline" class="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800">
                <span class="text-xs font-semibold text-slate-400 uppercase">Subheadline</span>
                <p class="font-medium text-slate-800 dark:text-slate-200 mt-0.5">{{ selectedRequest.subheadline }}</p>
              </div>
            </div>

            <!-- Brief Lengkap -->
            <div>
              <h3 class="font-semibold text-slate-900 dark:text-white mb-1.5 flex items-center space-x-1.5">
                <FileText class="w-4 h-4 text-rose-600" />
                <span>Brief</span>
              </h3>
              <div class="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed border border-slate-200/80 dark:border-slate-700/80 font-mono text-xs">
                {{ selectedRequest.brief }}
              </div>
            </div>

            <!-- Draft Caption if any -->
            <div v-if="selectedRequest.caption">
              <h3 class="font-semibold text-slate-900 dark:text-white mb-1.5 flex items-center space-x-1.5">
                <MessageSquare class="w-4 h-4 text-blue-500" />
                <span>Draf Caption</span>
              </h3>
              <div class="bg-slate-50 dark:bg-slate-800/70 p-3.5 rounded-lg text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed border border-slate-100 dark:border-slate-800">
                {{ selectedRequest.caption }}
              </div>
            </div>

            <!-- Hasil Karya / File Upload Link -->
            <div ref="drawerUploadSectionRef" class="space-y-2.5">
              <h3 class="font-semibold text-slate-900 dark:text-white mb-1.5 flex items-center space-x-1.5">
                <Upload class="w-4 h-4 text-teal-600" />
                <span>Hasil Produksi</span>
              </h3>

              <!-- Form Upload Inline di Sidebar/Drawer -->
              <div
                v-if="showDrawerUploadPanel && !authStore.isContentRequester"
                class="p-4 rounded-lg border border-rose-200 dark:border-rose-900/50 bg-rose-50/40 dark:bg-slate-800/80 space-y-3"
              >
                <div class="flex items-center justify-between">
                  <span class="font-semibold text-xs text-slate-900 dark:text-white flex items-center space-x-1.5">
                    <Upload class="w-3.5 h-3.5 text-rose-600" />
                    <span>Upload Hasil Produksi</span>
                  </span>
                  <button
                    type="button"
                    @click="showDrawerUploadPanel = false"
                    class="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    title="Tutup Form Upload"
                  >
                    <X class="w-4 h-4" />
                  </button>
                </div>

                <div class="space-y-2.5 text-xs">
                  <div>
                    <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Link Drive / Cloud</label>
                    <input
                      v-model="uploadLink"
                      type="url"
                      placeholder="https://drive.google.com/drive/folders/..."
                      class="w-full bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-rose-500"
                    />
                  </div>

                  <div class="text-center font-semibold text-slate-400 py-0.5">— ATAU —</div>

                  <div>
                    <label class="block font-semibold mb-1 text-slate-700 dark:text-slate-300">Upload File (maks 50MB)</label>
                    <input
                      type="file"
                      @change="handleFileChange"
                      accept="video/*,image/*,.pdf,.zip"
                      class="w-full bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-100"
                    />
                    <p v-if="uploadFile" class="mt-1 text-[11px] text-teal-600 dark:text-teal-400 font-medium truncate">
                      File dipilih: {{ uploadFile.name }}
                    </p>
                  </div>
                </div>

                <div class="flex justify-end space-x-2 pt-1">
                  <button
                    type="button"
                    @click="showDrawerUploadPanel = false"
                    class="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    @click="submitUploadResult"
                    :disabled="uploadSubmitting"
                    class="bg-[#C8102E] hover:bg-red-700 text-white px-4 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                  >
                    {{ uploadSubmitting ? 'Mengunggah...' : 'Simpan' }}
                  </button>
                </div>
              </div>

              <div v-if="selectedRequest.result_link || selectedRequest.result_file_path" class="p-3.5 rounded-lg bg-teal-50 dark:bg-teal-950/20 border border-teal-200 dark:border-teal-800 text-teal-800 dark:text-teal-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="flex items-center space-x-2 min-w-0">
                  <CheckCircle2 class="w-4 h-4 text-teal-600 shrink-0" />
                  <span class="font-medium text-xs truncate max-w-sm">
                    {{ selectedRequest.result_file_path ? 'File hasil produksi tersedia' : selectedRequest.result_link }}
                  </span>
                </div>
                <div class="flex items-center flex-wrap gap-2">
                  <button
                    v-if="selectedRequest.result_file_path"
                    type="button"
                    @click="handleDownloadResult(selectedRequest)"
                    :disabled="downloadingId === selectedRequest.id"
                    class="inline-flex items-center space-x-1 bg-teal-600 hover:bg-teal-700 text-white px-3 py-1.5 rounded-lg font-semibold text-xs transition cursor-pointer disabled:opacity-50"
                  >
                    <Download class="w-3.5 h-3.5" />
                    <span>{{ downloadingId === selectedRequest.id ? 'Mengunduh...' : 'Unduh File' }}</span>
                  </button>
                  <a
                    v-if="selectedRequest.result_link"
                    :href="selectedRequest.result_link"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center space-x-1 bg-white dark:bg-slate-800 border border-teal-300 dark:border-teal-700 text-teal-700 dark:text-teal-300 hover:bg-teal-100/60 px-3 py-1.5 rounded-lg font-semibold text-xs transition"
                  >
                    <span>Buka Link</span>
                    <ExternalLink class="w-3 h-3" />
                  </a>
                  <button
                    v-if="!authStore.isContentRequester"
                    @click="openUploadResult(selectedRequest, true)"
                    class="px-2.5 py-1.5 rounded-lg border border-teal-300 dark:border-teal-700 bg-white dark:bg-slate-800 text-teal-700 dark:text-teal-300 font-semibold text-xs hover:bg-teal-50 cursor-pointer"
                  >
                    Ganti
                  </button>
                </div>
              </div>
              <div v-else-if="!showDrawerUploadPanel" class="p-4 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-2 bg-slate-50/50 dark:bg-slate-800/30">
                <p class="text-slate-400 text-xs">Belum ada file karya atau link hasil produksi yang diunggah.</p>
                <button
                  v-if="!authStore.isContentRequester"
                  @click="openUploadResult(selectedRequest, true)"
                  class="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-[#C8102E] hover:bg-red-700 text-white rounded-lg text-xs font-semibold transition cursor-pointer"
                >
                  <Upload class="w-3.5 h-3.5" />
                  <span>Unggah Hasil Karya</span>
                </button>
              </div>
            </div>

            <!-- Link Referensi -->
            <div v-if="selectedRequest.references?.length > 0">
              <h3 class="font-semibold text-slate-900 dark:text-white mb-1.5 flex items-center space-x-1.5">
                <LinkIcon class="w-4 h-4 text-rose-600" />
                <span>Link Referensi</span>
              </h3>
              <div class="space-y-1.5">
                <a
                  v-for="refItem in selectedRequest.references"
                  :key="refItem.id"
                  :href="refItem.url"
                  target="_blank"
                  class="flex items-center space-x-2 text-rose-600 hover:underline bg-rose-50 dark:bg-rose-950/20 p-2.5 rounded-lg font-medium border border-rose-100 dark:border-rose-900/40"
                >
                  <LinkIcon class="w-3.5 h-3.5 shrink-0" />
                  <span class="truncate">{{ refItem.url }}</span>
                  <ExternalLink class="w-3 h-3 shrink-0 ml-auto" />
                </a>
              </div>
            </div>

            <!-- Activity Audit Log / Riwayat Status -->
            <div>
              <h3 class="font-semibold text-slate-900 dark:text-white mb-2 flex items-center justify-between">
                <div class="flex items-center space-x-1.5">
                  <Clock class="w-4 h-4 text-slate-500 dark:text-slate-400" />
                  <span>Riwayat Status</span>
                </div>
                <span v-if="detailLoading" class="text-xs text-slate-400 font-normal">Memperbarui...</span>
              </h3>
              
              <div v-if="selectedRequest.status_logs && selectedRequest.status_logs.length > 0" class="space-y-2">
                <div
                  v-for="log in selectedRequest.status_logs"
                  :key="log.id"
                  class="p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs"
                >
                  <div class="flex justify-between text-slate-400">
                    <span class="font-semibold text-slate-700 dark:text-slate-300">{{ log.user?.name || 'Sistem' }}</span>
                    <span>{{ new Date(log.changed_at).toLocaleString('id-ID') }}</span>
                  </div>
                  <div class="mt-1">
                    Status: <span class="capitalize">{{ log.from_status.replace('_', ' ') }}</span> &rarr; <strong class="text-rose-600 capitalize">{{ log.to_status.replace('_', ' ') }}</strong>
                  </div>
                  <div v-if="log.note" class="mt-1 text-slate-600 dark:text-slate-300 italic bg-white dark:bg-slate-800 p-2 rounded-lg border border-slate-100 dark:border-slate-700">
                    "{{ log.note }}"
                  </div>
                </div>
              </div>
              <div v-else class="text-slate-400 text-xs italic p-3 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-100 dark:border-slate-800">
                Belum ada riwayat perubahan status.
              </div>
            </div>
          </div>
        </div>

        <!-- Drawer Footer -->
        <div class="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            @click="showDetailDrawer = false"
            class="px-5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
