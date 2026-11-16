<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import QRCode from 'qrcode'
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
  RefreshCw,
  QrCode,
  Edit,
  Copy,
  Check,
  X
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
const showEditModal = ref(false)
const showReportModal = ref(false)
const showSalesModal = ref(false)
const showDetailModal = ref(false)

const activeEvent = ref<EventListItem | null>(null)
const selectedEventToEdit = ref<EventListItem | null>(null)
const selectedEventForDetail = ref<EventListItem | null>(null)
const detailQrCanvas = ref<HTMLCanvasElement | null>(null)
const copiedDetailLink = ref(false)
const copiedDetailCode = ref(false)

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

function openCreate() {
  selectedEventToEdit.value = null
  showCreateModal.value = true
}

function openEdit(evt: EventListItem) {
  selectedEventToEdit.value = evt
  showEditModal.value = true
}

function openReport(evt: EventListItem) {
  activeEvent.value = evt
  showReportModal.value = true
}

function openSales(evt: EventListItem) {
  activeEvent.value = evt
  showSalesModal.value = true
}

function getSurveyUrl(evt: EventListItem): string {
  if (evt.survey_url) return evt.survey_url
  const identifier = evt.slug || evt.survey_token
  return `https://kencanaindonesia.co.id/event/survei/${identifier}`
}

async function openDetail(evt: EventListItem) {
  selectedEventForDetail.value = evt
  showDetailModal.value = true
  copiedDetailLink.value = false
  copiedDetailCode.value = false

  setTimeout(async () => {
    if (detailQrCanvas.value) {
      const url = getSurveyUrl(evt)
      await QRCode.toCanvas(detailQrCanvas.value, url, {
        width: 240,
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
      })
    }
  }, 100)
}

function copyDetailLink(url: string) {
  navigator.clipboard.writeText(url)
  copiedDetailLink.value = true
  setTimeout(() => {
    copiedDetailLink.value = false
  }, 2000)
}

function copyDetailCode(code: string) {
  navigator.clipboard.writeText(code)
  copiedDetailCode.value = true
  setTimeout(() => {
    copiedDetailCode.value = false
  }, 2000)
}

async function downloadQrFromDetail(evt: EventListItem) {
  try {
    const url = getSurveyUrl(evt)
    const dataUrl = await QRCode.toDataURL(url, {
      width: 800,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
    const link = document.createElement('a')
    link.download = `QR_SURVEI_${evt.code}.png`
    link.href = dataUrl
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  } catch (err) {
    console.error('Failed to download QR code:', err)
  }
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
          @click="openCreate"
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
            <option value="sales">Sales (H+90)</option>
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
                <div v-if="evt.slug" class="text-[10px] font-mono text-slate-400 truncate max-w-xs">
                  /{{ evt.slug }}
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
                  <!-- Detail Link & QR Survei Button -->
                  <button
                    @click="openDetail(evt)"
                    class="p-1.5 rounded-lg text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition"
                    title="Detail Link & QR Survei"
                  >
                    <QrCode class="w-4 h-4" />
                  </button>

                  <!-- Edit Event & Slug Button -->
                  <button
                    v-if="canCreate"
                    @click="openEdit(evt)"
                    class="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                    title="Edit Event & Custom Slug"
                  >
                    <Edit class="w-3.5 h-3.5" />
                  </button>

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
    <!-- Create Modal -->
    <EventCreateModal
      v-if="showCreateModal"
      :is-open="showCreateModal"
      @close="showCreateModal = false"
      @created="loadData(1)"
    />

    <!-- Edit Modal -->
    <EventCreateModal
      v-if="showEditModal"
      :is-open="showEditModal"
      :event="selectedEventToEdit"
      @close="showEditModal = false"
      @updated="loadData(currentPage)"
    />

    <!-- Report Modal -->
    <EventReportModal
      v-if="showReportModal"
      :is-open="showReportModal"
      :event="activeEvent"
      @close="showReportModal = false"
      @saved="loadData(currentPage)"
    />

    <!-- Sales Modal -->
    <EventSalesModal
      v-if="showSalesModal"
      :is-open="showSalesModal"
      :event="activeEvent"
      @close="showSalesModal = false"
      @saved="loadData(currentPage)"
    />

    <!-- Detail Link & QR Survei Modal -->
    <div
      v-if="showDetailModal && selectedEventForDetail"
      class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
    >
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl p-6">
        <!-- Header -->
        <div class="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-5">
          <div>
            <span class="text-[11px] font-bold uppercase tracking-wider text-[#E30613]">
              Informasi Link & QR Survei
            </span>
            <h2 class="text-base font-bold text-slate-900 dark:text-slate-100">
              Detail Survei Peserta Event
            </h2>
          </div>
          <button
            @click="showDetailModal = false"
            class="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="space-y-4 text-xs">
          <!-- Event Name & Code -->
          <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-1.5 border border-slate-100 dark:border-slate-800">
            <div class="flex items-center justify-between">
              <span class="text-slate-500 font-medium">Nama Event:</span>
              <span class="font-bold text-slate-900 dark:text-slate-100 text-right">{{ selectedEventForDetail.name }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-slate-500 font-medium">Kode Event:</span>
              <div class="flex items-center space-x-1.5">
                <span class="font-mono font-bold text-[#E30613] bg-red-50 dark:bg-red-950/40 px-2 py-0.5 rounded">
                  {{ selectedEventForDetail.code }}
                </span>
                <button
                  @click="copyDetailCode(selectedEventForDetail.code)"
                  class="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-500"
                  title="Salin Kode"
                >
                  <Check v-if="copiedDetailCode" class="w-3.5 h-3.5 text-emerald-600" />
                  <Copy v-else class="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div class="flex items-center justify-between">
              <span class="text-slate-500 font-medium">Cabang & Tanggal:</span>
              <span class="text-slate-700 dark:text-slate-300">
                {{ selectedEventForDetail.branch?.name }} • {{ selectedEventForDetail.event_date_formatted }}
              </span>
            </div>
          </div>

          <!-- Custom URL / Slug & Copy Link -->
          <div class="space-y-1.5">
            <label class="block font-semibold text-slate-700 dark:text-slate-300">
              Custom URL Survei:
            </label>
            <div class="flex items-center space-x-2">
              <div class="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 font-mono text-[11px] truncate text-slate-700 dark:text-slate-300">
                {{ getSurveyUrl(selectedEventForDetail) }}
              </div>
              <button
                @click="copyDetailLink(getSurveyUrl(selectedEventForDetail))"
                class="px-3 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition shrink-0"
              >
                <Check v-if="copiedDetailLink" class="w-3.5 h-3.5 text-emerald-600" />
                <Copy v-else class="w-3.5 h-3.5" />
                <span>{{ copiedDetailLink ? 'Tersalin!' : 'Copy Link' }}</span>
              </button>
              <a
                :href="getSurveyUrl(selectedEventForDetail)"
                target="_blank"
                class="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition shrink-0"
                title="Buka Survei di Tab Baru"
              >
                <ExternalLink class="w-4 h-4" />
              </a>
            </div>
          </div>

          <!-- Preview QR Code & Download -->
          <div class="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/80 dark:border-slate-700/60 flex flex-col items-center justify-center space-y-3">
            <span class="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Preview QR Code Meja Registrasi
            </span>
            <div class="bg-white p-3 rounded-2xl shadow-sm border border-slate-200">
              <canvas ref="detailQrCanvas" class="w-52 h-52 block mx-auto"></canvas>
            </div>
            <p class="text-[10px] text-slate-400 text-center max-w-xs">
              QR Code otomatis mengarah ke link survei resmi dengan slug event terbaru.
            </p>
            <button
              @click="downloadQrFromDetail(selectedEventForDetail)"
              class="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#E30613] hover:bg-red-700 text-white flex items-center justify-center space-x-2 shadow-sm transition"
            >
              <Download class="w-4 h-4" />
              <span>Unduh QR Code (PNG)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
