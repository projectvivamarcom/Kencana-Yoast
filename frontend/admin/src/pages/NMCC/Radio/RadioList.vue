<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  Radio,
  Plus,
  Search,
  Upload,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Mic,
  X,
  Trash2,
  Edit
} from 'lucide-vue-next'
import { nmccService } from '../../../services/nmccService'

const loading = ref(true)
const radioList = ref<any[]>([])
const summary = ref<any>(null)
const branches = ref<any[]>([])
const vendors = ref<any[]>([])
const campaigns = ref<any[]>([])

// Filter
const search = ref('')
const selectedBranch = ref('')
const selectedStatus = ref('all')
const currentPage = ref(1)
const totalPages = ref(1)

// Modal Form
const showFormModal = ref(false)
const isEditing = ref(false)
const saving = ref(false)
const formData = ref<any>({
  id: null,
  branch_id: '',
  vendor_id: '',
  campaign_id: '',
  station_name: '',
  station_coverage: 'lokal',
  frequency: '100.0 FM',
  program_name: '',
  program_slot: 'pagi',
  ad_duration_seconds: '30s',
  start_date: '',
  end_date: '',
  target_spots: 30,
  actual_spots: 0,
  contract_cost: null,
  status: 'active',
  notes: '',
})

// Modal Proof
const showProofModal = ref(false)
const targetRadio = ref<any>(null)
const proofDate = ref(new Date().toISOString().slice(0, 10))
const proofTime = ref('08:00')
const proofDuration = ref(30)
const proofNotes = ref('')
const selectedProofFile = ref<File | null>(null)
const uploadingProof = ref(false)

const formatRupiah = (val: number | null | undefined) => {
  if (val === null || val === undefined || isNaN(val)) return '-'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val)
}

async function fetchData(page = 1) {
  loading.value = true
  currentPage.value = page
  try {
    const res = await nmccService.getRadioList({
      page,
      search: search.value,
      branch_id: selectedBranch.value || undefined,
      status: selectedStatus.value,
    })
    radioList.value = res.data.data
    totalPages.value = res.data.last_page
    summary.value = res.summary
  } catch (err) {
    console.error('Failed to load Radio list:', err)
  } finally {
    loading.value = false
  }
}

async function loadOptions() {
  try {
    const [b, v, c] = await Promise.all([
      nmccService.getBranches(),
      nmccService.getVendors({ type: 'Radio' }),
      nmccService.getCampaigns(),
    ])
    branches.value = b
    vendors.value = v
    campaigns.value = c
  } catch (err) {
    console.error('Failed to load options:', err)
  }
}

function openCreateModal() {
  isEditing.value = false
  formData.value = {
    id: null,
    branch_id: branches.value[0]?.id || '',
    vendor_id: '',
    campaign_id: '',
    station_name: '',
    station_coverage: 'lokal',
    frequency: '98.5 FM',
    program_name: '',
    program_slot: 'pagi',
    ad_duration_seconds: '30s',
    start_date: '',
    end_date: '',
    target_spots: 30,
    actual_spots: 0,
    contract_cost: null,
    status: 'active',
    notes: '',
  }
  showFormModal.value = true
}

function openEditModal(item: any) {
  isEditing.value = true
  formData.value = {
    id: item.id,
    branch_id: item.branch_id || '',
    vendor_id: item.vendor_id || '',
    campaign_id: item.campaign_id || '',
    station_name: item.station_name,
    station_coverage: item.station_coverage,
    frequency: item.frequency || '',
    program_name: item.program_name || '',
    program_slot: item.program_slot || 'pagi',
    ad_duration_seconds: item.ad_duration_seconds || '30s',
    start_date: item.start_date ? item.start_date.slice(0, 10) : '',
    end_date: item.end_date ? item.end_date.slice(0, 10) : '',
    target_spots: item.target_spots,
    actual_spots: item.actual_spots,
    contract_cost: item.contract_cost,
    status: item.status,
    notes: item.notes || '',
  }
  showFormModal.value = true
}

async function handleSaveForm() {
  saving.value = true
  try {
    if (isEditing.value && formData.value.id) {
      await nmccService.updateRadio(formData.value.id, formData.value)
    } else {
      await nmccService.createRadio(formData.value)
    }
    showFormModal.value = false
    await fetchData(currentPage.value)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan data siaran Radio.')
  } finally {
    saving.value = false
  }
}

async function handleDelete(id: number) {
  if (!confirm('Yakin ingin menghapus record siaran Radio ini?')) return
  try {
    await nmccService.deleteRadio(id)
    await fetchData(currentPage.value)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menghapus data siaran Radio.')
  }
}

function openProofModal(item: any) {
  targetRadio.value = item
  proofDate.value = new Date().toISOString().slice(0, 10)
  proofTime.value = '08:00'
  proofDuration.value = 30
  proofNotes.value = ''
  selectedProofFile.value = null
  showProofModal.value = true
}

function handleFileSelect(e: any) {
  if (e.target.files?.length) {
    selectedProofFile.value = e.target.files[0]
  }
}

async function handleUploadProof() {
  if (!targetRadio.value) return
  uploadingProof.value = true
  try {
    const fd = new FormData()
    fd.append('air_date', proofDate.value)
    fd.append('air_time', proofTime.value)
    fd.append('duration_seconds', String(proofDuration.value))
    if (proofNotes.value) fd.append('notes', proofNotes.value)
    if (selectedProofFile.value) fd.append('file', selectedProofFile.value)

    await nmccService.uploadRadioProof(targetRadio.value.id, fd)
    showProofModal.value = false
    await fetchData(currentPage.value)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal mencatat bukti siaran Radio.')
  } finally {
    uploadingProof.value = false
  }
}

onMounted(() => {
  fetchData()
  loadOptions()
})
</script>

<template>
  <div class="space-y-5 text-sm font-sans text-slate-800 dark:text-slate-100">

    <!-- HEADER & ACTION -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-5 shadow-2xs">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div class="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <span class="font-semibold text-slate-700 dark:text-slate-300">Media Penyiaran</span>
            <span>&bull;</span>
            <span>Radio Siaran Regional &amp; Cabang</span>
          </div>
          <h1 class="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Monitoring Iklan Radio Siaran
          </h1>
          <p class="text-xs text-slate-500 mt-1">
            Kelola jadwal spot iklan radio per cabang, frekuensi siar, log siaran, dan pencapaian target penayangan audio.
          </p>
        </div>

        <button
          @click="openCreateModal"
          class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#E30613] hover:bg-red-700 text-white shadow-2xs transition cursor-pointer self-start sm:self-auto"
        >
          <Plus class="w-4 h-4" />
          <span>Tambah Kontrak Radio</span>
        </button>
      </div>

      <!-- KPI Bar -->
      <div v-if="summary" class="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
          <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">Stasiun Radio Aktif</span>
          <span class="text-lg font-bold text-slate-900 dark:text-white tabular-nums">{{ summary.total_active }} <span class="text-xs font-normal text-slate-500">Kontrak</span></span>
        </div>
        <div class="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
          <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">Target Total Spot</span>
          <span class="text-lg font-bold text-slate-900 dark:text-white tabular-nums">{{ summary.total_target_spots }} <span class="text-xs font-normal text-slate-500">Spot</span></span>
        </div>
        <div class="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
          <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">Realisasi Siar</span>
          <span class="text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{{ summary.total_actual_spots }} <span class="text-xs font-normal text-slate-500">Spot ({{ summary.delivery_rate }}%)</span></span>
        </div>
        <div class="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
          <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">Total Biaya Kontrak Radio</span>
          <span class="text-lg font-bold text-slate-900 dark:text-white tabular-nums">{{ formatRupiah(summary.total_cost) }}</span>
        </div>
      </div>
    </div>

    <!-- FILTERS -->
    <div class="bg-white dark:bg-slate-900 rounded-lg p-3.5 border border-slate-200 dark:border-slate-800 shadow-2xs flex flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-2.5 flex-1">
        <div class="relative w-64">
          <Search class="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            v-model="search"
            @keyup.enter="fetchData(1)"
            type="text"
            placeholder="Cari stasiun radio atau kota..."
            class="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-[#E30613]"
          />
        </div>

        <select
          v-model="selectedBranch"
          @change="fetchData(1)"
          class="px-2.5 py-1.5 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
        >
          <option value="">Semua Cabang</option>
          <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }} ({{ b.city }})</option>
        </select>

        <select
          v-model="selectedStatus"
          @change="fetchData(1)"
          class="px-2.5 py-1.5 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
        >
          <option value="all">Semua Status</option>
          <option value="active">Aktif</option>
          <option value="completed">Selesai</option>
          <option value="cancelled">Dibatalkan</option>
        </select>
      </div>

      <button
        @click="fetchData(1)"
        class="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition cursor-pointer"
      >
        Terapkan
      </button>
    </div>

    <!-- TABEL RADIO -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            <tr>
              <th class="py-2.5 px-3">Kode &amp; Stasiun Radio</th>
              <th class="py-2.5 px-3">Frekuensi</th>
              <th class="py-2.5 px-3">Cabang Wilayah</th>
              <th class="py-2.5 px-3">Program &amp; Slot</th>
              <th class="py-2.5 px-3">Periode Siaran</th>
              <th class="py-2.5 px-3">Capaian Spot (Realisasi)</th>
              <th class="py-2.5 px-3">Nilai Biaya</th>
              <th class="py-2.5 px-3 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr v-if="loading">
              <td colspan="8" class="py-8 text-center text-slate-400">Memuat data siaran Radio...</td>
            </tr>
            <tr v-else-if="radioList.length === 0">
              <td colspan="8" class="py-8 text-center text-slate-400">Tidak ada data siaran Radio.</td>
            </tr>
            <tr
              v-for="item in radioList"
              :key="item.id"
              class="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition"
            >
              <td class="py-3 px-4">
                <span class="font-bold text-slate-900 dark:text-slate-100 block">{{ item.station_name }}</span>
                <span class="text-[10px] text-slate-400 font-mono">{{ item.radio_code }}</span>
              </td>
              <td class="py-3 px-4 whitespace-nowrap">
                <span class="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono">
                  {{ item.frequency || '-' }}
                </span>
              </td>
              <td class="py-3 px-4 whitespace-nowrap">
                <span class="font-semibold block">{{ item.branch?.name || 'Nasional/Multi' }}</span>
                <span class="text-[10px] text-slate-400">{{ item.branch?.city }}</span>
              </td>
              <td class="py-3 px-4">
                <span class="font-semibold block">{{ item.program_name || '-' }}</span>
                <span class="text-[10px] text-slate-400 capitalize">{{ item.program_slot || '-' }} &bull; {{ item.ad_duration_seconds || '30s' }}</span>
              </td>
              <td class="py-3 px-4 whitespace-nowrap">
                <span>{{ item.start_date ? item.start_date.slice(0, 10) : '-' }}</span>
                <span class="text-[10px] text-slate-400 block">s/d {{ item.end_date ? item.end_date.slice(0, 10) : '-' }}</span>
              </td>
              <td class="py-3 px-4 min-w-[140px]">
                <div class="flex items-center justify-between font-bold text-[11px] mb-1">
                  <span>{{ item.actual_spots }} / {{ item.target_spots }} Spot</span>
                  <span :class="(item.delivery_rate || 0) >= 100 ? 'text-emerald-600' : 'text-amber-600'">
                    {{ item.delivery_rate || 0 }}%
                  </span>
                </div>
                <div class="w-full bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                  <div
                    class="h-full rounded-full"
                    :class="(item.delivery_rate || 0) >= 100 ? 'bg-emerald-500' : 'bg-[#E30613]'"
                    :style="{ width: `${Math.min(100, item.delivery_rate || 0)}%` }"
                  ></div>
                </div>
              </td>
              <td class="py-3 px-4 font-bold whitespace-nowrap">
                {{ formatRupiah(item.contract_cost) }}
              </td>
              <td class="py-3 px-4 text-center whitespace-nowrap">
                <div class="inline-flex items-center gap-1">
                  <button
                    @click="openProofModal(item)"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-[#E30613] hover:bg-slate-100 dark:hover:bg-slate-800"
                    title="Catat Bukti Siaran Audio"
                  >
                    <Upload class="w-3.5 h-3.5" />
                  </button>
                  <button
                    @click="openEditModal(item)"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-100"
                    title="Edit Record Radio"
                  >
                    <Edit class="w-3.5 h-3.5" />
                  </button>
                  <button
                    @click="handleDelete(item.id)"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-slate-100"
                    title="Hapus"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- MODAL FORM RADIO -->
    <div
      v-if="showFormModal"
      class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
    >
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg w-full max-w-lg shadow-xl p-6 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span class="text-xs font-semibold text-[#E30613] uppercase tracking-wider">Form Kontrak Radio</span>
            <h3 class="text-base font-bold text-slate-900 dark:text-slate-100">{{ isEditing ? 'Edit Siaran Radio' : 'Tambah Siaran Radio' }}</h3>
          </div>
          <button @click="showFormModal = false" class="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X class="w-5 h-5" />
          </button>
        </div>

        <form @submit.prevent="handleSaveForm" class="space-y-4">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Stasiun Radio *</label>
              <input v-model="formData.station_name" required placeholder="Contoh: Suara Surabaya FM" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Frekuensi Radio</label>
              <input v-model="formData.frequency" placeholder="Contoh: 100.0 FM" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Cabang Terkait</label>
              <select v-model="formData.branch_id" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200">
                <option value="">Pilih Cabang (Opsional)...</option>
                <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }} ({{ b.city }})</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nama Program Radio</label>
              <input v-model="formData.program_name" placeholder="Contoh: Info Pagi Kencana" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Mulai Siaran</label>
              <input v-model="formData.start_date" type="date" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Selesai Siaran</label>
              <input v-model="formData.end_date" type="date" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Target Jumlah Spot *</label>
              <input v-model.number="formData.target_spots" type="number" min="1" required class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Nilai Kontrak (Rp)</label>
              <input v-model.number="formData.contract_cost" type="number" placeholder="Rp" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white" />
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button type="button" @click="showFormModal = false" class="px-4 py-2 text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg cursor-pointer">Batal</button>
            <button type="submit" :disabled="saving" class="px-5 py-2 text-xs font-medium bg-[#E30613] hover:bg-red-700 text-white rounded-lg disabled:opacity-50 cursor-pointer shadow-2xs">
              {{ saving ? 'Menyimpan...' : 'Simpan Kontrak Radio' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- MODAL CATAT BUKTI SIARAN RADIO -->
    <div
      v-if="showProofModal && targetRadio"
      class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
    >
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg w-full max-w-md shadow-xl p-6 space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div>
            <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider">Catat Bukti Siaran Radio</span>
            <h3 class="text-base font-bold text-slate-900 dark:text-slate-100">{{ targetRadio.station_name }}</h3>
          </div>
          <button @click="showProofModal = false" class="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X class="w-5 h-5" />
          </button>
        </div>

        <form @submit.prevent="handleUploadProof" class="space-y-4">
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Tanggal Siaran *</label>
              <input v-model="proofDate" type="date" required class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Jam Siaran</label>
              <input v-model="proofTime" type="time" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white" />
            </div>
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">File Rekaman Audio / Log Bukti Siar</label>
            <input type="file" @change="handleFileSelect" class="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-slate-100 hover:file:bg-slate-200 file:text-slate-700 cursor-pointer" />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Catatan</label>
            <input v-model="proofNotes" placeholder="Contoh: Spot adlibs dibacakan penyiar pada segmen pagi" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white" />
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button type="button" @click="showProofModal = false" class="px-4 py-2 text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg cursor-pointer">Batal</button>
            <button type="submit" :disabled="uploadingProof" class="px-5 py-2 text-xs font-medium bg-[#E30613] hover:bg-red-700 text-white rounded-lg disabled:opacity-50 cursor-pointer shadow-2xs">
              {{ uploadingProof ? 'Menyimpan...' : 'Catat Bukti Siaran (+1 Spot)' }}
            </button>
          </div>
        </form>
      </div>
    </div>

  </div>
</template>
