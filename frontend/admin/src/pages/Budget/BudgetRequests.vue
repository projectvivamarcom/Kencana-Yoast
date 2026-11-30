<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import {
  FileText,
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  RefreshCw,
  Calendar,
  Filter,
  Eye,
  Check,
  X,
  ExternalLink,
  CircleDollarSign,
  Printer,
  MessageSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  Wallet
} from 'lucide-vue-next'
import PageHeader from '../../components/common/PageHeader.vue'
import { budgetApi } from '../../services/budgetApi'
import type { BudgetRequest, BudgetAnnualBudget } from '../../types/budget'
import { useAuthStore } from '../../stores/authStore'

const route = useRoute()
const authStore = useAuthStore()

const currentYear = new Date().getFullYear()
const selectedYear = ref<number>(currentYear)
const yearOptions = [currentYear - 2, currentYear - 1, currentYear, currentYear + 1, currentYear + 2]
const selectedStatus = ref<string>('')
const searchQuery = ref<string>('')

const loading = ref(false)
const actionLoading = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

const requests = ref<BudgetRequest[]>([])
const annualBudgets = ref<BudgetAnnualBudget[]>([])

// Create / Edit modal state
const showModal = ref(false)
const editingRequest = ref<BudgetRequest | null>(null)
const form = ref({
  budget_id: 0,
  submission_date: new Date().toISOString().substring(0, 10),
  activity_name: '',
  vendor_plan: '',
  submission_amount: 0,
  purpose: '',
  benefit: '',
  target_kpi: '',
  document_link: '',
  notes: '',
  status: 'Draft' as 'Draft' | 'Diajukan'
})

// Approval modal state
const showApprovalModal = ref(false)
const requestToApprove = ref<BudgetRequest | null>(null)
const approvalForm = ref({
  action: 'approve' as 'approve' | 'reject',
  approved_amount: 0,
  notes: ''
})

// Detail modal state
const showDetailModal = ref(false)
const detailRequest = ref<BudgetRequest | null>(null)

// Delete modal state
const showDeleteModal = ref(false)
const requestToDelete = ref<BudgetRequest | null>(null)

async function loadData() {
  loading.value = true
  errorMessage.value = ''
  try {
    const [reqRes, budRes] = await Promise.all([
      budgetApi.getRequests({
        year: selectedYear.value,
        status: selectedStatus.value || undefined
      }),
      budgetApi.getAnnualBudgets({ year: selectedYear.value })
    ])
    requests.value = reqRes
    annualBudgets.value = budRes
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal memuat daftar pengajuan kegiatan'
  } finally {
    loading.value = false
  }
}

watch([selectedYear, selectedStatus], () => {
  loadData()
})

onMounted(() => {
  loadData()
  if (route.query.action === 'new' || route.query.create === '1') {
    openModal()
  }
})

function formatCurrency(val: number | null | undefined): string {
  if (val === null || val === undefined) return 'Rp 0'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(val)
}

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'Draft':
      return { text: 'Draft', class: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300' }
    case 'Diajukan':
      return { text: 'Diajukan', class: 'bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300' }
    case 'Disetujui':
      return { text: 'Disetujui', class: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300' }
    case 'Ditolak':
      return { text: 'Ditolak', class: 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300' }
    default:
      return { text: status, class: 'bg-slate-100 text-slate-700' }
  }
}

function openModal(req?: BudgetRequest) {
  if (req) {
    editingRequest.value = req
    form.value = {
      budget_id: req.budget_id,
      submission_date: req.submission_date,
      activity_name: req.activity_name,
      vendor_plan: req.vendor_plan || '',
      submission_amount: req.submission_amount,
      purpose: req.purpose || '',
      benefit: req.benefit || '',
      target_kpi: req.target_kpi || '',
      document_link: req.document_link || '',
      notes: req.notes || '',
      status: req.status === 'Draft' ? 'Draft' : 'Diajukan'
    }
  } else {
    editingRequest.value = null
    const firstBud = annualBudgets.value[0]?.id || 0
    form.value = {
      budget_id: firstBud,
      submission_date: new Date().toISOString().substring(0, 10),
      activity_name: '',
      vendor_plan: '',
      submission_amount: 0,
      purpose: '',
      benefit: '',
      target_kpi: '',
      document_link: '',
      notes: '',
      status: 'Diajukan'
    }
  }
  showModal.value = true
}

async function saveRequest() {
  if (!form.value.budget_id) {
    errorMessage.value = 'Program Budget wajib dipilih'
    return
  }
  if (!form.value.activity_name.trim()) {
    errorMessage.value = 'Nama kegiatan wajib diisi'
    return
  }
  if (form.value.submission_amount <= 0) {
    errorMessage.value = 'Nilai pengajuan harus lebih besar dari 0'
    return
  }

  actionLoading.value = true
  errorMessage.value = ''
  try {
    if (editingRequest.value) {
      await budgetApi.updateRequest(editingRequest.value.id, form.value)
      successMessage.value = 'Pengajuan kegiatan berhasil diperbarui'
    } else {
      await budgetApi.createRequest(form.value)
      successMessage.value = 'Pengajuan kegiatan berhasil dibuat'
    }
    showModal.value = false
    await loadData()
    setTimeout(() => { successMessage.value = '' }, 3000)
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal menyimpan pengajuan kegiatan'
  } finally {
    actionLoading.value = false
  }
}

function openApprovalModal(req: BudgetRequest, action: 'approve' | 'reject') {
  requestToApprove.value = req
  approvalForm.value = {
    action,
    approved_amount: action === 'approve' ? req.submission_amount : 0,
    notes: ''
  }
  showApprovalModal.value = true
}

async function submitApproval() {
  if (!requestToApprove.value) return
  actionLoading.value = true
  errorMessage.value = ''
  try {
    if (approvalForm.value.action === 'approve') {
      await budgetApi.approveRequest(requestToApprove.value.id, {
        approved_amount: Number(approvalForm.value.approved_amount),
        notes: approvalForm.value.notes
      })
      successMessage.value = `Pengajuan ${requestToApprove.value.request_id} berhasil disetujui`
    } else {
      await budgetApi.rejectRequest(requestToApprove.value.id, {
        notes: approvalForm.value.notes
      })
      successMessage.value = `Pengajuan ${requestToApprove.value.request_id} ditolak`
    }
    showApprovalModal.value = false
    requestToApprove.value = null
    await loadData()
    setTimeout(() => { successMessage.value = '' }, 3000)
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal memproses persetujuan pengajuan'
  } finally {
    actionLoading.value = false
  }
}

function viewDetail(req: BudgetRequest) {
  detailRequest.value = req
  showDetailModal.value = true
}

function confirmDelete(req: BudgetRequest) {
  requestToDelete.value = req
  showDeleteModal.value = true
}

async function executeDelete() {
  if (!requestToDelete.value) return
  actionLoading.value = true
  try {
    await budgetApi.deleteRequest(requestToDelete.value.id)
    successMessage.value = `Pengajuan ${requestToDelete.value.request_id} berhasil dihapus`
    showDeleteModal.value = false
    requestToDelete.value = null
    await loadData()
    setTimeout(() => { successMessage.value = '' }, 3000)
  } catch (err: any) {
    errorMessage.value = err?.response?.data?.message || 'Gagal menghapus pengajuan'
  } finally {
    actionLoading.value = false
  }
}

// Filtered requests
const filteredRequests = computed(() => {
  const q = searchQuery.value.toLowerCase().trim()
  return requests.value.filter(req => {
    const matchSearch =
      req.request_id.toLowerCase().includes(q) ||
      req.activity_name.toLowerCase().includes(q) ||
      (req.vendor_plan && req.vendor_plan.toLowerCase().includes(q)) ||
      (req.budget?.program?.name && req.budget.program.name.toLowerCase().includes(q))
    return matchSearch
  })
})

// Pagination
const currentPage = ref(1)
const pageSize = ref(10)

const totalPages = computed(() => Math.ceil(filteredRequests.value.length / pageSize.value) || 1)

const paginatedRequests = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  return filteredRequests.value.slice(start, start + pageSize.value)
})

watch([searchQuery, selectedYear, selectedStatus], () => {
  currentPage.value = 1
})

function prevPage() {
  if (currentPage.value > 1) currentPage.value--
}

function nextPage() {
  if (currentPage.value < totalPages.value) currentPage.value++
}

// Print & WA actions
const showPrintModal = ref(false)
const printTarget = ref<BudgetRequest | null>(null)

function openPrintModal(req: BudgetRequest) {
  printTarget.value = req
  showPrintModal.value = true
}

function printForm() {
  window.print()
}

function sendWhatsApp(req: BudgetRequest) {
  const text = [
    `*FORM PENGAJUAN KEGIATAN MARKETING*`,
    `*PT KENCANA MAJU BERSAMA*`,
    `----------------------------------------`,
    `*No. Pengajuan:* ${req.request_id}`,
    `*Tanggal:* ${formatDate(req.submission_date)}`,
    `*Nama Kegiatan:* ${req.activity_name}`,
    `*Program Kerja:* ${req.budget?.program?.name || '-'} (${req.budget?.budget_id || '-'})`,
    `*Vendor Rencana:* ${req.vendor_plan || '-'}`,
    `*Estimasi Biaya:* ${formatCurrency(req.submission_amount)}`,
    req.approved_amount ? `*Nilai Disetujui:* ${formatCurrency(req.approved_amount)}` : '',
    `*Status:* ${req.status}`,
    req.target_kpi ? `*Target KPI:* ${req.target_kpi}` : '',
    req.purpose ? `*Tujuan:* ${req.purpose}` : '',
    `----------------------------------------`,
    `Mohon ditinjau dan diberikan persetujuan. Terima kasih.`
  ].filter(Boolean).join('\n')

  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank')
}

// KPI Stats
const requestStats = computed(() => {
  const total = requests.value.length
  const approved = requests.value.filter(r => r.status === 'Disetujui').length
  const pending = requests.value.filter(r => r.status === 'Diajukan').length
  const totalApprovedAmount = requests.value.reduce((sum, r) => sum + (Number(r.approved_amount) || 0), 0)
  return { total, approved, pending, totalApprovedAmount }
})
</script>

<template>
  <div class="space-y-6 pb-12">
    <!-- Top Page Header -->
    <PageHeader
      title="Pengajuan Kegiatan Marketing"
      subtitle="Persetujuan rencana pelaksanaan kegiatan dan pra-alokasi anggaran ke vendor"
      :totalCount="requestStats.total"
      totalLabel="Total Pengajuan"
    >
      <template #actions>
        <button
          @click="openModal()"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Buat Pengajuan</span>
        </button>
      </template>

      <template #right>
        <button
          @click="loadData"
          :disabled="loading"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          title="Segarkan data"
        >
          <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
          <span>Segarkan</span>
        </button>
      </template>
    </PageHeader>

    <!-- Alert Messages -->
    <div v-if="successMessage" class="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
      <CheckCircle2 class="w-4 h-4 shrink-0" />
      <span>{{ successMessage }}</span>
    </div>
    <div v-if="errorMessage" class="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-lg text-rose-800 dark:text-rose-300 text-xs flex items-center gap-2">
      <AlertCircle class="w-4 h-4 shrink-0" />
      <span>{{ errorMessage }}</span>
    </div>

    <!-- 4 KPI Metric Cards Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
          <FileText class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Pengajuan</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ requestStats.total }} <span class="text-xs font-normal text-slate-400">Kegiatan</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Tahun Anggaran {{ selectedYear }}</div>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <CheckCircle2 class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Disetujui</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ requestStats.approved }} <span class="text-xs font-normal text-emerald-600 font-semibold">Approved</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Siap untuk invoice</div>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
          <Clock class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Menunggu Review</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ requestStats.pending }} <span class="text-xs font-normal text-amber-600 font-semibold">Diajukan</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Memerlukan persetujuan</div>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
          <Wallet class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Nilai Disetujui</div>
          <div class="text-xl font-semibold text-slate-900 dark:text-white mt-0.5 truncate">{{ formatCurrency(requestStats.totalApprovedAmount) }}</div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Total komitmen anggaran</div>
        </div>
      </div>
    </div>

    <!-- Filter & Toolbar Bar -->
    <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3">
        <!-- Search Input -->
        <div class="relative w-full sm:w-80">
          <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari ID pengajuan, kegiatan, vendor..."
            class="w-full pl-9 pr-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-850 focus:border-red-500 outline-hidden text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        </div>
      </div>

      <!-- Secondary Filters -->
      <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
        <span class="text-slate-400 font-semibold text-[11px] uppercase tracking-wider mr-1">Filter:</span>

        <!-- Year filter -->
        <select
          v-model="selectedYear"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option v-for="y in yearOptions" :key="y" :value="y">Tahun Anggaran {{ y }}</option>
        </select>

        <!-- Status filter -->
        <select
          v-model="selectedStatus"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option value="">Semua Status</option>
          <option value="Draft">Draft</option>
          <option value="Diajukan">Diajukan</option>
          <option value="Disetujui">Disetujui</option>
          <option value="Ditolak">Ditolak</option>
        </select>
      </div>
    </div>

    <!-- Requests Table Container -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
      <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center">
            <FileText class="w-4 h-4" />
          </div>
          <div>
            <h3 class="font-semibold text-sm text-slate-900 dark:text-white">Daftar Pengajuan Kegiatan</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Persetujuan pra-alokasi dana kegiatan marketing dan vendor</p>
          </div>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-sm">
          <thead>
            <tr class="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 text-xs uppercase font-semibold border-b border-slate-200 dark:border-slate-800">
              <th class="py-3 px-4">Request ID</th>
              <th class="py-3 px-4">Tanggal</th>
              <th class="py-3 px-4">Nama Kegiatan</th>
              <th class="py-3 px-4">Program Budget</th>
              <th class="py-3 px-4">Vendor Rencana</th>
              <th class="py-3 px-4 text-right">Nilai Pengajuan</th>
              <th class="py-3 px-4 text-right">Nilai Disetujui</th>
              <th class="py-3 px-4 text-center">Status</th>
              <th class="py-3 px-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr
              v-for="req in paginatedRequests"
              :key="req.id"
              class="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
            >
              <td class="py-3 px-4 font-mono font-semibold text-xs text-red-600 dark:text-red-400">
                {{ req.request_id }}
              </td>
              <td class="py-3 px-4 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                {{ formatDate(req.submission_date) }}
              </td>
              <td class="py-3 px-4">
                <div class="font-semibold text-slate-900 dark:text-white">{{ req.activity_name }}</div>
                <div v-if="req.target_kpi" class="text-xs text-slate-400 truncate max-w-xs">KPI: {{ req.target_kpi }}</div>
              </td>
              <td class="py-3 px-4">
                <div class="text-xs font-semibold text-slate-800 dark:text-slate-200">{{ req.budget?.program?.name }}</div>
                <div class="text-[11px] font-mono text-slate-400">{{ req.budget?.budget_id }}</div>
              </td>
              <td class="py-3 px-4 text-xs font-medium text-slate-700 dark:text-slate-300">
                {{ req.vendor_plan || '-' }}
              </td>
              <td class="py-3 px-4 text-right font-medium text-slate-900 dark:text-white">
                {{ formatCurrency(req.submission_amount) }}
              </td>
              <td class="py-3 px-4 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                {{ req.approved_amount ? formatCurrency(req.approved_amount) : '-' }}
              </td>
              <td class="py-3 px-4 text-center">
                <span :class="['text-xs font-semibold px-2.5 py-0.5 rounded-full', getStatusBadge(req.status).class]">
                  {{ getStatusBadge(req.status).text }}
                </span>
              </td>
              <td class="py-3 px-4 text-right">
                <div class="inline-flex items-center gap-1">
                  <!-- Approve / Reject actions for Diajukan -->
                  <template v-if="req.status === 'Diajukan'">
                    <button
                      @click="openApprovalModal(req, 'approve')"
                      class="p-1.5 text-emerald-600 hover:text-emerald-700 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
                      title="Setujui Pengajuan"
                    >
                      <Check class="w-4 h-4" />
                    </button>
                    <button
                      @click="openApprovalModal(req, 'reject')"
                      class="p-1.5 text-rose-500 hover:text-rose-700 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                      title="Tolak Pengajuan"
                    >
                      <X class="w-4 h-4" />
                    </button>
                  </template>

                  <!-- Cetak Form Pengajuan Resmi -->
                  <button
                    @click="openPrintModal(req)"
                    class="p-1.5 text-teal-600 hover:text-teal-700 rounded-lg hover:bg-teal-50 dark:hover:bg-teal-950/40 transition-colors"
                    title="Cetak Formulir Pengajuan Kegiatan"
                  >
                    <Printer class="w-4 h-4" />
                  </button>

                  <!-- Kirim Ringkasan ke WA -->
                  <button
                    @click="sendWhatsApp(req)"
                    class="p-1.5 text-emerald-600 hover:text-emerald-700 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors"
                    title="Kirim Ringkasan ke WhatsApp"
                  >
                    <MessageSquare class="w-4 h-4" />
                  </button>

                  <!-- View detail -->
                  <button
                    @click="viewDetail(req)"
                    class="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors dark:text-slate-400"
                    title="Lihat Detail"
                  >
                    <Eye class="w-4 h-4" />
                  </button>

                  <!-- Edit / Delete for draft / diajukan -->
                  <template v-if="req.status === 'Draft' || req.status === 'Diajukan'">
                    <button
                      @click="openModal(req)"
                      class="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors dark:text-slate-400"
                      title="Edit Pengajuan"
                    >
                      <Edit2 class="w-4 h-4" />
                    </button>
                    <button
                      @click="confirmDelete(req)"
                      class="p-1.5 text-rose-500 hover:text-rose-700 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                      title="Hapus Pengajuan"
                    >
                      <Trash2 class="w-4 h-4" />
                    </button>
                  </template>
                </div>
              </td>
            </tr>
            <tr v-if="!filteredRequests.length">
              <td colspan="9" class="py-8 text-center text-slate-400 text-sm">
                Tidak ada data pengajuan kegiatan yang sesuai.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination Bar -->
      <div v-if="filteredRequests.length > 0" class="p-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <div>
          Menampilkan <span class="font-semibold text-slate-800 dark:text-slate-200">{{ ((currentPage - 1) * pageSize) + 1 }}</span> - <span class="font-semibold text-slate-800 dark:text-slate-200">{{ Math.min(currentPage * pageSize, filteredRequests.length) }}</span> dari <span class="font-semibold text-slate-800 dark:text-slate-200">{{ filteredRequests.length }}</span> pengajuan
        </div>

        <div class="flex items-center gap-1.5">
          <button
            @click="prevPage"
            :disabled="currentPage === 1"
            class="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-50 transition flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed dark:hover:bg-slate-800"
          >
            <ChevronLeft class="w-3.5 h-3.5" />
            <span>Sebelumnya</span>
          </button>

          <span class="px-3 py-1 font-semibold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 rounded-lg">
            {{ currentPage }} / {{ totalPages }}
          </span>

          <button
            @click="nextPage"
            :disabled="currentPage === totalPages"
            class="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 disabled:opacity-40 hover:bg-slate-50 transition flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed dark:hover:bg-slate-800"
          >
            <span>Selanjutnya</span>
            <ChevronRight class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>

    <!-- ================= MODAL: CREATE / EDIT PENGAJUAN ================= -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl max-w-xl w-full p-6 space-y-4 my-8 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <h3 class="text-base font-semibold text-slate-900 dark:text-white">
            {{ editingRequest ? 'Edit Pengajuan Kegiatan' : 'Buat Pengajuan Kegiatan Baru' }}
          </h3>
          <button @click="showModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X class="w-5 h-5" />
          </button>
        </div>

        <form @submit.prevent="saveRequest" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Pilih Program Budget *</label>
            <select
              v-model.number="form.budget_id"
              required
              class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
            >
              <option value="0" disabled>Pilih Budget Program</option>
              <option v-for="b in annualBudgets" :key="b.id" :value="b.id">
                [{{ b.budget_id }}] {{ b.program?.name }} (Pagu: {{ formatCurrency(b.budget_approved) }})
              </option>
            </select>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tanggal Pengajuan *</label>
              <input
                v-model="form.submission_date"
                type="date"
                required
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nilai Pengajuan Rp *</label>
              <input
                v-model.number="form.submission_amount"
                type="number"
                step="100000"
                required
                class="w-full px-3 py-2 text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Kegiatan *</label>
            <input
              v-model="form.activity_name"
              type="text"
              required
              placeholder="Contoh: Produksi Video Ads Kuartal 1, Sewa Booth Expo"
              class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Vendor Rencana</label>
            <input
              v-model="form.vendor_plan"
              type="text"
              placeholder="Nama vendor yang direncanakan..."
              class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
            />
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tujuan Kegiatan</label>
              <textarea
                v-model="form.purpose"
                rows="2"
                placeholder="Tujuan pelaksanaan kegiatan..."
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              ></textarea>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Benefit untuk Perusahaan</label>
              <textarea
                v-model="form.benefit"
                rows="2"
                placeholder="Benefit yang diharapkan..."
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              ></textarea>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Target KPI</label>
              <input
                v-model="form.target_kpi"
                type="text"
                placeholder="Contoh: 1.000 Leads, 50.000 Views"
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Link Dokumen Pendukung</label>
              <input
                v-model="form.document_link"
                type="url"
                placeholder="https://drive.google.com/..."
                class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Status Pengajuan</label>
            <select
              v-model="form.status"
              class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500 font-semibold"
            >
              <option value="Draft">Draft (Simpan sementara)</option>
              <option value="Diajukan">Diajukan (Kirim untuk persetujuan)</option>
            </select>
          </div>

          <div class="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              @click="showModal = false"
              class="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 hover:bg-slate-50 transition-colors dark:hover:bg-slate-800 dark:text-slate-300"
            >
              Batal
            </button>
            <button
              type="submit"
              :disabled="actionLoading"
              class="px-4 py-2 text-sm font-semibold rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors disabled:opacity-50"
            >
              {{ actionLoading ? 'Menyimpan...' : 'Simpan Pengajuan' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ================= MODAL: APPROVAL / REJECTION ================= -->
    <div v-if="showApprovalModal && requestToApprove" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl max-w-md w-full p-6 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <h3 class="text-base font-semibold text-slate-900 dark:text-white">
            {{ approvalForm.action === 'approve' ? 'Setujui Pengajuan Kegiatan' : 'Tolak Pengajuan Kegiatan' }}
          </h3>
          <button @click="showApprovalModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg space-y-1 text-xs">
          <div><span class="text-slate-500 dark:text-slate-400">ID:</span> <strong class="text-slate-900 dark:text-white font-mono">{{ requestToApprove.request_id }}</strong></div>
          <div><span class="text-slate-500 dark:text-slate-400">Kegiatan:</span> <strong class="text-slate-900 dark:text-white">{{ requestToApprove.activity_name }}</strong></div>
          <div><span class="text-slate-500 dark:text-slate-400">Nilai Diajukan:</span> <strong class="text-slate-900 dark:text-white">{{ formatCurrency(requestToApprove.submission_amount) }}</strong></div>
        </div>

        <form @submit.prevent="submitApproval" class="space-y-4">
          <div v-if="approvalForm.action === 'approve'">
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nilai Disetujui Rp *</label>
            <input
              v-model.number="approvalForm.approved_amount"
              type="number"
              step="100000"
              required
              class="w-full px-3 py-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Catatan Persetujuan / Alasan Penolakan</label>
            <textarea
              v-model="approvalForm.notes"
              rows="3"
              placeholder="Berikan catatan..."
              class="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-red-500"
            ></textarea>
          </div>

          <div class="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              @click="showApprovalModal = false"
              class="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 hover:bg-slate-50 transition-colors dark:hover:bg-slate-800 dark:text-slate-300"
            >
              Batal
            </button>
            <button
              type="submit"
              :disabled="actionLoading"
              :class="[
                'px-4 py-2 text-sm font-semibold rounded-lg text-white transition-colors disabled:opacity-50',
                approvalForm.action === 'approve'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              ]"
            >
              {{ actionLoading ? 'Memproses...' : (approvalForm.action === 'approve' ? 'Konfirmasi Setujui' : 'Konfirmasi Tolak') }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ================= MODAL: DETAIL PENGAJUAN ================= -->
    <div v-if="showDetailModal && detailRequest" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h3 class="text-base font-semibold text-slate-900 dark:text-white">Detail Pengajuan Kegiatan</h3>
            <p class="text-xs text-slate-500 font-mono dark:text-slate-400">{{ detailRequest.request_id }}</p>
          </div>
          <button @click="showDetailModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="space-y-3 text-xs">
          <div class="grid grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg">
            <div><span class="text-slate-500 dark:text-slate-400">Tanggal:</span> <strong class="text-slate-900 dark:text-white">{{ formatDate(detailRequest.submission_date) }}</strong></div>
            <div>
              <span class="text-slate-500 dark:text-slate-400">Status: </span>
              <span :class="['px-2 py-0.5 rounded-full text-[11px] font-semibold', getStatusBadge(detailRequest.status).class]">
                {{ getStatusBadge(detailRequest.status).text }}
              </span>
            </div>
            <div><span class="text-slate-500 dark:text-slate-400">Nilai Pengajuan:</span> <strong class="text-slate-900 dark:text-white">{{ formatCurrency(detailRequest.submission_amount) }}</strong></div>
            <div><span class="text-slate-500 dark:text-slate-400">Nilai Disetujui:</span> <strong class="text-emerald-600 dark:text-emerald-400">{{ formatCurrency(detailRequest.approved_amount) }}</strong></div>
          </div>

          <div>
            <span class="text-slate-500 block mb-0.5 dark:text-slate-400">Nama Kegiatan:</span>
            <div class="font-semibold text-slate-900 dark:text-white text-sm">{{ detailRequest.activity_name }}</div>
          </div>

          <div>
            <span class="text-slate-500 block mb-0.5 dark:text-slate-400">Program Budget:</span>
            <div class="font-medium text-slate-800 dark:text-slate-200">{{ detailRequest.budget?.program?.name }} ({{ detailRequest.budget?.budget_id }})</div>
          </div>

          <div>
            <span class="text-slate-500 block mb-0.5 dark:text-slate-400">Vendor Rencana:</span>
            <div class="text-slate-800 dark:text-slate-200">{{ detailRequest.vendor_plan || '-' }}</div>
          </div>

          <div v-if="detailRequest.purpose">
            <span class="text-slate-500 block mb-0.5 dark:text-slate-400">Tujuan:</span>
            <div class="text-slate-700 dark:text-slate-300">{{ detailRequest.purpose }}</div>
          </div>

          <div v-if="detailRequest.benefit">
            <span class="text-slate-500 block mb-0.5 dark:text-slate-400">Benefit:</span>
            <div class="text-slate-700 dark:text-slate-300">{{ detailRequest.benefit }}</div>
          </div>

          <div v-if="detailRequest.target_kpi">
            <span class="text-slate-500 block mb-0.5 dark:text-slate-400">Target KPI:</span>
            <div class="text-slate-700 dark:text-slate-300">{{ detailRequest.target_kpi }}</div>
          </div>

          <div v-if="detailRequest.document_link">
            <span class="text-slate-500 block mb-0.5 dark:text-slate-400">Dokumen Pendukung:</span>
            <a :href="detailRequest.document_link" target="_blank" class="inline-flex items-center gap-1 text-red-600 dark:text-red-400 hover:underline">
              <span>Buka Dokumen</span>
              <ExternalLink class="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div class="flex justify-end pt-3 border-t border-slate-200 dark:border-slate-800">
          <button
            @click="showDetailModal = false"
            class="px-4 py-2 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 hover:bg-slate-50 transition-colors dark:hover:bg-slate-800 dark:text-slate-300"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>

    <!-- ================= MODAL: DELETE CONFIRMATION ================= -->
    <div v-if="showDeleteModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl max-w-sm w-full p-6 text-center space-y-4">
        <div class="w-10 h-10 bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 rounded-lg flex items-center justify-center mx-auto">
          <Trash2 class="w-5 h-5" />
        </div>
        <div>
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Hapus Pengajuan Ini?</h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Pengajuan <strong>{{ requestToDelete?.request_id }}</strong> akan dihapus permanen.
          </p>
        </div>
        <div class="flex items-center justify-center gap-2 pt-2">
          <button
            type="button"
            @click="showDeleteModal = false"
            class="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer dark:hover:bg-slate-800 dark:text-slate-300"
          >
            Batal
          </button>
          <button
            type="button"
            @click="executeDelete"
            :disabled="actionLoading"
            class="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-rose-600 hover:bg-rose-700 text-white transition-colors disabled:opacity-50 shadow-2xs cursor-pointer"
          >
            {{ actionLoading ? 'Menghapus...' : 'Ya, Hapus' }}
          </button>
        </div>
      </div>
    </div>

    <!-- ================= MODAL: PRINT FORM PENGAJUAN RESMI ================= -->
    <div v-if="showPrintModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div class="bg-white text-slate-900 w-full max-w-3xl rounded-lg shadow-2xl p-6 sm:p-8 space-y-5 text-xs my-8 border border-slate-200 dark:bg-slate-900 dark:border-slate-700/80 dark:text-white">
        <!-- Top Toolbar (Hidden on Print) -->
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 print:hidden dark:border-slate-700/80">
          <div class="flex items-center gap-2">
            <div class="p-2 rounded-lg bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300">
              <FileText class="w-5 h-5" />
            </div>
            <div>
              <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Form Pengajuan Kegiatan Marketing</h2>
              <p class="text-[11px] text-slate-500 dark:text-slate-400">PT Kencana Maju Bersama — Dokumen Otorisasi Rencana Anggaran</p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <button
              type="button"
              @click="printTarget && sendWhatsApp(printTarget)"
              class="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-semibold border border-emerald-200 flex items-center gap-1 cursor-pointer dark:bg-emerald-950/40 dark:hover:bg-emerald-950/60 dark:border-emerald-900/60 dark:text-emerald-300"
            >
              <MessageSquare class="w-3.5 h-3.5" />
              <span>Kirim WA</span>
            </button>
            <button
              type="button"
              @click="printForm"
              class="px-3.5 py-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 font-semibold flex items-center gap-1 shadow-xs cursor-pointer"
            >
              <Printer class="w-3.5 h-3.5" />
              <span>Cetak / PDF</span>
            </button>
            <button
              type="button"
              @click="showPrintModal = false"
              class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <X class="w-5 h-5" />
            </button>
          </div>
        </div>

        <!-- Printable Document Body -->
        <div class="p-6 border border-slate-300 rounded-lg space-y-5 bg-white text-slate-900 dark:bg-slate-900 dark:border-slate-700/80 dark:text-white">
          <!-- Kop Surat PT Kencana Maju Bersama -->
          <div class="flex items-center justify-between border-b-2 border-slate-900 pb-3">
            <div>
              <h1 class="text-2xl font-semibold text-[#C8102E] tracking-wider m-0">KENCANA&reg;</h1>
              <p class="text-[10px] font-semibold text-slate-800 tracking-wider m-0 dark:text-slate-100">AHLINYA BAJA RINGAN</p>
            </div>
            <div class="text-right text-[10px] text-slate-600 leading-tight dark:text-slate-300">
              <p class="font-semibold text-slate-900 text-xs dark:text-white">PT. KENCANA MAJU BERSAMA</p>
              <p>Kantor Pusat: Jl. Bubutan No. 127-135 Surabaya</p>
              <p>Telp. (031) 33601144 &bull; Email: marketing@kencana.id</p>
            </div>
          </div>

          <!-- Judul Formulir -->
          <div class="text-center py-1">
            <h2 class="text-base font-semibold tracking-wide uppercase text-slate-900 underline dark:text-white">
              FORMULIR PENGAJUAN KEGIATAN &amp; ANGGARAN MARKETING
            </h2>
            <p class="text-xs font-mono text-slate-600 mt-1 dark:text-slate-300">
              Nomor: {{ printTarget?.request_id }} &bull; Tanggal: {{ formatDate(printTarget?.submission_date) }}
            </p>
          </div>

          <!-- Informasi Program & Status -->
          <div class="grid grid-cols-2 gap-4 p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs dark:bg-slate-800/60 dark:border-slate-700/80">
            <div class="space-y-1.5">
              <div class="flex"><span class="w-32 text-slate-500 dark:text-slate-400">Program Kerja</span><span class="font-semibold text-slate-900 dark:text-white">: {{ printTarget?.budget?.program?.name || '-' }}</span></div>
              <div class="flex"><span class="w-32 text-slate-500 dark:text-slate-400">Kode Budget</span><span class="font-mono text-slate-800 dark:text-slate-100">: {{ printTarget?.budget?.budget_id || '-' }}</span></div>
              <div class="flex"><span class="w-32 text-slate-500 dark:text-slate-400">Pagu Disetujui</span><span class="font-semibold text-slate-800 dark:text-slate-100">: {{ formatCurrency(printTarget?.budget?.budget_approved) }}</span></div>
            </div>
            <div class="space-y-1.5">
              <div class="flex"><span class="w-32 text-slate-500 dark:text-slate-400">Vendor Rencana</span><span class="font-semibold text-slate-900 dark:text-white">: {{ printTarget?.vendor_plan || '-' }}</span></div>
              <div class="flex"><span class="w-32 text-slate-500 dark:text-slate-400">Status Pengajuan</span><span class="font-semibold text-slate-900 dark:text-white">: {{ printTarget?.status }}</span></div>
              <div class="flex" v-if="printTarget?.document_link">
                <span class="w-32 text-slate-500 dark:text-slate-400">Proposal / TOR</span>
                <span class="text-blue-600 truncate max-w-xs">: {{ printTarget.document_link }}</span>
              </div>
            </div>
          </div>

          <!-- Rincian Biaya -->
          <table class="w-full text-left text-xs border border-slate-300 border-collapse dark:border-slate-700/80">
            <thead class="bg-slate-100 font-semibold border-b border-slate-300 dark:bg-slate-800 dark:border-slate-700/80">
              <tr>
                <th class="p-2.5 border-r border-slate-300 dark:border-slate-700/80">Uraian / Nama Kegiatan</th>
                <th class="p-2.5 text-right w-44 border-r border-slate-300 dark:border-slate-700/80">Estimasi Pengajuan</th>
                <th class="p-2.5 text-right w-44">Nilai Disetujui</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-slate-800">
              <tr>
                <td class="p-3 border-r border-slate-300 dark:border-slate-700/80">
                  <p class="font-semibold text-slate-900 text-sm dark:text-white">{{ printTarget?.activity_name }}</p>
                  <p v-if="printTarget?.target_kpi" class="text-xs text-slate-600 mt-1 dark:text-slate-300"><strong>Target KPI:</strong> {{ printTarget.target_kpi }}</p>
                  <p v-if="printTarget?.purpose" class="text-xs text-slate-600 mt-0.5 dark:text-slate-300"><strong>Maksud/Tujuan:</strong> {{ printTarget.purpose }}</p>
                  <p v-if="printTarget?.benefit" class="text-xs text-slate-600 mt-0.5 dark:text-slate-300"><strong>Manfaat:</strong> {{ printTarget.benefit }}</p>
                </td>
                <td class="p-3 text-right font-semibold text-slate-900 border-r border-slate-300 text-sm dark:border-slate-700/80 dark:text-white">
                  {{ formatCurrency(printTarget?.submission_amount) }}
                </td>
                <td class="p-3 text-right font-semibold text-emerald-700 text-sm dark:text-emerald-300">
                  {{ printTarget?.approved_amount ? formatCurrency(printTarget.approved_amount) : '(Menunggu ACC)' }}
                </td>
              </tr>
            </tbody>
          </table>

          <!-- Catatan / Justifikasi -->
          <div v-if="printTarget?.notes" class="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs dark:bg-slate-800/60 dark:border-slate-700/80">
            <span class="font-semibold text-slate-700 dark:text-slate-300">Catatan / Justifikasi Tambahan:</span>
            <p class="text-slate-600 mt-1 italic dark:text-slate-300">{{ printTarget.notes }}</p>
          </div>

          <!-- Otorisasi 3 Kolom Tanda Tangan -->
          <div class="grid grid-cols-3 gap-2 pt-6 text-center text-xs">
            <div class="space-y-14">
              <p class="font-semibold text-slate-700 dark:text-slate-300">Diajukan Oleh,</p>
              <div>
                <p class="font-semibold text-slate-900 underline dark:text-white">Staff / PIC Marketing</p>
                <p class="text-[10px] text-slate-500 dark:text-slate-400">Tanggal: {{ formatDate(printTarget?.submission_date) }}</p>
              </div>
            </div>
            <div class="space-y-14">
              <p class="font-semibold text-slate-700 dark:text-slate-300">Diperiksa Oleh,</p>
              <div>
                <p class="font-semibold text-slate-900 underline dark:text-white">Budget Controller / Finance</p>
                <p class="text-[10px] text-slate-500 dark:text-slate-400">PT Kencana Maju Bersama</p>
              </div>
            </div>
            <div class="space-y-14">
              <p class="font-semibold text-slate-700 dark:text-slate-300">Disetujui Oleh,</p>
              <div>
                <p class="font-semibold text-slate-900 underline dark:text-white">Head of Marketing</p>
                <p class="text-[10px] text-slate-500 dark:text-slate-400">PT Kencana Maju Bersama</p>
              </div>
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-2 print:hidden">
          <button
            type="button"
            @click="showPrintModal = false"
            class="px-4 py-2 rounded-lg text-slate-600 font-semibold hover:bg-slate-100 cursor-pointer dark:hover:bg-slate-800 dark:text-slate-300"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  </div>
</template>