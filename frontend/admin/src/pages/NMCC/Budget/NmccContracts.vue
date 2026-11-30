<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import {
  FileText,
  Plus,
  Search,
  Upload,
  Calendar,
  AlertTriangle,
  Clock,
  X,
  Trash2,
  Edit,
  Eye,
  CheckCircle,
  FileCheck,
  Building,
  RotateCcw,
  Wallet
} from 'lucide-vue-next'
import PageHeader from '../../../components/common/PageHeader.vue'
import { nmccService } from '../../../services/nmccService'

const loading = ref(true)
const contracts = ref<any[]>([])
const branches = ref<any[]>([])
const vendors = ref<any[]>([])

// Filter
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
  contract_number: '',
  po_number: '',
  vendor_id: '',
  branch_id: '',
  media_type: 'ooh',
  title: '',
  contract_value: null,
  payment_terms: '',
  payment_status: 'unpaid',
  start_date: '',
  end_date: '',
  reminder_days_before: 30,
  status: 'active',
  notes: ''
})

// Modal Document Upload
const showDocModal = ref(false)
const targetContract = ref<any>(null)
const docType = ref('kontrak')
const docNotes = ref('')
const selectedFile = ref<File | null>(null)
const uploadingDoc = ref(false)

const statusLabels: Record<string, { label: string; class: string }> = {
  draft: { label: 'Draft', class: 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300' },
  active: { label: 'Aktif Berjalan', class: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
  near_expiry: { label: 'Mendekati Berakhir', class: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
  expired: { label: 'Kedaluwarsa', class: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
  terminated: { label: 'Dihentikan', class: 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400' }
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
    contract_number: '',
    po_number: '',
    vendor_id: '',
    branch_id: '',
    media_type: 'ooh',
    title: '',
    contract_value: null,
    payment_terms: 'DP 50%, Pelunasan 50% setelah BAST',
    payment_status: 'unpaid',
    start_date: '',
    end_date: '',
    reminder_days_before: 30,
    status: 'active',
    notes: ''
  }
  showFormModal.value = true
}

function openEditModal(item: any) {
  isEditing.value = true
  formData.value = {
    id: item.id,
    contract_number: item.contract_number,
    po_number: item.po_number,
    vendor_id: item.vendor_id,
    branch_id: item.branch_id,
    media_type: item.media_type,
    title: item.title,
    contract_value: item.contract_value,
    payment_terms: item.payment_terms,
    payment_status: item.payment_status,
    start_date: item.start_date,
    end_date: item.end_date,
    reminder_days_before: item.reminder_days_before || 30,
    status: item.status,
    notes: item.notes
  }
  showFormModal.value = true
}

async function saveContract() {
  saving.value = true
  try {
    if (isEditing.value && formData.value.id) {
      await nmccService.updateContract(formData.value.id, formData.value)
    } else {
      await nmccService.createContract(formData.value)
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
  docType.value = 'kontrak'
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
    fData.append('doc_type', docType.value)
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

function formatRupiah(val: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0)
}

function getDaysRemaining(endDate: string) {
  if (!endDate) return null
  const end = new Date(endDate).getTime()
  const now = new Date().getTime()
  const diffDays = Math.ceil((end - now) / (1000 * 60 * 60 * 24))
  return diffDays
}

const contractStats = computed(() => {
  const total = contracts.value.length
  const active = contracts.value.filter(c => c.status === 'active').length
  const expiringSoon = contracts.value.filter(c => {
    const days = getDaysRemaining(c.end_date)
    return days !== null && days >= 0 && days <= 30
  }).length
  const totalValue = contracts.value.reduce((sum, c) => sum + (Number(c.contract_value) || 0), 0)
  return { total, active, expiringSoon, totalValue }
})
</script>

<template>
  <div class="space-y-6 pb-12">
    <!-- Top Page Header -->
    <PageHeader
      title="Manajemen Kontrak & Vendor Media"
      subtitle="Pengelolaan dokumen kontrak, Purchase Order (PO), termin pembayaran vendor, dan early reminder jatuh tempo"
      :totalCount="contractStats.total"
      totalLabel="Total Kontrak"
    >
      <template #actions>
        <button
          @click="openCreateModal"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Tambah Kontrak Baru</span>
        </button>
      </template>

      <template #right>
        <button
          @click="fetchContracts(1)"
          :disabled="loading"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          title="Segarkan data kontrak"
        >
          <RotateCcw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
          <span>Segarkan</span>
        </button>
      </template>
    </PageHeader>

    <!-- 4 KPI Metric Cards Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
          <FileText class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Kontrak</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ contractStats.total }} <span class="text-xs font-normal text-slate-400">Dokumen</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Vendor rekanan terdaftar</div>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <CheckCircle class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Kontrak Aktif</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ contractStats.active }} <span class="text-xs font-normal text-emerald-600 font-semibold">Aktif</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Sedang berjalan</div>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
          <Clock class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Mendekati Expired</div>
          <div class="text-2xl font-semibold text-amber-600 dark:text-amber-400 mt-0.5">{{ contractStats.expiringSoon }} <span class="text-xs font-normal text-amber-600 font-semibold">Kontrak</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Jatuh tempo &le; 30 hari</div>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
          <Wallet class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Nilai Kontrak</div>
          <div class="text-xl font-semibold text-slate-900 dark:text-white mt-0.5 truncate">{{ formatRupiah(contractStats.totalValue) }}</div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Komitmen pengadaan media</div>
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
            v-model="search"
            @keyup.enter="fetchContracts(1)"
            type="text"
            placeholder="Cari no. kontrak, no. PO, judul, vendor..."
            class="w-full pl-9 pr-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-850 focus:border-red-500 outline-hidden text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        </div>
      </div>

      <!-- Secondary Filters -->
      <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
        <span class="text-slate-400 font-semibold text-[11px] uppercase tracking-wider mr-1">Filter:</span>

        <select
          v-model="selectedMediaType"
          @change="fetchContracts(1)"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option value="">Semua Kanal Media</option>
          <option value="ooh">OOH Billboard</option>
          <option value="tv">TV Broadcast</option>
          <option value="radio">Radio Airing</option>
          <option value="portal">Portal PR Online</option>
          <option value="pnt">Papan Nama Toko (PNT)</option>
          <option value="hijacking">Hijacking / Agency</option>
        </select>

        <select
          v-model="selectedStatus"
          @change="fetchContracts(1)"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option value="all">Semua Status Kontrak</option>
          <option value="active">Aktif Berjalan</option>
          <option value="near_expiry">Mendekati Berakhir (&lt; 30 Hari)</option>
          <option value="expired">Kedaluwarsa</option>
          <option value="terminated">Dihentikan</option>
        </select>
      </div>
    </div>

    <!-- Table Container -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
      <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center">
            <FileText class="w-4 h-4" />
          </div>
          <div>
            <h3 class="font-semibold text-sm text-slate-900 dark:text-white">Daftar Kontrak &amp; Purchase Order</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Legalitas pengadaan media, masa berlaku sewa, dan termin pembayaran</p>
          </div>
        </div>
      </div>
      <div v-if="loading" class="p-8 text-center text-slate-400 text-xs">
        Memuat data kontrak...
      </div>
      <div v-else-if="contracts.length === 0" class="p-8 text-center text-slate-400 text-xs">
        Belum ada data kontrak yang terdaftar.
      </div>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-xs text-slate-700 dark:text-slate-300">
          <thead class="bg-slate-50 dark:bg-slate-800/60 text-[11px] uppercase font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 tracking-wider">
            <tr>
              <th class="px-3 py-2.5">No. Kontrak &amp; PO</th>
              <th class="px-3 py-2.5">Judul Pengadaan / Media</th>
              <th class="px-3 py-2.5">Vendor Rekanan</th>
              <th class="px-3 py-2.5">Nilai Kontrak</th>
              <th class="px-3 py-2.5">Periode &amp; Expiry</th>
              <th class="px-3 py-2.5">Status Kontrak</th>
              <th class="px-3 py-2.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-neutral-200 dark:divide-neutral-800">
            <tr v-for="item in contracts" :key="item.id" class="hover:bg-neutral-50 dark:hover:bg-neutral-800/40">
              <td class="px-4 py-3">
                <div class="font-medium text-neutral-900 dark:text-white">{{ item.contract_number }}</div>
                <div class="text-xs text-neutral-500 font-mono">PO: {{ item.po_number || '-' }}</div>
              </td>
              <td class="px-4 py-3">
                <div class="font-medium text-neutral-900 dark:text-white">{{ item.title }}</div>
                <div class="text-xs text-neutral-500 flex items-center gap-1.5 mt-0.5">
                  <span class="uppercase font-semibold text-[#C8102E]">{{ item.media_type }}</span>
                  <span v-if="item.branch">&bull; {{ item.branch.name }}</span>
                </div>
              </td>
              <td class="px-4 py-3">
                <div class="font-medium text-neutral-900 dark:text-white">{{ item.vendor?.name || '-' }}</div>
                <div class="text-xs text-neutral-500">{{ item.vendor?.pic_name || '-' }} ({{ item.vendor?.pic_phone || '-' }})</div>
              </td>
              <td class="px-4 py-3">
                <div class="font-semibold text-neutral-900 dark:text-white">{{ formatRupiah(item.contract_value) }}</div>
                <div class="text-[11px] text-neutral-500 capitalize">Bayar: {{ item.payment_status }}</div>
              </td>
              <td class="px-4 py-3">
                <div class="text-xs text-neutral-900 dark:text-white">{{ item.start_date }} s/d {{ item.end_date }}</div>
                <div v-if="getDaysRemaining(item.end_date) !== null" class="mt-1">
                  <span
                    v-if="getDaysRemaining(item.end_date)! <= 0"
                    class="px-2 py-0.5 text-[11px] font-semibold rounded bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                  >
                    Expired
                  </span>
                  <span
                    v-else-if="getDaysRemaining(item.end_date)! <= 30"
                    class="px-2 py-0.5 text-[11px] font-semibold rounded bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                  >
                    Sisa {{ getDaysRemaining(item.end_date) }} Hari
                  </span>
                  <span v-else class="text-xs text-neutral-400">
                    Sisa {{ getDaysRemaining(item.end_date) }} Hari
                  </span>
                </div>
              </td>
              <td class="px-4 py-3">
                <span
                  :class="statusLabels[item.status]?.class || 'bg-neutral-100 text-neutral-700'"
                  class="px-2.5 py-1 text-xs font-medium rounded-full inline-block"
                >
                  {{ statusLabels[item.status]?.label || item.status }}
                </span>
                <div v-if="item.documents?.length" class="text-[11px] text-emerald-600 font-medium mt-1">
                  {{ item.documents.length }} Dokumen Terlampir
                </div>
              </td>
              <td class="px-4 py-3 text-right">
                <div class="flex items-center justify-end gap-1.5">
                  <button
                    @click="openDocModal(item)"
                    title="Upload Berkas Kontrak / PO / Invoice"
                    class="p-1.5 text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 rounded-lg"
                  >
                    <Upload class="w-4 h-4" />
                  </button>
                  <button
                    @click="openEditModal(item)"
                    title="Edit Kontrak"
                    class="p-1.5 text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg"
                  >
                    <Edit class="w-4 h-4" />
                  </button>
                  <button
                    @click="deleteContract(item.id)"
                    title="Hapus"
                    class="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="p-4 border-t border-neutral-200 dark:border-neutral-800 flex justify-between items-center text-sm">
        <span class="text-neutral-500">Halaman {{ currentPage }} dari {{ totalPages }}</span>
        <div class="flex gap-2">
          <button
            :disabled="currentPage <= 1"
            @click="fetchContracts(currentPage - 1)"
            class="px-3 py-1 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 disabled:opacity-50"
          >
            Sebelumnya
          </button>
          <button
            :disabled="currentPage >= totalPages"
            @click="fetchContracts(currentPage + 1)"
            class="px-3 py-1 rounded bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 disabled:opacity-50"
          >
            Berikutnya
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Form (Create / Edit) -->
    <div v-if="showFormModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-2xl w-full p-5 space-y-4 my-8 border border-slate-200 dark:border-slate-800 shadow-xl max-h-[90vh] overflow-y-auto">
        <div class="flex justify-between items-center border-b pb-3 border-slate-200 dark:border-slate-800">
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider">
            {{ isEditing ? 'Edit Kontrak Media' : 'Tambah Kontrak Media Baru' }}
          </h2>
          <button @click="showFormModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white">
            <X class="w-4 h-4" />
          </button>
        </div>

        <form @submit.prevent="saveContract" class="space-y-3.5 text-xs">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">No. Kontrak / PKS *</label>
              <input v-model="formData.contract_number" required type="text" placeholder="Contoh: KENCANA/MKT/2026/001" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">No. Purchase Order (PO)</label>
              <input v-model="formData.po_number" type="text" placeholder="Contoh: PO-MKT-260101" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono" />
            </div>
            <div class="sm:col-span-2">
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Judul Perjanjian Kontrak *</label>
              <input v-model="formData.title" required type="text" placeholder="Contoh: Pengadaan Sewa Billboard Simpang Lima Semarang 1 Tahun" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Vendor Rekanan *</label>
              <select v-model="formData.vendor_id" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
                <option value="">Pilih Vendor</option>
                <option v-for="v in vendors" :key="v.id" :value="v.id">{{ v.name }} ({{ v.category }})</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Kanal Media *</label>
              <select v-model="formData.media_type" required class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
                <option value="ooh">OOH Billboard</option>
                <option value="tv">TV Broadcast</option>
                <option value="radio">Radio Airing</option>
                <option value="portal">Portal PR Online</option>
                <option value="pnt">Papan Nama Toko (PNT)</option>
                <option value="hijacking">Hijacking / Agency</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Cabang Kencana Terkait (Opsional)</label>
              <select v-model="formData.branch_id" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
                <option value="">Nasional / Semua Cabang</option>
                <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }} ({{ b.code }})</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nilai Total Kontrak (Rp) *</label>
              <input v-model.number="formData.contract_value" required type="number" placeholder="Contoh: 150000000" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums font-semibold" />
            </div>
          </div>

          <div class="border-t pt-3.5 border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tanggal Mulai *</label>
              <input v-model="formData.start_date" required type="date" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tanggal Berakhir *</label>
              <input v-model="formData.end_date" required type="date" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Peringatan Reminder (Hari)</label>
              <input v-model.number="formData.reminder_days_before" type="number" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white tabular-nums" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Status Kontrak</label>
              <select v-model="formData.status" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
                <option value="draft">Draft</option>
                <option value="active">Aktif Berjalan</option>
                <option value="near_expiry">Mendekati Berakhir</option>
                <option value="expired">Kedaluwarsa</option>
                <option value="terminated">Dihentikan</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Status Pembayaran</label>
              <select v-model="formData.payment_status" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
                <option value="unpaid">Belum Dibayar</option>
                <option value="partially_paid">Sebagian (DP)</option>
                <option value="paid">Lunas Penuh</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Termin Pembayaran</label>
              <input v-model="formData.payment_terms" type="text" placeholder="Contoh: Net 30 hari" class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white" />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Catatan Tambahan</label>
            <textarea v-model="formData.notes" rows="2" placeholder="Catatan klausul perpanjangan, negosiasi, atau lainnya..." class="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"></textarea>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button type="button" @click="showFormModal = false" class="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 text-xs font-medium dark:hover:bg-slate-800">
              Batal
            </button>
            <button type="submit" :disabled="saving" class="px-4 py-1.5 rounded-lg bg-[#C8102E] hover:bg-red-700 text-white font-medium text-xs disabled:opacity-50 shadow-2xs">
              {{ saving ? 'Menyimpan...' : 'Simpan Kontrak' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal Upload Berkas Kontrak -->
    <div v-if="showDocModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-md w-full p-5 space-y-4 border border-slate-200 dark:border-slate-800 shadow-xl">
        <div class="flex justify-between items-center border-b pb-3 border-slate-200 dark:border-slate-800">
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2 uppercase tracking-wider">
            <Upload class="w-4 h-4 text-emerald-600" />
            <span>Upload Dokumen Kontrak &amp; Keuangan</span>
          </h2>
          <button @click="showDocModal = false" class="text-slate-400 hover:text-slate-600 dark:hover:text-white">
            <X class="w-4 h-4" />
          </button>
        </div>

        <form @submit.prevent="submitDocument" class="space-y-3.5 text-xs">
          <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg text-xs border border-slate-200 dark:border-slate-700">
            <div class="font-semibold text-slate-900 dark:text-white">{{ targetContract?.title }}</div>
            <div class="text-slate-500 font-mono text-[11px] dark:text-slate-400">{{ targetContract?.contract_number }}</div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tipe Dokumen *</label>
            <select v-model="docType" class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white">
              <option value="kontrak">Salinan Kontrak / PKS (PDF)</option>
              <option value="po">Purchase Order (PO)</option>
              <option value="invoice">Invoice Tagihan Vendor</option>
              <option value="bukti_bayar">Bukti Transfer Pembayaran</option>
              <option value="bast">BAST Serah Terima</option>
              <option value="adendum">Adendum / Amandemen</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Pilih Berkas *</label>
            <input type="file" required @change="onFileSelected" class="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-slate-100 dark:file:bg-slate-800 file:text-slate-700 dark:file:text-slate-300 hover:file:bg-slate-200 dark:text-slate-400" />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Keterangan / Nomor Referensi</label>
            <textarea v-model="docNotes" rows="2" placeholder="Catatan berkas atau no referensi faktur..." class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"></textarea>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button type="button" @click="showDocModal = false" class="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">
              Batal
            </button>
            <button type="submit" :disabled="uploadingDoc" class="px-4 py-1.5 text-xs font-medium rounded-lg bg-[#C8102E] hover:bg-red-700 text-white disabled:opacity-50 shadow-2xs">
              {{ uploadingDoc ? 'Mengunggah...' : 'Upload Dokumen' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
