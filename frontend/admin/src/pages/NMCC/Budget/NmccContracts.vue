<script setup lang="ts">
import { ref, onMounted } from 'vue'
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
  Building
} from 'lucide-vue-next'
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
</script>

<template>
  <div class="space-y-5 text-sm font-sans text-slate-800 dark:text-slate-100">
    <!-- Header -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-5 shadow-2xs">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div class="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <span class="font-semibold text-slate-700 dark:text-slate-300">Budget &amp; Legalitas</span>
            <span>&bull;</span>
            <span>Kontrak &amp; Vendor Rekanan</span>
          </div>
          <h1 class="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Manajemen Kontrak &amp; Vendor Media
          </h1>
          <p class="text-xs text-slate-500 mt-1">
            Pengelolaan dokumen kontrak, Purchase Order (PO), termin pembayaran vendor, dan early reminder jatuh tempo.
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button
            @click="openCreateModal"
            class="flex items-center gap-1.5 px-3.5 py-2 bg-[#E30613] hover:bg-red-700 text-white rounded-lg font-medium text-xs transition-colors shadow-2xs cursor-pointer"
          >
            <Plus class="w-4 h-4" />
            <span>Tambah Kontrak Baru</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Filter Bar -->
    <div class="bg-white dark:bg-slate-900 rounded-lg p-3.5 border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-wrap gap-2.5 items-center justify-between">
      <div class="flex flex-wrap items-center gap-2.5 flex-1 min-w-[280px]">
        <div class="relative flex-1 min-w-[220px]">
          <Search class="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            v-model="search"
            @keyup.enter="fetchContracts(1)"
            type="text"
            placeholder="Cari no. kontrak, no. PO, judul, atau vendor..."
            class="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#E30613]"
          />
        </div>
        <select
          v-model="selectedMediaType"
          @change="fetchContracts(1)"
          class="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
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
          class="px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
        >
          <option value="all">Semua Status Kontrak</option>
          <option value="active">Aktif Berjalan</option>
          <option value="near_expiry">Mendekati Berakhir (&lt; 30 Hari)</option>
          <option value="expired">Kedaluwarsa</option>
          <option value="terminated">Dihentikan</option>
        </select>
      </div>
      <button
        @click="fetchContracts(1)"
        class="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
      >
        Terapkan
      </button>
    </div>

    <!-- Table -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xs">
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
                  <span class="uppercase font-semibold text-[#E30613]">{{ item.media_type }}</span>
                  <span v-if="item.branch">&bull; {{ item.branch.name }}</span>
                </div>
              </td>
              <td class="px-4 py-3">
                <div class="font-medium text-neutral-900 dark:text-white">{{ item.vendor?.name || '-' }}</div>
                <div class="text-xs text-neutral-500">{{ item.vendor?.pic_name || '-' }} ({{ item.vendor?.pic_phone || '-' }})</div>
              </td>
              <td class="px-4 py-3">
                <div class="font-bold text-neutral-900 dark:text-white">{{ formatRupiah(item.contract_value) }}</div>
                <div class="text-[11px] text-neutral-500 capitalize">Bayar: {{ item.payment_status }}</div>
              </td>
              <td class="px-4 py-3">
                <div class="text-xs text-neutral-900 dark:text-white">{{ item.start_date }} s/d {{ item.end_date }}</div>
                <div v-if="getDaysRemaining(item.end_date) !== null" class="mt-1">
                  <span
                    v-if="getDaysRemaining(item.end_date)! <= 0"
                    class="px-2 py-0.5 text-[11px] font-bold rounded bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                  >
                    Expired
                  </span>
                  <span
                    v-else-if="getDaysRemaining(item.end_date)! <= 30"
                    class="px-2 py-0.5 text-[11px] font-bold rounded bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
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
          <h2 class="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            {{ isEditing ? 'Edit Kontrak Media' : 'Tambah Kontrak Media Baru' }}
          </h2>
          <button @click="showFormModal = false" class="text-slate-400 hover:text-slate-600">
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
            <button type="button" @click="showFormModal = false" class="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 text-xs font-medium">
              Batal
            </button>
            <button type="submit" :disabled="saving" class="px-4 py-1.5 rounded-lg bg-[#E30613] hover:bg-red-700 text-white font-medium text-xs disabled:opacity-50 shadow-2xs">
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
          <h2 class="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 uppercase tracking-wider">
            <Upload class="w-4 h-4 text-emerald-600" />
            <span>Upload Dokumen Kontrak &amp; Keuangan</span>
          </h2>
          <button @click="showDocModal = false" class="text-slate-400 hover:text-slate-600">
            <X class="w-4 h-4" />
          </button>
        </div>

        <form @submit.prevent="submitDocument" class="space-y-3.5 text-xs">
          <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg text-xs border border-slate-200 dark:border-slate-700">
            <div class="font-semibold text-slate-900 dark:text-white">{{ targetContract?.title }}</div>
            <div class="text-slate-500 font-mono text-[11px]">{{ targetContract?.contract_number }}</div>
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
            <input type="file" required @change="onFileSelected" class="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-slate-100 dark:file:bg-slate-800 file:text-slate-700 dark:file:text-slate-300 hover:file:bg-slate-200" />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Keterangan / Nomor Referensi</label>
            <textarea v-model="docNotes" rows="2" placeholder="Catatan berkas atau no referensi faktur..." class="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"></textarea>
          </div>

          <div class="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button type="button" @click="showDocModal = false" class="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50">
              Batal
            </button>
            <button type="submit" :disabled="uploadingDoc" class="px-4 py-1.5 text-xs font-medium rounded-lg bg-[#E30613] hover:bg-red-700 text-white disabled:opacity-50 shadow-2xs">
              {{ uploadingDoc ? 'Mengunggah...' : 'Upload Dokumen' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
