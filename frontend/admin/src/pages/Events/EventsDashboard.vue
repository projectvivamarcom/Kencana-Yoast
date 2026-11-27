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
import CorpPageHeader from '../../components/corporate/CorpPageHeader.vue'
import CorpKpiCard from '../../components/corporate/CorpKpiCard.vue'
import CorpStatusBadge from '../../components/corporate/CorpStatusBadge.vue'
import CorpLoadingState from '../../components/corporate/CorpLoadingState.vue'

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
  <div class="space-y-5 text-sm text-[#263445] dark:text-slate-100">
    <!-- HEADER HALAMAN -->
    <CorpPageHeader
      eyebrow="Sistem Evaluasi Event (H+90)"
      title="Dashboard Evaluasi Event Kencana"
      description="Pantau anggaran, hasil kegiatan, survei QR peserta, dan keputusan kelayakan event cabang."
      :breadcrumbs="[
        { label: 'Event Marketing', to: '/events/dashboard' },
        { label: 'Dashboard Evaluasi' },
      ]"
    >
      <template #actions>
        <button
          v-if="selectedEventId"
          @click="router.push(`/events/print/${selectedEventId}`)"
          class="corp-btn-secondary"
          title="Cetak lembar evaluasi event format A4"
        >
          <Printer class="w-3.5 h-3.5" />
          <span>Cetak A4</span>
        </button>

        <button
          v-if="selectedEventId"
          @click="showSurveyPreviewModal = true"
          class="corp-btn-navy"
          title="Pratinjau responden dan unduh berkas hasil survei"
        >
          <Eye class="w-3.5 h-3.5" />
          <span>Hasil Survei</span>
        </button>

        <button
          v-if="canCreate"
          @click="showCreateModal = true"
          class="corp-btn-primary"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>Pengajuan Event Baru</span>
        </button>

        <button
          @click="fetchDashboard"
          :disabled="loading"
          class="corp-btn-secondary px-2.5"
          title="Segarkan data terbaru"
        >
          <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
        </button>
      </template>

      <template #filters>
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-[11px] font-semibold text-[#64748B] uppercase tracking-wider mr-1">
            Portofolio:
          </span>
          <button
            v-for="p in [
              { key: 'all', label: 'Semua Event' },
              { key: 'operational', label: 'Operasional Resmi' },
              { key: 'demo', label: 'Simulasi (DEMO)' },
              { key: 'uat', label: 'Uji Sistem (UAT)' },
            ]"
            :key="p.key"
            @click="setPortfolio(p.key)"
            class="px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer"
            :class="selectedPortfolio === p.key
              ? 'bg-[#203B5B] text-white border-[#203B5B]'
              : 'bg-white dark:bg-slate-800 text-[#64748B] dark:text-slate-300 border-[#E0E5EB] dark:border-slate-700 hover:bg-[#F3F5F7]'"
          >
            {{ p.label }}
          </button>
        </div>
      </template>
    </CorpPageHeader>

    <!-- BUTUH TINDAKAN -->
    <div v-if="actionableEvents.length > 0" class="corp-surface overflow-hidden">
      <div class="corp-panel-header">
        <div class="flex items-center gap-2">
          <span class="w-2 h-2 rounded-full bg-[#E05A1E]"></span>
          <h2 class="text-sm font-bold text-[#263445] dark:text-white">Butuh Tindakan</h2>
          <span class="text-xs font-semibold text-[#E05A1E]">{{ actionableEvents.length }} event</span>
        </div>
        <router-link to="/events" class="text-xs font-medium text-[#203B5B] hover:text-[#E05A1E]">Lihat semua →</router-link>
      </div>
      <div class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
        <div v-for="event in actionableEvents" :key="event.id" class="flex items-center justify-between gap-3 px-5 py-3">
          <div class="min-w-0">
            <p class="text-xs font-semibold text-[#263445] dark:text-slate-200 truncate">{{ event.name || event.code }}</p>
            <p class="text-[11px] text-[#64748B] mt-0.5">{{ event.lokasi || event.location || '-' }} · {{ event.code }}</p>
          </div>
          <span class="text-[11px] font-semibold px-2 py-0.5 rounded border shrink-0" :class="getActionBadgeClass(event)">
            {{ getActionLabel(event) }}
          </span>
        </div>
      </div>
    </div>

    <!-- LOADING STATE -->
    <CorpLoadingState v-if="loading" message="Memuat data evaluasi event..." />

    <!-- KONTEN DASHBOARD UTAMA -->
    <template v-else-if="dashboardData">
      <!-- 4 KARTU KPI UTAMA -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <CorpKpiCard
          label="Event Terverifikasi"
          :value="dashboardData.kpi.verified_events"
          :unit="`dari ${dashboardData.kpi.total_events} event`"
          context="Laporan kegiatan resmi divalidasi Marketing"
          accent="success"
        />
        <CorpKpiCard
          label="Menunggu Verifikasi"
          :value="dashboardData.kpi.pending_verification"
          :unit="dashboardData.kpi.correction_needed > 0 ? `(${dashboardData.kpi.correction_needed} revisi)` : 'antrean'"
          context="Laporan cabang dalam antrean pemeriksaan"
          accent="warning"
        />
        <CorpKpiCard
          label="Total Realisasi Biaya"
          :value="formatRupiahShort(dashboardData.kpi.verified_actual_cost)"
          :context="`Total rencana anggaran: ${formatRupiahShort(dashboardData.kpi.total_budget)}`"
          accent="navy"
        />
        <CorpKpiCard
          label="Realisasi Omzet (H+90)"
          :value="formatRupiahShort(dashboardData.kpi.verified_revenue)"
          context="Penjualan terverifikasi berdasarkan bukti faktur"
          accent="orange"
        />
      </div>

      <!-- PEMILIHAN EVENT -->
      <div class="corp-surface p-5">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="min-w-0">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] block">
              Event Terpilih untuk Evaluasi
            </span>
            <h2 class="text-base font-bold text-[#263445] dark:text-white mt-0.5 truncate">
              {{ dashboardData.selected_event ? dashboardData.selected_event.name : 'Silakan pilih salah satu event' }}
            </h2>
            <p v-if="dashboardData.selected_event" class="text-xs text-[#64748B] mt-0.5">
              Kode: <strong class="font-mono text-[#203B5B] dark:text-slate-200">{{ dashboardData.selected_event.code }}</strong> &bull; Cabang: {{ dashboardData.selected_event.branch?.name || '-' }}
            </p>
          </div>

          <div class="relative w-full md:w-96">
            <button
              @click="isEventDropdownOpen = !isEventDropdownOpen"
              class="w-full flex items-center justify-between px-3.5 py-2.5 bg-white dark:bg-slate-900 border border-[#E0E5EB] dark:border-slate-700 rounded-md text-xs font-semibold text-[#263445] dark:text-slate-100 hover:border-[#203B5B] transition-colors cursor-pointer"
            >
              <span class="truncate text-left">
                {{ dashboardData.selected_event ? `${dashboardData.selected_event.code} - ${dashboardData.selected_event.name}` : 'Pilih event yang akan ditinjau...' }}
              </span>
              <ChevronDown class="w-4 h-4 text-[#64748B] shrink-0 ml-2" />
            </button>

            <div
              v-if="isEventDropdownOpen"
              class="absolute right-0 mt-1.5 w-full bg-white dark:bg-slate-900 border border-[#E0E5EB] dark:border-slate-700 rounded-lg shadow-lg z-50 p-2.5 max-h-80 overflow-y-auto"
            >
              <div class="relative mb-2">
                <Search class="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-[#64748B]" />
                <input
                  v-model="searchEvent"
                  type="text"
                  placeholder="Ketik kode atau nama event..."
                  class="corp-input pl-8"
                />
              </div>

              <div class="space-y-1">
                <button
                  v-for="opt in filteredOptions"
                  :key="opt.id"
                  @click="selectEvent(opt.id)"
                  class="w-full text-left px-3 py-2 rounded-md text-xs hover:bg-[#F3F5F7] dark:hover:bg-slate-800 transition-colors flex items-center justify-between cursor-pointer"
                  :class="selectedEventId === opt.id ? 'bg-[#F3F5F7] dark:bg-slate-800 text-[#203B5B] font-semibold border border-[#E0E5EB]' : 'text-[#263445] dark:text-slate-300'"
                >
                  <div class="truncate pr-2">
                    <span class="font-mono font-semibold">{{ opt.code }}</span>
                    <span class="text-[#64748B] mx-1">&bull;</span>
                    <span>{{ opt.name }}</span>
                    <div class="text-[11px] text-[#64748B] mt-0.5">{{ opt.event_date_formatted }}</div>
                  </div>
                  <CorpStatusBadge :label="opt.goal_label" :variant="opt.is_verified ? 'success' : 'warning'" />
                </button>

                <p v-if="filteredOptions.length === 0" class="text-center text-xs text-[#64748B] py-4">
                  Tidak ditemukan event yang cocok.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div v-if="quickEventOptions.length > 0" class="mt-3.5 pt-3 border-t border-[#E0E5EB] dark:border-slate-800 flex flex-wrap items-center gap-1.5">
          <span class="text-[11px] font-semibold text-[#64748B] mr-1">Akses Cepat:</span>
          <button
            v-for="q in quickEventOptions"
            :key="q.id"
            @click="selectEvent(q.id)"
            class="px-2.5 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer border"
            :class="selectedEventId === q.id
              ? 'bg-[#203B5B] text-white border-[#203B5B]'
              : 'bg-[#F3F5F7] hover:bg-[#E0E5EB]/60 text-[#263445] border-[#E0E5EB] dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'"
          >
            {{ q.code }} · {{ q.name }}
          </button>
        </div>
      </div>

      <!-- KONTEN DETAIL EVENT TERPILIH -->
      <template v-if="dashboardData.selected_event && dashboardData.evaluation">
        <!-- REKOMENDASI EVALUASI -->
        <div class="corp-surface p-5">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[#E0E5EB] dark:border-slate-800">
            <div>
              <span class="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">Rekomendasi Sistem Evaluasi Event</span>
              <h2 class="text-base font-bold text-[#263445] dark:text-white mt-0.5">
                Kelayakan Event untuk Diikuti Kembali
              </h2>
            </div>
            <CorpStatusBadge
              :label="dashboardData.evaluation.recommendation_label"
              :variant="
                dashboardData.evaluation.recommendation === 'layak_diikuti_lagi'
                  ? 'success'
                  : dashboardData.evaluation.recommendation === 'perlu_evaluasi'
                  ? 'warning'
                  : dashboardData.evaluation.recommendation === 'tidak_layak'
                  ? 'danger'
                  : 'neutral'
              "
            />
          </div>

          <p class="text-xs text-[#263445] dark:text-slate-300 mt-3.5 leading-relaxed">
            <strong>Ringkasan Sistem:</strong> {{ dashboardData.evaluation.recommendation_reason }}
          </p>

          <div class="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
            <div class="bg-[#F3F5F7] dark:bg-slate-800/60 p-3.5 rounded-md border border-[#E0E5EB] dark:border-slate-700">
              <span class="text-[11px] font-semibold text-[#64748B] block">Status Anggaran</span>
              <span class="text-xs font-bold mt-1 block" :class="dashboardData.evaluation.cost.status === 'hemat_atau_sesuai' ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-600'">
                {{ dashboardData.evaluation.cost.status_label }}
              </span>
              <span class="text-[11px] text-[#64748B] block mt-0.5 tabular-nums">
                Realisasi: {{ formatRupiahShort(dashboardData.evaluation.cost.total_actual) }}
              </span>
            </div>

            <div class="bg-[#F3F5F7] dark:bg-slate-800/60 p-3.5 rounded-md border border-[#E0E5EB] dark:border-slate-700">
              <span class="text-[11px] font-semibold text-[#64748B] block">Respon Survei Pengunjung</span>
              <span class="text-xs font-bold mt-1 block" :class="dashboardData.evaluation.survey.is_sufficient ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700'">
                {{ dashboardData.evaluation.survey.collected }} Responden ({{ dashboardData.evaluation.survey.is_sufficient ? 'Memadai' : 'Kurang' }})
              </span>
              <span class="text-[11px] text-[#64748B] block mt-0.5 tabular-nums">
                Relevansi audiens: {{ dashboardData.evaluation.survey.relevance_pct ?? '-' }}%
              </span>
            </div>

            <div class="bg-[#F3F5F7] dark:bg-slate-800/60 p-3.5 rounded-md border border-[#E0E5EB] dark:border-slate-700">
              <span class="text-[11px] font-semibold text-[#64748B] block">Target {{ dashboardData.selected_event.goal_label }}</span>
              <span class="text-xs font-bold mt-1 block" :class="dashboardData.evaluation.goal_result?.passed ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700'">
                {{ dashboardData.evaluation.goal_result?.passed ? 'Target Tercapai' : 'Belum Memenuhi Target' }}
              </span>
              <span class="text-[11px] text-[#64748B] block mt-0.5 truncate tabular-nums">
                {{ dashboardData.selected_event.goal === 'sales' ? `Omzet: ${formatRupiahShort(dashboardData.evaluation.goal_result?.revenue)}` : 'Evaluasi survei & audiens' }}
              </span>
            </div>
          </div>
        </div>

        <!-- TAB NAVIGASI RINCIAN -->
        <div class="flex flex-wrap items-center gap-1 border-b border-[#E0E5EB] dark:border-slate-800">
          <button
            v-for="tab in [
              { id: 'summary', label: '1. Ringkasan Acara', icon: FileText },
              { id: 'finance', label: '2. Keuangan & Anggaran', icon: DollarSign },
              { id: 'results', label: '3. Hasil & Survei QR', icon: Target },
              { id: 'decision', label: '4. Keputusan & Verifikasi', icon: CheckCheck },
            ]"
            :key="tab.id"
            @click="activeTab = tab.id as any"
            class="px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors flex items-center gap-2 cursor-pointer"
            :class="activeTab === tab.id
              ? 'border-[#E05A1E] text-[#203B5B] dark:text-white'
              : 'border-transparent text-[#64748B] hover:text-[#263445] dark:hover:text-slate-200'"
          >
            <component :is="tab.icon" class="w-3.5 h-3.5" />
            <span>{{ tab.label }}</span>
          </button>
        </div>

        <!-- TAB 1: RINGKASAN -->
        <div v-if="activeTab === 'summary'" class="corp-surface p-5">
          <h3 class="text-sm font-bold text-[#263445] dark:text-white mb-4 pb-3 border-b border-[#E0E5EB] dark:border-slate-800">
            Informasi Lengkap Event: {{ dashboardData.selected_event.name }}
          </h3>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div>
              <span class="text-[11px] font-semibold text-[#64748B] uppercase block">Kode Resmi Event</span>
              <span class="text-sm font-bold font-mono text-[#263445] dark:text-slate-100 mt-1 block">{{ dashboardData.selected_event.code }}</span>
            </div>
            <div>
              <span class="text-[11px] font-semibold text-[#64748B] uppercase block">Cabang Pelaksana</span>
              <span class="text-sm font-semibold text-[#263445] dark:text-slate-100 mt-1 block">{{ dashboardData.selected_event.branch?.name || '-' }} ({{ dashboardData.selected_event.branch?.city || '-' }})</span>
            </div>
            <div>
              <span class="text-[11px] font-semibold text-[#64748B] uppercase block">Tanggal Acara</span>
              <span class="text-sm font-semibold text-[#263445] dark:text-slate-100 mt-1 block tabular-nums">{{ dashboardData.selected_event.event_date_formatted }}</span>
            </div>
            <div>
              <span class="text-[11px] font-semibold text-[#64748B] uppercase block">Penanggung Jawab (PIC)</span>
              <span class="text-sm font-semibold text-[#263445] dark:text-slate-100 mt-1 block">{{ dashboardData.selected_event.pic_name || 'Tim Marketing Cabang' }}</span>
            </div>
            <div>
              <span class="text-[11px] font-semibold text-[#64748B] uppercase block">Tujuan Pokok Kegiatan</span>
              <div class="mt-1">
                <CorpStatusBadge :label="dashboardData.selected_event.goal_label" variant="navy" />
              </div>
            </div>
            <div>
              <span class="text-[11px] font-semibold text-[#64748B] uppercase block">Status Verifikasi Marketing</span>
              <div class="mt-1">
                <CorpStatusBadge
                  :label="dashboardData.selected_event.verification_status_label"
                  :variant="
                    dashboardData.selected_event.verification_status === 'terverifikasi'
                      ? 'success'
                      : dashboardData.selected_event.verification_status === 'belum_diperiksa'
                      ? 'warning'
                      : 'danger'
                  "
                />
              </div>
            </div>
          </div>

          <div v-if="dashboardData.evaluation.flags.follow_ups?.length" class="mt-5 p-4 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200">
            <h4 class="text-xs font-bold uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              <AlertTriangle class="w-3.5 h-3.5 text-amber-600" />
              Catatan &amp; Tindak Lanjut
            </h4>
            <ul class="space-y-1 text-xs list-disc list-inside">
              <li v-for="(item, idx) in dashboardData.evaluation.flags.follow_ups" :key="idx">{{ item }}</li>
            </ul>
          </div>
        </div>

        <!-- TAB 2: KEUANGAN -->
        <div v-if="activeTab === 'finance'" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <CorpKpiCard
              label="Total Rencana Anggaran"
              :value="formatRupiah(dashboardData.evaluation.cost.total_budget)"
              context="Gabungan proposal + anggaran tim cabang"
              accent="navy"
            />
            <CorpKpiCard
              label="Total Pengeluaran Nyata"
              :value="formatRupiah(dashboardData.evaluation.cost.total_actual)"
              context="Biaya riil yang benar-benar dikeluarkan"
              accent="orange"
            />
            <CorpKpiCard
              label="Selisih Anggaran"
              :value="formatRupiah(dashboardData.evaluation.cost.budget_gap)"
              :context="(dashboardData.evaluation.cost.budget_gap ?? 0) >= 0 ? 'Realisasi sesuai rencana' : 'Realisasi melebihi anggaran'"
              :accent="(dashboardData.evaluation.cost.budget_gap ?? 0) >= 0 ? 'success' : 'danger'"
            />
          </div>

          <div class="corp-surface p-5">
            <h3 class="text-sm font-bold text-[#263445] dark:text-white mb-4 pb-2.5 border-b border-[#E0E5EB] dark:border-slate-800">
              Rincian Pos Biaya Event
            </h3>
            <div class="divide-y divide-[#E0E5EB] dark:divide-slate-800 text-xs">
              <div class="flex justify-between items-center py-3">
                <div>
                  <span class="font-semibold text-[#263445] dark:text-slate-200 block">Biaya Proposal (Penyelenggara)</span>
                  <span class="text-[#64748B]">Biaya sewa stan/booth atau kepesertaan tetap</span>
                </div>
                <span class="font-semibold tabular-nums">{{ formatRupiah(dashboardData.evaluation.cost.proposal_cost) }}</span>
              </div>
              <div class="flex justify-between items-center py-3">
                <div>
                  <span class="font-semibold text-[#263445] dark:text-slate-200 block">Rencana Budget Tim Cabang</span>
                  <span class="text-[#64748B]">Rencana akomodasi, konsumsi, dan operasional</span>
                </div>
                <span class="font-semibold tabular-nums">{{ formatRupiah(dashboardData.evaluation.cost.team_budget) }}</span>
              </div>
              <div class="flex justify-between items-center py-3">
                <div>
                  <span class="font-semibold text-[#263445] dark:text-slate-200 block">Biaya Aktual Tim Cabang (Realisasi)</span>
                  <span class="text-[#64748B]">Berdasarkan nota dan kuitansi laporan</span>
                </div>
                <span class="font-semibold text-[#203B5B] dark:text-slate-200 tabular-nums">{{ formatRupiah(dashboardData.evaluation.cost.actual_team_cost) }}</span>
              </div>
              <div class="flex justify-between items-center py-3 bg-[#F3F5F7] dark:bg-slate-800/60 px-3 rounded-md mt-2">
                <span class="font-bold text-[#263445] dark:text-white">Total Biaya Keseluruhan</span>
                <span class="font-bold text-sm tabular-nums">{{ formatRupiah(dashboardData.evaluation.cost.total_actual) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 3: HASIL & QR SURVEI -->
        <div v-if="activeTab === 'results'" class="space-y-4">
          <div class="corp-surface p-5">
            <div class="flex items-center justify-between pb-3 border-b border-[#E0E5EB] dark:border-slate-800 mb-4">
              <div>
                <span class="text-[11px] font-semibold text-[#64748B] uppercase block">Tujuan Utama</span>
                <h3 class="text-sm font-bold text-[#263445] dark:text-white">Capaian Target: {{ dashboardData.selected_event.goal_label }}</h3>
              </div>
              <CorpStatusBadge
                v-if="dashboardData.evaluation.goal_result?.passed !== undefined"
                :label="dashboardData.evaluation.goal_result.passed ? 'Target Tercapai' : 'Target Belum Tercapai'"
                :variant="dashboardData.evaluation.goal_result.passed ? 'success' : 'danger'"
              />
            </div>

            <div v-if="dashboardData.selected_event.goal === 'sales'" class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <CorpKpiCard
                label="Omzet Penjualan (H+90)"
                :value="formatRupiah(dashboardData.evaluation.goal_result?.revenue)"
                context="Disertai bukti faktur sah"
                accent="navy"
              />
              <CorpKpiCard
                label="Rasio Omzet / Biaya Proposal"
                :value="dashboardData.evaluation.goal_result?.ratio !== null && dashboardData.evaluation.goal_result?.ratio !== undefined ? `${dashboardData.evaluation.goal_result.ratio}x` : 'Menunggu H+90'"
                context="Standar target Kencana: minimal 10.0x"
                :accent="(dashboardData.evaluation.goal_result?.ratio ?? 0) >= 10 ? 'success' : 'warning'"
              />
              <CorpKpiCard
                label="Kontak Calon Pembeli (Leads)"
                :value="dashboardData.selected_event.report?.valid_leads ?? '-'"
                unit="kontak valid"
                context="Data calon pembeli pasca-event"
              />
            </div>

            <div v-else-if="dashboardData.selected_event.goal === 'awareness'" class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <CorpKpiCard
                label="Ingatan Merek Kencana"
                :value="dashboardData.evaluation.goal_result?.recall_pct !== null && dashboardData.evaluation.goal_result?.recall_pct !== undefined ? `${dashboardData.evaluation.goal_result.recall_pct}%` : 'Belum Cukup'"
                context="Target minimal: 50% peserta ingat"
                :accent="(dashboardData.evaluation.goal_result?.recall_pct ?? 0) >= 50 ? 'success' : 'warning'"
              />
              <CorpKpiCard
                label="Kenaikan Persepsi Kualitas"
                :value="dashboardData.evaluation.goal_result?.avg_uplift !== null && dashboardData.evaluation.goal_result?.avg_uplift !== undefined ? `+${dashboardData.evaluation.goal_result.avg_uplift}` : 'Belum Cukup'"
                unit="poin"
                context="Target minimal naik +0.5 poin"
                :accent="(dashboardData.evaluation.goal_result?.avg_uplift ?? 0) >= 0.5 ? 'success' : 'warning'"
              />
              <CorpKpiCard
                label="Responden Menyebut Kencana"
                :value="dashboardData.evaluation.goal_result?.kencana_count ?? 0"
                unit="orang"
                context="Menyebut spontan tanpa dipandu"
              />
            </div>

            <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <CorpKpiCard
                label="Mitra / Pelanggan Hadir"
                :value="dashboardData.evaluation.goal_result?.partner_count ?? 0"
                unit="orang"
                context="Target minimal: 5 partner kunci"
                :accent="(dashboardData.evaluation.goal_result?.partner_count ?? 0) >= 5 ? 'success' : 'warning'"
              />
              <CorpKpiCard
                label="Skor Hubungan Kemitraan"
                :value="dashboardData.evaluation.goal_result?.avg_relationship_score !== null && dashboardData.evaluation.goal_result?.avg_relationship_score !== undefined ? `${dashboardData.evaluation.goal_result.avg_relationship_score} / 5.0` : 'Belum Cukup'"
                context="Target minimal: 4.0 dari 5.0"
                :accent="(dashboardData.evaluation.goal_result?.avg_relationship_score ?? 0) >= 4.0 ? 'success' : 'warning'"
              />
            </div>
          </div>

          <div class="corp-surface p-5">
            <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <span class="text-[11px] font-semibold uppercase tracking-wider text-[#203B5B] dark:text-slate-300">
                  Tautan &amp; QR Code Survei Peserta
                </span>
                <h4 class="text-sm font-bold text-[#263445] dark:text-white mt-0.5">
                  Kuesioner Digital Pengunjung Event
                </h4>
                <p class="text-xs text-[#64748B] mt-1 max-w-xl">
                  Pasang QR code pada meja registrasi atau materi acara untuk merekam respon peserta.
                </p>
                <div class="mt-2.5 text-xs font-mono text-[#263445] dark:text-slate-300 bg-[#F3F5F7] dark:bg-slate-800 px-3 py-2 rounded-md border border-[#E0E5EB] dark:border-slate-700 break-all">
                  {{ dashboardData.selected_event.survey_url || `https://kencanaindonesia.co.id/event/survei/${dashboardData.selected_event.slug || dashboardData.selected_event.survey_token}` }}
                </div>
              </div>

              <div class="flex flex-wrap items-center gap-2 shrink-0">
                <button @click="showSurveyPreviewModal = true" class="corp-btn-navy">
                  <Eye class="w-3.5 h-3.5" />
                  <span>Pratinjau Hasil</span>
                </button>
                <button
                  @click="copySurveyUrl(dashboardData.selected_event.survey_url || `https://kencanaindonesia.co.id/event/survei/${dashboardData.selected_event.slug || dashboardData.selected_event.survey_token}`)"
                  class="corp-btn-secondary"
                >
                  <Check v-if="copiedLink" class="w-3.5 h-3.5 text-emerald-600" />
                  <Copy v-else class="w-3.5 h-3.5" />
                  <span>{{ copiedLink ? 'Tersalin' : 'Salin Link' }}</span>
                </button>
                <a
                  :href="dashboardData.selected_event.survey_url || `https://kencanaindonesia.co.id/event/survei/${dashboardData.selected_event.slug || dashboardData.selected_event.survey_token}`"
                  target="_blank"
                  class="corp-btn-secondary"
                >
                  <ExternalLink class="w-3.5 h-3.5" />
                  <span>Buka Form</span>
                </a>
                <button
                  @click="showQrModal(dashboardData.selected_event.survey_url || `https://kencanaindonesia.co.id/event/survei/${dashboardData.selected_event.slug || dashboardData.selected_event.survey_token}`)"
                  class="corp-btn-secondary"
                >
                  <QrCode class="w-3.5 h-3.5" />
                  <span>Lihat QR</span>
                </button>
                <button
                  @click="downloadQrCode(dashboardData.selected_event.survey_url || `https://kencanaindonesia.co.id/event/survei/${dashboardData.selected_event.slug || dashboardData.selected_event.survey_token}`, dashboardData.selected_event.code)"
                  class="corp-btn-primary"
                >
                  <Download class="w-3.5 h-3.5" />
                  <span>Unduh QR</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 4: KEPUTUSAN & VERIFIKASI -->
        <div v-if="activeTab === 'decision'" class="space-y-4">
          <div class="corp-surface p-5">
            <div class="flex items-center justify-between pb-3 border-b border-[#E0E5EB] dark:border-slate-800 mb-4">
              <div>
                <span class="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">Keputusan Manajemen Puncak</span>
                <h3 class="text-sm font-bold text-[#263445] dark:text-white">Persetujuan &amp; Catatan Keputusan Direksi</h3>
              </div>
              <CorpStatusBadge v-if="!canDecide" label="Hanya Lihat" variant="neutral" />
            </div>

            <form @submit.prevent="handleSaveDecision" class="space-y-4 text-xs">
              <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1.5">Keputusan Akhir Direksi</label>
                  <select v-model="directorDecision" :disabled="!canDecide || savingDecision" class="corp-select w-full disabled:opacity-60">
                    <option value="">Belum Ada Keputusan</option>
                    <option value="Disetujui untuk Diikuti Kembali">Disetujui untuk Diikuti Kembali</option>
                    <option value="Tidak Disetujui / Ditolak">Tidak Disetujui / Ditolak</option>
                    <option value="Dalam Pertimbangan / Evaluasi Lanjutan">Dalam Pertimbangan / Evaluasi Lanjutan</option>
                  </select>
                </div>
                <div class="md:col-span-2">
                  <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1.5">Catatan &amp; Arahan Khusus Direksi</label>
                  <input
                    v-model="directorNote"
                    type="text"
                    placeholder="Contoh: Tahun depan perluas stan dan tambah brosur produk..."
                    :disabled="!canDecide || savingDecision"
                    class="corp-input disabled:opacity-60"
                  />
                </div>
              </div>
              <div v-if="canDecide" class="flex justify-end">
                <button type="submit" :disabled="savingDecision || !directorDecision" class="corp-btn-primary">
                  {{ savingDecision ? 'Menyimpan...' : 'Simpan Keputusan Direksi' }}
                </button>
              </div>
            </form>
          </div>

          <div v-if="canVerify" class="corp-surface p-5">
            <div class="flex items-center justify-between pb-3 border-b border-[#E0E5EB] dark:border-slate-800 mb-4">
              <div>
                <span class="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">Verifikasi Dokumen</span>
                <h3 class="text-sm font-bold text-[#263445] dark:text-white">Pemeriksaan Berkas &amp; Verifikasi Marketing</h3>
              </div>
              <CorpStatusBadge label="Marketing / Admin" variant="navy" />
            </div>

            <form @submit.prevent="handleSaveVerification" class="space-y-4 text-xs">
              <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1.5">Status Verifikasi</label>
                  <select v-model="verificationStatus" :disabled="savingVerification" class="corp-select w-full">
                    <option value="belum_diperiksa">Belum Diperiksa</option>
                    <option value="perlu_koreksi">Perlu Koreksi dari Cabang</option>
                    <option value="terverifikasi">Sudah Lengkap &amp; Terverifikasi</option>
                  </select>
                </div>
                <div class="md:col-span-2">
                  <label class="block font-semibold text-[#263445] dark:text-slate-300 mb-1.5">Catatan Verifikasi untuk Cabang</label>
                  <input
                    v-model="verificationNote"
                    type="text"
                    placeholder="Contoh: Bukti faktur penjualan sudah sesuai, laporan disetujui..."
                    :disabled="savingVerification"
                    class="corp-input"
                  />
                </div>
              </div>
              <div class="flex justify-end">
                <button type="submit" :disabled="savingVerification" class="corp-btn-navy">
                  {{ savingVerification ? 'Menyimpan...' : 'Perbarui Status Verifikasi' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </template>

      <!-- TABEL 10 EVENT TERBARU -->
      <div class="corp-surface overflow-hidden">
        <div class="corp-panel-header">
          <div>
            <h3 class="text-sm font-bold text-[#263445] dark:text-white">Daftar 10 Event Terbaru</h3>
            <p class="text-[11px] text-[#64748B]">Klik baris atau tombol Tinjau untuk melihat evaluasi event.</p>
          </div>
          <button @click="router.push('/events')" class="text-xs font-semibold text-[#203B5B] hover:text-[#E05A1E] flex items-center gap-1 cursor-pointer">
            <span>Seluruh Master Data Event</span>
            <ChevronRight class="w-3.5 h-3.5" />
          </button>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="corp-table-head">
              <tr>
                <th class="py-3 px-4">Kode</th>
                <th class="py-3 px-4">Nama Acara</th>
                <th class="py-3 px-4">Tanggal</th>
                <th class="py-3 px-4">Cabang</th>
                <th class="py-3 px-4">Tujuan</th>
                <th class="py-3 px-4">Verifikasi</th>
                <th class="py-3 px-4">Kelayakan</th>
                <th class="py-3 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#E0E5EB] dark:divide-slate-800">
              <tr
                v-for="evt in dashboardData.recent_events"
                :key="evt.id"
                class="hover:bg-[#F3F5F7]/70 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                :class="selectedEventId === evt.id ? 'bg-[#F3F5F7] dark:bg-slate-800/60' : ''"
                @click="selectEvent(evt.id)"
              >
                <td class="py-3 px-4 font-mono font-semibold text-[#203B5B] dark:text-slate-200">{{ evt.code }}</td>
                <td class="py-3 px-4 font-semibold text-[#263445] dark:text-white">{{ evt.name }}</td>
                <td class="py-3 px-4 text-[#64748B] whitespace-nowrap tabular-nums">{{ evt.event_date_formatted }}</td>
                <td class="py-3 px-4 text-[#64748B]">{{ evt.branch_name }}</td>
                <td class="py-3 px-4"><CorpStatusBadge :label="evt.goal_label" variant="neutral" /></td>
                <td class="py-3 px-4">
                  <CorpStatusBadge
                    :label="evt.verification_status_label"
                    :variant="evt.verification_status === 'terverifikasi' ? 'success' : evt.verification_status === 'belum_diperiksa' ? 'warning' : 'danger'"
                  />
                </td>
                <td class="py-3 px-4">
                  <CorpStatusBadge
                    :label="evt.recommendation_label"
                    :variant="evt.recommendation === 'layak_diikuti_lagi' ? 'success' : evt.recommendation === 'perlu_evaluasi' ? 'warning' : evt.recommendation === 'tidak_layak' ? 'danger' : 'neutral'"
                  />
                </td>
                <td class="py-3 px-4 text-center">
                  <button @click.stop="selectEvent(evt.id)" class="corp-btn-secondary py-1 px-2.5">
                    Tinjau
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <!-- MODAL PENGAJUAN EVENT BARU -->
    <EventCreateModal
      v-if="showCreateModal"
      :is-open="showCreateModal"
      @close="showCreateModal = false"
      @created="fetchDashboard"
    />

    <!-- MODAL PREVIEW QR CODE SURVEI -->
    <div v-if="showQrPreviewModal && dashboardData?.selected_event" class="corp-modal-backdrop">
      <div class="corp-modal-panel w-full max-w-sm p-5 text-center space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-[#E0E5EB] dark:border-slate-800">
          <div class="text-left min-w-0">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">QR Code Survei Peserta</span>
            <h3 class="text-sm font-bold text-[#263445] dark:text-white truncate">{{ dashboardData.selected_event.name }}</h3>
          </div>
          <button @click="showQrPreviewModal = false" class="p-1.5 rounded-md text-[#64748B] hover:bg-[#F3F5F7] cursor-pointer">
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="bg-white p-3 rounded-md border border-[#E0E5EB] inline-block">
          <canvas ref="qrModalCanvas" class="w-52 h-52 block mx-auto"></canvas>
        </div>

        <div class="space-y-1">
          <p class="font-mono text-xs font-bold text-[#263445] dark:text-slate-200">{{ dashboardData.selected_event.code }}</p>
          <p class="text-[11px] font-mono text-[#64748B] break-all px-2">
            {{ dashboardData.selected_event.survey_url || `https://kencanaindonesia.co.id/event/survei/${dashboardData.selected_event.slug || dashboardData.selected_event.survey_token}` }}
          </p>
        </div>

        <div class="pt-2 flex items-center justify-center gap-2">
          <button
            @click="downloadQrCode(dashboardData.selected_event.survey_url || `https://kencanaindonesia.co.id/event/survei/${dashboardData.selected_event.slug || dashboardData.selected_event.survey_token}`, dashboardData.selected_event.code)"
            class="corp-btn-primary"
          >
            <Download class="w-3.5 h-3.5" />
            <span>Unduh Gambar QR</span>
          </button>
          <button @click="showQrPreviewModal = false" class="corp-btn-secondary">Tutup</button>
        </div>
      </div>
    </div>

    <!-- MODAL PRATINJAU RESPON SURVEI -->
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
