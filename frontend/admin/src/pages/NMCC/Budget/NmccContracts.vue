<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import {
  FileText,
  Plus,
  Search,
  Upload,
  Clock,
  X,
  Trash2,
  Edit,
  CheckCircle,
  RotateCcw,
  Wallet,
  Lock,
  GitBranch,
  Ban,
  ShieldCheck
} from 'lucide-vue-next'
import PageHeader from '../../../components/common/PageHeader.vue'
import { nmccService } from '../../../services/nmccService'
import { useAuthStore } from '../../../stores/authStore'

const authStore = useAuthStore()
const loading = ref(true)
const contracts = ref<any[]>([])
const branches = ref<any[]>([])
const vendors = ref<any[]>([])

const search = ref('')
const selectedMediaType = ref('')
const selectedStatus = ref('all')
const currentPage = ref(1)
const totalPages = ref(1)

// Modal Form
const showFormModal = ref(false)
const isEditing = ref(false)
const saving = ref(false)
const formData = ref<any>({
  id: null,
  contract_code: '',
  po_number: '',
  vendor_id: '',
  branch_id: '',
  media_type: 'ooh',
  contract_title: '',
  contract_value: null,
  includes_ppn: false,
  cross_period_mode: 'monthly_prorata',
  contract_start: '',
  contract_end: '',
  reminder_days_before: 30,
  status: 'active',
  cancellation_reason: '',
  notes: ''
})

// Modal Document Upload
const showDocModal = ref(false)
const targetContract = ref<any>(null)
const docType = ref('contract')
const docNotes = ref('')
const selectedFile = ref<File | null>(null)
const uploadingDoc = ref(false)

// Modal Workflow Action
const showWorkflowModal = ref(false)
const workflowAction = ref<'approve' | 'reject' | 'cancel' | 'terminate'>('approve')
const workflowReason = ref('')
const processingWorkflow = ref(false)

// Modal Multi-Branch Allocation (BRD 4.5)
const showAllocModal = ref(false)
const allocMethod = ref<'equal' | 'proportional_area' | 'manual'>('equal')
const selectedAllocBranchIds = ref<number[]>([])
const manualAllocAmounts = ref<Record<number, number>>({})
const savingAlloc = ref(false)

const statusLabels: Record<string, { label: string; class: string }> = {
  draft: { label: 'Draft', class: 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300' },
  active: { label: 'Aktif Berjalan', class: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
  expired: { label: 'Kedaluwarsa', class: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
  terminated: { label: 'Diterminasi', class: 'bg-neutral-200 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-400' },
  cancelled: { label: 'Dibatalkan', class: 'bg-red-50 text-red-600 dark:bg-red-950/30 dark:text-red-400' }
}

onMounted(async () => {
  await Promise.all([loadBranches(), loadVendors(), fetchContracts()])
})

async function loadBranches() {
  try {
    const res = await nmccService.getBranches()
    branches.value = Array.isArray(res) ? res : res.data || []
  } catch (err) {
    console.error('Failed to load branches', err)
  }
}

async function loadVendors() {
  try {
    const res = await nmccService.getVendors()
    vendors.value = Array.isArray(res) ? res : []
  } catch (err) {
    console.error('Failed to load vendors', err)
  }
}

async function fetchContracts(page = 1) {
  loading.value = true
  currentPage.value = page
  try {
    const res = await nmccService.getContracts({
      page,
      search: search.value || undefined,
      media_type: selectedMediaType.value || undefined,
      status: selectedStatus.value === 'all' ? undefined : selectedStatus.value
    })
    contracts.value = res.data?.data || []
    totalPages.value = res.data?.last_page || 1
  } catch (err) {
    console.error('Failed to fetch contracts', err)
  } finally {
    loading.value = false
  }
}

function openCreateModal() {
  isEditing.value = false
  formData.value = {
    id: null,
    contract_code: '',
    po_number: '',
    vendor_id: '',
    branch_id: '',
    media_type: 'ooh',
    contract_title: '',
    contract_value: null,
    includes_ppn: false,
    cross_period_mode: 'monthly_prorata',
    contract_start: '',
    contract_end: '',
    reminder_days_before: 30,
    status: 'active',
    cancellation_reason: '',
    notes: ''
  }
  showFormModal.value = true
}

function openEditModal(item: any) {
  isEditing.value = true
  formData.value = {
    id: item.id,
    contract_code: item.contract_code,
    po_number: item.po_number || '',
    vendor_id: item.vendor_id || '',
    branch_id: item.branch_id || '',
    media_type: item.media_type,
    contract_title: item.contract_title,
    contract_value: item.contract_value,
    includes_ppn: Boolean(item.includes_ppn),
    cross_period_mode: item.cross_period_mode || 'monthly_prorata',
    contract_start: item.contract_start ? String(item.contract_start).slice(0, 10) : '',
    contract_end: item.contract_end ? String(item.contract_end).slice(0, 10) : '',
    reminder_days_before: item.reminder_days_before || 30,
    status: item.status || 'active',
    cancellation_reason: item.cancellation_reason || '',
    notes: item.notes || ''
  }
  showFormModal.value = true
}

async function saveContract() {
  saving.value = true
  try {
    const payload = {
      ...formData.value,
      vendor_id: formData.value.vendor_id ? Number(formData.value.vendor_id) : null,
      branch_id: formData.value.branch_id ? Number(formData.value.branch_id) : null,
    }
    if (isEditing.value && formData.value.id) {
      await nmccService.updateContract(formData.value.id, payload)
    } else {
      await nmccService.createContract(payload)
    }
    showFormModal.value = false
    await fetchContracts(currentPage.value)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan kontrak')
  } finally {
    saving.value = false
  }
}

async function deleteContract(id: number) {
  if (!confirm('Apakah Anda yakin ingin menghapus data kontrak ini?')) return
  try {
    await nmccService.deleteContract(id)
    await fetchContracts(currentPage.value)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menghapus data')
  }
}

function openDocModal(item: any) {
  targetContract.value = item
  docType.value = 'contract'
  docNotes.value = ''
  selectedFile.value = null
  showDocModal.value = true
}

function onFileSelected(event: any) {
  const file = event.target.files[0]
  if (file) selectedFile.value = file
}

async function submitDocument() {
  if (!targetContract.value || !selectedFile.value) {
    alert('Pilih berkas terlebih dahulu')
    return
  }
  uploadingDoc.value = true
  try {
    const fData = new FormData()
    fData.append('file', selectedFile.value)
    fData.append('type', docType.value)
    if (docNotes.value) fData.append('notes', docNotes.value)

    await nmccService.uploadContractDocument(targetContract.value.id, fData)
    showDocModal.value = false
    await fetchContracts(currentPage.value)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal mengunggah berkas')
  } finally {
    uploadingDoc.value = false
  }
}

function openWorkflow(item: any, action: 'approve' | 'reject' | 'cancel' | 'terminate') {
  targetContract.value = item
  workflowAction.value = action
  workflowReason.value = ''
  showWorkflowModal.value = true
}

async function submitWorkflow() {
  if (!targetContract.value) return
  if (workflowAction.value !== 'approve' && !workflowReason.value.trim()) {
    alert('Alasan wajib diisi untuk penolakan, pembatalan, atau terminasi kontrak.')
    return
  }
  processingWorkflow.value = true
  try {
    await nmccService.contractWorkflow(targetContract.value.id, {
      action: workflowAction.value,
      reason: workflowReason.value.trim() || undefined,
    })
    showWorkflowModal.value = false
    await fetchContracts(currentPage.value)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal memproses workflow kontrak')
  } finally {
    processingWorkflow.value = false
  }
}

async function openAllocModal(item: any) {
  targetContract.value = item
  allocMethod.value = 'equal'
  selectedAllocBranchIds.value = item.branch_id ? [item.branch_id] : []
  manualAllocAmounts.value = {}
  showAllocModal.value = true
  try {
    const existing = await nmccService.getAllocations({ media_type: 'contract', media_record_id: item.id })
    if (Array.isArray(existing) && existing.length) {
      allocMethod.value = existing[0].allocation_method || 'equal'
      selectedAllocBranchIds.value = existing.map((a: any) => a.branch_id)
      existing.forEach((a: any) => {
        manualAllocAmounts.value[a.branch_id] = Number(a.allocated_amount)
      })
    }
  } catch {
    // fallback default
  }
}

function toggleAllocBranch(id: number) {
  const idx = selectedAllocBranchIds.value.indexOf(id)
  if (idx >= 0) selectedAllocBranchIds.value.splice(idx, 1)
  else selectedAllocBranchIds.value.push(id)
}

async function submitAllocations() {
  if (!targetContract.value || !selectedAllocBranchIds.value.length) {
    alert('Pilih minimal 1 cabang tujuan alokasi.')
    return
  }
  savingAlloc.value = true
  try {
    await nmccService.saveAllocations({
      media_type: 'contract',
      media_record_id: targetContract.value.id,
      allocation_method: allocMethod.value,
      total_amount: Number(targetContract.value.contract_value || 0),
      allocations: selectedAllocBranchIds.value.map((bid) => ({
        branch_id: bid,
        allocated_amount: allocMethod.value === 'manual' ? Number(manualAllocAmounts.value[bid] || 0) : undefined,
      })),
    })
    showAllocModal.value = false
    alert('Alokasi biaya multi-cabang berhasil disimpan.')
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan alokasi multi-cabang')
  } finally {
    savingAlloc.value = false
  }
}

function formatRupiah(val: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0)
}

function getDaysRemaining(endDate: string) {
  if (!endDate) return null
  const end = new Date(endDate).getTime()
  const now = new Date().getTime()
  return Math.ceil((end - now) / (1000 * 60 * 60 * 24))
}

const contractStats = computed(() => {
  const total = contracts.value.length
  const active = contracts.value.filter(c => c.status === 'active').length
  const expiringSoon = contracts.value.filter(c => {
    const days = getDaysRemaining(c.contract_end)
    return days !== null && days >= 0 && days <= 30
  }).length
  const totalValue = contracts.value.reduce((sum, c) => sum + (Number(c.contract_value) || 0), 0)
  return { total, active, expiringSoon, totalValue }
})
</script>

<template>
  <div class="space-y-6 pb-12">
    <PageHeader
      title="Manajemen Kontrak, PO &amp; Workflow Approval"
      subtitle="Kontrak vendor media, nilai komitmen, alokasi multi-cabang (BRD 4.5), serta workflow persetujuan/pembatalan (BRD 5.1)"
      :totalCount="contractStats.total"
      totalLabel="Total Kontrak"
    >
      <template #actions>
        <button
          v-if="authStore.canNmccWrite"
          @click="openCreateModal"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Tambah Kontrak Baru</span>
        </button>
        <span
          v-else
          class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-medium"
        >
          <Lock class="w-3.5 h-3.5" /> Mode Read-Only
        </span>
      </template>

      <template #right>
        <button
          @click="fetchContracts(1)"
          :disabled="loading"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
        >
          <RotateCcw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
          <span>Segarkan</span>
        </button>
      </template>
    </PageHeader>

    <!-- 4 KPI Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center shrink-0">
          <FileText class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Kontrak</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ contractStats.total }}</div>
        </div>
      </div>
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center shrink-0">
          <CheckCircle class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Kontrak Aktif</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ contractStats.active }}</div>
        </div>
      </div>
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center shrink-0">
          <Clock class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Mendekati Expired</div>
          <div class="text-2xl font-semibold text-amber-600 mt-0.5">{{ contractStats.expiringSoon }}</div>
        </div>
      </div>
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center shrink-0">
          <Wallet class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Nilai Kontrak</div>
          <div class="text-xl font-semibold text-slate-900 dark:text-white mt-0.5 truncate">{{ formatRupiah(contractStats.totalValue) }}</div>
        </div>
      </div>
    </div>

    <!-- Filters -->
    <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div class="relative w-full sm:w-80">
          <Search class="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            v-model="search"
            @keyup.enter="fetchContracts(1)"
            type="text"
            placeholder="Cari no. kontrak, no. PO, judul..."
            class="w-full pl-9 pr-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 text-xs"
          />
        </div>
        <div class="flex flex-wrap items-center gap-2 text-xs">
          <select v-model="selectedMediaType" @change="fetchContracts(1)" class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
            <option value="">Semua Kanal Media</option>
            <option value="ooh">OOH (Billboard / Shop Sign)</option>
            <option value="tv">TV Broadcast</option>
            <option value="radio">Radio Airing</option>
            <option value="portal">Portal Online (Paid)</option>
            <option value="pnt">Papan Nama Toko (PNT)</option>
            <option value="hijacking">Hijacking (P1)</option>
          </select>
          <select v-model="selectedStatus" @change="fetchContracts(1)" class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
            <option value="all">Semua Status</option>
            <option value="draft">Draft</option>
            <option value="active">Aktif</option>
            <option value="expired">Kedaluwarsa</option>
            <option value="cancelled">Dibatalkan</option>
            <option value="terminated">Diterminasi</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
      <div v-if="loading" class="p-8 text-center text-slate-400 text-xs">Memuat data kontrak...</div>
      <div v-else-if="contracts.length === 0" class="p-8 text-center text-slate-400 text-xs">Belum ada data kontrak terdaftar.</div>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-xs text-slate-700 dark:text-slate-300">
          <thead class="bg-slate-50 dark:bg-slate-800/60 text-[11px] uppercase font-semibold text-slate-500 border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th class="px-3 py-2.5">Kode &amp; PO</th>
              <th class="px-3 py-2.5">Judul &amp; Kanal</th>
              <th class="px-3 py-2.5">Vendor</th>
              <th class="px-3 py-2.5">Nilai &amp; Basis PPN</th>
              <th class="px-3 py-2.5">Periode</th>
              <th class="px-3 py-2.5">Status &amp; Workflow</th>
              <th class="px-3 py-2.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-neutral-200 dark:divide-neutral-800">
            <tr v-for="item in contracts" :key="item.id" class="hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
              <td class="px-4 py-3">
                <div class="font-semibold text-neutral-900 dark:text-white">{{ item.contract_code }}</div>
                <div class="text-[11px] text-neutral-500 font-mono">PO: {{ item.po_number || '-' }}</div>
              </td>
              <td class="px-4 py-3">
                <div class="font-medium text-neutral-900 dark:text-white">{{ item.contract_title }}</div>
                <div class="text-[11px] text-neutral-500 flex items-center gap-1.5 mt-0.5">
                  <span class="uppercase font-semibold text-[#C8102E]">{{ item.media_type }}</span>
                  <span>&bull; {{ item.branch?.name || 'Nasional / Multi-Cabang' }}</span>
                </div>
              </td>
              <td class="px-4 py-3">
                <div class="font-medium text-neutral-900 dark:text-white">{{ item.vendor?.name || '-' }}</div>
              </td>
              <td class="px-4 py-3">
                <div class="font-semibold text-neutral-900 dark:text-white">{{ formatRupiah(item.contract_value) }}</div>
                <div class="text-[10px] text-neutral-500">
                  {{ item.includes_ppn ? 'Termasuk PPN' : 'Sebelum PPN' }} &bull; {{ item.cross_period_mode === 'lump_sum' ? 'Lump Sum' : 'Pro-rata Bulanan' }}
                </div>
              </td>
              <td class="px-4 py-3">
                <div>{{ item.contract_start || '-' }} s/d {{ item.contract_end || '-' }}</div>
                <div v-if="getDaysRemaining(item.contract_end) !== null" class="mt-0.5">
                  <span v-if="getDaysRemaining(item.contract_end)! <= 0" class="px-1.5 py-0.5 text-[10px] rounded bg-red-100 text-red-700 font-semibold">Expired</span>
                  <span v-else-if="getDaysRemaining(item.contract_end)! <= 30" class="px-1.5 py-0.5 text-[10px] rounded bg-amber-100 text-amber-700 font-semibold">Sisa {{ getDaysRemaining(item.contract_end) }} Hari</span>
                  <span v-else class="text-[11px] text-neutral-400">Sisa {{ getDaysRemaining(item.contract_end) }} Hari</span>
                </div>
              </td>
              <td class="px-4 py-3 space-y-1">
                <span :class="statusLabels[item.status]?.class || 'bg-neutral-100 text-neutral-700'" class="px-2 py-0.5 text-[11px] font-medium rounded-full inline-block">
                  {{ statusLabels[item.status]?.label || item.status }}
                </span>
                <div class="text-[10px] font-semibold" :class="item.requires_reapproval ? 'text-red-600' : 'text-slate-500'">
                  WF: {{ item.requires_reapproval ? 'Perlu Re-Approval!' : (item.workflow_status || 'pending_approval') }}
                </div>
                <div v-if="item.rejection_reason || item.cancellation_reason" class="text-[10px] text-red-600 italic max-w-[180px] truncate" :title="item.rejection_reason || item.cancellation_reason">
                  Alasan: {{ item.rejection_reason || item.cancellation_reason }}
                </div>
              </td>
              <td class="px-4 py-3 text-right">
                <div v-if="authStore.canNmccWrite" class="flex items-center justify-end gap-1">
                  <button v-if="authStore.canNmccApprove && item.workflow_status !== 'approved'" @click="openWorkflow(item, 'approve')" title="Approve Kontrak (Manager)" class="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg">
                    <ShieldCheck class="w-4 h-4" />
                  </button>
                  <button v-if="authStore.canNmccApprove && item.workflow_status === 'pending_approval'" @click="openWorkflow(item, 'reject')" title="Tolak Kontrak" class="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg">
                    <Ban class="w-4 h-4" />
                  </button>
                  <button @click="openAllocModal(item)" title="Alokasi Biaya Multi-Cabang" class="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg">
                    <GitBranch class="w-4 h-4" />
                  </button>
                  <button @click="openDocModal(item)" title="Upload Berkas Kontrak / PO / Invoice" class="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg">
                    <Upload class="w-4 h-4" />
                  </button>
                  <button @click="openEditModal(item)" title="Edit Kontrak" class="p-1.5 text-neutral-600 hover:bg-neutral-100 rounded-lg">
                    <Edit class="w-4 h-4" />
                  </button>
                  <button v-if="authStore.canNmccApprove" @click="deleteContract(item.id)" title="Hapus" class="p-1.5 text-red-600 hover:bg-red-50 rounded-lg">
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
                <span v-else class="text-[11px] text-slate-400">Read-Only</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Form Create / Edit -->
    <div v-if="showFormModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-2xl w-full p-5 space-y-4 my-8 border border-slate-200 dark:border-slate-800 shadow-xl max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center border-b pb-3 border-slate-200 dark:border-slate-800">
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider">
            {{ isEditing ? `Edit Kontrak ${formData.contract_code}` : 'Tambah Kontrak Media Baru' }}
          </h2>
          <button @click="showFormModal = false" class="text-slate-400 hover:text-slate-600"><X class="w-4 h-4" /></button>
        </div>

        <form @submit.prevent="saveContract" class="space-y-3.5 text-xs">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div class="sm:col-span-2">
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Judul Perjanjian Kontrak *</label>
              <input v-model="formData.contract_title" required type="text" placeholder="Contoh: Pengadaan Sewa Billboard Simpang Lima Semarang 1 Tahun" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">No. Purchase Order (PO)</label>
              <input v-model="formData.po_number" type="text" placeholder="PO-MKT-260101" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Vendor Rekanan</label>
              <select v-model="formData.vendor_id" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                <option value="">Pilih Vendor</option>
                <option v-for="v in vendors" :key="v.id" :value="v.id">{{ v.name }} ({{ v.vendor_type }})</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Kanal Media *</label>
              <select v-model="formData.media_type" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                <option value="ooh">OOH (Billboard / Shop Sign)</option>
                <option value="tv">TV Broadcast</option>
                <option value="radio">Radio Airing</option>
                <option value="portal">Portal Online (Paid)</option>
                <option value="pnt">Papan Nama Toko (PNT)</option>
                <option value="hijacking">Hijacking (P1)</option>
                <option value="umum">Umum</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Cabang Utama (Kosongkan jika Multi-Cabang)</label>
              <select v-model="formData.branch_id" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                <option value="">Nasional / Multi-Cabang</option>
                <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }} ({{ b.code }})</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nilai Kontrak (Rp) *</label>
              <input v-model.number="formData.contract_value" required type="number" min="0" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-semibold" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Basis Pembebanan Lintas Periode (4.5)</label>
              <select v-model="formData.cross_period_mode" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                <option value="monthly_prorata">Pro-rata Bulanan</option>
                <option value="lump_sum">Lump Sum Saat Mulai</option>
              </select>
            </div>
          </div>

          <label class="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
            <input type="checkbox" v-model="formData.includes_ppn" class="rounded border-slate-300 text-[#C8102E]" />
            <span>Nilai kontrak sudah termasuk PPN (sesuai standar rekonsiliasi Finance)</span>
          </label>

          <div class="border-t pt-3.5 border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tanggal Mulai</label>
              <input v-model="formData.contract_start" type="date" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tanggal Berakhir</label>
              <input v-model="formData.contract_end" type="date" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Status Kontrak</label>
              <select v-model="formData.status" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
                <option value="draft">Draft</option>
                <option value="active">Aktif</option>
                <option value="expired">Kedaluwarsa</option>
                <option value="cancelled">Dibatalkan</option>
                <option value="terminated">Diterminasi</option>
              </select>
            </div>
          </div>

          <div v-if="['cancelled', 'terminated'].includes(formData.status)">
            <label class="block text-xs font-semibold text-red-600 mb-1">Alasan Pembatalan / Terminasi * (Wajib BRD 5.1)</label>
            <textarea v-model="formData.cancellation_reason" required rows="2" class="w-full px-3 py-2 rounded-lg border border-red-300 bg-white dark:bg-slate-800"></textarea>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Catatan Tambahan</label>
            <textarea v-model="formData.notes" rows="2" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"></textarea>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button type="button" @click="showFormModal = false" class="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium">Batal</button>
            <button type="submit" :disabled="saving" class="px-4 py-1.5 rounded-lg bg-[#C8102E] hover:bg-red-700 text-white font-medium text-xs disabled:opacity-50">
              {{ saving ? 'Menyimpan...' : 'Simpan Kontrak' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Workflow Approval / Reject / Cancel -->
    <div v-if="showWorkflowModal && targetContract" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-md w-full p-5 space-y-4 border border-slate-200 dark:border-slate-800 shadow-xl">
        <div class="flex justify-between items-center border-b pb-3 border-slate-200 dark:border-slate-800">
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white uppercase">Workflow Kontrak: {{ workflowAction.toUpperCase() }}</h3>
          <button @click="showWorkflowModal = false" class="text-slate-400 hover:text-slate-600"><X class="w-4 h-4" /></button>
        </div>
        <div class="text-xs space-y-3">
          <p class="font-medium">{{ targetContract.contract_code }} — {{ targetContract.contract_title }}</p>
          <div v-if="workflowAction !== 'approve'">
            <label class="block font-semibold text-red-600 mb-1">Alasan Wajib (BRD 5.1) *</label>
            <textarea v-model="workflowReason" rows="3" placeholder="Tuliskan alasan penolakan/pembatalan..." class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"></textarea>
          </div>
          <p v-else class="text-emerald-700 dark:text-emerald-300">Menyetujui kontrak ini akan menandai status workflow menjadi Approved.</p>
        </div>
        <div class="flex justify-end gap-2">
          <button @click="showWorkflowModal = false" class="px-3.5 py-1.5 rounded-lg border border-slate-300 text-xs">Batal</button>
          <button @click="submitWorkflow" :disabled="processingWorkflow" class="px-4 py-1.5 rounded-lg bg-[#C8102E] text-white text-xs font-semibold">
            {{ processingWorkflow ? 'Memproses...' : 'Konfirmasi' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Multi-Branch Allocation (BRD 4.5) -->
    <div v-if="showAllocModal && targetContract" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-lg w-full p-5 space-y-4 border border-slate-200 dark:border-slate-800 shadow-xl max-h-[85vh] flex flex-col">
        <div class="flex justify-between items-center border-b pb-3 border-slate-200 dark:border-slate-800">
          <div>
            <h3 class="text-sm font-semibold text-slate-900 dark:text-white">Alokasi Biaya Multi-Cabang (BRD 4.5)</h3>
            <p class="text-[11px] text-slate-500">{{ targetContract.contract_code }} ({{ formatRupiah(targetContract.contract_value) }})</p>
          </div>
          <button @click="showAllocModal = false" class="text-slate-400 hover:text-slate-600"><X class="w-4 h-4" /></button>
        </div>

        <div class="space-y-3 text-xs overflow-y-auto flex-1">
          <div>
            <label class="block font-semibold mb-1">Metode Alokasi</label>
            <select v-model="allocMethod" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
              <option value="equal">Equal Split (Bagi Rata ke Cabang Terpilih)</option>
              <option value="proportional_area">Proporsional Area Coverage</option>
              <option value="manual">Manual Nominal per Cabang</option>
            </select>
          </div>

          <div>
            <label class="block font-semibold mb-1">Pilih Cabang Penerima Beban ({{ selectedAllocBranchIds.length }} dipilih)</label>
            <div class="max-h-52 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-lg divide-y divide-slate-100 dark:divide-slate-800">
              <div v-for="b in branches" :key="b.id" class="flex items-center justify-between px-3 py-2">
                <label class="flex items-center gap-2 cursor-pointer flex-1">
                  <input type="checkbox" :checked="selectedAllocBranchIds.includes(b.id)" @change="toggleAllocBranch(b.id)" class="rounded border-slate-300 text-[#C8102E]" />
                  <span>{{ b.code }} - {{ b.name }}</span>
                </label>
                <input
                  v-if="allocMethod === 'manual' && selectedAllocBranchIds.includes(b.id)"
                  v-model.number="manualAllocAmounts[b.id]"
                  type="number"
                  placeholder="Rp"
                  class="w-28 px-2 py-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-right"
                />
              </div>
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
          <button @click="showAllocModal = false" class="px-3.5 py-1.5 rounded-lg border border-slate-300 text-xs">Batal</button>
          <button @click="submitAllocations" :disabled="savingAlloc" class="px-4 py-1.5 rounded-lg bg-[#C8102E] text-white text-xs font-semibold">
            {{ savingAlloc ? 'Menyimpan...' : 'Simpan Alokasi' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Upload Berkas Kontrak -->
    <div v-if="showDocModal && targetContract" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-md w-full p-5 space-y-4 border border-slate-200 dark:border-slate-800 shadow-xl">
        <div class="flex justify-between items-center border-b pb-3 border-slate-200 dark:border-slate-800">
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2 uppercase tracking-wider">
            <Upload class="w-4 h-4 text-emerald-600" />
            <span>Upload Dokumen Kontrak &amp; Keuangan</span>
          </h2>
          <button @click="showDocModal = false" class="text-slate-400 hover:text-slate-600"><X class="w-4 h-4" /></button>
        </div>

        <form @submit.prevent="submitDocument" class="space-y-3.5 text-xs">
          <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700">
            <div class="font-semibold">{{ targetContract.contract_title }}</div>
            <div class="text-slate-500 font-mono text-[11px]">{{ targetContract.contract_code }}</div>
          </div>

          <div>
            <label class="block text-xs font-semibold mb-1">Tipe Dokumen *</label>
            <select v-model="docType" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800">
              <option value="contract">Salinan Kontrak / PKS (PDF)</option>
              <option value="po">Purchase Order (PO)</option>
              <option value="invoice">Invoice &amp; Bukti Pembayaran</option>
              <option value="addendum">Adendum / Persetujuan Direksi</option>
              <option value="lainnya">Lainnya</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold mb-1">Pilih Berkas *</label>
            <input type="file" required @change="onFileSelected" class="w-full text-xs text-slate-500" />
          </div>

          <div>
            <label class="block text-xs font-semibold mb-1">Keterangan / Nomor Referensi</label>
            <textarea v-model="docNotes" rows="2" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800"></textarea>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button type="button" @click="showDocModal = false" class="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300">Batal</button>
            <button type="submit" :disabled="uploadingDoc" class="px-4 py-1.5 text-xs font-medium rounded-lg bg-[#C8102E] text-white disabled:opacity-50">
              {{ uploadingDoc ? 'Mengunggah...' : 'Upload Dokumen' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
