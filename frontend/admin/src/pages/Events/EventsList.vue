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
  <div class="space-y-6">

    <!-- ============================================================= -->
    <!-- HEADER HALAMAN: RAMAH, JELAS, TOMBOL BESAR DAN BERLABEL -->
    <!-- ============================================================= -->
    <div class="bg-white dark:bg-slate-800/90 rounded-2xl p-6 border border-slate-200/90 dark:border-slate-700 shadow-sm">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <h1 class="text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">
            Master Data Event Kencana
          </h1>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Pengelolaan agenda event cabang, pelaporan pasca-acara, dan evaluasi realisasi omzet H+90.
          </p>

          <!-- Alur Kerja 3 Tahap -->
          <div class="mt-4 flex flex-wrap items-center gap-2 text-xs">
            <span class="font-bold text-slate-500 uppercase tracking-wider text-[11px]">Alur Kerja:</span>
            <div class="flex items-center space-x-1.5 bg-slate-50 dark:bg-slate-900/60 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
              <span class="w-4 h-4 rounded-full bg-slate-700 text-white font-bold flex items-center justify-center text-[10px]">1</span>
              <span class="font-semibold text-slate-700 dark:text-slate-300">Pengajuan Rencana</span>
            </div>
            <span class="text-slate-400 dark:text-slate-500 font-bold">&rarr;</span>
            <div class="flex items-center space-x-1.5 bg-slate-50 dark:bg-slate-900/60 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
              <span class="w-4 h-4 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-[10px]">2</span>
              <span class="font-semibold text-slate-700 dark:text-slate-300">Laporan Pasca-Event</span>
            </div>
            <span class="text-slate-400 dark:text-slate-500 font-bold">&rarr;</span>
            <div class="flex items-center space-x-1.5 bg-slate-50 dark:bg-slate-900/60 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700">
              <span class="w-4 h-4 rounded-full bg-purple-600 text-white font-bold flex items-center justify-center text-[10px]">3</span>
              <span class="font-semibold text-slate-700 dark:text-slate-300">Realisasi Omzet H+90</span>
            </div>
          </div>
        </div>

        <!-- Tombol-tombol Navigasi & Aksi Utama -->
        <div class="flex flex-wrap items-center gap-2.5">

          <!-- Ke Dashboard Evaluasi -->
          <button
            @click="router.push('/events/dashboard')"
            class="inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-700/80 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-xs transition cursor-pointer"
          >
            <BarChart3 class="w-4 h-4 mr-2 text-[#E30613]" />
            Dashboard Evaluasi
          </button>

          <!-- Ke Kalender Event -->
          <router-link
            to="/events/calendar"
            class="inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-700/80 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-xs transition"
          >
            <Calendar class="w-4 h-4 mr-2 text-blue-500" />
            Lihat Kalender
          </router-link>

          <!-- Unduh CSV Excel -->
          <button
            @click="handleExport"
            :disabled="isExporting"
            class="inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw v-if="isExporting" class="w-4 h-4 mr-2 animate-spin" />
            <Download v-else class="w-4 h-4 mr-2" />
            {{ isExporting ? 'Sedang Mengunduh...' : 'Unduh Excel' }}
          </button>

          <!-- Tambah Event Baru -->
          <button
            v-if="canCreate"
            @click="openCreate"
            class="inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold bg-[#E30613] hover:bg-red-700 text-white shadow-md transition cursor-pointer"
          >
            <Plus class="w-4 h-4 mr-1.5" />
            Ajukan Event Baru
          </button>

          <!-- Segarkan Data -->
          <button
            @click="loadData(currentPage)"
            :disabled="loading"
            class="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300 transition cursor-pointer"
            title="Segarkan data"
          >
            <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': loading }" />
          </button>
        </div>
      </div>
    </div>

    <!-- ============================================================= -->
    <!-- FILTER PENCARIAN (BESAR, BERLABEL JELAS, RAMAH DIMENGERTI) -->
    <!-- ============================================================= -->
    <div class="bg-white dark:bg-slate-800/90 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-700 shadow-sm">
      <div class="flex items-center space-x-2 mb-3">
        <Filter class="w-4 h-4 text-[#E30613]" />
        <span class="text-sm font-bold text-slate-800 dark:text-slate-100">Filter & Pencarian Event</span>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <!-- Kolom Pencarian Kata Kunci -->
        <div class="relative lg:col-span-2">
          <Search class="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            v-model="search"
            @keyup.enter="loadData(1)"
            type="text"
            placeholder="Cari kode, nama event, atau PIC..."
            class="w-full pl-10 pr-3 py-2.5 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#E30613] focus:outline-none"
          />
        </div>

        <!-- Filter Cabang -->
        <div>
          <select
            v-model="selectedBranch"
            @change="loadData(1)"
            class="w-full px-3 py-2.5 text-sm font-semibold bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#E30613] focus:outline-none cursor-pointer"
          >
            <option value="">Semua Cabang</option>
            <option v-for="b in branches" :key="b.id" :value="b.id">
              {{ b.name }} ({{ b.city }})
            </option>
          </select>
        </div>

        <!-- Filter Tujuan Event -->
        <div>
          <select
            v-model="selectedGoal"
            @change="loadData(1)"
            class="w-full px-3 py-2.5 text-sm font-semibold bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#E30613] focus:outline-none cursor-pointer"
          >
            <option value="">Semua Tujuan</option>
            <option value="sales">Penjualan (Sales)</option>
            <option value="awareness">Branding / Kesadaran Merek</option>
            <option value="relationship">Kemitraan / Hubungan</option>
          </select>
        </div>

        <!-- Filter Status & Tombol Reset -->
        <div class="flex gap-2">
          <select
            v-model="selectedVerification"
            @change="loadData(1)"
            class="flex-1 px-3 py-2.5 text-sm font-semibold bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#E30613] focus:outline-none cursor-pointer"
          >
            <option value="">Semua Status</option>
            <option value="belum_diperiksa">Belum Diperiksa</option>
            <option value="terverifikasi">Sudah Terverifikasi</option>
            <option value="perlu_koreksi">Perlu Koreksi</option>
          </select>
          <button
            @click="resetFilters"
            class="px-3 py-2.5 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 transition shrink-0"
            title="Hapus semua filter"
          >
            Reset
          </button>
        </div>
      </div>

      <!-- Info Jumlah Hasil -->
      <div v-if="!loading" class="mt-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
        Menampilkan <span class="font-black text-slate-800 dark:text-slate-200">{{ events.length }}</span> event dari total 
        <span class="font-black text-slate-800 dark:text-slate-200">{{ totalItems }}</span> yang terdaftar.
      </div>
    </div>

    <!-- ============================================================= -->
    <!-- TABEL MASTER DATA EVENT (LEGA, JELAS, TEKS CUKUP BESAR) -->
    <!-- ============================================================= -->
    <div class="bg-white dark:bg-slate-800/90 rounded-2xl border border-slate-200/80 dark:border-slate-700 shadow-sm overflow-hidden">

      <!-- Loading State -->
      <div v-if="loading" class="p-16 text-center">
        <RefreshCw class="w-10 h-10 animate-spin mx-auto mb-3 text-[#E30613]" />
        <h3 class="text-base font-bold text-slate-700 dark:text-slate-300">Memuat Daftar Event...</h3>
        <p class="text-sm text-slate-400 mt-1">Mohon tunggu sebentar.</p>
      </div>

      <!-- Kosong / Tidak Ada Hasil -->
      <div v-else-if="events.length === 0" class="p-16 text-center">
        <ClipboardList class="w-12 h-12 mx-auto mb-3 text-slate-300 dark:text-slate-600" />
        <h3 class="text-base font-bold text-slate-600 dark:text-slate-400">Tidak Ada Event Ditemukan</h3>
        <p class="text-sm text-slate-400 mt-1">Tidak ada event yang cocok dengan kata kunci atau filter yang dipilih.</p>
        <button @click="resetFilters" class="mt-4 px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition">
          Hapus Filter
        </button>
      </div>

      <!-- Tabel Data Event -->
      <div v-else class="overflow-x-auto">
        <table class="w-full text-left">
          <thead class="bg-slate-100 dark:bg-slate-900/70 text-slate-600 dark:text-slate-400 uppercase tracking-wider text-xs font-bold border-b border-slate-200 dark:border-slate-700">
            <tr>
              <th class="py-3.5 px-4">Nama & Kode Event</th>
              <th class="py-3.5 px-4">Tanggal & Lokasi</th>
              <th class="py-3.5 px-4">Cabang & PIC</th>
              <th class="py-3.5 px-4">Tujuan</th>
              <th class="py-3.5 px-4 text-right">Biaya Proposal</th>
              <th class="py-3.5 px-4">Status Verifikasi</th>
              <th class="py-3.5 px-4 min-w-[260px]">Tahap & Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            <tr
              v-for="evt in events"
              :key="evt.id"
              class="hover:bg-slate-50 dark:hover:bg-slate-800/60 transition group"
            >
              <!-- Kolom: Nama & Kode -->
              <td class="py-4 px-4">
                <div class="flex items-start gap-2">
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <span class="font-black text-slate-900 dark:text-slate-100 text-sm">{{ evt.code }}</span>
                      <span
                        v-if="evt.portfolio !== 'operational'"
                        class="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider"
                        :class="evt.portfolio === 'demo' ? 'bg-amber-100 text-amber-800' : 'bg-purple-100 text-purple-800'"
                      >
                        {{ evt.portfolio === 'demo' ? 'DEMO' : 'UAT' }}
                      </span>
                    </div>
                    <div class="font-semibold text-slate-700 dark:text-slate-300 mt-0.5 truncate max-w-[200px]">
                      {{ evt.name }}
                    </div>
                    <div v-if="evt.slug" class="text-xs font-mono text-slate-400 truncate max-w-[200px] mt-0.5">
                      /{{ evt.slug }}
                    </div>

                    <!-- Auto-Reminder Badges (H+7 & H+90) -->
                    <div class="flex items-center gap-1.5 flex-wrap mt-1.5">
                      <span
                        v-if="needsReportReminder(evt)"
                        class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                        :title="`Event telah lewat ${getDaysPassed(evt.event_date)} hari dan belum mengisi Laporan Pelaksanaan Tahap 2.`"
                      >
                        <AlertTriangle class="w-2.5 h-2.5" />
                        Perlu Laporan (H+{{ getDaysPassed(evt.event_date) }})
                      </span>
                      <span
                        v-if="needsSalesReminder(evt)"
                        class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300"
                        :title="`Event telah memasuki H+${getDaysPassed(evt.event_date)} dan belum diinput omset penjualan H+90.`"
                      >
                        <TrendingUp class="w-2.5 h-2.5" />
                        Perlu Omset (H+{{ getDaysPassed(evt.event_date) }})
                      </span>
                    </div>
                  </div>
                </div>
              </td>

              <!-- Kolom: Tanggal & Lokasi -->
              <td class="py-4 px-4">
                <div class="font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">{{ evt.event_date_formatted }}</div>
                <div class="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[140px] mt-0.5">{{ evt.location || '-' }}</div>
              </td>

              <!-- Kolom: Cabang & PIC -->
              <td class="py-4 px-4">
                <div class="font-bold text-slate-800 dark:text-slate-200">{{ evt.branch?.name || '-' }}</div>
                <div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">PIC: {{ evt.pic_name || '-' }}</div>
              </td>

              <!-- Kolom: Tujuan Utama -->
              <td class="py-4 px-4">
                <span
                  class="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold"
                  :class="{
                    'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300': evt.goal === 'sales',
                    'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300': evt.goal === 'awareness',
                    'bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300': evt.goal === 'relationship',
                  }"
                >
                  {{ evt.goal_label }}
                </span>
              </td>

              <!-- Kolom: Biaya Proposal -->
              <td class="py-4 px-4 text-right">
                <span class="font-bold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  {{ formatRupiah(evt.proposal_cost) }}
                </span>
              </td>

              <!-- Kolom: Status Verifikasi -->
              <td class="py-4 px-4">
                <span
                  class="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold"
                  :class="{
                    'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300': evt.verification_status === 'terverifikasi',
                    'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300': evt.verification_status === 'belum_diperiksa',
                    'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300': evt.verification_status === 'perlu_koreksi',
                  }"
                >
                  <CheckCircle2 v-if="evt.verification_status === 'terverifikasi'" class="w-3.5 h-3.5 mr-1.5" />
                  <Clock v-else-if="evt.verification_status === 'belum_diperiksa'" class="w-3.5 h-3.5 mr-1.5" />
                  <AlertTriangle v-else class="w-3.5 h-3.5 mr-1.5" />
                  {{ evt.verification_status_label }}
                </span>
              </td>

              <!-- Kolom: Tombol Aksi (3 Tahap + Tambahan) -->
              <td class="py-4 px-4">
                <div class="flex flex-wrap items-center gap-1.5">
                  
                  <!-- Lihat QR & Tautan Survei -->
                  <button
                    @click="openDetail(evt)"
                    class="inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 transition"
                    title="Lihat QR Code dan Tautan Survei Peserta"
                  >
                    <QrCode class="w-3.5 h-3.5 mr-1" />
                    QR Survei
                  </button>

                  <!-- Edit Event -->
                  <button
                    v-if="canCreate"
                    @click="openEdit(evt)"
                    class="inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 transition"
                    title="Edit data dan informasi event"
                  >
                    <Edit class="w-3.5 h-3.5 mr-1" />
                    Edit
                  </button>

                  <!-- Tombol Evaluasi Dashboard -->
                  <button
                    @click="router.push(`/events/dashboard?event_id=${evt.id}`)"
                    class="inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-bold bg-red-50 dark:bg-red-950/40 text-[#E30613] hover:bg-red-100 transition"
                    title="Lihat evaluasi lengkap event ini di dashboard"
                  >
                    <Target class="w-3.5 h-3.5 mr-1" />
                    Evaluasi
                  </button>

                  <!-- Tahap 2: Laporan Pasca-Event -->
                  <button
                    v-if="canReport"
                    @click="openReport(evt)"
                    class="inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
                    :class="evt.has_report
                      ? 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                      : 'bg-blue-600 text-white hover:bg-blue-700 shadow-xs'"
                    title="Tahap 2: Laporan Pasca-Event (kehadiran, biaya aktual, dll.)"
                  >
                    <ClipboardList class="w-3.5 h-3.5 mr-1" />
                    {{ evt.has_report ? 'Edit Laporan' : 'Isi Laporan' }}
                  </button>

                  <!-- Tahap 3: Update Omzet H+90 (khusus Sales) -->
                  <button
                    v-if="canSales && evt.goal === 'sales'"
                    @click="openSales(evt)"
                    class="inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
                    :class="evt.has_sales_update
                      ? 'bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 hover:bg-purple-200'
                      : 'bg-purple-600 text-white hover:bg-purple-700 shadow-xs'"
                    title="Tahap 3: Realisasi omzet penjualan H+90 dan berkas bukti"
                  >
                    <TrendingUp class="w-3.5 h-3.5 mr-1" />
                    {{ evt.has_sales_update ? 'Edit H+90' : 'Input H+90' }}
                  </button>

                  <!-- Hapus (hanya Super Admin) -->
                  <button
                    v-if="canDelete"
                    @click="handleDelete(evt)"
                    class="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
                    title="Hapus event ini secara permanen"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- ============================================================= -->
      <!-- PAGINATION (NAVIGASI HALAMAN YANG JELAS & MUDAH DIKLIK) -->
      <!-- ============================================================= -->
      <div v-if="lastPage > 1" class="p-4 border-t border-slate-100 dark:border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span class="text-sm font-semibold text-slate-600 dark:text-slate-400">
          Halaman <strong>{{ currentPage }}</strong> dari <strong>{{ lastPage }}</strong>
          &nbsp;&bull;&nbsp; Total: <strong>{{ totalItems }}</strong> event
        </span>
        <div class="flex items-center space-x-2">
          <button
            @click="loadData(1)"
            :disabled="currentPage <= 1"
            class="px-3 py-2 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 transition"
          >
            « Pertama
          </button>
          <button
            @click="loadData(currentPage - 1)"
            :disabled="currentPage <= 1"
            class="p-2 rounded-xl border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 transition"
          >
            <ChevronLeft class="w-4 h-4" />
          </button>
          <span class="px-4 py-2 rounded-xl bg-[#E30613] text-white text-sm font-black">
            {{ currentPage }}
          </span>
          <button
            @click="loadData(currentPage + 1)"
            :disabled="currentPage >= lastPage"
            class="p-2 rounded-xl border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 transition"
          >
            <ChevronRight class="w-4 h-4" />
          </button>
          <button
            @click="loadData(lastPage)"
            :disabled="currentPage >= lastPage"
            class="px-3 py-2 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 transition"
          >
            Terakhir »
          </button>
        </div>
      </div>
    </div>

    <!-- ============================================================= -->
    <!-- MODALS -->
    <!-- ============================================================= -->
    <EventCreateModal
      v-if="showCreateModal"
      :is-open="showCreateModal"
      @close="showCreateModal = false"
      @created="loadData(1)"
    />

    <EventCreateModal
      v-if="showEditModal"
      :is-open="showEditModal"
      :event="selectedEventToEdit"
      @close="showEditModal = false"
      @updated="loadData(currentPage)"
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

    <!-- Modal Detail QR & Tautan Survei (Diperbesar & Diperjelas) -->
    <div
      v-if="showDetailModal && selectedEventForDetail"
      class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
    >
      <div class="bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 rounded-3xl w-full max-w-lg shadow-2xl p-6">
        
        <!-- Header Modal -->
        <div class="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800 mb-5">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-[#E30613]">
              QR Code & Tautan Survei Peserta
            </span>
            <h2 class="text-base font-black text-slate-900 dark:text-slate-100 mt-0.5">
              {{ selectedEventForDetail.name }}
            </h2>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Kode: <strong>{{ selectedEventForDetail.code }}</strong> &bull;
              {{ selectedEventForDetail.branch?.name }} &bull;
              {{ selectedEventForDetail.event_date_formatted }}
            </p>
          </div>
          <button
            @click="showDetailModal = false"
            class="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="space-y-5">
          <!-- URL Survei -->
          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
              Tautan / Link Survei Pengunjung:
            </label>
            <div class="flex items-center space-x-2">
              <div class="flex-1 px-3 py-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 font-mono text-xs truncate text-slate-700 dark:text-slate-300">
                {{ getSurveyUrl(selectedEventForDetail) }}
              </div>
              <button
                @click="copyDetailLink(getSurveyUrl(selectedEventForDetail))"
                class="px-3 py-2.5 rounded-xl text-xs font-bold flex items-center space-x-1.5 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 transition shrink-0"
              >
                <Check v-if="copiedDetailLink" class="w-4 h-4 text-emerald-600" />
                <Copy v-else class="w-4 h-4" />
                <span>{{ copiedDetailLink ? 'Tersalin!' : 'Salin' }}</span>
              </button>
              <a
                :href="getSurveyUrl(selectedEventForDetail)"
                target="_blank"
                class="p-2.5 rounded-xl bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300 transition"
                title="Buka Survei di Tab Baru"
              >
                <ExternalLink class="w-4 h-4" />
              </a>
            </div>
          </div>

          <!-- Preview QR Code Besar & Tombol Unduh -->
          <div class="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 flex flex-col items-center space-y-4">
            <span class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              QR Code — Bisa dipasang di meja registrasi atau banner event
            </span>
            <div class="bg-white p-4 rounded-2xl shadow-sm border-2 border-slate-200">
              <canvas ref="detailQrCanvas" class="w-56 h-56 block mx-auto"></canvas>
            </div>
            <p class="text-xs text-slate-400 text-center max-w-xs">
              Scan QR ini langsung mengarah ke halaman formulir survei digital milik event ini.
            </p>
            <button
              @click="downloadQrFromDetail(selectedEventForDetail)"
              class="w-full px-5 py-3 rounded-xl text-sm font-bold bg-[#E30613] hover:bg-red-700 text-white flex items-center justify-center space-x-2 shadow-sm transition cursor-pointer"
            >
              <Download class="w-5 h-5" />
              <span>Unduh Gambar QR Code (PNG - Kualitas Tinggi)</span>
            </button>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>
