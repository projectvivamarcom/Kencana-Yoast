<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileText,
  DollarSign,
  TrendingUp,
  Target,
  Users,
  Search,
  ChevronDown,
  Printer,
  Plus,
  ShieldCheck,
  Building2,
  MapPin,
  ExternalLink,
  RefreshCw,
  Sparkles,
  HelpCircle,
  FileSpreadsheet,
  Download,
  QrCode,
  Copy,
  Check,
  X,
  ChevronRight,
  Eye,
  BookOpen,
  Info,
  CheckCheck,
  ArrowUpRight,
  BarChart3
} from 'lucide-vue-next'
import QRCode from 'qrcode'
import { useAuthStore } from '../../stores/authStore'
import { eventService, type DashboardData, type EventDetail, type EventEvaluation } from '../../services/eventService'
import EventCreateModal from './components/EventCreateModal.vue'
import EventSurveyPreviewModal from './components/EventSurveyPreviewModal.vue'

const router = useRouter()
const authStore = useAuthStore()

// State
const loading = ref(true)
const dashboardData = ref<DashboardData | null>(null)
const selectedPortfolio = ref<string>('all')
const selectedEventId = ref<number | null>(null)
const searchEvent = ref('')
const isEventDropdownOpen = ref(false)
const showSurveyPreviewModal = ref(false)

// Active Tab untuk membagi konten secara rapi
const activeTab = ref<'summary' | 'finance' | 'results' | 'decision'>('summary')

// Modals & Actions
const showCreateModal = ref(false)
const savingDecision = ref(false)
const savingVerification = ref(false)

const directorDecision = ref('')
const directorNote = ref('')
const verificationStatus = ref('belum_diperiksa')
const verificationNote = ref('')
const isExportingSurvey = ref(false)

async function handleExportSurveyExcel(eventId?: number, eventCode?: string) {
  if (!eventId) return
  isExportingSurvey.value = true
  try {
    await eventService.exportSurveyToExcel(eventId, eventCode)
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal mengekspor data survei ke Excel.')
  } finally {
    isExportingSurvey.value = false
  }
}

const showQrPreviewModal = ref(false)
const qrModalCanvas = ref<HTMLCanvasElement | null>(null)
const copiedLink = ref(false)

function copySurveyUrl(url: string) {
  navigator.clipboard.writeText(url)
  copiedLink.value = true
  setTimeout(() => {
    copiedLink.value = false
  }, 2000)
}

function showQrModal(url: string) {
  showQrPreviewModal.value = true
  setTimeout(async () => {
    if (qrModalCanvas.value) {
      await QRCode.toCanvas(qrModalCanvas.value, url, {
        width: 250,
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
      })
    }
  }, 100)
}

async function downloadQrCode(url: string, code: string) {
  try {
    const dataUrl = await QRCode.toDataURL(url, {
      width: 800,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
    const link = document.createElement('a')
    link.download = `QR_SURVEI_${code}.png`
    link.href = dataUrl
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  } catch (err) {
    console.error('Failed to download QR code:', err)
  }
}

const canDecide = computed(() => {
  return authStore.hasPermission('events.decision') || authStore.role === 'super_admin' || authStore.role === 'event_direksi'
})

const canVerify = computed(() => {
  return authStore.hasPermission('events.verify') || authStore.role === 'super_admin' || authStore.role === 'event_marketing'
})

const canCreate = computed(() => {
  return authStore.hasPermission('events.create') || authStore.role === 'super_admin' || authStore.role === 'event_pic' || authStore.role === 'event_marketing'
})

async function fetchDashboard() {
  loading.value = true
  try {
    const data = await eventService.getDashboard({
      portfolio: selectedPortfolio.value,
      event_id: selectedEventId.value || undefined,
    })
    dashboardData.value = data
    if (data.selected_event) {
      selectedEventId.value = data.selected_event.id
      directorDecision.value = data.selected_event.director_decision || ''
      directorNote.value = data.selected_event.director_note || ''
      verificationStatus.value = data.selected_event.verification_status || 'belum_diperiksa'
      verificationNote.value = data.selected_event.verification_note || ''
    }
  } catch (err) {
    console.error('Failed to load event dashboard:', err)
  } finally {
    loading.value = false
  }
}

function selectEvent(id: number) {
  selectedEventId.value = id
  isEventDropdownOpen.value = false
  fetchDashboard()
}

function setPortfolio(p: string) {
  selectedPortfolio.value = p
  selectedEventId.value = null
  fetchDashboard()
}

const filteredOptions = computed(() => {
  if (!dashboardData.value?.event_options) return []
  if (!searchEvent.value.trim()) return dashboardData.value.event_options
  const q = searchEvent.value.toLowerCase()
  return dashboardData.value.event_options.filter(
    (opt) => opt.code.toLowerCase().includes(q) || opt.name.toLowerCase().includes(q)
  )
})

// Shortcut 4 event terbaru untuk tombol cepat
const quickEventOptions = computed(() => {
  if (!dashboardData.value?.event_options) return []
  return dashboardData.value.event_options.slice(0, 4)
})

const formatRupiah = (val: number | null | undefined) => {
  if (val === null || val === undefined) return 'Belum dilaporkan'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val)
}

const formatRupiahShort = (val: number | null | undefined) => {
  if (val === null || val === undefined || isNaN(val)) return '-'
  const num = Number(val)
  if (num >= 1_000_000_000) return 'Rp ' + (num / 1_000_000_000).toFixed(1) + ' Miliar'
  if (num >= 1_000_000) return 'Rp ' + (num / 1_000_000).toFixed(0) + ' Juta'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num)
}

async function handleSaveDecision() {
  if (!selectedEventId.value || !directorDecision.value) return
  savingDecision.value = true
  try {
    await eventService.saveDirectorDecision(selectedEventId.value, {
      director_decision: directorDecision.value,
      director_note: directorNote.value,
    })
    alert('Keputusan Direksi berhasil disimpan.')
    await fetchDashboard()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan keputusan Direksi.')
  } finally {
    savingDecision.value = false
  }
}

async function handleSaveVerification() {
  if (!selectedEventId.value) return
  savingVerification.value = true
  try {
    await eventService.verifyEvent(selectedEventId.value, {
      verification_status: verificationStatus.value,
      verification_note: verificationNote.value,
    })
    alert('Status verifikasi berhasil diperbarui.')
    await fetchDashboard()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan status verifikasi.')
  } finally {
    savingVerification.value = false
  }
}

// Computed: event yang butuh tindakan berdasarkan status
const actionableEvents = computed(() => {
  if (!dashboardData.value?.event_options) return []
  return (dashboardData.value.event_options as any[]).filter((e: any) =>
    e.needs_post_report || e.awaiting_verification || e.h90_deadline ||
    e.post_event_status === 'belum_lapor' || e.verification_status === 'menunggu_verifikasi' ||
    e.evaluation_status === 'menunggu_h90'
  ).slice(0, 8)
})

// Juga ambil dari summary stats jika ada
const eventSummaryStats = computed(() => (dashboardData.value as any)?.summary || null)

function getActionLabel(event: any): string {
  if (event.h90_deadline || event.evaluation_status === 'menunggu_h90') return 'H+90 Evaluasi'
  if (event.awaiting_verification || event.verification_status === 'menunggu_verifikasi') return 'Menunggu Verifikasi'
  if (event.needs_post_report || event.post_event_status === 'belum_lapor') return 'Belum Lapor'
  return 'Perlu Tindakan'
}

function getActionBadgeClass(event: any): string {
  if (event.h90_deadline || event.evaluation_status === 'menunggu_h90')
    return 'bg-red-50 text-red-600 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-900/50'
  if (event.awaiting_verification || event.verification_status === 'menunggu_verifikasi')
    return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-900/50'
  return 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
}

onMounted(() => {
  fetchDashboard()
})
</script>

<template>
  <div class="space-y-6 text-sm font-sans text-slate-800 dark:text-slate-100">
    
    <!-- BUTUH TINDAKAN — prioritas tertinggi, tampil di atas -->
    <div v-if="actionableEvents.length > 0">
      <div class="flex items-center justify-between mb-2">
        <div class="flex items-center gap-2">
          <span class="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Butuh Tindakan</h2>
          <span class="text-xs text-red-600 dark:text-red-400 font-medium">{{ actionableEvents.length }} event</span>
        </div>
        <router-link to="/events" class="text-xs text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">Lihat semua →</router-link>
      </div>
      <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
        <div v-for="event in actionableEvents" :key="event.id" class="flex items-center gap-3 px-4 py-3">
          <div class="flex-1 min-w-0">
            <p class="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{{ event.name || event.code }}</p>
            <p class="text-[11px] text-slate-400 mt-0.5">{{ event.lokasi || event.location || '-' }} · {{ event.code }}</p>
          </div>
          <span class="text-[10px] font-medium px-2 py-0.5 rounded-full border flex-shrink-0" :class="getActionBadgeClass(event)">
            {{ getActionLabel(event) }}
          </span>
        </div>
      </div>
    </div>

    <!-- HEADER UTAMA -->
    <div class="bg-white dark:bg-slate-800/90 rounded-2xl p-6 border border-slate-200/90 dark:border-slate-700 shadow-sm">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <div class="flex flex-wrap items-center gap-2 mb-2">
            <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide bg-red-100 dark:bg-red-900/50 text-[#E30613] dark:text-red-300">
              <Building2 class="w-3.5 h-3.5 mr-1.5" />
              Event Marketing Kencana
            </span>
            <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
              Panel Evaluasi & Keputusan Resmi
            </span>
          </div>

          <h1 class="text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">
            Dashboard Evaluasi Event Kencana
          </h1>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-3xl leading-relaxed">
            Pantau anggaran, hasil kegiatan, dan tentukan kelayakan event cabang secara mudah dan praktis.
          </p>
        </div>

        <!-- Tombol Aksi Utama -->
        <div class="flex flex-wrap items-center gap-2.5">
          <!-- Cetak Lembar A4 (Print) -->
          <button
            v-if="selectedEventId"
            @click="router.push(`/events/print/${selectedEventId}`)"
            class="inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-sm transition cursor-pointer"
            title="Cetak lembar evaluasi event format A4"
          >
            <Printer class="w-4 h-4 mr-2 text-slate-600 dark:text-slate-300" />
            <span>Cetak Lembar A4</span>
          </button>

          <!-- Pratinjau & Unduh Hasil Survei -->
          <button
            v-if="selectedEventId"
            @click="showSurveyPreviewModal = true"
            class="inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition cursor-pointer"
            title="Pratinjau responden dan unduh berkas hasil survei"
          >
            <Eye class="w-4 h-4 mr-2" />
            <span>Hasil Survei</span>
          </button>

          <!-- Pengajuan Event Baru -->
          <button
            v-if="canCreate"
            @click="showCreateModal = true"
            class="inline-flex items-center px-4 py-2.5 rounded-xl text-xs font-bold bg-[#E30613] hover:bg-red-700 text-white shadow-md transition cursor-pointer"
          >
            <Plus class="w-4 h-4 mr-1.5" />
            <span>Pengajuan Event Baru</span>
          </button>

          <!-- Segarkan / Refresh -->
          <button
            @click="fetchDashboard"
            :disabled="loading"
            class="inline-flex items-center p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 transition cursor-pointer"
            title="Segarkan data terbaru"
          >
            <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': loading }" />
          </button>
        </div>
      </div>

      <!-- Pemilihan Kategori Portofolio (Tab yang Jelas & Ramah) -->
      <div class="mt-5 pt-4 border-t border-slate-100 dark:border-slate-700/80 flex flex-wrap items-center gap-2">
        <span class="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mr-1">
          Kategori Event:
        </span>
        <button
          @click="setPortfolio('all')"
          class="px-4 py-1.5 rounded-xl text-xs font-bold transition"
          :class="selectedPortfolio === 'all' 
            ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-sm' 
            : 'bg-slate-100 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300 hover:bg-slate-200'"
        >
          Semua Event
        </button>
        <button
          @click="setPortfolio('operational')"
          class="px-4 py-1.5 rounded-xl text-xs font-bold transition"
          :class="selectedPortfolio === 'operational' 
            ? 'bg-[#E30613] text-white shadow-sm' 
            : 'bg-slate-100 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300 hover:bg-slate-200'"
        >
          Operasional Resmi Kencana
        </button>
        <button
          @click="setPortfolio('demo')"
          class="px-4 py-1.5 rounded-xl text-xs font-bold transition"
          :class="selectedPortfolio === 'demo' 
            ? 'bg-amber-500 text-white shadow-sm' 
            : 'bg-slate-100 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300 hover:bg-slate-200'"
        >
          Simulasi (DEMO)
        </button>
        <button
          @click="setPortfolio('uat')"
          class="px-4 py-1.5 rounded-xl text-xs font-bold transition"
          :class="selectedPortfolio === 'uat' 
            ? 'bg-purple-600 text-white shadow-sm' 
            : 'bg-slate-100 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300 hover:bg-slate-200'"
        >
          Uji Sistem (UAT)
        </button>
      </div>
    </div>

    <!-- ========================================================================= -->
    <!-- LOADING STATE -->
    <!-- ========================================================================= -->
    <div v-if="loading" class="bg-white dark:bg-slate-800 rounded-2xl p-16 text-center border border-slate-200 dark:border-slate-700">
      <RefreshCw class="w-10 h-10 animate-spin mx-auto mb-3 text-[#E30613]" />
      <h3 class="text-lg font-bold text-slate-800 dark:text-slate-200">Memuat Data Evaluasi Event...</h3>
      <p class="text-sm text-slate-500 mt-1">Mohon tunggu sebentar, sistem sedang menyiapkan ringkasan untuk Anda.</p>
    </div>

    <!-- ========================================================================= -->
    <!-- KONTEN DASHBOARD UTAMA (JIKA SUDAH SELESAI MEMUAT) -->
    <!-- ========================================================================= -->
    <template v-else-if="dashboardData">

      <!-- 4 KARTU RINGKASAN UTAMA (KPI RESMI) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <!-- Kartu 1: Event Selesai & Terverifikasi -->
        <div class="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200/90 dark:border-slate-700 shadow-xs relative overflow-hidden">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Event Terverifikasi
            </span>
            <div class="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 class="w-4 h-4" />
            </div>
          </div>
          <div class="mt-3 flex items-baseline space-x-2">
            <span class="text-3xl font-black text-slate-900 dark:text-slate-100">
              {{ dashboardData.kpi.verified_events }}
            </span>
            <span class="text-xs font-semibold text-slate-500">
              dari {{ dashboardData.kpi.total_events }} event
            </span>
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-2">
            Laporan kegiatan resmi divalidasi Marketing
          </p>
        </div>

        <!-- Kartu 2: Menunggu Verifikasi -->
        <div class="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200/90 dark:border-slate-700 shadow-xs relative overflow-hidden">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Menunggu Verifikasi
            </span>
            <div class="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Clock class="w-4 h-4" />
            </div>
          </div>
          <div class="mt-3 flex items-baseline space-x-2">
            <span class="text-3xl font-black text-slate-900 dark:text-slate-100">
              {{ dashboardData.kpi.pending_verification }}
            </span>
            <span v-if="dashboardData.kpi.correction_needed > 0" class="text-xs text-rose-600 dark:text-rose-400 font-bold">
              ({{ dashboardData.kpi.correction_needed }} revisi)
            </span>
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-2">
            Laporan cabang dalam antrean pemeriksaan
          </p>
        </div>

        <!-- Kartu 3: Total Pengeluaran Nyata (Biaya Aktual) -->
        <div class="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200/90 dark:border-slate-700 shadow-xs relative overflow-hidden">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Realisasi Biaya
            </span>
            <div class="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center justify-center">
              <DollarSign class="w-4 h-4" />
            </div>
          </div>
          <div class="mt-3">
            <span class="text-xl font-black text-slate-900 dark:text-slate-100 block truncate">
              {{ formatRupiahShort(dashboardData.kpi.verified_actual_cost) }}
            </span>
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-2">
            Total rencana anggaran: <strong>{{ formatRupiahShort(dashboardData.kpi.total_budget) }}</strong>
          </p>
        </div>

        <!-- Kartu 4: Omzet Penjualan yang Didapat -->
        <div class="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-200/90 dark:border-slate-700 shadow-xs relative overflow-hidden">
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Realisasi Omzet (H+90)
            </span>
            <div class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/60 text-[#E30613] flex items-center justify-center">
              <TrendingUp class="w-4 h-4" />
            </div>
          </div>
          <div class="mt-3">
            <span class="text-xl font-black text-slate-900 dark:text-slate-100 block truncate">
              {{ formatRupiahShort(dashboardData.kpi.verified_revenue) }}
            </span>
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-2">
            Penjualan terverifikasi berdasarkan bukti faktur
          </p>
        </div>
      </div>

      <!-- ========================================================================= -->
      <!-- KOTAK PEMILIHAN EVENT (DIBUAT SANGAT JELAS, BESAR, DAN GAMPANG DILIHAT) -->
      <!-- ========================================================================= -->
      <div class="bg-white dark:bg-slate-800/95 rounded-2xl p-6 border-2 border-slate-200 dark:border-slate-700 shadow-md">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-center space-x-3.5">
            <div class="w-12 h-12 rounded-2xl bg-red-100 dark:bg-red-950/60 text-[#E30613] flex items-center justify-center font-black text-lg shrink-0">
              <Calendar class="w-6 h-6" />
            </div>
            <div>
              <p class="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Pilih Acara yang Ingin Ditinjau
              </p>
              <h2 class="text-lg font-black text-slate-900 dark:text-slate-100">
                {{ dashboardData.selected_event ? `${dashboardData.selected_event.name}` : 'Silakan pilih salah satu event di bawah' }}
              </h2>
              <p v-if="dashboardData.selected_event" class="text-xs font-semibold text-[#E30613] dark:text-red-400 mt-0.5">
                Kode Event: {{ dashboardData.selected_event.code }} &bull; Cabang: {{ dashboardData.selected_event.branch?.name || '-' }}
              </p>
            </div>
          </div>

          <!-- Dropdown Pemilihan Event -->
          <div class="relative w-full md:w-96">
            <button
              @click="isEventDropdownOpen = !isEventDropdownOpen"
              class="w-full flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-900/80 border border-slate-300 dark:border-slate-600 rounded-xl text-sm font-bold text-slate-800 dark:text-slate-100 hover:border-red-500 transition cursor-pointer shadow-xs"
            >
              <span class="truncate text-left">
                {{ dashboardData.selected_event ? `${dashboardData.selected_event.code} - ${dashboardData.selected_event.name}` : 'Pilih event yang akan ditinjau...' }}
              </span>
              <ChevronDown class="w-5 h-5 text-slate-500 shrink-0 ml-2" />
            </button>

            <!-- Menu Dropdown dengan Pencarian -->
            <div
              v-if="isEventDropdownOpen"
              class="absolute right-0 mt-2 w-full bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 rounded-2xl shadow-2xl z-50 p-3 max-h-96 overflow-y-auto"
            >
              <div class="relative mb-2.5">
                <Search class="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  v-model="searchEvent"
                  type="text"
                  placeholder="Ketik kode atau nama event..."
                  class="w-full pl-9 pr-3 py-2 text-xs bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#E30613]"
                />
              </div>

              <div class="space-y-1">
                <button
                  v-for="opt in filteredOptions"
                  :key="opt.id"
                  @click="selectEvent(opt.id)"
                  class="w-full text-left px-3.5 py-2.5 rounded-xl text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition flex items-center justify-between cursor-pointer"
                  :class="selectedEventId === opt.id ? 'bg-red-50 dark:bg-red-950/50 text-[#E30613] font-bold border border-red-200' : 'text-slate-700 dark:text-slate-300'"
                >
                  <div class="truncate pr-2">
                    <span class="font-bold text-slate-900 dark:text-slate-100">{{ opt.code }}</span>
                    <span class="text-slate-400 mx-1.5">&bull;</span>
                    <span>{{ opt.name }}</span>
                    <div class="text-[11px] text-slate-400 mt-0.5">{{ opt.event_date_formatted }}</div>
                  </div>
                  <span
                    class="px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0"
                    :class="opt.is_verified ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300'"
                  >
                    {{ opt.goal_label }}
                  </span>
                </button>

                <p v-if="filteredOptions.length === 0" class="text-center text-xs text-slate-400 py-4">
                  Tidak ditemukan event yang cocok dengan kata kunci pencarian.
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Tombol Pintas Event Terkini (Bapak-bapak bisa langsung klik tanpa cari di dropdown) -->
        <div v-if="quickEventOptions.length > 0" class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-700/60 flex flex-wrap items-center gap-2">
          <span class="text-xs font-bold text-slate-500 dark:text-slate-400 mr-1">
            Pilihan Cepat:
          </span>
          <button
            v-for="q in quickEventOptions"
            :key="q.id"
            @click="selectEvent(q.id)"
            class="px-3 py-1 rounded-lg text-xs font-semibold transition cursor-pointer border"
            :class="selectedEventId === q.id 
              ? 'bg-red-100 text-[#E30613] border-red-300 dark:bg-red-950/60 dark:text-red-300 font-bold' 
              : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'"
          >
            {{ q.name }} ({{ q.code }})
          </button>
        </div>
      </div>

      <!-- ========================================================================= -->
      <!-- KONTEN DETAIL EVENT TERPILIH (JIKA ADA EVENT YANG DIPILIH) -->
      <!-- ========================================================================= -->
      <template v-if="dashboardData.selected_event && dashboardData.evaluation">

        <!-- HIGHLIGHT UTAMA: APAKAH EVENT INI LAYAK DIIKUTI LAGI? -->
        <div 
          class="rounded-xl p-6 border shadow-xs transition-all"
          :class="{
            'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100': dashboardData.evaluation.recommendation === 'layak_diikuti_lagi',
            'bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-100': dashboardData.evaluation.recommendation === 'perlu_evaluasi',
            'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800 text-rose-950 dark:text-rose-100': dashboardData.evaluation.recommendation === 'tidak_layak',
            'bg-slate-50 dark:bg-slate-800/80 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100': dashboardData.evaluation.recommendation === 'belum_final',
          }"
        >
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-black/10 dark:border-white/10">
            <div>
              <div class="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider mb-1">
                <ShieldCheck class="w-4 h-4 text-[#E30613]" />
                <span>Rekomendasi Sistem Evaluasi Event</span>
              </div>
              <h2 class="text-xl font-black tracking-tight">
                Apakah Event Ini Layak Diikuti Kembali?
              </h2>
            </div>

            <!-- Lencana Status Kelayakan -->
            <div class="shrink-0">
              <span
                :class="[
                  'text-sm px-4 py-2',
                  'inline-flex items-center rounded-xl font-bold uppercase tracking-wider shadow-xs',
                  {
                    'bg-emerald-600 text-white': dashboardData.evaluation.recommendation === 'layak_diikuti_lagi',
                    'bg-amber-600 text-white': dashboardData.evaluation.recommendation === 'perlu_evaluasi',
                    'bg-rose-600 text-white': dashboardData.evaluation.recommendation === 'tidak_layak',
                    'bg-slate-700 text-white': dashboardData.evaluation.recommendation === 'belum_final',
                  }
                ]"
              >
                <CheckCircle2 v-if="dashboardData.evaluation.recommendation === 'layak_diikuti_lagi'" class="w-4 h-4 mr-2" />
                <AlertTriangle v-else-if="dashboardData.evaluation.recommendation === 'perlu_evaluasi'" class="w-4 h-4 mr-2" />
                <X v-else-if="dashboardData.evaluation.recommendation === 'tidak_layak'" class="w-4 h-4 mr-2" />
                <Clock v-else class="w-4 h-4 mr-2" />
                {{ dashboardData.evaluation.recommendation_label }}
              </span>
            </div>
          </div>

          <!-- Alasan & Penjelasan Santun -->
          <div class="mt-4">
            <p class="text-sm font-medium leading-relaxed max-w-4xl opacity-90">
              <strong>Penjelasan Sistem:</strong> {{ dashboardData.evaluation.recommendation_reason }}
            </p>

            <!-- 3 Poin Cek Ringkas (Kondisi Anggaran, Audiens, Hasil Tujuan) -->
            <div class="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
              <!-- Poin 1: Anggaran -->
              <div class="bg-white/70 dark:bg-slate-900/50 backdrop-blur-xs p-3.5 rounded-xl border border-black/5 dark:border-white/5">
                <span class="text-xs font-bold text-slate-500 dark:text-slate-400 block">Status Anggaran:</span>
                <span class="text-sm font-bold mt-0.5 block" :class="dashboardData.evaluation.cost.status === 'hemat_atau_sesuai' ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-600'">
                  {{ dashboardData.evaluation.cost.status_label }}
                </span>
                <span class="text-xs text-slate-500 block mt-0.5">
                  Realisasi: {{ formatRupiahShort(dashboardData.evaluation.cost.total_actual) }}
                </span>
              </div>

              <!-- Poin 2: Respon Peserta -->
              <div class="bg-white/70 dark:bg-slate-900/50 backdrop-blur-xs p-3.5 rounded-xl border border-black/5 dark:border-white/5">
                <span class="text-xs font-bold text-slate-500 dark:text-slate-400 block">Respon Survei Pengunjung:</span>
                <span class="text-sm font-bold mt-0.5 block" :class="dashboardData.evaluation.survey.is_sufficient ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700'">
                  {{ dashboardData.evaluation.survey.collected }} Responden Masuk
                  <span class="text-xs font-normal">({{ dashboardData.evaluation.survey.is_sufficient ? 'Memadai' : 'Kurang' }})</span>
                </span>
                <span class="text-xs text-slate-500 block mt-0.5">
                  Relevansi audiens: {{ dashboardData.evaluation.survey.relevance_pct ?? '-' }}%
                </span>
              </div>

              <!-- Poin 3: Capaian Tujuan Utama -->
              <div class="bg-white/70 dark:bg-slate-900/50 backdrop-blur-xs p-3.5 rounded-xl border border-black/5 dark:border-white/5">
                <span class="text-xs font-bold text-slate-500 dark:text-slate-400 block">Target {{ dashboardData.selected_event.goal_label }}:</span>
                <span class="text-sm font-bold mt-0.5 block" :class="dashboardData.evaluation.goal_result?.passed ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700'">
                  {{ dashboardData.evaluation.goal_result?.passed ? 'Target Berhasil Tercapai' : 'Belum Memenuhi Target' }}
                </span>
                <span class="text-xs text-slate-500 block mt-0.5 truncate">
                  {{ dashboardData.selected_event.goal === 'sales' ? `Omzet: ${formatRupiahShort(dashboardData.evaluation.goal_result?.revenue)}` : 'Evaluasi survei & audiens' }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- ===================================================================== -->
        <!-- TAB NAVIGASI RINCIAN (RAMAH MATA, MUDAH DIKLIK, TIDAK BIKIN PUSING) -->
        <!-- ===================================================================== -->
        <div class="flex flex-wrap items-center gap-2 border-b-2 border-slate-200 dark:border-slate-700 pb-3">
          <button
            @click="activeTab = 'summary'"
            :class="[
              'text-sm px-4 py-2.5',
              'rounded-xl font-bold transition flex items-center cursor-pointer',
              activeTab === 'summary'
                ? 'bg-[#E30613] text-white shadow-md'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
            ]"
          >
            <FileText class="w-4 h-4 mr-2" />
            <span>1. Ringkasan & Informasi Acara</span>
          </button>

          <button
            @click="activeTab = 'finance'"
            :class="[
              'text-sm px-4 py-2.5',
              'rounded-xl font-bold transition flex items-center cursor-pointer',
              activeTab === 'finance'
                ? 'bg-[#E30613] text-white shadow-md'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
            ]"
          >
            <DollarSign class="w-4 h-4 mr-2" />
            <span>2. Keuangan & Anggaran Biaya</span>
          </button>

          <button
            @click="activeTab = 'results'"
            :class="[
              'text-sm px-4 py-2.5',
              'rounded-xl font-bold transition flex items-center cursor-pointer',
              activeTab === 'results'
                ? 'bg-[#E30613] text-white shadow-md'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
            ]"
          >
            <Target class="w-4 h-4 mr-2" />
            <span>3. Hasil Acara & Survei Pengunjung</span>
          </button>

          <button
            @click="activeTab = 'decision'"
            :class="[
              'text-sm px-4 py-2.5',
              'rounded-xl font-bold transition flex items-center cursor-pointer',
              activeTab === 'decision'
                ? 'bg-[#E30613] text-white shadow-md'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
            ]"
          >
            <CheckCheck class="w-4 h-4 mr-2" />
            <span>4. Keputusan Direksi & Verifikasi</span>
          </button>
        </div>

        <!-- ===================================================================== -->
        <!-- TAB 1: RINGKASAN & INFORMASI ACARA -->
        <!-- ===================================================================== -->
        <div v-if="activeTab === 'summary'" class="space-y-5">
          <!-- Card Informasi Profil Acara -->
          <div class="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
            <h3 class="text-base font-black text-slate-900 dark:text-slate-100 mb-4 pb-2 border-b border-slate-100 dark:border-slate-700">
              Informasi Lengkap Event: {{ dashboardData.selected_event.name }}
            </h3>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <div>
                <span class="text-xs font-bold text-slate-400 block uppercase">Kode Resmi Event</span>
                <span class="text-base font-bold text-slate-900 dark:text-slate-100 mt-1 block">
                  {{ dashboardData.selected_event.code }}
                </span>
              </div>

              <div>
                <span class="text-xs font-bold text-slate-400 block uppercase">Cabang Pelaksana</span>
                <span class="text-base font-bold text-slate-900 dark:text-slate-100 mt-1 block">
                  {{ dashboardData.selected_event.branch?.name || '-' }} ({{ dashboardData.selected_event.branch?.city || '-' }})
                </span>
              </div>

              <div>
                <span class="text-xs font-bold text-slate-400 block uppercase">Tanggal Acara</span>
                <span class="text-base font-bold text-slate-900 dark:text-slate-100 mt-1 block">
                  {{ dashboardData.selected_event.event_date_formatted }}
                </span>
              </div>

              <div>
                <span class="text-xs font-bold text-slate-400 block uppercase">Penanggung Jawab (PIC)</span>
                <span class="text-base font-bold text-slate-900 dark:text-slate-100 mt-1 block">
                  {{ dashboardData.selected_event.pic_name || 'Tim Marketing Cabang' }}
                </span>
              </div>

              <div>
                <span class="text-xs font-bold text-slate-400 block uppercase">Tujuan Pokok Kegiatan</span>
                <span class="inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 mt-1">
                  {{ dashboardData.selected_event.goal_label }}
                </span>
              </div>

              <div>
                <span class="text-xs font-bold text-slate-400 block uppercase">Status Verifikasi Marketing</span>
                <span
                  class="inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold mt-1"
                  :class="{
                    'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300': dashboardData.selected_event.verification_status === 'terverifikasi',
                    'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300': dashboardData.selected_event.verification_status === 'belum_diperiksa',
                    'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300': dashboardData.selected_event.verification_status === 'perlu_koreksi',
                  }"
                >
                  {{ dashboardData.selected_event.verification_status_label }}
                </span>
              </div>
            </div>

            <!-- Catatan Tindak Lanjut / Follow Ups Jika Ada -->
            <div v-if="dashboardData.evaluation.flags.follow_ups?.length" class="mt-6 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200">
              <h4 class="text-xs font-bold uppercase tracking-wider mb-2 flex items-center">
                <AlertTriangle class="w-4 h-4 mr-1.5 text-amber-600" />
                Catatan & Hal yang Perlu Diperhatikan:
              </h4>
              <ul class="space-y-1 text-xs">
                <li v-for="(item, idx) in dashboardData.evaluation.flags.follow_ups" :key="idx" class="flex items-start space-x-2">
                  <span class="font-bold">&bull;</span>
                  <span>{{ item }}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <!-- ===================================================================== -->
        <!-- TAB 2: KEUANGAN & ANGGARAN BIAYA (RENCANA VS NYATA) -->
        <!-- ===================================================================== -->
        <div v-if="activeTab === 'finance'" class="space-y-5">
          <!-- Banner Perbandingan Besar: Budget Rencana vs Biaya Nyata -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <!-- Rencana Anggaran -->
            <div class="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm">
              <span class="text-xs font-bold text-slate-400 uppercase tracking-wider block">1. Total Rencana Anggaran</span>
              <span class="text-2xl font-black text-slate-800 dark:text-slate-100 mt-2 block">
                {{ formatRupiah(dashboardData.evaluation.cost.total_budget) }}
              </span>
              <p class="text-xs text-slate-500 mt-1">Gabungan proposal + anggaran tim cabang</p>
            </div>

            <!-- Realisasi Pengeluaran Nyata -->
            <div class="bg-white dark:bg-slate-800 rounded-2xl p-5 border border-slate-200 dark:border-slate-700 shadow-sm">
              <span class="text-xs font-bold text-slate-400 uppercase tracking-wider block">2. Total Pengeluaran Nyata</span>
              <span class="text-2xl font-black text-blue-600 dark:text-blue-400 mt-2 block">
                {{ formatRupiah(dashboardData.evaluation.cost.total_actual) }}
              </span>
              <p class="text-xs text-slate-500 mt-1">Biaya riil yang benar-benar dikeluarkan</p>
            </div>

            <!-- Selisih Hemat / Lebih -->
            <div 
              class="rounded-xl p-5 border shadow-xs"
              :class="(dashboardData.evaluation.cost.budget_gap ?? 0) >= 0 
                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800' 
                : 'bg-rose-50 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800'"
            >
              <span class="text-xs font-bold uppercase tracking-wider block" :class="(dashboardData.evaluation.cost.budget_gap ?? 0) >= 0 ? 'text-emerald-800 dark:text-emerald-300' : 'text-rose-800 dark:text-rose-300'">
                3. Selisih Anggaran
              </span>
              <span :class="['text-2xl font-black mt-2 block', (dashboardData.evaluation.cost.budget_gap ?? 0) >= 0 ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300']">
                {{ formatRupiah(dashboardData.evaluation.cost.budget_gap) }}
              </span>
              <p class="text-xs font-bold mt-1" :class="(dashboardData.evaluation.cost.budget_gap ?? 0) >= 0 ? 'text-emerald-700' : 'text-rose-700'">
                {{ (dashboardData.evaluation.cost.budget_gap ?? 0) >= 0 ? 'Realisasi Anggaran Sesuai Rencana' : 'Realisasi Biaya Melebihi Anggaran' }}
              </p>
            </div>
          </div>

          <!-- Tabel Rincian Biaya -->
          <div class="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
            <h3 class="text-base font-black text-slate-900 dark:text-slate-100 mb-4 pb-2 border-b border-slate-100 dark:border-slate-700">
              Rincian Pos Biaya Event
            </h3>

            <div class="space-y-3">
              <div class="flex justify-between items-center py-2.5 border-b border-slate-100 dark:border-slate-700/60">
                <div>
                  <span class="font-bold text-slate-800 dark:text-slate-200 block">Biaya Proposal (Pihak Penyelenggara)</span>
                  <span class="text-xs text-slate-400">Biaya sewa stan/booth, kepesertaan, dll. yang bersifat tetap</span>
                </div>
                <span class="font-bold text-slate-900 dark:text-slate-100 text-sm">
                  {{ formatRupiah(dashboardData.evaluation.cost.proposal_cost) }}
                </span>
              </div>

              <div class="flex justify-between items-center py-2.5 border-b border-slate-100 dark:border-slate-700/60">
                <div>
                  <span class="font-bold text-slate-800 dark:text-slate-200 block">Rencana Budget Tim Cabang</span>
                  <span class="text-xs text-slate-400">Rencana biaya akomodasi, konsumsi, dan operasional tim cabang</span>
                </div>
                <span class="font-bold text-slate-900 dark:text-slate-100 text-sm">
                  {{ formatRupiah(dashboardData.evaluation.cost.team_budget) }}
                </span>
              </div>

              <div class="flex justify-between items-center py-2.5 border-b border-slate-100 dark:border-slate-700/60">
                <div>
                  <span class="font-bold text-slate-800 dark:text-slate-200 block">Biaya Aktual Tim Cabang (Realisasi)</span>
                  <span class="text-xs text-slate-400">Biaya riil di lapangan berdasarkan nota dan kuitansi laporan</span>
                </div>
                <span class="font-bold text-blue-600 dark:text-blue-400 text-sm">
                  {{ formatRupiah(dashboardData.evaluation.cost.actual_team_cost) }}
                </span>
              </div>

              <div class="flex justify-between items-center py-3 bg-slate-50 dark:bg-slate-900/50 px-4 rounded-xl mt-2">
                <span class="font-black text-slate-900 dark:text-slate-100">
                  Total Biaya Keseluruhan yang Dikeluarkan
                </span>
                <span class="font-black text-slate-900 dark:text-slate-100 text-base">
                  {{ formatRupiah(dashboardData.evaluation.cost.total_actual) }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- ===================================================================== -->
        <!-- TAB 3: HASIL ACARA, OMZET & SURVEI PENGUNJUNG -->
        <!-- ===================================================================== -->
        <div v-if="activeTab === 'results'" class="space-y-5">
          <!-- Hasil Penjualan / Tujuan Acara -->
          <div class="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
            <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700 mb-4">
              <div>
                <span class="text-xs font-bold text-slate-400 uppercase tracking-wider block">Tujuan Utama</span>
                <h3 class="text-base font-black text-slate-900 dark:text-slate-100">
                  Capaian Target: {{ dashboardData.selected_event.goal_label }}
                </h3>
              </div>
              <span
                v-if="dashboardData.evaluation.goal_result?.passed !== undefined"
                class="px-3 py-1 rounded-xl text-xs font-bold uppercase tracking-wide"
                :class="dashboardData.evaluation.goal_result.passed ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'"
              >
                {{ dashboardData.evaluation.goal_result.passed ? 'Target Tercapai' : 'Target Belum Tercapai' }}
              </span>
            </div>

            <!-- Jika Tujuannya: SALES / PENJUALAN -->
            <div v-if="dashboardData.selected_event.goal === 'sales'" class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
                <span class="text-xs font-bold text-slate-400 block">Omzet Penjualan (H+90)</span>
                <span class="text-xl font-black text-slate-900 dark:text-slate-100 mt-1 block">
                  {{ formatRupiah(dashboardData.evaluation.goal_result?.revenue) }}
                </span>
                <span class="text-xs text-slate-500 mt-0.5 block">Disertai bukti faktur sah</span>
              </div>

              <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
                <span class="text-xs font-bold text-slate-400 block">Rasio Omzet / Biaya Proposal</span>
                <span class="text-xl font-black mt-1 block" :class="(dashboardData.evaluation.goal_result?.ratio ?? 0) >= 10 ? 'text-emerald-600' : 'text-amber-600'">
                  {{ dashboardData.evaluation.goal_result?.ratio !== null && dashboardData.evaluation.goal_result?.ratio !== undefined ? `${dashboardData.evaluation.goal_result.ratio}x Lipat` : 'Menunggu H+90' }}
                </span>
                <span class="text-xs text-slate-500 mt-0.5 block">Standar target Kencana: Minimal 10.0x</span>
              </div>

              <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
                <span class="text-xs font-bold text-slate-400 block">Jumlah Kontak Calon Pembeli (Leads)</span>
                <span class="text-xl font-black text-slate-900 dark:text-slate-100 mt-1 block">
                  {{ dashboardData.selected_event.report?.valid_leads ?? '-' }} Kontak Valid
                </span>
                <span class="text-xs text-slate-500 mt-0.5 block">Data calon pembeli pasca-event</span>
              </div>
            </div>

            <!-- Jika Tujuannya: AWARENESS / BRANDING -->
            <div v-else-if="dashboardData.selected_event.goal === 'awareness'" class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
                <span class="text-xs font-bold text-slate-400 block">Tingkat Ingatan Merek Kencana</span>
                <span class="text-xl font-black mt-1 block" :class="(dashboardData.evaluation.goal_result?.recall_pct ?? 0) >= 50 ? 'text-emerald-600' : 'text-amber-600'">
                  {{ dashboardData.evaluation.goal_result?.recall_pct !== null && dashboardData.evaluation.goal_result?.recall_pct !== undefined ? `${dashboardData.evaluation.goal_result.recall_pct}%` : 'Data Belum Cukup' }}
                </span>
                <span class="text-xs text-slate-500 mt-0.5 block">Target minimal: 50% peserta ingat</span>
              </div>

              <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
                <span class="text-xs font-bold text-slate-400 block">Kenaikan Persepsi Kualitas</span>
                <span class="text-xl font-black mt-1 block" :class="(dashboardData.evaluation.goal_result?.avg_uplift ?? 0) >= 0.5 ? 'text-emerald-600' : 'text-amber-600'">
                  {{ dashboardData.evaluation.goal_result?.avg_uplift !== null && dashboardData.evaluation.goal_result?.avg_uplift !== undefined ? `+${dashboardData.evaluation.goal_result.avg_uplift} Poin` : 'Data Belum Cukup' }}
                </span>
                <span class="text-xs text-slate-500 mt-0.5 block">Target: Minimal naik +0.5 poin</span>
              </div>

              <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
                <span class="text-xs font-bold text-slate-400 block">Responden Menyebut Kencana</span>
                <span class="text-xl font-black text-slate-900 dark:text-slate-100 mt-1 block">
                  {{ dashboardData.evaluation.goal_result?.kencana_count ?? 0 }} Orang
                </span>
                <span class="text-xs text-slate-500 mt-0.5 block">Menyebut spontan tanpa dipandu</span>
              </div>
            </div>

            <!-- Jika Tujuannya: RELATIONSHIP / KEMITRAAN -->
            <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
                <span class="text-xs font-bold text-slate-400 block">Jumlah Mitra/Pelanggan Hadir</span>
                <span class="text-xl font-black mt-1 block" :class="(dashboardData.evaluation.goal_result?.partner_count ?? 0) >= 5 ? 'text-emerald-600' : 'text-amber-600'">
                  {{ dashboardData.evaluation.goal_result?.partner_count ?? 0 }} Orang
                </span>
                <span class="text-xs text-slate-500 mt-0.5 block">Target minimal: 5 partner kunci</span>
              </div>

              <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700">
                <span class="text-xs font-bold text-slate-400 block">Rata-rata Skor Hubungan Kemitraan</span>
                <span class="text-xl font-black mt-1 block" :class="(dashboardData.evaluation.goal_result?.avg_relationship_score ?? 0) >= 4.0 ? 'text-emerald-600' : 'text-amber-600'">
                  {{ dashboardData.evaluation.goal_result?.avg_relationship_score !== null && dashboardData.evaluation.goal_result?.avg_relationship_score !== undefined ? `${dashboardData.evaluation.goal_result.avg_relationship_score} / 5.0` : 'Data Belum Cukup' }}
                </span>
                <span class="text-xs text-slate-500 mt-0.5 block">Target minimal: 4.0 dari 5.0</span>
              </div>
            </div>
          </div>

          <!-- Bagian Tautan & QR Code Survei Peserta (Bisa Dilihat & Diunduh Mudah) -->
          <div class="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
            <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div>
                <span class="text-xs font-bold uppercase tracking-wider text-[#E30613] bg-red-50 dark:bg-red-950/40 px-3 py-1 rounded-lg">
                  Tautan & QR Code Survei Peserta
                </span>
                <h4 class="text-base font-black text-slate-900 dark:text-slate-100 mt-2">
                  Kuesioner Digital Pengunjung Event
                </h4>
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
                  Gunakan QR code atau link ini untuk dipasang di meja registrasi, banner, atau dibagikan ke pengunjung agar mereka mengisi survei.
                </p>
                <div class="mt-2 text-xs font-mono font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-900 p-2.5 rounded-xl break-all">
                  {{ dashboardData.selected_event.survey_url || `https://kencanaindonesia.co.id/event/survei/${dashboardData.selected_event.slug || dashboardData.selected_event.survey_token}` }}
                </div>
              </div>

              <!-- Tombol-tombol Tautan & QR -->
              <div class="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  @click="showSurveyPreviewModal = true"
                  class="px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition flex items-center cursor-pointer"
                  title="Lihat daftar responden survei yang sudah masuk"
                >
                  <Eye class="w-4 h-4 mr-2" />
                  <span>Pratinjau Hasil Survei</span>
                </button>

                <button
                  @click="copySurveyUrl(dashboardData.selected_event.survey_url || `https://kencanaindonesia.co.id/event/survei/${dashboardData.selected_event.slug || dashboardData.selected_event.survey_token}`)"
                  class="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-200 transition flex items-center cursor-pointer"
                >
                  <Check v-if="copiedLink" class="w-4 h-4 mr-2 text-emerald-600" />
                  <Copy v-else class="w-4 h-4 mr-2 text-slate-500" />
                  <span>{{ copiedLink ? 'Tautan Tersalin!' : 'Salin Tautan' }}</span>
                </button>

                <a
                  :href="dashboardData.selected_event.survey_url || `https://kencanaindonesia.co.id/event/survei/${dashboardData.selected_event.slug || dashboardData.selected_event.survey_token}`"
                  target="_blank"
                  class="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-200 transition flex items-center"
                >
                  <ExternalLink class="w-4 h-4 mr-2 text-slate-500" />
                  <span>Buka Form Survei</span>
                </a>

                <button
                  @click="showQrModal(dashboardData.selected_event.survey_url || `https://kencanaindonesia.co.id/event/survei/${dashboardData.selected_event.slug || dashboardData.selected_event.survey_token}`)"
                  class="px-4 py-2.5 rounded-xl text-xs font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 hover:bg-indigo-100 transition flex items-center cursor-pointer"
                >
                  <QrCode class="w-4 h-4 mr-2 text-indigo-600" />
                  <span>Lihat Gambar QR</span>
                </button>

                <button
                  @click="downloadQrCode(dashboardData.selected_event.survey_url || `https://kencanaindonesia.co.id/event/survei/${dashboardData.selected_event.slug || dashboardData.selected_event.survey_token}`, dashboardData.selected_event.code)"
                  class="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#E30613] hover:bg-red-700 text-white shadow-xs transition flex items-center cursor-pointer"
                >
                  <Download class="w-4 h-4 mr-2" />
                  <span>Unduh Gambar QR</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- ===================================================================== -->
        <!-- TAB 4: KEPUTUSAN DIREKSI & VERIFIKASI MARKETING -->
        <!-- ===================================================================== -->
        <div v-if="activeTab === 'decision'" class="space-y-6">
          
          <!-- Formulir Keputusan Resmi Direksi -->
          <div class="bg-white dark:bg-slate-800 rounded-2xl p-6 border-2 border-slate-200 dark:border-slate-700 shadow-sm">
            <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700 mb-4">
              <div>
                <span class="text-xs font-bold uppercase tracking-wider text-slate-400">Keputusan Manajemen Puncak</span>
                <h3 class="text-base font-black text-slate-900 dark:text-slate-100">
                  Persetujuan & Catatan Keputusan Direksi
                </h3>
                <p class="text-xs text-slate-500 mt-0.5">
                  Keputusan resmi oleh pimpinan berwenang untuk menentukan keikutsertaan event cabang berikutnya.
                </p>
              </div>
              <span
                v-if="!canDecide"
                class="px-3 py-1.5 rounded-xl text-xs bg-slate-100 dark:bg-slate-700 text-slate-500 font-bold"
              >
                Mode Hanya Lihat (Hak Akses Direksi)
              </span>
            </div>

            <form @submit.prevent="handleSaveDecision" class="space-y-5">
              <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                    Keputusan Akhir Direksi
                  </label>
                  <select
                    v-model="directorDecision"
                    :disabled="!canDecide || savingDecision"
                    class="w-full px-4 py-3 text-sm font-semibold bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#E30613] disabled:opacity-60 cursor-pointer"
                  >
                    <option value="">Belum Ada Keputusan</option>
                    <option value="Disetujui untuk Diikuti Kembali">Disetujui untuk Diikuti Kembali</option>
                    <option value="Tidak Disetujui / Ditolak">Tidak Disetujui / Ditolak</option>
                    <option value="Dalam Pertimbangan / Evaluasi Lanjutan">Dalam Pertimbangan / Evaluasi Lanjutan</option>
                  </select>
                </div>

                <div class="md:col-span-2">
                  <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                    Catatan & Arahan Khusus Direksi
                  </label>
                  <input
                    v-model="directorNote"
                    type="text"
                    placeholder="Contoh: 'Tahun depan perluas stan dan tambah brosur genteng metal...'"
                    :disabled="!canDecide || savingDecision"
                    class="w-full px-4 py-3 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#E30613] disabled:opacity-60"
                  />
                </div>
              </div>

              <div v-if="canDecide" class="flex justify-end pt-2">
                <button
                  type="submit"
                  :disabled="savingDecision || !directorDecision"
                  class="px-6 py-3 rounded-xl text-sm font-bold bg-[#E30613] hover:bg-red-700 text-white shadow-md transition disabled:opacity-50 cursor-pointer"
                >
                  {{ savingDecision ? 'Sedang Menyimpan...' : 'Simpan Keputusan Direksi' }}
                </button>
              </div>
            </form>
          </div>

          <!-- Formulir Verifikasi Tim Marketing -->
          <div v-if="canVerify" class="bg-white dark:bg-slate-800 rounded-2xl p-6 border-2 border-slate-200 dark:border-slate-700 shadow-sm">
            <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-700 mb-4">
              <div>
                <span class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Verifikasi Dokumen</span>
                <h3 class="text-base font-black text-slate-900 dark:text-slate-100">
                  Pemeriksaan Berkas & Verifikasi Data Marketing
                </h3>
                <p class="text-xs text-slate-500 mt-0.5">
                  Validasi laporan kehadiran, bukti kuitansi tim cabang, dan nota penjualan.
                </p>
              </div>
              <span class="px-3 py-1.5 rounded-xl text-xs bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold">
                Akses Marketing / Admin
              </span>
            </div>

            <form @submit.prevent="handleSaveVerification" class="space-y-5">
              <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                    Status Verifikasi
                  </label>
                  <select
                    v-model="verificationStatus"
                    :disabled="savingVerification"
                    class="w-full px-4 py-3 text-sm font-semibold bg-slate-50 dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#E30613] cursor-pointer"
                  >
                    <option value="belum_diperiksa">Belum Diperiksa</option>
                    <option value="perlu_koreksi">Perlu Koreksi dari Cabang</option>
                    <option value="terverifikasi">Sudah Lengkap & Terverifikasi</option>
                  </select>
                </div>

                <div class="md:col-span-2">
                  <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                    Catatan Verifikasi untuk Cabang
                  </label>
                  <input
                    v-model="verificationNote"
                    type="text"
                    placeholder="Contoh: 'Bukti faktur penjualan sudah sesuai, laporan disetujui...'"
                    :disabled="savingVerification"
                    class="w-full px-4 py-3 text-sm bg-slate-50 dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-[#E30613]"
                  />
                </div>
              </div>

              <div class="flex justify-end pt-2">
                <button
                  type="submit"
                  :disabled="savingVerification"
                  class="px-6 py-3 rounded-xl text-sm font-bold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 transition disabled:opacity-50 cursor-pointer shadow-sm"
                >
                  {{ savingVerification ? 'Sedang Menyimpan...' : 'Perbarui Status Verifikasi' }}
                </button>
              </div>
            </form>
          </div>
        </div>

      </template>

      <!-- ========================================================================= -->
      <!-- TABEL DAFTAR 10 EVENT TERAKHIR (LEGA, BERSIH, RAMAH MATA) -->
      <!-- ========================================================================= -->
      <div class="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700 shadow-sm">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h3 class="text-lg font-black text-slate-900 dark:text-slate-100">
              Daftar 10 Event Terbaru
            </h3>
            <p class="text-xs text-slate-500">Klik tombol "Tinjau Event" pada baris yang diinginkan untuk melihat evaluasi</p>
          </div>
          <button
            @click="router.push('/events')"
            class="text-xs font-bold text-[#E30613] hover:underline flex items-center"
          >
            <span>Buka Seluruh Master Data Event</span>
            <ChevronRight class="w-4 h-4 ml-1" />
          </button>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead class="bg-slate-100 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400 uppercase tracking-wider text-xs font-bold">
              <tr>
                <th class="py-3 px-4">Kode Event</th>
                <th class="py-3 px-4">Nama Acara</th>
                <th class="py-3 px-4">Tanggal</th>
                <th class="py-3 px-4">Cabang</th>
                <th class="py-3 px-4">Tujuan</th>
                <th class="py-3 px-4">Status Verifikasi</th>
                <th class="py-3 px-4">Kelayakan</th>
                <th class="py-3 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              <tr
                v-for="evt in dashboardData.recent_events"
                :key="evt.id"
                class="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition cursor-pointer"
                :class="selectedEventId === evt.id ? 'bg-red-50/70 dark:bg-red-950/30' : ''"
                @click="selectEvent(evt.id)"
              >
                <td class="py-3.5 px-4 font-bold text-slate-900 dark:text-slate-100">{{ evt.code }}</td>
                <td class="py-3.5 px-4 font-bold text-slate-800 dark:text-slate-200">{{ evt.name }}</td>
                <td class="py-3.5 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">{{ evt.event_date_formatted }}</td>
                <td class="py-3.5 px-4 text-slate-600 dark:text-slate-400">{{ evt.branch_name }}</td>
                <td class="py-3.5 px-4">
                  <span class="px-2.5 py-1 rounded-md text-[11px] font-bold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                    {{ evt.goal_label }}
                  </span>
                </td>
                <td class="py-3.5 px-4">
                  <span
                    class="px-2.5 py-1 rounded-md text-[11px] font-bold"
                    :class="{
                      'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300': evt.verification_status === 'terverifikasi',
                      'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300': evt.verification_status === 'belum_diperiksa',
                      'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300': evt.verification_status === 'perlu_koreksi',
                    }"
                  >
                    {{ evt.verification_status_label }}
                  </span>
                </td>
                <td class="py-3.5 px-4">
                  <span
                    class="px-2.5 py-1 rounded-md text-[11px] font-bold"
                    :class="{
                      'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300': evt.recommendation === 'layak_diikuti_lagi',
                      'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300': evt.recommendation === 'perlu_evaluasi',
                      'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300': evt.recommendation === 'tidak_layak',
                      'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300': evt.recommendation === 'belum_final',
                    }"
                  >
                    {{ evt.recommendation_label }}
                  </span>
                </td>
                <td class="py-3.5 px-4 text-center">
                  <button
                    @click.stop="selectEvent(evt.id)"
                    class="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#E30613] text-white hover:bg-red-700 transition shadow-xs cursor-pointer"
                  >
                    Tinjau Event
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <!-- ========================================================================= -->
    <!-- MODAL PENGAJUAN EVENT BARU -->
    <!-- ========================================================================= -->
    <EventCreateModal
      v-if="showCreateModal"
      :is-open="showCreateModal"
      @close="showCreateModal = false"
      @created="fetchDashboard"
    />

    <!-- ========================================================================= -->
    <!-- MODAL PREVIEW QR CODE SURVEI (LEGA & MUDAH DISIMPAN) -->
    <!-- ========================================================================= -->
    <div
      v-if="showQrPreviewModal && dashboardData?.selected_event"
      class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
    >
      <div class="bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 rounded-3xl w-full max-w-sm shadow-2xl p-6 text-center space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div class="text-left">
            <span class="text-xs font-bold uppercase tracking-wider text-[#E30613]">QR Code Survei Peserta</span>
            <h3 class="text-base font-black text-slate-900 dark:text-slate-100 truncate max-w-[220px]">
              {{ dashboardData.selected_event.name }}
            </h3>
          </div>
          <button
            @click="showQrPreviewModal = false"
            class="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
          >
            <X class="w-6 h-6" />
          </button>
        </div>

        <div class="bg-white p-4 rounded-2xl shadow-sm border-2 border-slate-200 inline-block">
          <canvas ref="qrModalCanvas" class="w-56 h-56 block mx-auto"></canvas>
        </div>

        <div class="space-y-1">
          <p class="font-mono text-sm font-bold text-slate-800 dark:text-slate-200">
            {{ dashboardData.selected_event.code }}
          </p>
          <p class="text-xs font-mono text-slate-500 break-all px-2">
            {{ dashboardData.selected_event.survey_url || `https://kencanaindonesia.co.id/event/survei/${dashboardData.selected_event.slug || dashboardData.selected_event.survey_token}` }}
          </p>
        </div>

        <div class="pt-3 flex items-center justify-center space-x-3">
          <button
            @click="downloadQrCode(dashboardData.selected_event.survey_url || `https://kencanaindonesia.co.id/event/survei/${dashboardData.selected_event.slug || dashboardData.selected_event.survey_token}`, dashboardData.selected_event.code)"
            class="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#E30613] hover:bg-red-700 text-white flex items-center space-x-2 shadow-sm transition cursor-pointer"
          >
            <Download class="w-4 h-4" />
            <span>Unduh Gambar QR</span>
          </button>
          <button
            @click="showQrPreviewModal = false"
            class="px-4 py-2.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 transition cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Pratinjau Respon Survei (Preview Siapa yang Mengisi) -->
    <EventSurveyPreviewModal
      v-if="showSurveyPreviewModal && dashboardData?.selected_event"
      :is-open="showSurveyPreviewModal"
      :event-id="dashboardData.selected_event.id"
      :event-code="dashboardData.selected_event.code"
      :event-name="dashboardData.selected_event.name"
      @close="showSurveyPreviewModal = false"
    />

  </div>
</template>
