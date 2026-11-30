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
  X,
  Eye,
  BarChart3,
  ClipboardList,
  ArrowUpRight
} from 'lucide-vue-next'
import { useAuthStore } from '../../stores/authStore'
import { eventService, type EventListItem } from '../../services/eventService'
import EventCreateModal from './components/EventCreateModal.vue'
import EventReportModal from './components/EventReportModal.vue'
import EventSalesModal from './components/EventSalesModal.vue'
import CorpPageHeader from '../../components/corporate/CorpPageHeader.vue'
import CorpStatusBadge from '../../components/corporate/CorpStatusBadge.vue'
import CorpLoadingState from '../../components/corporate/CorpLoadingState.vue'
import CorpEmptyState from '../../components/corporate/CorpEmptyState.vue'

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

function getDaysPassed(eventDateStr: string | null | undefined): number {
  if (!eventDateStr) return 0
  const d = new Date(eventDateStr)
  if (isNaN(d.getTime())) return 0
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  d.setHours(0, 0, 0, 0)
  const diffTime = today.getTime() - d.getTime()
  return Math.floor(diffTime / (1000 * 60 * 60 * 24))
}

function needsReportReminder(evt: any): boolean {
  if (evt.has_report) return false
  const days = getDaysPassed(evt.event_date)
  return days >= 1
}

function needsSalesReminder(evt: any): boolean {
  if (evt.goal !== 'sales' || evt.has_sales_update) return false
  const days = getDaysPassed(evt.event_date)
  return days >= 85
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
        width: 240, margin: 2,
        color: { dark: '#0f172a', light: '#ffffff' },
      })
    }
  }, 100)
}

function copyDetailLink(url: string) {
  navigator.clipboard.writeText(url)
  copiedDetailLink.value = true
  setTimeout(() => { copiedDetailLink.value = false }, 2000)
}

function copyDetailCode(code: string) {
  navigator.clipboard.writeText(code)
  copiedDetailCode.value = true
  setTimeout(() => { copiedDetailCode.value = false }, 2000)
}

async function downloadQrFromDetail(evt: EventListItem) {
  try {
    const url = getSurveyUrl(evt)
    const dataUrl = await QRCode.toDataURL(url, {
      width: 800, margin: 2,
      color: { dark: '#0f172a', light: '#ffffff' },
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
  if (!confirm(`Apakah Anda yakin ingin menghapus event [${evt.code}] "${evt.name}"?\n\nData ini tidak dapat dikembalikan setelah dihapus.`)) return
  try {
    await eventService.deleteEvent(evt.id)
    alert('Event berhasil dihapus.')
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
    alert(err?.response?.data?.message || 'Gagal mengekspor data master event.')
  } finally {
    isExporting.value = false
  }
}

function resetFilters() {
  search.value = ''
  selectedBranch.value = ''
  selectedGoal.value = ''
  selectedVerification.value = ''
  selectedPortfolio.value = ''
  loadData(1)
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
  <div class="space-y-5 text-[#263445] dark:text-slate-100">
    <!-- HEADER HALAMAN -->
    <CorpPageHeader
      eyebrow="Sistem Evaluasi Event (H+90)"
      title="Master Data Event"
      description="Pengelolaan agenda event cabang, laporan pelaksanaan pasca-acara, dan realisasi omzet H+90."
      :breadcrumbs="[
        { label: 'Event Marketing', to: '/events/dashboard' },
        { label: 'Master Event' },
      ]"
    >
      <template #actions>
        <button @click="router.push('/events/dashboard')" class="corp-btn-secondary">
          <BarChart3 class="w-3.5 h-3.5" />
          <span>Dashboard Evaluasi</span>
        </button>
        <router-link to="/events/calendar" class="corp-btn-secondary">
          <Calendar class="w-3.5 h-3.5" />
          <span>Kalender</span>
        </router-link>
        <button @click="handleExport" :disabled="isExporting" class="corp-btn-navy">
          <RefreshCw v-if="isExporting" class="w-3.5 h-3.5 animate-spin" />
          <Download v-else class="w-3.5 h-3.5" />
          <span>{{ isExporting ? 'Mengunduh...' : 'Export CSV' }}</span>
        </button>
        <button v-if="canCreate" @click="openCreate" class="corp-btn-primary">
          <Plus class="w-3.5 h-3.5" />
          <span>Ajukan Event Baru</span>
        </button>
        <button @click="loadData(currentPage)" :disabled="loading" class="corp-btn-secondary px-2.5" title="Segarkan data">
          <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
        </button>
      </template>

      <template #filters>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <div class="relative lg:col-span-2">
            <Search class="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#64748B]" />
            <input
              v-model="search"
              @keyup.enter="loadData(1)"
              type="text"
              placeholder="Cari kode, nama event, atau PIC..."
              class="corp-input pl-8 text-slate-800 dark:text-slate-100"
            />
          </div>
          <select v-model="selectedBranch" @change="loadData(1)" class="corp-select w-full text-slate-800 dark:text-slate-100">
            <option value="">Semua Cabang</option>
            <option v-for="b in branches" :key="b.id" :value="b.id">{{ b.name }} ({{ b.city }})</option>
          </select>
          <select v-model="selectedGoal" @change="loadData(1)" class="corp-select w-full text-slate-800 dark:text-slate-100">
            <option value="">Semua Tujuan</option>
            <option value="sales">Penjualan (Sales)</option>
            <option value="awareness">Branding / Kesadaran Merek</option>
            <option value="relationship">Kemitraan / Hubungan</option>
          </select>
          <div class="flex gap-2">
            <select v-model="selectedVerification" @change="loadData(1)" class="corp-select flex-1 text-slate-800 dark:text-slate-100">
              <option value="">Semua Status</option>
              <option value="belum_diperiksa">Belum Diperiksa</option>
              <option value="terverifikasi">Terverifikasi</option>
              <option value="perlu_koreksi">Perlu Koreksi</option>
            </select>
            <button @click="resetFilters" class="corp-btn-secondary shrink-0">Reset</button>
          </div>
        </div>
        <div v-if="!loading" class="mt-2.5 text-[11px] text-[#64748B]">
          Menampilkan <strong class="text-[#263445] dark:text-slate-200">{{ events.length }}</strong> dari <strong class="text-[#263445] dark:text-slate-200">{{ totalItems }}</strong> event terdaftar.
        </div>
      </template>
    </CorpPageHeader>

    <!-- TABEL MASTER DATA EVENT -->
    <CorpLoadingState v-if="loading" message="Memuat daftar event..." />

    <div v-else class="corp-surface overflow-hidden">
      <CorpEmptyState
        v-if="events.length === 0"
        title="Tidak Ada Event Ditemukan"
        description="Tidak ada event yang cocok dengan kata kunci atau filter yang dipilih."
      >
        <template #action>
          <button @click="resetFilters" class="corp-btn-secondary">Hapus Filter</button>
        </template>
      </CorpEmptyState>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-xs">
          <thead class="corp-table-head">
            <tr>
              <th class="py-3 px-4">Nama &amp; Kode Event</th>
              <th class="py-3 px-4">Tanggal &amp; Lokasi</th>
              <th class="py-3 px-4">Cabang &amp; PIC</th>
              <th class="py-3 px-4">Tujuan</th>
              <th class="py-3 px-4 text-right">Biaya Proposal</th>
              <th class="py-3 px-4">Verifikasi</th>
              <th class="py-3 px-4 min-w-[240px]">Tahap &amp; Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
            <tr v-for="evt in events" :key="evt.id" class="hover:bg-[#F3F5F7]/70 dark:hover:bg-slate-800/40 transition-colors">
              <td class="py-3.5 px-4">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="font-mono font-semibold text-[#203B5B] dark:text-slate-200">{{ evt.code }}</span>
                  <CorpStatusBadge
                    v-if="evt.portfolio !== 'operational'"
                    :label="evt.portfolio === 'demo' ? 'DEMO' : 'UAT'"
                    :variant="evt.portfolio === 'demo' ? 'warning' : 'neutral'"
                  />
                </div>
                <div class="font-semibold text-[#263445] dark:text-white mt-0.5 truncate max-w-[220px]">{{ evt.name }}</div>
                <div v-if="evt.slug" class="text-[11px] font-mono text-[#64748B] truncate max-w-[220px] mt-0.5">/{{ evt.slug }}</div>

                <div class="flex items-center gap-1.5 flex-wrap mt-1.5">
                  <CorpStatusBadge
                    v-if="needsReportReminder(evt)"
                    :label="`Perlu Laporan (H+${getDaysPassed(evt.event_date)})`"
                    variant="warning"
                  />
                  <CorpStatusBadge
                    v-if="needsSalesReminder(evt)"
                    :label="`Perlu Omzet (H+${getDaysPassed(evt.event_date)})`"
                    variant="navy"
                  />
                </div>
              </td>

              <td class="py-3.5 px-4">
                <div class="font-semibold text-[#263445] dark:text-slate-200 whitespace-nowrap tabular-nums">{{ evt.event_date_formatted }}</div>
                <div class="text-[11px] text-[#64748B] truncate max-w-[150px] mt-0.5">{{ evt.location || '-' }}</div>
              </td>

              <td class="py-3.5 px-4">
                <div class="font-semibold text-[#263445] dark:text-slate-200">{{ evt.branch?.name || '-' }}</div>
                <div class="text-[11px] text-[#64748B] mt-0.5">PIC: {{ evt.pic_name || '-' }}</div>
              </td>

              <td class="py-3.5 px-4">
                <CorpStatusBadge :label="evt.goal_label" variant="navy" />
              </td>

              <td class="py-3.5 px-4 text-right font-semibold tabular-nums whitespace-nowrap">
                {{ formatRupiah(evt.proposal_cost) }}
              </td>

              <td class="py-3.5 px-4">
                <CorpStatusBadge
                  :label="evt.verification_status_label"
                  :variant="evt.verification_status === 'terverifikasi' ? 'success' : evt.verification_status === 'belum_diperiksa' ? 'warning' : 'danger'"
                />
              </td>

              <td class="py-3.5 px-4">
                <div class="flex flex-wrap items-center gap-1.5">
                  <button @click="openDetail(evt)" class="corp-btn-secondary py-1 px-2 text-[11px]" title="Lihat QR Code dan Tautan Survei">
                    <QrCode class="w-3 h-3" />
                    <span>QR</span>
                  </button>
                  <button v-if="canCreate" @click="openEdit(evt)" class="corp-btn-secondary py-1 px-2 text-[11px]">
                    <Edit class="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                  <button @click="router.push(`/events/dashboard?event_id=${evt.id}`)" class="corp-btn-secondary py-1 px-2 text-[11px]">
                    <Target class="w-3 h-3" />
                    <span>Evaluasi</span>
                  </button>
                  <button
                    v-if="canReport"
                    @click="openReport(evt)"
                    class="py-1 px-2 text-[11px]"
                    :class="evt.has_report ? 'corp-btn-secondary' : 'corp-btn-navy'"
                  >
                    <ClipboardList class="w-3 h-3" />
                    <span>{{ evt.has_report ? 'Laporan' : 'Isi Laporan' }}</span>
                  </button>
                  <button
                    v-if="canSales && evt.goal === 'sales'"
                    @click="openSales(evt)"
                    class="py-1 px-2 text-[11px]"
                    :class="evt.has_sales_update ? 'corp-btn-secondary' : 'corp-btn-primary'"
                  >
                    <TrendingUp class="w-3 h-3" />
                    <span>{{ evt.has_sales_update ? 'H+90' : 'Input H+90' }}</span>
                  </button>
                  <button
                    v-if="canDelete"
                    @click="handleDelete(evt)"
                    class="p-1.5 rounded text-[#64748B] hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer dark:hover:bg-red-950/60"
                    title="Hapus event"
                  >
                    <Trash2 class="w-3.5 h-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- PAGINATION -->
      <div v-if="lastPage > 1" class="px-4 py-3 border-t border-[#E0E5EB] dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <span class="text-[#64748B]">
          Halaman <strong class="text-[#263445] dark:text-slate-200">{{ currentPage }}</strong> dari <strong>{{ lastPage }}</strong> &bull; Total <strong>{{ totalItems }}</strong> event
        </span>
        <div class="flex items-center gap-1.5">
          <button @click="loadData(1)" :disabled="currentPage <= 1" class="corp-btn-secondary py-1 px-2.5">« Pertama</button>
          <button @click="loadData(currentPage - 1)" :disabled="currentPage <= 1" class="corp-btn-secondary py-1 px-2"><ChevronLeft class="w-3.5 h-3.5" /></button>
          <span class="px-3 py-1 rounded bg-[#203B5B] text-white font-semibold">{{ currentPage }}</span>
          <button @click="loadData(currentPage + 1)" :disabled="currentPage >= lastPage" class="corp-btn-secondary py-1 px-2"><ChevronRight class="w-3.5 h-3.5" /></button>
          <button @click="loadData(lastPage)" :disabled="currentPage >= lastPage" class="corp-btn-secondary py-1 px-2.5">Terakhir »</button>
        </div>
      </div>
    </div>

    <!-- MODALS -->
    <EventCreateModal v-if="showCreateModal" :is-open="showCreateModal" @close="showCreateModal = false" @created="loadData(1)" />
    <EventCreateModal v-if="showEditModal" :is-open="showEditModal" :event="selectedEventToEdit" @close="showEditModal = false" @updated="loadData(currentPage)" />
    <EventReportModal v-if="showReportModal" :is-open="showReportModal" :event="activeEvent" @close="showReportModal = false" @saved="loadData(currentPage)" />
    <EventSalesModal v-if="showSalesModal" :is-open="showSalesModal" :event="activeEvent" @close="showSalesModal = false" @saved="loadData(currentPage)" />

    <!-- Modal Detail QR & Tautan Survei -->
    <div v-if="showDetailModal && selectedEventForDetail" class="corp-modal-backdrop">
      <div class="corp-modal-panel w-full max-w-lg p-5 space-y-4">
        <div class="flex items-start justify-between pb-3 border-b border-[#E0E5EB] dark:border-slate-800">
          <div>
            <span class="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">QR Code &amp; Tautan Survei Peserta</span>
            <h2 class="text-base font-semibold text-[#263445] dark:text-white mt-0.5">{{ selectedEventForDetail.name }}</h2>
            <p class="text-xs text-[#64748B] mt-0.5">
              {{ selectedEventForDetail.code }} &bull; {{ selectedEventForDetail.branch?.name }} &bull; {{ selectedEventForDetail.event_date_formatted }}
            </p>
          </div>
          <button @click="showDetailModal = false" class="p-1.5 rounded-md text-[#64748B] hover:bg-[#F3F5F7] cursor-pointer">
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="space-y-4 text-xs">
          <div>
            <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1.5">Tautan Survei Pengunjung</label>
            <div class="flex items-center gap-2">
              <div class="flex-1 px-3 py-2 bg-[#F3F5F7] dark:bg-slate-800 rounded-md border border-[#E0E5EB] dark:border-slate-700 font-mono truncate">
                {{ getSurveyUrl(selectedEventForDetail) }}
              </div>
              <button @click="copyDetailLink(getSurveyUrl(selectedEventForDetail))" class="corp-btn-secondary shrink-0">
                <Check v-if="copiedDetailLink" class="w-3.5 h-3.5 text-emerald-600" />
                <Copy v-else class="w-3.5 h-3.5" />
                <span>{{ copiedDetailLink ? 'Tersalin' : 'Salin' }}</span>
              </button>
              <a :href="getSurveyUrl(selectedEventForDetail)" target="_blank" class="corp-btn-secondary px-2.5" title="Buka di tab baru">
                <ExternalLink class="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div class="bg-[#F3F5F7] dark:bg-slate-800/50 rounded-md p-5 border border-[#E0E5EB] dark:border-slate-700 flex flex-col items-center gap-3">
            <span class="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider">QR Code Registrasi / Banner</span>
            <div class="bg-white p-3 rounded-md border border-[#E0E5EB] dark:bg-slate-900 dark:border-slate-700/80">
              <canvas ref="detailQrCanvas" class="w-48 h-48 block mx-auto"></canvas>
            </div>
            <button @click="downloadQrFromDetail(selectedEventForDetail)" class="corp-btn-primary w-full py-2.5">
              <Download class="w-4 h-4" />
              <span>Unduh Gambar QR Code (PNG)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
