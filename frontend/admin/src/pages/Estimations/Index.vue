<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import {
  Calculator,
  Search,
  RefreshCw,
  Eye,
  Trash2,
  Calendar,
  User,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  MessageCircle,
  X,
  FileSpreadsheet,
  Layers,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Info,
  RotateCcw,
  Filter
} from 'lucide-vue-next'
import { laravelClient } from '../../services/http/laravelClient'
import PageHeader from '../../components/common/PageHeader.vue'
import AdminNotice from '../../components/common/AdminNotice.vue'
import ConfirmDeleteModal from '../../components/common/ConfirmDeleteModal.vue'

interface EstimationUser {
  id: number
  name: string
  username: string
  email: string
  phone?: string
  avatar?: string
}

interface EstimationLead {
  id: number
  user_id: number
  calculation_type: 'rangkaAtap' | 'kebutuhanAtap' | 'paraPara' | 'furing'
  title: string
  inputs: Record<string, any>
  results: Record<string, any>
  total_cost?: number
  notes?: string
  created_at: string
  updated_at: string
  user?: EstimationUser
}

interface StatsSummary {
  total: number
  rangkaAtap: number
  kebutuhanAtap: number
  paraPara: number
  furing: number
}

// State
const estimations = ref<EstimationLead[]>([])
const stats = ref<StatsSummary>({
  total: 0,
  rangkaAtap: 0,
  kebutuhanAtap: 0,
  paraPara: 0,
  furing: 0
})
const isLoading = ref(false)
const search = ref('')
const selectedType = ref('all')
const selectedSource = ref('all')
const selectedDatePreset = ref('all')
const dateFrom = ref('')
const dateTo = ref('')
const currentPage = ref(1)
const lastPage = ref(1)
const perPage = ref(15)
const totalRecords = ref(0)
const noticeMessage = ref<string | null>(null)

const referralSources = [
  'Website',
  'Billboard',
  'Instagram',
  'TikTok',
  'Pameran Konstruksi',
  'Rekomendasi Kontraktor / Tukang',
  'Televisi / Radio'
]

// Modal states
const selectedEstimation = ref<EstimationLead | null>(null)
const isDetailModalOpen = ref(false)
const isDeleteModalOpen = ref(false)
const itemToDelete = ref<EstimationLead | null>(null)

// Calculation type labels & badges
const typeBadges: Record<string, { label: string; class: string; icon: any }> = {
  rangkaAtap: {
    label: 'Rangka Atap',
    class: 'bg-blue-50 text-blue-700 border-blue-200',
    icon: Layers
  },
  kebutuhanAtap: {
    label: 'Penutup Atap',
    class: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: Sparkles
  },
  paraPara: {
    label: 'Para-Para',
    class: 'bg-purple-50 text-purple-700 border-purple-200',
    icon: Calculator
  },
  furing: {
    label: 'Furing Plafon',
    class: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: FileSpreadsheet
  }
}

// Check if any filter is active
const hasActiveFilters = computed(() => {
  return (
    search.value.trim() !== '' ||
    selectedType.value !== 'all' ||
    selectedSource.value !== 'all' ||
    selectedDatePreset.value !== 'all' ||
    dateFrom.value !== '' ||
    dateTo.value !== ''
  )
})

// Reset all filters to default
const resetFilters = () => {
  search.value = ''
  selectedType.value = 'all'
  selectedSource.value = 'all'
  selectedDatePreset.value = 'all'
  dateFrom.value = ''
  dateTo.value = ''
  fetchEstimations(1)
}

// Fetch estimations from API
const fetchEstimations = async (page = 1) => {
  isLoading.value = true
  currentPage.value = page
  try {
    const params: Record<string, any> = {
      page,
      per_page: perPage.value
    }
    if (search.value.trim()) {
      params.search = search.value.trim()
    }
    if (selectedType.value !== 'all') {
      params.calculation_type = selectedType.value
    }
    if (selectedSource.value !== 'all') {
      params.source = selectedSource.value
    }
    if (selectedDatePreset.value !== 'all') {
      if (selectedDatePreset.value === 'custom') {
        if (dateFrom.value) params.date_from = dateFrom.value
        if (dateTo.value) params.date_to = dateTo.value
      } else {
        params.date_preset = selectedDatePreset.value
      }
    } else {
      if (dateFrom.value) params.date_from = dateFrom.value
      if (dateTo.value) params.date_to = dateTo.value
    }

    const res = await laravelClient.get('/admin/estimations', { params })
    if (res.data.status === 'success') {
      estimations.value = res.data.data || []
      if (res.data.pagination) {
        currentPage.value = res.data.pagination.current_page
        lastPage.value = res.data.pagination.last_page
        totalRecords.value = res.data.pagination.total
      }
      if (res.data.stats) {
        stats.value = res.data.stats
      }
    }
  } catch (error: any) {
    console.error('Failed to load estimations:', error)
  } finally {
    isLoading.value = false
  }
}

// View details
const openDetail = (item: EstimationLead) => {
  selectedEstimation.value = item
  isDetailModalOpen.value = true
}

const closeDetail = () => {
  isDetailModalOpen.value = false
  selectedEstimation.value = null
}

// Delete handling
const requestDelete = (item: EstimationLead) => {
  itemToDelete.value = item
  isDeleteModalOpen.value = true
}

const confirmDelete = async () => {
  if (!itemToDelete.value) return
  try {
    await laravelClient.delete(`/admin/estimations/${itemToDelete.value.id}`)
    noticeMessage.value = 'Data penawaran/estimasi berhasil dihapus.'
    fetchEstimations(currentPage.value)
  } catch (error: any) {
    console.error('Failed to delete estimation:', error)
  } finally {
    isDeleteModalOpen.value = false
    itemToDelete.value = null
  }
}

// Formatters
const formatDate = (dateString: string) => {
  if (!dateString) return '-'
  const d = new Date(dateString)
  return d.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatNumber = (num?: number) => {
  if (num === undefined || num === null) return '0'
  return new Intl.NumberFormat('id-ID').format(num)
}

const formatCurrency = (val?: number) => {
  if (!val) return 'Rp 0'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(val)
}

const cleanPhone = (phone?: string) => {
  if (!phone) return ''
  let cleaned = phone.replace(/[^0-9]/g, '')
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.slice(1)
  }
  return cleaned
}

const getWhatsAppLink = (item: EstimationLead) => {
  const phone = item.inputs?.client_phone || item.user?.phone
  if (!phone) return ''
  const phoneFormatted = cleanPhone(phone)
  const name = item.inputs?.client_name || item.user?.name || 'Bapak/Ibu'
  const text = `Halo ${name}, terima kasih telah mengajukan penawaran estimasi ${item.title} melalui website Kencana. Kami dari tim sales & teknis MaxiCAD Kencana ingin mendiskusikan kebutuhan material Anda.`
  return `https://wa.me/${phoneFormatted}?text=${encodeURIComponent(text)}`
}

onMounted(() => {
  fetchEstimations(1)
})
</script>

<template>
  <div class="space-y-5">
    <!-- Page Header -->
    <PageHeader 
      title="Estimasi &amp; Penawaran" 
      subtitle="Data leads penawaran harga &amp; kalkulasi kebutuhan material member website"
      :total-count="totalRecords" 
      total-label="Leads Penawaran"
    >
      <template #right>
        <button
          @click="fetchEstimations(currentPage)"
          :disabled="isLoading"
          class="wp-btn-secondary text-xs py-1.5 px-3 flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
          title="Segarkan data"
        >
          <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': isLoading }" />
          <span>Refresh</span>
        </button>
      </template>
    </PageHeader>

    <!-- Admin Notice -->
    <AdminNotice 
      v-if="noticeMessage"
      :message="noticeMessage" 
      type="success" 
      @dismiss="noticeMessage = null" 
    />

    <!-- Summary Statistics Grid -->
    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      <div class="bg-white p-3.5 rounded-lg border border-wp-border shadow-xs flex items-center space-x-3">
        <div class="w-10 h-10 rounded-lg bg-red-50 text-red-600 flex items-center justify-center shrink-0">
          <Calculator class="w-5 h-5" />
        </div>
        <div>
          <div class="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Total Penawaran</div>
          <div class="text-xl font-bold font-mono text-gray-900">{{ stats.total }}</div>
        </div>
      </div>

      <div class="bg-white p-3.5 rounded-lg border border-wp-border shadow-xs flex items-center space-x-3">
        <div class="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
          <Layers class="w-5 h-5" />
        </div>
        <div>
          <div class="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Rangka Atap</div>
          <div class="text-xl font-bold font-mono text-gray-900">{{ stats.rangkaAtap }}</div>
        </div>
      </div>

      <div class="bg-white p-3.5 rounded-lg border border-wp-border shadow-xs flex items-center space-x-3">
        <div class="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
          <Sparkles class="w-5 h-5" />
        </div>
        <div>
          <div class="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Penutup Atap</div>
          <div class="text-xl font-bold font-mono text-gray-900">{{ stats.kebutuhanAtap }}</div>
        </div>
      </div>

      <div class="bg-white p-3.5 rounded-lg border border-wp-border shadow-xs flex items-center space-x-3">
        <div class="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
          <Calculator class="w-5 h-5" />
        </div>
        <div>
          <div class="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Para-Para</div>
          <div class="text-xl font-bold font-mono text-gray-900">{{ stats.paraPara }}</div>
        </div>
      </div>

      <div class="bg-white p-3.5 rounded-lg border border-wp-border shadow-xs flex items-center space-x-3">
        <div class="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
          <FileSpreadsheet class="w-5 h-5" />
        </div>
        <div>
          <div class="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Furing Plafon</div>
          <div class="text-xl font-bold font-mono text-gray-900">{{ stats.furing }}</div>
        </div>
      </div>
    </div>

    <!-- Filters & Search Toolbar -->
    <div class="bg-white p-3.5 border border-wp-border rounded-lg shadow-xs space-y-3 text-xs">
      <div class="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <!-- Search bar -->
        <div class="flex items-center space-x-2 flex-1 max-w-lg">
          <div class="relative flex-1">
            <Search class="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              v-model="search"
              @keyup.enter="fetchEstimations(1)"
              type="text"
              placeholder="Cari pemohon, nomor WA, email, judul..."
              class="w-full pl-8 pr-3 py-1.5 border border-gray-300 rounded focus:border-[#2271b1] focus:ring-1 focus:ring-[#2271b1] outline-none"
            />
          </div>
          <button
            @click="fetchEstimations(1)"
            class="wp-btn-secondary py-1.5 px-3 cursor-pointer shrink-0 font-medium"
          >
            Cari
          </button>
        </div>

        <!-- Filter Dropdowns Row -->
        <div class="flex flex-wrap items-center gap-2.5">
          <!-- Kategori Filter -->
          <div class="flex items-center space-x-1.5">
            <span class="text-gray-500 font-medium">Kategori:</span>
            <select
              v-model="selectedType"
              @change="fetchEstimations(1)"
              class="border border-gray-300 rounded px-2.5 py-1.5 bg-white text-gray-700 outline-none focus:border-[#2271b1] cursor-pointer"
            >
              <option value="all">Semua Kategori</option>
              <option value="rangkaAtap">Rangka Atap</option>
              <option value="kebutuhanAtap">Penutup Atap</option>
              <option value="paraPara">Para-Para</option>
              <option value="furing">Furing Plafon</option>
            </select>
          </div>

          <!-- Sumber Info Filter -->
          <div class="flex items-center space-x-1.5">
            <span class="text-gray-500 font-medium">Sumber:</span>
            <select
              v-model="selectedSource"
              @change="fetchEstimations(1)"
              class="border border-gray-300 rounded px-2.5 py-1.5 bg-white text-gray-700 outline-none focus:border-[#2271b1] cursor-pointer"
            >
              <option value="all">Semua Sumber</option>
              <option v-for="src in referralSources" :key="src" :value="src">
                {{ src }}
              </option>
            </select>
          </div>

          <!-- Tanggal Preset Filter -->
          <div class="flex items-center space-x-1.5">
            <span class="text-gray-500 font-medium">Tanggal:</span>
            <select
              v-model="selectedDatePreset"
              @change="() => { if (selectedDatePreset !== 'custom') { dateFrom = ''; dateTo = ''; } fetchEstimations(1); }"
              class="border border-gray-300 rounded px-2.5 py-1.5 bg-white text-gray-700 outline-none focus:border-[#2271b1] cursor-pointer"
            >
              <option value="all">Semua Waktu</option>
              <option value="today">Hari Ini</option>
              <option value="yesterday">Kemarin</option>
              <option value="this_week">Minggu Ini</option>
              <option value="this_month">Bulan Ini</option>
              <option value="last_30_days">30 Hari Terakhir</option>
              <option value="custom">Pilih Rentang...</option>
            </select>
          </div>

          <!-- Reset Filter Button -->
          <button
            v-if="hasActiveFilters"
            @click="resetFilters"
            class="px-2.5 py-1.5 text-gray-600 hover:text-red-600 bg-gray-100 hover:bg-red-50 rounded border border-gray-200 transition-colors flex items-center gap-1 cursor-pointer"
            title="Reset semua filter"
          >
            <RotateCcw class="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <!-- Custom Date Range Row (Shown when custom is selected) -->
      <div 
        v-if="selectedDatePreset === 'custom'" 
        class="pt-2.5 border-t border-gray-100 flex flex-wrap items-center gap-3 bg-slate-50/70 p-2.5 rounded-md"
      >
        <div class="flex items-center space-x-1.5">
          <span class="text-gray-500 font-medium">Dari Tanggal:</span>
          <input
            v-model="dateFrom"
            @change="fetchEstimations(1)"
            type="date"
            class="border border-gray-300 rounded px-2.5 py-1 bg-white text-gray-700 outline-none focus:border-[#2271b1]"
          />
        </div>
        <div class="flex items-center space-x-1.5">
          <span class="text-gray-500 font-medium">Sampai Tanggal:</span>
          <input
            v-model="dateTo"
            @change="fetchEstimations(1)"
            type="date"
            class="border border-gray-300 rounded px-2.5 py-1 bg-white text-gray-700 outline-none focus:border-[#2271b1]"
          />
        </div>
        <button
          @click="fetchEstimations(1)"
          class="wp-btn-primary py-1 px-3 text-xs cursor-pointer"
        >
          Terapkan Tanggal
        </button>
      </div>
    </div>

    <!-- Estimations Data Table -->
    <div class="bg-white border border-wp-border rounded shadow-xs overflow-hidden">
      <div class="overflow-x-auto min-h-[300px]">
        <table class="w-full text-left border-collapse text-xs">
          <thead class="bg-gray-50 border-b border-wp-border text-gray-700 select-none">
            <tr>
              <th class="px-4 py-2.5 font-semibold">Waktu / Tanggal</th>
              <th class="px-4 py-2.5 font-semibold">Data Pemohon</th>
              <th class="px-4 py-2.5 font-semibold">Kategori</th>
              <th class="px-4 py-2.5 font-semibold">Judul &amp; Sumber</th>
              <th class="px-4 py-2.5 font-semibold">Ringkasan Material</th>
              <th class="px-4 py-2.5 font-semibold text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <!-- Loading Row -->
            <tr v-if="isLoading">
              <td colspan="6" class="px-4 py-12 text-center text-gray-500">
                <div class="inline-block w-6 h-6 border-2 border-[#2271b1] border-t-transparent rounded-full animate-spin mb-2"></div>
                <div>Memuat data penawaran estimasi...</div>
              </td>
            </tr>

            <!-- Empty Row -->
            <tr v-else-if="estimations.length === 0">
              <td colspan="6" class="px-4 py-12 text-center text-gray-400 space-y-2">
                <Calculator class="w-10 h-10 text-gray-300 mx-auto" />
                <div class="font-medium text-gray-600">Belum ada penawaran estimasi yang diajukan.</div>
                <div class="text-[11px] text-gray-400">Data penawaran akan otomatis muncul di sini ketika member website mengirim penawaran via WhatsApp Halo Kencana.</div>
              </td>
            </tr>

            <!-- Data Rows -->
            <tr 
              v-else 
              v-for="item in estimations" 
              :key="item.id" 
              class="hover:bg-blue-50/30 transition-colors"
            >
              <!-- Date -->
              <td class="px-4 py-3 whitespace-nowrap text-gray-500 font-mono text-[11px]">
                <div class="flex items-center space-x-1.5">
                  <Calendar class="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span>{{ formatDate(item.created_at) }}</span>
                </div>
              </td>

              <!-- Member User / Contact -->
              <td class="px-4 py-3 min-w-[190px]">
                <div class="space-y-0.5">
                  <div class="font-bold text-gray-900 flex items-center gap-1.5">
                    <User class="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>{{ item.inputs?.client_name || item.user?.name || item.user?.username || 'Member' }}</span>
                  </div>
                  <div v-if="item.inputs?.client_phone || item.user?.phone" class="text-[11px] text-gray-600 flex items-center gap-1 font-mono">
                    <Phone class="w-3 h-3 text-emerald-600 shrink-0" />
                    <span>{{ item.inputs?.client_phone || item.user?.phone }}</span>
                  </div>
                  <div v-if="item.user?.email" class="text-[10px] text-gray-400 flex items-center gap-1">
                    <Mail class="w-3 h-3 text-gray-400 shrink-0" />
                    <span>{{ item.user.email }}</span>
                  </div>
                </div>
              </td>

              <!-- Calculation Category -->
              <td class="px-4 py-3 whitespace-nowrap">
                <span 
                  class="px-2 py-0.5 rounded-full text-[10px] font-bold border inline-flex items-center gap-1"
                  :class="typeBadges[item.calculation_type]?.class || 'bg-gray-100 text-gray-700'"
                >
                  <component :is="typeBadges[item.calculation_type]?.icon || Calculator" class="w-3 h-3" />
                  <span>{{ typeBadges[item.calculation_type]?.label || item.calculation_type }}</span>
                </span>
              </td>

              <!-- Title & Source -->
              <td class="px-4 py-3 max-w-[240px]">
                <div class="space-y-0.5">
                  <div class="font-semibold text-gray-800 line-clamp-1">{{ item.title }}</div>
                  <div v-if="item.inputs?.source || item.notes" class="text-[10px] text-gray-500 italic line-clamp-1">
                    {{ item.inputs?.source ? `Sumber: ${item.inputs.source}` : item.notes }}
                  </div>
                </div>
              </td>

              <!-- Material Summary -->
              <td class="px-4 py-3 min-w-[200px]">
                <div class="space-y-0.5 text-[11px]">
                  <!-- Rangka Atap -->
                  <div v-if="item.calculation_type === 'rangkaAtap'" class="text-gray-700">
                    <span class="font-bold text-red-600">{{ item.results?.volumeAtap }} m²</span>
                    <span class="text-gray-400 mx-1">|</span>
                    <span>{{ item.results?.jumlahKanalCRounded || item.results?.totalKanalC }} Kanal C, {{ item.results?.jumlahRengRounded || item.results?.totalReng }} Reng</span>
                  </div>
                  <!-- Penutup Atap -->
                  <div v-else-if="item.calculation_type === 'kebutuhanAtap'" class="text-gray-700">
                    <span class="font-bold text-emerald-600">{{ item.results?.totalLembarOrder || item.results?.totalLembar }} Lembar</span>
                    <span class="text-gray-400 mx-1">|</span>
                    <span>{{ item.results?.totalMeterOrder }} m'</span>
                  </div>
                  <!-- Para-Para -->
                  <div v-else-if="item.calculation_type === 'paraPara'" class="text-gray-700">
                    <span class="font-bold text-purple-600">{{ item.results?.jumlahParaPara || item.results?.totalHollow }} Hollow</span>
                    <span class="text-gray-400 mx-1">|</span>
                    <span>{{ item.results?.totalPanjangParaPara }} m</span>
                  </div>
                  <!-- Furing -->
                  <div v-else-if="item.calculation_type === 'furing'" class="text-gray-700">
                    <span class="font-bold text-amber-600">{{ item.results?.jumlahBatangFuring }} Furing</span>
                    <span class="text-gray-400 mx-1">|</span>
                    <span>{{ item.results?.statusIzin }}</span>
                  </div>
                </div>
              </td>

              <!-- Actions -->
              <td class="px-4 py-3 text-right whitespace-nowrap">
                <div class="flex items-center justify-end space-x-1.5">
                  <!-- Contact WhatsApp -->
                  <a
                    v-if="item.inputs?.client_phone || item.user?.phone"
                    :href="getWhatsAppLink(item)"
                    target="_blank"
                    class="p-1.5 text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50 rounded transition-colors"
                    title="Hubungi pemohon via WhatsApp"
                  >
                    <MessageCircle class="w-3.5 h-3.5" />
                  </a>

                  <!-- View Details -->
                  <button
                    @click="openDetail(item)"
                    class="p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded transition-colors cursor-pointer"
                    title="Lihat Detail Kalkulasi"
                  >
                    <Eye class="w-3.5 h-3.5" />
                  </button>

                  <!-- Delete -->
                  <button
                    @click="requestDelete(item)"
                    class="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded transition-colors cursor-pointer"
                    title="Hapus Penawaran"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div 
        v-if="lastPage > 1" 
        class="bg-gray-50 border-t border-wp-border px-4 py-3 flex items-center justify-between text-xs text-gray-600"
      >
        <div>
          Menampilkan halaman <span class="font-bold">{{ currentPage }}</span> dari <span class="font-bold">{{ lastPage }}</span> (Total {{ totalRecords }} data)
        </div>
        <div class="flex items-center space-x-1">
          <button
            @click="fetchEstimations(currentPage - 1)"
            :disabled="currentPage <= 1"
            class="px-2.5 py-1 border border-gray-300 rounded hover:bg-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed flex items-center gap-1"
          >
            <ChevronLeft class="w-3.5 h-3.5" />
            <span>Sebelumnya</span>
          </button>
          <button
            @click="fetchEstimations(currentPage + 1)"
            :disabled="currentPage >= lastPage"
            class="px-2.5 py-1 border border-gray-300 rounded hover:bg-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed flex items-center gap-1"
          >
            <span>Berikutnya</span>
            <ChevronRight class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>

    <!-- ============================================================== -->
    <!-- DETAIL ESTIMATION MODAL -->
    <!-- ============================================================== -->
    <div 
      v-if="isDetailModalOpen && selectedEstimation" 
      class="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
    >
      <div class="bg-white rounded-xl shadow-2xl border border-gray-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <!-- Modal Header -->
        <div class="p-5 border-b border-gray-100 flex items-start justify-between bg-slate-50 rounded-t-xl">
          <div>
            <span 
              class="px-2.5 py-0.5 rounded-full text-[10px] font-bold border inline-flex items-center gap-1 mb-1.5"
              :class="typeBadges[selectedEstimation.calculation_type]?.class || 'bg-gray-100 text-gray-700'"
            >
              <component :is="typeBadges[selectedEstimation.calculation_type]?.icon || Calculator" class="w-3 h-3" />
              <span>{{ typeBadges[selectedEstimation.calculation_type]?.label || selectedEstimation.calculation_type }}</span>
            </span>
            <h3 class="text-base font-bold text-gray-900 leading-snug">{{ selectedEstimation.title }}</h3>
            <p class="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
              <Calendar class="w-3.5 h-3.5" />
              <span>Diajukan pada: {{ formatDate(selectedEstimation.created_at) }}</span>
            </p>
          </div>
          <button 
            @click="closeDetail"
            class="p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-200 transition-colors cursor-pointer"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Modal Body -->
        <div class="p-5 space-y-5 text-xs">
          <!-- Contact Card -->
          <div class="bg-blue-50/60 border border-blue-100 rounded-xl p-4 space-y-2">
            <h4 class="font-bold text-blue-900 flex items-center gap-1.5 uppercase text-[11px] tracking-wider">
              <User class="w-3.5 h-3.5 text-blue-600" />
              Informasi Pemohon / Calon Klien
            </h4>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-700 pt-1">
              <div>
                <span class="text-slate-400 block text-[10px]">Nama Lengkap:</span>
                <span class="font-bold text-slate-900">{{ selectedEstimation.inputs?.client_name || selectedEstimation.user?.name || '-' }}</span>
              </div>
              <div>
                <span class="text-slate-400 block text-[10px]">Nomor WhatsApp / Telp:</span>
                <span class="font-bold font-mono text-emerald-700">{{ selectedEstimation.inputs?.client_phone || selectedEstimation.user?.phone || '-' }}</span>
              </div>
              <div>
                <span class="text-slate-400 block text-[10px]">Email Akun:</span>
                <span class="font-semibold text-slate-800">{{ selectedEstimation.user?.email || '-' }}</span>
              </div>
              <div>
                <span class="text-slate-400 block text-[10px]">Sumber Mengetahui Kencana:</span>
                <span class="font-semibold text-slate-800">{{ selectedEstimation.inputs?.source || selectedEstimation.notes || '-' }}</span>
              </div>
            </div>
          </div>

          <!-- Input Parameters Grid -->
          <div class="space-y-2">
            <h4 class="font-bold text-gray-800 uppercase text-[11px] tracking-wider">Parameter Dimensi &amp; Spesifikasi Input</h4>
            <div class="bg-gray-50 border border-gray-200 rounded-xl p-3.5 grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div v-for="(val, key) in selectedEstimation.inputs" :key="key" v-show="!['client_name', 'client_phone', 'source'].includes(key)">
                <span class="text-gray-400 block text-[10px] capitalize">{{ key.replace(/([A-Z])/g, ' $1') }}:</span>
                <span class="font-bold text-gray-800 font-mono">{{ val }}</span>
              </div>
            </div>
          </div>

          <!-- Calculated Materials Table -->
          <div class="space-y-2">
            <h4 class="font-bold text-gray-800 uppercase text-[11px] tracking-wider">Rincian Hasil Kebutuhan Material Kencana</h4>
            <div class="border border-gray-200 rounded-xl overflow-hidden">
              <table class="w-full text-left border-collapse">
                <thead class="bg-gray-100 text-gray-600 font-bold border-b border-gray-200">
                  <tr>
                    <th class="px-3 py-2">Item Material / Parameter</th>
                    <th class="px-3 py-2 text-right">Jumlah / Volume</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-100">
                  <tr v-for="(val, key) in selectedEstimation.results" :key="key" class="hover:bg-slate-50">
                    <td class="px-3 py-2 text-gray-700 capitalize font-medium">{{ key.replace(/([A-Z])/g, ' $1') }}</td>
                    <td class="px-3 py-2 text-right font-mono font-bold text-slate-900">
                      {{ typeof val === 'number' ? formatNumber(val) : val }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Total Cost if present -->
          <div v-if="selectedEstimation.total_cost" class="bg-red-50 border border-red-200 rounded-xl p-3.5 flex justify-between items-center text-sm font-bold text-red-700">
            <span>Estimasi Biaya Material:</span>
            <span class="font-mono text-base">{{ formatCurrency(selectedEstimation.total_cost) }}</span>
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="p-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between rounded-b-xl">
          <button 
            type="button" 
            @click="closeDetail"
            class="wp-btn-secondary px-4 py-2 cursor-pointer"
          >
            Tutup
          </button>

          <a
            v-if="selectedEstimation.inputs?.client_phone || selectedEstimation.user?.phone"
            :href="getWhatsAppLink(selectedEstimation)"
            target="_blank"
            class="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg flex items-center gap-1.5 shadow-sm hover:shadow transition-all"
          >
            <MessageCircle class="w-4 h-4" />
            <span>Follow-up via WhatsApp</span>
            <ExternalLink class="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>

    <!-- Confirm Delete Modal -->
    <ConfirmDeleteModal
      :is-open="isDeleteModalOpen"
      title="Hapus Penawaran Estimasi"
      message="Yakin ingin menghapus catatan penawaran estimasi ini?"
      :item-name="itemToDelete?.title"
      @confirm="confirmDelete"
      @cancel="isDeleteModalOpen = false"
    />
  </div>
</template>
