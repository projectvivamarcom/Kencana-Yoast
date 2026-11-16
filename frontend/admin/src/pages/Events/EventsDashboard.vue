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
  X
} from 'lucide-vue-next'
import QRCode from 'qrcode'
import { useAuthStore } from '../../stores/authStore'
import { eventService, type DashboardData, type EventDetail, type EventEvaluation } from '../../services/eventService'
import EventCreateModal from './components/EventCreateModal.vue'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(true)
const dashboardData = ref<DashboardData | null>(null)
const selectedPortfolio = ref<string>('all')
const selectedEventId = ref<number | null>(null)
const searchEvent = ref('')
const isEventDropdownOpen = ref(false)

// Modals & Forms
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

const formatRupiah = (val: number | null | undefined) => {
  if (val === null || val === undefined) return 'Belum dilaporkan'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val)
}

const formatRupiahShort = (val: number | null | undefined) => {
  if (val === null || val === undefined || isNaN(val)) return '-'
  const num = Number(val)
  if (num >= 1_000_000_000) return 'Rp ' + (num / 1_000_000_000).toFixed(1) + 'M'
  if (num >= 1_000_000) return 'Rp ' + (num / 1_000_000).toFixed(0) + 'jt'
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
    await fetchDashboard()
  } catch (err: any) {
    alert(err?.response?.data?.message || 'Gagal menyimpan status verifikasi.')
  } finally {
    savingVerification.value = false
  }
}

onMounted(() => {
  fetchDashboard()
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header Page -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <div class="flex items-center space-x-2">
          <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide uppercase bg-red-100 dark:bg-red-900/40 text-[#E30613] dark:text-red-400">
            Event Marketing Kencana
          </span>
          <span class="text-xs text-slate-400 dark:text-slate-500">•</span>
          <span class="text-xs text-slate-500 dark:text-slate-400">Standar Evaluasi Resmi Kencana</span>
        </div>
        <h1 class="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mt-1">
          Dashboard Evaluasi Event Kencana
        </h1>
        <p class="text-xs text-slate-500 dark:text-slate-400">
          Penilaian terstandarisasi untuk PIC Cabang, Marketing, dan Direksi berdasarkan tujuan, audiens, dan realisasi biaya.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          v-if="selectedEventId"
          @click="router.push(`/events/print/${selectedEventId}`)"
          class="inline-flex items-center px-3 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/60 shadow-sm transition"
        >
          <Printer class="w-4 h-4 mr-1.5 text-slate-500" />
          Cetak A4 Sheet 04
        </button>

        <button
          v-if="selectedEventId"
          @click="handleExportSurveyExcel(dashboardData?.selected_event?.id, dashboardData?.selected_event?.code)"
          :disabled="isExportingSurvey"
          class="inline-flex items-center px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 hover:bg-emerald-100 shadow-sm transition disabled:opacity-50"
          title="Unduh seluruh data respon survei ke Microsoft Excel (.xlsx)"
        >
          <RefreshCw v-if="isExportingSurvey" class="w-4 h-4 mr-1.5 animate-spin" />
          <FileSpreadsheet v-else class="w-4 h-4 mr-1.5 text-emerald-600" />
          {{ isExportingSurvey ? 'Mengunduh...' : 'Ekspor Excel Survei' }}
        </button>

        <button
          v-if="canCreate"
          @click="showCreateModal = true"
          class="inline-flex items-center px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#E30613] hover:bg-red-700 text-white shadow-sm transition"
        >
          <Plus class="w-4 h-4 mr-1.5" />
          Pengajuan Event Baru
        </button>
      </div>
    </div>

    <!-- Portfolio Switcher Filter -->
    <div class="flex items-center space-x-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl w-fit">
      <button
        @click="setPortfolio('all')"
        class="px-3 py-1.5 rounded-lg text-xs font-medium transition"
        :class="selectedPortfolio === 'all' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm font-semibold' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'"
      >
        Semua Portofolio
      </button>
      <button
        @click="setPortfolio('operational')"
        class="px-3 py-1.5 rounded-lg text-xs font-medium transition"
        :class="selectedPortfolio === 'operational' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm font-semibold' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'"
      >
        Operasional Resmi
      </button>
      <button
        @click="setPortfolio('demo')"
        class="px-3 py-1.5 rounded-lg text-xs font-medium transition"
        :class="selectedPortfolio === 'demo' ? 'bg-amber-500 text-white shadow-sm font-semibold' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'"
      >
        Simulasi DEMO-*
      </button>
      <button
        @click="setPortfolio('uat')"
        class="px-3 py-1.5 rounded-lg text-xs font-medium transition"
        :class="selectedPortfolio === 'uat' ? 'bg-purple-600 text-white shadow-sm font-semibold' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'"
      >
        Uji Sistem UAT-*
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="p-12 text-center text-slate-400 dark:text-slate-500">
      <RefreshCw class="w-8 h-8 animate-spin mx-auto mb-2 text-[#E30613]" />
      <p class="text-sm">Memuat analitik evaluasi event...</p>
    </div>

    <template v-else-if="dashboardData">
      <!-- 4 KPI Cards (Sheet 04 Row 4-7) -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Card 1: Event Terverifikasi -->
        <div class="bg-white dark:bg-slate-800/90 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">Event Terverifikasi</span>
            <div class="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 class="w-4 h-4" />
            </div>
          </div>
          <div class="mt-3 flex items-baseline space-x-2">
            <span class="text-3xl font-bold text-slate-900 dark:text-slate-100">
              {{ dashboardData.kpi.verified_events }}
            </span>
            <span class="text-xs text-slate-400">dari {{ dashboardData.kpi.total_events }} event</span>
          </div>
          <p class="text-[11px] text-slate-400 mt-1">Data yang telah diperiksa Marketing</p>
        </div>

        <!-- Card 2: Menunggu Verifikasi -->
        <div class="bg-white dark:bg-slate-800/90 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">Menunggu Verifikasi</span>
            <div class="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Clock class="w-4 h-4" />
            </div>
          </div>
          <div class="mt-3 flex items-baseline space-x-2">
            <span class="text-3xl font-bold text-slate-900 dark:text-slate-100">
              {{ dashboardData.kpi.pending_verification }}
            </span>
            <span v-if="dashboardData.kpi.correction_needed > 0" class="text-xs text-rose-500 font-medium">
              ({{ dashboardData.kpi.correction_needed }} perlu koreksi)
            </span>
          </div>
          <p class="text-[11px] text-slate-400 mt-1">Laporan masuk belum divalidasi</p>
        </div>

        <!-- Card 3: Biaya Terverifikasi -->
        <div class="bg-white dark:bg-slate-800/90 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">Biaya Terverifikasi</span>
            <div class="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <DollarSign class="w-4 h-4" />
            </div>
          </div>
          <div class="mt-3">
            <span class="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {{ formatRupiahShort(dashboardData.kpi.verified_actual_cost) }}
            </span>
          </div>
          <p class="text-[11px] text-slate-400 mt-1">
            Total rencana: {{ formatRupiahShort(dashboardData.kpi.total_budget) }}
          </p>
        </div>

        <!-- Card 4: Omzet H+90 Terverifikasi -->
        <div class="bg-white dark:bg-slate-800/90 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm relative overflow-hidden">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-slate-500 dark:text-slate-400">Omzet H+90 Terverifikasi</span>
            <div class="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <TrendingUp class="w-4 h-4" />
            </div>
          </div>
          <div class="mt-3">
            <span class="text-2xl font-bold text-slate-900 dark:text-slate-100">
              {{ formatRupiahShort(dashboardData.kpi.verified_revenue) }}
            </span>
          </div>
          <p class="text-[11px] text-slate-400 mt-1">Khusus event Sales dengan bukti invoice</p>
        </div>
      </div>

      <!-- Selector Kode Event (Sheet 04 Sel C9) -->
      <div class="bg-white dark:bg-slate-800/90 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex items-center space-x-3">
            <div class="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/40 text-[#E30613] flex items-center justify-center font-black text-sm">
              C9
            </div>
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-slate-400">Pilih Kode Event (Sheet 04 Sel C9)</p>
              <h2 class="text-base font-bold text-slate-900 dark:text-slate-100">
                {{ dashboardData.selected_event ? `${dashboardData.selected_event.code} — ${dashboardData.selected_event.name}` : 'Pilih event untuk dievaluasi' }}
              </h2>
            </div>
          </div>

          <!-- Dropdown Control -->
          <div class="relative w-full md:w-80">
            <button
              @click="isEventDropdownOpen = !isEventDropdownOpen"
              class="w-full flex items-center justify-between px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-300 transition"
            >
              <span class="truncate">
                {{ dashboardData.selected_event ? `${dashboardData.selected_event.code} (${dashboardData.selected_event.name})` : 'Pilih Kode Event...' }}
              </span>
              <ChevronDown class="w-4 h-4 text-slate-400 shrink-0 ml-2" />
            </button>

            <!-- Dropdown Menu -->
            <div
              v-if="isEventDropdownOpen"
              class="absolute right-0 mt-1 w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-50 p-2 max-h-80 overflow-y-auto"
            >
              <div class="relative mb-2">
                <Search class="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                <input
                  v-model="searchEvent"
                  type="text"
                  placeholder="Cari kode atau nama event..."
                  class="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-[#E30613]"
                />
              </div>

              <div class="space-y-1">
                <button
                  v-for="opt in filteredOptions"
                  :key="opt.id"
                  @click="selectEvent(opt.id)"
                  class="w-full text-left px-3 py-2 rounded-lg text-xs hover:bg-slate-100 dark:hover:bg-slate-800 transition flex items-center justify-between"
                  :class="selectedEventId === opt.id ? 'bg-red-50 dark:bg-red-950/40 text-[#E30613] font-semibold' : 'text-slate-700 dark:text-slate-300'"
                >
                  <div class="truncate">
                    <span class="font-bold">{{ opt.code }}</span>
                    <span class="text-slate-400 dark:text-slate-500 mx-1.5">•</span>
                    <span>{{ opt.name }}</span>
                  </div>
                  <span
                    class="ml-2 text-[10px] px-1.5 py-0.5 rounded shrink-0 font-medium"
                    :class="opt.is_verified ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'"
                  >
                    {{ opt.goal_label }}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Detail Evaluasi Event Terpilih -->
      <template v-if="dashboardData.selected_event && dashboardData.evaluation">
        <!-- Status Data Alert Banner -->
        <div
          class="rounded-2xl p-4 border flex flex-col md:flex-row md:items-center justify-between gap-3"
          :class="{
            'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200': dashboardData.evaluation.data_status === 'terverifikasi',
            'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200': dashboardData.evaluation.data_status !== 'terverifikasi',
          }"
        >
          <div class="flex items-start space-x-3">
            <ShieldCheck v-if="dashboardData.evaluation.data_status === 'terverifikasi'" class="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <AlertTriangle v-else class="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <div class="flex items-center space-x-2">
                <span class="font-bold text-sm">Status Data: {{ dashboardData.evaluation.data_status_label }}</span>
                <span class="text-xs px-2 py-0.5 rounded-full font-medium bg-white/70 dark:bg-slate-900/60">
                  {{ dashboardData.evaluation.portfolio_label }}
                </span>
              </div>
              <ul v-if="dashboardData.evaluation.flags.follow_ups?.length" class="mt-1 space-y-0.5 text-xs opacity-90">
                <li v-for="(item, idx) in dashboardData.evaluation.flags.follow_ups" :key="idx" class="flex items-center space-x-1.5">
                  <span>•</span>
                  <span>{{ item }}</span>
                </li>
              </ul>
              <p v-else class="text-xs mt-0.5 opacity-90">
                Seluruh data telah lengkap dan diverifikasi oleh tim Marketing.
              </p>
            </div>
          </div>

          <div class="text-xs font-medium self-end md:self-center shrink-0">
            <span class="px-2.5 py-1 rounded-lg bg-white/80 dark:bg-slate-900/80 shadow-xs">
              Verifikasi Marketing: <strong>{{ dashboardData.selected_event.verification_status_label }}</strong>
            </span>
          </div>
        </div>

        <!-- Card Custom URL & QR Survei Peserta Event -->
        <div class="bg-white dark:bg-slate-800/90 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="space-y-1 min-w-0">
            <div class="flex items-center space-x-2">
              <span class="text-[10px] font-bold uppercase tracking-wider text-[#E30613] bg-red-50 dark:bg-red-950/40 px-2 py-0.5 rounded">
                Custom URL Survei
              </span>
              <span class="font-mono font-bold text-xs text-slate-800 dark:text-slate-200">
                {{ dashboardData.selected_event.code }}
              </span>
            </div>
            <div class="flex items-center space-x-2 pt-0.5">
              <span class="text-xs font-mono text-slate-600 dark:text-slate-300 truncate max-w-lg">
                {{ dashboardData.selected_event.survey_url || `https://kencanaindonesia.co.id/event/survei/${dashboardData.selected_event.slug || dashboardData.selected_event.survey_token}` }}
              </span>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button
              @click="copySurveyUrl(dashboardData.selected_event.survey_url || `https://kencanaindonesia.co.id/event/survei/${dashboardData.selected_event.slug || dashboardData.selected_event.survey_token}`)"
              class="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-700/80 hover:bg-slate-200 text-slate-700 dark:text-slate-200 transition"
            >
              <Check v-if="copiedLink" class="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
              <Copy v-else class="w-3.5 h-3.5 mr-1.5 text-slate-500" />
              <span>{{ copiedLink ? 'Tersalin!' : 'Copy Link' }}</span>
            </button>

            <a
              :href="dashboardData.selected_event.survey_url || `https://kencanaindonesia.co.id/event/survei/${dashboardData.selected_event.slug || dashboardData.selected_event.survey_token}`"
              target="_blank"
              class="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-700/80 hover:bg-slate-200 text-slate-700 dark:text-slate-200 transition"
              title="Buka Survei di Tab Baru"
            >
              <ExternalLink class="w-3.5 h-3.5 mr-1.5 text-slate-500" />
              <span>Buka Link</span>
            </a>

            <button
              @click="showQrModal(dashboardData.selected_event.survey_url || `https://kencanaindonesia.co.id/event/survei/${dashboardData.selected_event.slug || dashboardData.selected_event.survey_token}`)"
              class="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 hover:bg-indigo-100 transition"
            >
              <QrCode class="w-3.5 h-3.5 mr-1.5" />
              <span>Preview QR</span>
            </button>

            <button
              @click="downloadQrCode(dashboardData.selected_event.survey_url || `https://kencanaindonesia.co.id/event/survei/${dashboardData.selected_event.slug || dashboardData.selected_event.survey_token}`, dashboardData.selected_event.code)"
              class="inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#E30613] hover:bg-red-700 text-white shadow-xs transition"
            >
              <Download class="w-3.5 h-3.5 mr-1.5" />
              <span>Download QR</span>
            </button>
          </div>
        </div>

        <!-- 2 Column Evaluation Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Kolom 1: Evaluasi Biaya (Sheet 04 Baris 15-20) -->
          <div class="bg-white dark:bg-slate-800/90 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div class="flex items-center space-x-2">
                <DollarSign class="w-4 h-4 text-[#E30613]" />
                <h3 class="font-bold text-sm text-slate-900 dark:text-slate-100">Evaluasi Biaya Event</h3>
              </div>
              <span
                class="px-2 py-0.5 rounded text-[11px] font-semibold"
                :class="dashboardData.evaluation.cost.status === 'hemat_atau_sesuai' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'"
              >
                {{ dashboardData.evaluation.cost.status_label }}
              </span>
            </div>

            <div class="space-y-3 text-xs">
              <div class="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                <span class="text-slate-500">Biaya Proposal (Fixed)</span>
                <span class="font-semibold text-slate-800 dark:text-slate-200">
                  {{ formatRupiah(dashboardData.evaluation.cost.proposal_cost) }}
                </span>
              </div>
              <div class="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                <span class="text-slate-500">Budget Tim Cabang (Rencana)</span>
                <span class="font-semibold text-slate-800 dark:text-slate-200">
                  {{ formatRupiah(dashboardData.evaluation.cost.team_budget) }}
                </span>
              </div>
              <div class="flex justify-between py-1.5 bg-slate-50 dark:bg-slate-900/40 px-2 rounded-lg font-bold">
                <span class="text-slate-700 dark:text-slate-300">Total Budget Rencana</span>
                <span class="text-slate-900 dark:text-slate-100">
                  {{ formatRupiah(dashboardData.evaluation.cost.total_budget) }}
                </span>
              </div>
              <div class="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                <span class="text-slate-500">Biaya Aktual Tim Cabang</span>
                <span class="font-semibold text-slate-800 dark:text-slate-200">
                  {{ formatRupiah(dashboardData.evaluation.cost.actual_team_cost) }}
                </span>
              </div>
              <div class="flex justify-between py-1.5 bg-slate-50 dark:bg-slate-900/40 px-2 rounded-lg font-bold">
                <span class="text-slate-700 dark:text-slate-300">Total Biaya Aktual</span>
                <span class="text-slate-900 dark:text-slate-100">
                  {{ formatRupiah(dashboardData.evaluation.cost.total_actual) }}
                </span>
              </div>
              <div class="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                <span class="text-slate-500">Selisih Anggaran (Hemat / Lebih)</span>
                <span
                  class="font-bold"
                  :class="(dashboardData.evaluation.cost.budget_gap ?? 0) >= 0 ? 'text-emerald-600' : 'text-rose-600'"
                >
                  {{ formatRupiah(dashboardData.evaluation.cost.budget_gap) }}
                </span>
              </div>
              <div class="flex justify-between py-1">
                <span class="text-slate-500">Budget Variance %</span>
                <span
                  class="font-bold"
                  :class="(dashboardData.evaluation.cost.budget_variance ?? 0) <= 0 ? 'text-emerald-600' : 'text-rose-600'"
                >
                  {{ dashboardData.evaluation.cost.budget_variance !== null ? `${(dashboardData.evaluation.cost.budget_variance * 100).toFixed(2)}%` : '-' }}
                </span>
              </div>
            </div>
          </div>

          <!-- Kolom 2: Hasil Tujuan Utama (Sheet 04 Baris 15-22) -->
          <div class="bg-white dark:bg-slate-800/90 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
            <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div class="flex items-center space-x-2">
                <Target class="w-4 h-4 text-[#E30613]" />
                <h3 class="font-bold text-sm text-slate-900 dark:text-slate-100">
                  Hasil Tujuan: {{ dashboardData.selected_event.goal_label }}
                </h3>
              </div>
              <span
                v-if="dashboardData.evaluation.goal_result?.passed !== undefined"
                class="px-2 py-0.5 rounded text-[11px] font-semibold"
                :class="dashboardData.evaluation.goal_result.passed ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'"
              >
                {{ dashboardData.evaluation.goal_result.passed ? 'Target Tercapai' : 'Target Belum Tercapai' }}
              </span>
            </div>

            <!-- Goal: SALES -->
            <div v-if="dashboardData.selected_event.goal === 'sales'" class="space-y-3 text-xs">
              <div class="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                <span class="text-slate-500">Omzet H+90 Terverifikasi</span>
                <span class="font-semibold text-slate-800 dark:text-slate-200">
                  {{ formatRupiah(dashboardData.evaluation.goal_result?.revenue) }}
                </span>
              </div>
              <div class="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                <span class="text-slate-500">Rasio Omzet / Proposal (Target: min 10.0x)</span>
                <span
                  class="font-bold"
                  :class="(dashboardData.evaluation.goal_result?.ratio ?? 0) >= 10 ? 'text-emerald-600' : 'text-amber-600'"
                >
                  {{ dashboardData.evaluation.goal_result?.ratio !== null && dashboardData.evaluation.goal_result?.ratio !== undefined ? `${dashboardData.evaluation.goal_result.ratio}x` : 'Menunggu H+90' }}
                </span>
              </div>
              <div class="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                <span class="text-slate-500">Lead Valid Pasca-Event</span>
                <span class="font-semibold text-slate-800 dark:text-slate-200">
                  {{ dashboardData.selected_event.report?.valid_leads ?? '-' }} lead
                </span>
              </div>
              <div class="flex justify-between py-1">
                <span class="text-slate-500">Status Penilaian Sales</span>
                <span class="font-semibold text-slate-800 dark:text-slate-200">
                  {{ dashboardData.evaluation.goal_result?.status_label || '-' }}
                </span>
              </div>
            </div>

            <!-- Goal: AWARENESS -->
            <div v-else-if="dashboardData.selected_event.goal === 'awareness'" class="space-y-3 text-xs">
              <div class="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                <span class="text-slate-500">Spontaneous Brand Recall Kencana (Target: ≥ 50%)</span>
                <span
                  class="font-bold"
                  :class="(dashboardData.evaluation.goal_result?.recall_pct ?? 0) >= 50 ? 'text-emerald-600' : 'text-amber-600'"
                >
                  {{ dashboardData.evaluation.goal_result?.recall_pct !== null && dashboardData.evaluation.goal_result?.recall_pct !== undefined ? `${dashboardData.evaluation.goal_result.recall_pct}%` : 'Data Belum Cukup' }}
                </span>
              </div>
              <div class="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                <span class="text-slate-500">Uplift Persepsi Merek (Target: ≥ 0.5 poin)</span>
                <span
                  class="font-bold"
                  :class="(dashboardData.evaluation.goal_result?.avg_uplift ?? 0) >= 0.5 ? 'text-emerald-600' : 'text-amber-600'"
                >
                  {{ dashboardData.evaluation.goal_result?.avg_uplift !== null && dashboardData.evaluation.goal_result?.avg_uplift !== undefined ? `+${dashboardData.evaluation.goal_result.avg_uplift} poin` : 'Data Belum Cukup' }}
                </span>
              </div>
              <div class="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                <span class="text-slate-500">Jumlah Responden Mengingat Kencana</span>
                <span class="font-semibold text-slate-800 dark:text-slate-200">
                  {{ dashboardData.evaluation.goal_result?.kencana_count ?? 0 }} responden
                </span>
              </div>
            </div>

            <!-- Goal: RELATIONSHIP -->
            <div v-else class="space-y-3 text-xs">
              <div class="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                <span class="text-slate-500">Jumlah Pelanggan/Partner Terverifikasi (Target: ≥ 5)</span>
                <span
                  class="font-bold"
                  :class="(dashboardData.evaluation.goal_result?.partner_count ?? 0) >= 5 ? 'text-emerald-600' : 'text-amber-600'"
                >
                  {{ dashboardData.evaluation.goal_result?.partner_count ?? 0 }} orang
                </span>
              </div>
              <div class="flex justify-between py-1 border-b border-slate-100 dark:border-slate-800/60">
                <span class="text-slate-500">Rerata Skor Hubungan Kemitraan (Target: ≥ 4.0 / 5.0)</span>
                <span
                  class="font-bold"
                  :class="(dashboardData.evaluation.goal_result?.avg_relationship_score ?? 0) >= 4.0 ? 'text-emerald-600' : 'text-amber-600'"
                >
                  {{ dashboardData.evaluation.goal_result?.avg_relationship_score !== null && dashboardData.evaluation.goal_result?.avg_relationship_score !== undefined ? `${dashboardData.evaluation.goal_result.avg_relationship_score} / 5.0` : 'Data Belum Cukup' }}
                </span>
              </div>
            </div>

            <!-- Metrik Survei & Relevansi Universal -->
            <div class="pt-2 border-t border-slate-100 dark:border-slate-800/60 space-y-2 text-xs">
              <div class="flex justify-between">
                <span class="text-slate-500">Kuota Survei Peserta Valid</span>
                <span class="font-semibold text-slate-800 dark:text-slate-200">
                  {{ dashboardData.evaluation.survey.collected }} / min. {{ dashboardData.evaluation.survey.min_required ?? '-' }} respons
                  <span
                    class="ml-1 text-[10px] px-1.5 py-0.2 rounded"
                    :class="dashboardData.evaluation.survey.is_sufficient ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'"
                  >
                    {{ dashboardData.evaluation.survey.is_sufficient ? 'Memadai' : 'Kurang' }}
                  </span>
                </span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500">Relevansi Audiens Aktual (Target: ≥ 50%)</span>
                <span class="font-semibold text-slate-800 dark:text-slate-200">
                  {{ dashboardData.evaluation.survey.relevance_pct !== null ? `${dashboardData.evaluation.survey.relevance_pct}%` : 'Data Belum Cukup' }}
                </span>
              </div>

              <!-- Tombol Ekspor Excel Respon Survei -->
              <div class="pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/60">
                <span class="text-slate-500 font-medium">Lembar Survei:</span>
                <button
                  @click="handleExportSurveyExcel(dashboardData?.selected_event?.id, dashboardData?.selected_event?.code)"
                  :disabled="isExportingSurvey || !dashboardData?.selected_event"
                  class="inline-flex items-center px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 hover:bg-emerald-100 transition shadow-xs disabled:opacity-50"
                  title="Unduh seluruh data respon survei ke Microsoft Excel (.xlsx)"
                >
                  <RefreshCw v-if="isExportingSurvey" class="w-3.5 h-3.5 mr-1.5 animate-spin" />
                  <FileSpreadsheet v-else class="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
                  <span>{{ isExportingSurvey ? 'Mengunduh...' : 'Unduh Excel Survei' }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Rekomendasi Otomatis & Kesimpulan Sistem -->
        <div class="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-6 shadow-md">
          <div class="flex items-center space-x-2 text-red-400 text-xs font-bold uppercase tracking-wider">
            <Sparkles class="w-4 h-4" />
            <span>Rekomendasi Otomatis Sistem (Evaluasi Objektif)</span>
          </div>

          <div class="mt-3 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div class="flex items-center space-x-3">
                <span
                  class="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wide"
                  :class="{
                    'bg-emerald-500 text-white': dashboardData.evaluation.recommendation === 'layak_diikuti_lagi',
                    'bg-amber-500 text-white': dashboardData.evaluation.recommendation === 'perlu_evaluasi',
                    'bg-rose-500 text-white': dashboardData.evaluation.recommendation === 'tidak_layak',
                    'bg-slate-700 text-slate-300': dashboardData.evaluation.recommendation === 'belum_final',
                  }"
                >
                  {{ dashboardData.evaluation.recommendation_label }}
                </span>
                <span class="text-sm font-semibold text-slate-200">
                  Pertanyaan utama: Apakah event layak diikuti kembali?
                </span>
              </div>
              <p class="text-xs text-slate-300 mt-2 max-w-3xl leading-relaxed">
                {{ dashboardData.evaluation.recommendation_reason }}
              </p>
            </div>
          </div>
        </div>

        <!-- Panel Form Keputusan Direksi (Khusus Direksi / Super Admin) -->
        <div class="bg-white dark:bg-slate-800/90 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
            <div>
              <h3 class="font-bold text-sm text-slate-900 dark:text-slate-100">
                Keputusan Akhir & Catatan Direksi (Sheet 01 Kolom X & Y)
              </h3>
              <p class="text-xs text-slate-500">
                Keputusan manusia oleh Direksi berwenang, dicatat resmi terpisah dari rekomendasi otomatis sistem.
              </p>
            </div>
            <span
              v-if="!canDecide"
              class="px-2.5 py-1 rounded-lg text-xs bg-slate-100 dark:bg-slate-700 text-slate-500 font-medium"
            >
              Mode Read-Only (Hanya Direksi)
            </span>
          </div>

          <form @submit.prevent="handleSaveDecision" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Keputusan Akhir Direksi
                </label>
                <select
                  v-model="directorDecision"
                  :disabled="!canDecide || savingDecision"
                  class="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-1 focus:ring-[#E30613] disabled:opacity-60"
                >
                  <option value="">Belum Diputuskan</option>
                  <option value="Disetujui untuk Diikuti Kembali">Disetujui untuk Diikuti Kembali</option>
                  <option value="Tidak Disetujui / Ditolak">Tidak Disetujui / Ditolak</option>
                  <option value="Dalam Pertimbangan / Evaluasi Lanjutan">Dalam Pertimbangan / Evaluasi Lanjutan</option>
                </select>
              </div>

              <div class="md:col-span-2">
                <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Catatan Pertimbangan Direksi
                </label>
                <input
                  v-model="directorNote"
                  type="text"
                  placeholder="Tambahkan arahan atau catatan resmi keputusan direksi..."
                  :disabled="!canDecide || savingDecision"
                  class="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-1 focus:ring-[#E30613] disabled:opacity-60"
                />
              </div>
            </div>

            <div v-if="canDecide" class="flex justify-end pt-2">
              <button
                type="submit"
                :disabled="savingDecision || !directorDecision"
                class="px-4 py-2 rounded-xl text-xs font-semibold bg-[#E30613] hover:bg-red-700 text-white shadow-sm transition disabled:opacity-50"
              >
                {{ savingDecision ? 'Menyimpan...' : 'Simpan Keputusan Direksi' }}
              </button>
            </div>
          </form>
        </div>

        <!-- Panel Verifikasi Marketing (Khusus Marketing / Super Admin) -->
        <div v-if="canVerify" class="bg-white dark:bg-slate-800/90 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
            <div>
              <h3 class="font-bold text-sm text-slate-900 dark:text-slate-100">
                Verifikasi Data Event Marketing (Sheet 01 Kolom W)
              </h3>
              <p class="text-xs text-slate-500">
                Periksa bukti pengajuan proposal, presensi laporan, dan bukti faktur omzet sebelum verifikasi.
              </p>
            </div>
            <span class="px-2.5 py-1 rounded-lg text-xs bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-medium">
              Staf Event Marketing / Super Admin
            </span>
          </div>

          <form @submit.prevent="handleSaveVerification" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Status Verifikasi
                </label>
                <select
                  v-model="verificationStatus"
                  :disabled="savingVerification"
                  class="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-1 focus:ring-[#E30613]"
                >
                  <option value="belum_diperiksa">Belum Diperiksa</option>
                  <option value="perlu_koreksi">Perlu Koreksi</option>
                  <option value="terverifikasi">Terverifikasi</option>
                </select>
              </div>

              <div class="md:col-span-2">
                <label class="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Catatan Verifikasi Marketing
                </label>
                <input
                  v-model="verificationNote"
                  type="text"
                  placeholder="Catatan verifikasi data, kelengkapan bukti, atau revisi yang diperlukan..."
                  :disabled="savingVerification"
                  class="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-1 focus:ring-[#E30613]"
                />
              </div>
            </div>

            <div class="flex justify-end pt-2">
              <button
                type="submit"
                :disabled="savingVerification"
                class="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-900 shadow-sm transition disabled:opacity-50"
              >
                {{ savingVerification ? 'Menyimpan...' : 'Perbarui Status Verifikasi' }}
              </button>
            </div>
          </form>
        </div>
      </template>

      <!-- 10 Event Terbaru Monitoring Table -->
      <div class="bg-white dark:bg-slate-800/90 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="font-bold text-sm text-slate-900 dark:text-slate-100">
              Monitoring 10 Event Terbaru
            </h3>
            <p class="text-xs text-slate-500">Ringkasan status verifikasi dan rekomendasi event</p>
          </div>
          <button
            @click="router.push('/events')"
            class="text-xs font-semibold text-[#E30613] hover:underline"
          >
            Lihat Semua Master Event →
          </button>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-slate-50 dark:bg-slate-900/60 text-slate-500 uppercase tracking-wider text-[10px]">
              <tr>
                <th class="p-3">Kode Event</th>
                <th class="p-3">Nama Event</th>
                <th class="p-3">Tanggal</th>
                <th class="p-3">Cabang</th>
                <th class="p-3">Tujuan</th>
                <th class="p-3">Verifikasi</th>
                <th class="p-3">Rekomendasi</th>
                <th class="p-3">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
              <tr
                v-for="evt in dashboardData.recent_events"
                :key="evt.id"
                class="hover:bg-slate-50/80 dark:hover:bg-slate-800/60 transition"
                :class="selectedEventId === evt.id ? 'bg-red-50/50 dark:bg-red-950/20' : ''"
              >
                <td class="p-3 font-bold text-slate-900 dark:text-slate-100">{{ evt.code }}</td>
                <td class="p-3 font-medium text-slate-800 dark:text-slate-200 truncate max-w-xs">{{ evt.name }}</td>
                <td class="p-3 text-slate-500">{{ evt.event_date_formatted }}</td>
                <td class="p-3 text-slate-500">{{ evt.branch_name }}</td>
                <td class="p-3">
                  <span class="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-slate-800">
                    {{ evt.goal_label }}
                  </span>
                </td>
                <td class="p-3">
                  <span
                    class="px-2 py-0.5 rounded text-[10px] font-semibold"
                    :class="{
                      'bg-emerald-100 text-emerald-700': evt.verification_status === 'terverifikasi',
                      'bg-amber-100 text-amber-700': evt.verification_status === 'belum_diperiksa',
                      'bg-rose-100 text-rose-700': evt.verification_status === 'perlu_koreksi',
                    }"
                  >
                    {{ evt.verification_status_label }}
                  </span>
                </td>
                <td class="p-3">
                  <span
                    class="px-2 py-0.5 rounded text-[10px] font-semibold"
                    :class="{
                      'bg-emerald-100 text-emerald-700': evt.recommendation === 'layak_diikuti_lagi',
                      'bg-amber-100 text-amber-700': evt.recommendation === 'perlu_evaluasi',
                      'bg-rose-100 text-rose-700': evt.recommendation === 'tidak_layak',
                      'bg-slate-100 text-slate-600': evt.recommendation === 'belum_final',
                    }"
                  >
                    {{ evt.recommendation_label }}
                  </span>
                </td>
                <td class="p-3">
                  <button
                    @click="selectEvent(evt.id)"
                    class="text-xs font-semibold text-[#E30613] hover:underline"
                  >
                    Evaluasi
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <!-- Create Modal -->
    <EventCreateModal
      v-if="showCreateModal"
      :is-open="showCreateModal"
      @close="showCreateModal = false"
      @created="fetchDashboard"
    />

    <!-- Preview QR Code Modal -->
    <div
      v-if="showQrPreviewModal && dashboardData?.selected_event"
      class="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
    >
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-sm shadow-2xl p-6 text-center space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div class="text-left">
            <span class="text-[10px] font-bold uppercase tracking-wider text-[#E30613]">QR Code Survei</span>
            <h3 class="text-sm font-bold text-slate-900 dark:text-slate-100 truncate max-w-[220px]">
              {{ dashboardData.selected_event.name }}
            </h3>
          </div>
          <button
            @click="showQrPreviewModal = false"
            class="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X class="w-5 h-5" />
          </button>
        </div>

        <div class="bg-white p-3 rounded-2xl shadow-sm border border-slate-200 inline-block">
          <canvas ref="qrModalCanvas" class="w-52 h-52 block mx-auto"></canvas>
        </div>

        <div class="space-y-1">
          <p class="font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
            {{ dashboardData.selected_event.code }}
          </p>
          <p class="text-[11px] font-mono text-slate-500 break-all px-2">
            {{ dashboardData.selected_event.survey_url || `https://kencanaindonesia.co.id/event/survei/${dashboardData.selected_event.slug || dashboardData.selected_event.survey_token}` }}
          </p>
        </div>

        <div class="pt-2 flex items-center justify-center space-x-2">
          <button
            @click="downloadQrCode(dashboardData.selected_event.survey_url || `https://kencanaindonesia.co.id/event/survei/${dashboardData.selected_event.slug || dashboardData.selected_event.survey_token}`, dashboardData.selected_event.code)"
            class="px-4 py-2 rounded-xl text-xs font-semibold bg-[#E30613] hover:bg-red-700 text-white flex items-center space-x-1.5 shadow-sm transition"
          >
            <Download class="w-4 h-4" />
            <span>Download PNG</span>
          </button>
          <button
            @click="showQrPreviewModal = false"
            class="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
