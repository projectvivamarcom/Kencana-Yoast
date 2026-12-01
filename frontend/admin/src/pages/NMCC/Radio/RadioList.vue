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
  Edit,
  Wallet,
  RotateCcw,
  TrendingUp,
  Lock
} from 'lucide-vue-next'
import PageHeader from '../../../components/common/PageHeader.vue'
import { nmccService } from '../../../services/nmccService'
import { useAuthStore } from '../../../stores/authStore'

const authStore = useAuthStore()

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
  is_national: false,
  city: '',
  frequency: '100.0 FM',
  program_name: '',
  program_slot: 'pagi',
  ad_duration_seconds: '30s',
  spots_per_day: 3,
  start_date: '',
  end_date: '',
  target_spots: 30,
  actual_spots: 0,
  listener_data: '',
  material_notes: '',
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
    is_national: false,
    city: '',
    frequency: '98.5 FM',
    program_name: '',
    program_slot: 'pagi',
    ad_duration_seconds: '30s',
    spots_per_day: 3,
    start_date: '',
    end_date: '',
    target_spots: 30,
    actual_spots: 0,
    listener_data: '',
    material_notes: '',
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
    is_national: Boolean(item.is_national),
    vendor_id: item.vendor_id || '',
    campaign_id: item.campaign_id || '',
    station_name: item.station_name,
    station_coverage: item.station_coverage,
    city: item.city || '',
    frequency: item.frequency || '',
    program_name: item.program_name || '',
    program_slot: item.program_slot || 'pagi',
    ad_duration_seconds: item.ad_duration_seconds || '30s',
    spots_per_day: item.spots_per_day ?? null,
    start_date: item.start_date ? item.start_date.slice(0, 10) : '',
    end_date: item.end_date ? item.end_date.slice(0, 10) : '',
    target_spots: item.target_spots,
    actual_spots: item.actual_spots,
    listener_data: item.listener_data || '',
    material_notes: item.material_notes || '',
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

    <!-- Top Page Header -->
    <PageHeader
      title="Monitoring Iklan Radio Siaran"
      subtitle="Kelola jadwal spot iklan radio per cabang, frekuensi siar, log siaran, dan pencapaian target penayangan audio"
      :totalCount="summary?.total_active"
      totalLabel="Kontrak Aktif"
    >
      <template #actions>
        <button
          v-if="authStore.canNmccWrite"
          @click="openCreateModal"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Plus class="w-4 h-4" />
          <span>Tambah Kontrak Radio</span>
        </button>
        <span v-else class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-medium">
          <Lock class="w-3.5 h-3.5" /> Mode Read-Only
        </span>
      </template>

      <template #right>
        <button
          @click="fetchData(1)"
          :disabled="loading"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
          title="Segarkan data siaran radio"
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
          <Radio class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Stasiun Aktif</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ summary?.total_active || 0 }} <span class="text-xs font-normal text-slate-400">Kontrak</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Stasiun radio mitra</div>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
          <Mic class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Target Total Spot</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ summary?.total_target_spots || 0 }} <span class="text-xs font-normal text-slate-400">Spot</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Komitmen jadwal penayangan</div>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <TrendingUp class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Realisasi Siar</div>
          <div class="text-2xl font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">{{ summary?.total_actual_spots || 0 }} <span class="text-xs font-normal text-emerald-600 font-semibold">Spot</span></div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Delivery Rate: {{ summary?.delivery_rate || 0 }}%</div>
        </div>
      </div>

      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
          <Wallet class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Biaya Kontrak Radio</div>
          <div class="text-xl font-semibold text-slate-900 dark:text-white mt-0.5 truncate">{{ formatRupiah(summary?.total_cost) }}</div>
          <div class="text-[11px] text-slate-500 mt-1 dark:text-slate-400">Total nilai sewa penyiaran</div>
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
            @keyup.enter="fetchData(1)"
            type="text"
            placeholder="Cari stasiun radio atau kota..."
            class="w-full pl-9 pr-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-850 focus:border-red-500 outline-hidden text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        </div>
      </div>

      <!-- Secondary Filters -->
      <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
        <span class="text-slate-400 font-semibold text-[11px] uppercase tracking-wider mr-1">Filter:</span>

        <select
          v-model="selectedBranch"
          @change="fetchData(1)"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option value="">Semua Cabang ({{ branches.length }})</option>
          <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }} ({{ b.city }})</option>
        </select>

        <select
          v-model="selectedStatus"
          @change="fetchData(1)"
          class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium outline-hidden focus:border-red-500"
        >
          <option value="all">Semua Status</option>
          <option value="active">Aktif</option>
          <option value="completed">Selesai</option>
          <option value="cancelled">Dibatalkan</option>
        </select>
      </div>
    </div>

    <!-- TABEL RADIO -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
      <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center">
            <Radio class="w-4 h-4" />
          </div>
          <div>
            <h3 class="font-semibold text-sm text-slate-900 dark:text-white">Daftar Kontrak Radio Siaran</h3>
            <p class="text-xs text-slate-500 dark:text-slate-400">Monitoring realisasi spot siar, kepatuhan tayang, dan log bukti audio</p>
          </div>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">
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
                <span class="font-semibold text-slate-900 dark:text-slate-100 block">{{ item.station_name }}</span>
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
                <div class="flex items-center justify-between font-semibold text-[11px] mb-1">
                  <span>{{ item.actual_spots }} / {{ item.target_spots }} Spot</span>
                  <span :class="(item.delivery_rate || 0) >= 100 ? 'text-emerald-600' : 'text-amber-600'">
                    {{ item.delivery_rate || 0 }}%
                  </span>
                </div>
                <div class="w-full bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                  <div
                    class="h-full rounded-full"
                    :class="(item.delivery_rate || 0) >= 100 ? 'bg-emerald-500' : 'bg-[#C8102E]'"
                    :style="{ width: `${Math.min(100, item.delivery_rate || 0)}%` }"
                  ></div>
                </div>
              </td>
              <td class="py-3 px-4 font-semibold whitespace-nowrap">
                {{ formatRupiah(item.contract_cost) }}
              </td>
              <td class="py-3 px-4 text-center whitespace-nowrap">
                <div v-if="authStore.canNmccWrite" class="inline-flex items-center gap-1">
                  <button
                    @click="openProofModal(item)"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-[#C8102E] hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400"
                    title="Catat Bukti Siaran Audio"
                  >
                    <Upload class="w-3.5 h-3.5" />
                  </button>
                  <button
                    @click="openEditModal(item)"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400"
                    title="Edit Record Radio"
                  >
                    <Edit class="w-3.5 h-3.5" />
                  </button>
                  <button
                    v-if="authStore.canNmccApprove"
                    @click="handleDelete(item.id)"
                    class="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400"
                    title="Hapus"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
                <span v-else class="text-[11px] text-slate-400">Read-Only</span>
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
            <span class="text-xs font-semibold text-[#C8102E] uppercase tracking-wider">Form Kontrak Radio</span>
            <h3 class="text-base font-semibold text-slate-900 dark:text-slate-100">{{ isEditing ? 'Edit Siaran Radio' : 'Tambah Siaran Radio' }}</h3>
          </div>
          <button @click="showFormModal = false" class="text-slate-400 hover:text-slate-600 cursor-pointer dark:hover:text-white">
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

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Kota Stasiun Radio</label>
              <input v-model="formData.city" placeholder="Contoh: Surabaya" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Spot per Hari</label>
              <input v-model.number="formData.spots_per_day" type="number" min="0" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Data Pendengar / Reach</label>
              <input v-model="formData.listener_data" placeholder="Estimasi pendengar / profil audiens" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Materi Adlibs / Spot Audio</label>
              <input v-model="formData.material_notes" placeholder="Judul materi spot / naskah adlibs" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700" />
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <button type="button" @click="showFormModal = false" class="px-4 py-2 text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg cursor-pointer dark:hover:bg-slate-700">Batal</button>
            <button type="submit" :disabled="saving" class="px-5 py-2 text-xs font-medium bg-[#C8102E] hover:bg-red-700 text-white rounded-lg disabled:opacity-50 cursor-pointer shadow-2xs">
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
            <span class="text-xs font-semibold text-slate-500 uppercase tracking-wider dark:text-slate-400">Catat Bukti Siaran Radio</span>
            <h3 class="text-base font-semibold text-slate-900 dark:text-slate-100">{{ targetRadio.station_name }}</h3>
          </div>
          <button @click="showProofModal = false" class="text-slate-400 hover:text-slate-600 cursor-pointer dark:hover:text-white">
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
            <input type="file" @change="handleFileSelect" class="w-full text-xs text-slate-500 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-slate-100 hover:file:bg-slate-200 file:text-slate-700 cursor-pointer dark:text-slate-400" />
          </div>

          <div>
            <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Catatan</label>
            <input v-model="proofNotes" placeholder="Contoh: Spot adlibs dibacakan penyiar pada segmen pagi" class="w-full px-3 py-2 text-xs bg-white dark:bg-slate-800 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white" />
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button type="button" @click="showProofModal = false" class="px-4 py-2 text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg cursor-pointer dark:hover:bg-slate-700">Batal</button>
            <button type="submit" :disabled="uploadingProof" class="px-5 py-2 text-xs font-medium bg-[#C8102E] hover:bg-red-700 text-white rounded-lg disabled:opacity-50 cursor-pointer shadow-2xs">
              {{ uploadingProof ? 'Menyimpan...' : 'Catat Bukti Siaran (+1 Spot)' }}
            </button>
          </div>
        </form>
      </div>
    </div>

  </div>
</template>
