<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  Plus,
  Search,
  Filter,
  Download,
  Calendar,
  DollarSign,
  TrendingUp,
  Target,
  Users,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileText,
  Trash2,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  RefreshCw
} from 'lucide-vue-next'
import { useAuthStore } from '../../stores/authStore'
import { eventService, type EventListItem } from '../../services/eventService'
import EventCreateModal from './components/EventCreateModal.vue'
import EventReportModal from './components/EventReportModal.vue'
import EventSalesModal from './components/EventSalesModal.vue'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(true)
const events = ref<EventListItem[]>([])
const branches = ref<Array<{ id: number; name: string; code: string; city: string }>>([])

// Pagination
const currentPage = ref(1)
const lastPage = ref(1)
const totalItems = ref(0)
const perPage = ref(15)

// Filters
const search = ref('')
const selectedBranch = ref('')
const selectedGoal = ref('')
const selectedVerification = ref('')
const selectedPortfolio = ref('')

// Modals
const showCreateModal = ref(false)
const showReportModal = ref(false)
const showSalesModal = ref(false)
const activeEvent = ref<EventListItem | null>(null)

const canCreate = authStore.hasPermission('events.create') || authStore.role === 'super_admin' || authStore.role === 'event_pic'
const canReport = authStore.hasPermission('events.report') || authStore.role === 'super_admin' || authStore.role === 'event_pic'
const canSales = authStore.hasPermission('events.sales_update') || authStore.role === 'super_admin' || authStore.role === 'event_pic'
const canDelete = authStore.role === 'super_admin'

async function loadData(page = 1) {
  loading.value = true
  currentPage.value = page

  try {
    const res = await eventService.getEvents({
      page,
      per_page: perPage.value,
      search: search.value || undefined,
      branch_id: selectedBranch.value || undefined,
      goal: selectedGoal.value || undefined,
      verification_status: selectedVerification.value || undefined,
      portfolio: selectedPortfolio.value || undefined,
    })

    events.value = res.data
    currentPage.value = res.current_page
    lastPage.value = res.last_page
    totalItems.value = res.total
  } catch (err) {
    console.error('Failed to load events:', err)
  } finally {
    loading.value = false
  }
}

async function loadBranches() {
  try {
    branches.value = await eventService.getBranches()
  } catch (err) {
    console.error('Failed to load branches:', err)
  }
}

function openReport(evt: EventListItem) {
  activeEvent.value = evt
  showReportModal.value = true
}

function openSales(evt: EventListItem) {
  activeEvent.value = evt
  showSalesModal.value = true
}

async function handleDelete(evt: EventListItem) {
  if (!confirm(`Apakah Anda yakin ingin menghapus event [${evt.code}] ${evt.name}?`)) return
  try {
    await eventService.deleteEvent(evt.id)
    loadData(currentPage.value)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menghapus event.')
  }
}

const isExporting = ref(false)

async function handleExport() {
  isExporting.value = true
  try {
    await eventService.exportEventsCsv({
      search: search.value || undefined,
      branch_id: selectedBranch.value || undefined,
      goal: selectedGoal.value || undefined,
      verification_status: selectedVerification.value || undefined,
      portfolio: selectedPortfolio.value || undefined,
    })
  } catch (err: any) {
    console.error('Failed to export events:', err)
    alert(err?.response?.data?.message || 'Gagal mengekspor data master event.')
  } finally {
    isExporting.value = false
  }
}

const formatRupiah = (val: number | null | undefined) => {
  if (val === null || val === undefined) return '-'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val)
}

onMounted(() => {
  loadBranches()
  loadData()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Master Daftar Event Kencana
        </h1>
        <p class="text-xs text-slate-500 dark:text-slate-400">
          Kelola siklus 3 tahap event: Pengajuan Rencana, Laporan Pasca-Event, dan Pembaruan Omzet H+90.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <router-link
          to="/events/calendar"
          class="inline-flex items-center px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 shadow-sm transition"
          title="Buka Kalender Event"
        >
          <Calendar class="w-4 h-4 mr-1.5 text-slate-500" />
          Tampilan Kalender
        </router-link>

        <button
          @click="handleExport"
          :disabled="isExporting"
          class="inline-flex items-center px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 shadow-sm transition disabled:opacity-50"
        >
          <RefreshCw v-if="isExporting" class="w-4 h-4 mr-1.5 animate-spin text-slate-500" />
          <Download v-else class="w-4 h-4 mr-1.5 text-slate-500" />
          {{ isExporting ? 'Mengekspor...' : 'Ekspor CSV (Excel)' }}
        </button>

        <button
          v-if="canCreate"
          @click="showCreateModal = true"
          class="inline-flex items-center px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#E30613] hover:bg-red-700 text-white shadow-sm transition"
        >
          <Plus class="w-4 h-4 mr-1.5" />
          Tambah Event Baru
        </button>
      </div>
    </div>

    <!-- Filters Bar -->
    <div class="bg-white dark:bg-slate-800/90 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
        <!-- Search -->
        <div class="relative lg:col-span-2">
          <Search class="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
          <input
            v-model="search"
            @keyup.enter="loadData(1)"
            type="text"
            placeholder="Cari kode, nama event, atau PIC..."
            class="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl"
          />
        </div>

        <!-- Branch Filter -->
        <div>
          <select
            v-model="selectedBranch"
            @change="loadData(1)"
            class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl"
          >
            <option value="">Semua Cabang</option>
            <option v-for="b in branches" :key="b.id" :value="b.id">
              {{ b.name }}
            </option>
          </select>
        </div>

        <!-- Goal Filter -->
        <div>
          <select
            v-model="selectedGoal"
            @change="loadData(1)"
            class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl"
          >
            <option value="">Semua Tujuan</option>
            <option value="sales">Sales</option>
            <option value="awareness">Awareness</option>
            <option value="relationship">Relationship</option>
          </select>
        </div>

        <!-- Verification Filter -->
        <div>
          <select
            v-model="selectedVerification"
            @change="loadData(1)"
            class="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl"
          >
            <option value="">Semua Status</option>
            <option value="belum_diperiksa">Belum Diperiksa</option>
            <option value="terverifikasi">Terverifikasi</option>
            <option value="perlu_koreksi">Perlu Koreksi</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Table -->
    <div class="bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden">
      <div v-if="loading" class="p-12 text-center text-slate-400">
        <RefreshCw class="w-8 h-8 animate-spin mx-auto mb-2 text-[#E30613]" />
        <p class="text-xs">Memuat daftar event...</p>
      </div>

      <div v-else-if="events.length === 0" class="p-12 text-center text-slate-400 text-xs">
        Tidak ada event yang sesuai dengan filter pencarian.
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-50 dark:bg-slate-900/60 text-slate-500 uppercase tracking-wider text-[10px]">
            <tr>
              <th class="p-3">Kode & Nama</th>
              <th class="p-3">Tanggal & Lokasi</th>
              <th class="p-3">Cabang & PIC</th>
              <th class="p-3">Tujuan</th>
              <th class="p-3 text-right">Biaya Proposal</th>
              <th class="p-3">Verifikasi</th>
              <th class="p-3">Tahap & Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
            <tr
              v-for="evt in events"
              :key="evt.id"
              class="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition"
            >
              <td class="p-3">
                <div class="flex items-center space-x-2">
                  <span class="font-bold text-slate-900 dark:text-slate-100">{{ evt.code }}</span>
                  <span
                    v-if="evt.portfolio !== 'operational'"
                    class="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                  >
                    {{ evt.portfolio }}
                  </span>
                </div>
                <div class="font-medium text-slate-700 dark:text-slate-300 truncate max-w-xs mt-0.5">
                  {{ evt.name }}
                </div>
              </td>

              <td class="p-3">
                <div class="font-medium text-slate-800 dark:text-slate-200">{{ evt.event_date_formatted }}</div>
                <div class="text-[11px] text-slate-400 truncate max-w-[150px]">{{ evt.location }}</div>
              </td>

              <td class="p-3">
                <div class="font-medium text-slate-800 dark:text-slate-200">{{ evt.branch?.name || '-' }}</div>
                <div class="text-[11px] text-slate-400">PIC: {{ evt.pic_name }}</div>
              </td>

              <td class="p-3">
                <span class="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-slate-800">
                  {{ evt.goal_label }}
                </span>
              </td>

              <td class="p-3 text-right font-medium text-slate-900 dark:text-slate-100">
                {{ formatRupiah(evt.proposal_cost) }}
              </td>

              <td class="p-3">
                <span
                  class="px-2 py-0.5 rounded text-[10px] font-semibold"
                  :class="{
                    'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300': evt.verification_status === 'terverifikasi',
                    'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300': evt.verification_status === 'belum_diperiksa',
                    'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300': evt.verification_status === 'perlu_koreksi',
                  }"
                >
                  {{ evt.verification_status_label }}
                </span>
              </td>

              <td class="p-3">
                <div class="flex items-center space-x-1.5">
                  <!-- Evaluasi Button -->
                  <button
                    @click="router.push(`/events/dashboard?event_id=${evt.id}`)"
                    class="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                    title="Buka Evaluasi di Dashboard"
                  >
                    <Target class="w-4 h-4 text-[#E30613]" />
                  </button>

                  <!-- Report Button -->
                  <button
                    v-if="canReport"
                    @click="openReport(evt)"
                    class="px-2 py-1 rounded-lg text-[10px] font-semibold transition"
                    :class="evt.has_report ? 'bg-slate-100 text-slate-700 hover:bg-slate-200' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'"
                    title="Tahap 2: Laporan Pasca-Event"
                  >
                    {{ evt.has_report ? 'Edit Laporan' : '+ Laporan' }}
                  </button>

                  <!-- Sales H+90 Button (Sales only) -->
                  <button
                    v-if="canSales && evt.goal === 'sales'"
                    @click="openSales(evt)"
                    class="px-2 py-1 rounded-lg text-[10px] font-semibold transition"
                    :class="evt.has_sales_update ? 'bg-purple-100 text-purple-700 hover:bg-purple-200' : 'bg-purple-50 text-purple-700 hover:bg-purple-100'"
                    title="Tahap 3: Pembaruan Omzet H+90"
                  >
                    {{ evt.has_sales_update ? 'Edit H+90' : '+ H+90' }}
                  </button>

                  <!-- Delete Button -->
                  <button
                    v-if="canDelete"
                    @click="handleDelete(evt)"
                    class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                    title="Hapus Event"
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
      <div v-if="lastPage > 1" class="p-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
        <span>Menampilkan halaman {{ currentPage }} dari {{ lastPage }} (Total: {{ totalItems }} event)</span>
        <div class="flex items-center space-x-1">
          <button
            @click="loadData(currentPage - 1)"
            :disabled="currentPage <= 1"
            class="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronLeft class="w-4 h-4" />
          </button>
          <button
            @click="loadData(currentPage + 1)"
            :disabled="currentPage >= lastPage"
            class="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
          >
            <ChevronRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Modals -->
    <EventCreateModal
      v-if="showCreateModal"
      :is-open="showCreateModal"
      @close="showCreateModal = false"
      @created="loadData(1)"
    />

    <EventReportModal
      v-if="showReportModal"
      :is-open="showReportModal"
      :event="activeEvent"
      @close="showReportModal = false"
      @saved="loadData(currentPage)"
    />

    <EventSalesModal
      v-if="showSalesModal"
      :is-open="showSalesModal"
      :event="activeEvent"
      @close="showSalesModal = false"
      @saved="loadData(currentPage)"
    />
  </div>
</template>
