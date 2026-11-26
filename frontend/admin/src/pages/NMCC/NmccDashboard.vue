<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  Layers,
  Tv,
  Radio,
  Newspaper,
  Store,
  Wallet,
  AlertTriangle,
  Clock,
  MapPin,
  TrendingUp,
  FileSpreadsheet,
  RefreshCw,
  Zap,
  ChevronRight,
  ShieldCheck,
  Building2,
  History,
  X
} from 'lucide-vue-next'
import { nmccService, type NmccDashboardData } from '../../services/nmccService'
import { useAuthStore } from '../../stores/authStore'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(true)
const dashboardData = ref<NmccDashboardData | null>(null)
const selectedYear = ref<number>(new Date().getFullYear())

// Audit trail modal
const showAuditModal = ref(false)
const auditLogs = ref<any[]>([])
const loadingAudit = ref(false)

async function openAuditTrail() {
  showAuditModal.value = true
  loadingAudit.value = true
  try {
    const res = await nmccService.getAuditLogs({ per_page: 25 })
    auditLogs.value = res.data || []
  } catch (err) {
    console.error('Failed to load audit logs:', err)
  } finally {
    loadingAudit.value = false
  }
}

async function fetchDashboard() {
  loading.value = true
  try {
    const data = await nmccService.getDashboard({ year: selectedYear.value })
    dashboardData.value = data
  } catch (err) {
    console.error('Failed to load NMCC dashboard:', err)
  } finally {
    loading.value = false
  }
}

const formatRupiah = (val: number | null | undefined) => {
  if (val === null || val === undefined || isNaN(val)) return 'Rp 0'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val)
}

const formatRupiahShort = (val: number | null | undefined) => {
  if (val === null || val === undefined || isNaN(val)) return '-'
  const num = Number(val)
  if (num >= 1_000_000_000) return 'Rp ' + (num / 1_000_000_000).toFixed(1) + ' Miliar'
  if (num >= 1_000_000) return 'Rp ' + (num / 1_000_000).toFixed(0) + ' Juta'
  return formatRupiah(num)
}

onMounted(() => {
  fetchDashboard()
})
</script>

<template>
  <div class="space-y-6 text-sm font-sans text-slate-800 dark:text-slate-100 max-w-7xl mx-auto">

    <!-- PAGE HEADER -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-5 shadow-2xs">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
            <span class="font-semibold text-slate-700 dark:text-slate-300">Kencana National Media Control Center</span>
            <span>&bull;</span>
            <span class="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Sinkronisasi Realtime: {{ dashboardData?.coverage?.total_branches || 65 }} Jaringan Cabang
            </span>
          </div>
          <h1 class="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
            Dashboard Pemantauan Media Nasional
          </h1>
        </div>

        <!-- Toolbar & Filter -->
        <div class="flex flex-wrap items-center gap-2">
          <select
            v-model="selectedYear"
            @change="fetchDashboard"
            class="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#E30613] cursor-pointer"
          >
            <option :value="2024">Tahun 2024</option>
            <option :value="2025">Tahun 2025</option>
            <option :value="2026">Tahun 2026</option>
            <option :value="2027">Tahun 2027</option>
          </select>

          <button
            @click="router.push('/admin/branches')"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/60 text-slate-700 dark:text-slate-200 transition cursor-pointer"
            title="Buka Manajemen Jaringan Cabang"
          >
            <Building2 class="w-3.5 h-3.5 text-slate-500" />
            <span>Jaringan Cabang</span>
          </button>

          <button
            @click="router.push('/nmcc/mapping')"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/60 text-slate-700 dark:text-slate-200 transition cursor-pointer"
          >
            <MapPin class="w-3.5 h-3.5 text-slate-500" />
            <span>Peta Nasional</span>
          </button>

          <button
            @click="openAuditTrail"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/60 text-slate-700 dark:text-slate-200 transition cursor-pointer"
          >
            <History class="w-3.5 h-3.5 text-slate-500" />
            <span>Audit Log</span>
          </button>

          <button
            @click="router.push('/nmcc/reports')"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/60 text-slate-700 dark:text-slate-200 transition cursor-pointer"
          >
            <FileSpreadsheet class="w-3.5 h-3.5 text-slate-500" />
            <span>Laporan</span>
          </button>

          <button
            @click="fetchDashboard"
            :disabled="loading"
            class="inline-flex items-center p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition cursor-pointer"
            title="Segarkan data"
          >
            <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': loading }" />
          </button>
        </div>
      </div>
    </div>

    <!-- LOADING STATE -->
    <div v-if="loading" class="bg-white dark:bg-slate-900 rounded-lg p-12 text-center border border-slate-200 dark:border-slate-800">
      <RefreshCw class="w-6 h-6 animate-spin mx-auto mb-2 text-slate-400" />
      <span class="text-xs text-slate-500">Memuat metrik operasional media...</span>
    </div>

    <template v-else-if="dashboardData">

      <!-- OPERATIONAL ALERTS BAR -->
      <div v-if="dashboardData.alerts && dashboardData.alerts.length > 0" class="bg-white dark:bg-slate-900 rounded-lg border border-amber-300 dark:border-amber-800/80 p-4 shadow-2xs">
        <div class="flex items-center justify-between mb-2">
          <div class="flex items-center gap-2">
            <AlertTriangle class="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <h2 class="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Perhatian Operasional &amp; Kepatuhan
            </h2>
            <span class="text-xs font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800">
              {{ dashboardData.alerts.length }} item memerlukan tindakan
            </span>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5 mt-3">
          <div
            v-for="(alert, idx) in dashboardData.alerts"
            :key="idx"
            @click="router.push(alert.link)"
            class="p-3 rounded-lg border transition cursor-pointer flex items-start gap-2.5 bg-slate-50/60 dark:bg-slate-800/40 hover:bg-white dark:hover:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
          >
            <span
              class="w-1.5 h-1.5 rounded-full shrink-0 mt-1.5"
              :class="alert.severity === 'danger' ? 'bg-[#E30613]' : 'bg-amber-500'"
            ></span>
            <div class="flex-1 min-w-0">
              <p class="text-xs font-semibold truncate">{{ alert.title }}</p>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2 leading-relaxed">{{ alert.message }}</p>
            </div>
            <ChevronRight class="w-3.5 h-3.5 text-slate-400 shrink-0 mt-1" />
          </div>
        </div>
      </div>

      <!-- 4 EXECUTIVE KEY PERFORMANCE INDICATORS -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- 1. Total Media Aktif -->
        <div class="bg-white dark:bg-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Media Aktif</span>
            <Layers class="w-4 h-4 text-slate-400" />
          </div>
          <div class="mt-2 flex items-baseline gap-2">
            <span class="text-2xl font-bold text-slate-900 dark:text-white tabular-nums tracking-tight">
              {{ dashboardData.active_media.total }}
            </span>
            <span class="text-xs text-slate-500">titik / unit</span>
          </div>
          <div class="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
            <span>OOH: <strong class="text-slate-800 dark:text-slate-200 font-semibold">{{ dashboardData.active_media.ooh }}</strong></span>
            <span>&bull;</span>
            <span>PNT: <strong class="text-slate-800 dark:text-slate-200 font-semibold">{{ dashboardData.active_media.pnt }}</strong></span>
            <span>&bull;</span>
            <span>Broadcast: <strong class="text-slate-800 dark:text-slate-200 font-semibold">{{ dashboardData.active_media.tv + dashboardData.active_media.radio }}</strong></span>
          </div>
        </div>

        <!-- 2. Cakupan 60 Cabang -->
        <div class="bg-white dark:bg-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Cakupan Cabang</span>
            <MapPin class="w-4 h-4 text-slate-400" />
          </div>
          <div class="mt-2 flex items-baseline gap-2">
            <span class="text-2xl font-bold text-slate-900 dark:text-white tabular-nums tracking-tight">
              {{ dashboardData.coverage.coverage_rate }}%
            </span>
            <span class="text-xs text-slate-500">{{ dashboardData.coverage.covered_branches }}/{{ dashboardData.coverage.total_branches }} Cabang</span>
          </div>
          <div class="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] flex items-center justify-between">
            <span class="text-slate-500">Status Pemerataan:</span>
            <span v-if="dashboardData.coverage.uncovered_branches > 0" class="text-amber-600 font-semibold">
              {{ dashboardData.coverage.uncovered_branches }} cabang tanpa media
            </span>
            <span v-else class="text-emerald-600 font-semibold">
              100% Cabang Ter-cover
            </span>
          </div>
        </div>

        <!-- 3. Realisasi Budget Kontrak -->
        <div class="bg-white dark:bg-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Realisasi Kontrak</span>
            <Wallet class="w-4 h-4 text-slate-400" />
          </div>
          <div class="mt-2 flex items-baseline gap-2">
            <span class="text-2xl font-bold text-slate-900 dark:text-white tabular-nums tracking-tight">
              {{ formatRupiahShort(dashboardData.budget.actual) }}
            </span>
          </div>
          <div class="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Pagu: <strong class="text-slate-800 dark:text-slate-200 font-semibold">{{ formatRupiahShort(dashboardData.budget.approved) }}</strong></span>
            <span class="font-semibold text-slate-700 dark:text-slate-300">Utilisasi: {{ dashboardData.budget.utilization }}%</span>
          </div>
        </div>

        <!-- 4. Kepatuhan Penayangan (Delivery) -->
        <div class="bg-white dark:bg-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-800 shadow-2xs">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Kepatuhan Broadcast</span>
            <ShieldCheck class="w-4 h-4 text-slate-400" />
          </div>
          <div class="mt-2 flex items-baseline gap-2">
            <span class="text-2xl font-bold text-slate-900 dark:text-white tabular-nums tracking-tight">
              {{ dashboardData.compliance.tv_delivery_rate }}%
            </span>
            <span class="text-xs text-slate-500">Spot TV</span>
          </div>
          <div class="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
            <span>Radio Delivery:</span>
            <strong class="text-slate-800 dark:text-slate-200 font-semibold">{{ dashboardData.compliance.radio_delivery_rate }}%</strong>
          </div>
        </div>
      </div>

      <!-- DATA INTEGRITY & SYSTEM COMPLIANCE STRIP -->
      <div v-if="dashboardData.data_quality" class="bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700 p-4">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-6 flex-1">
            <!-- 1. Kelengkapan Bukti -->
            <div>
              <span class="text-xs font-medium text-slate-500 uppercase tracking-wider block">Kelengkapan Bukti Fisik</span>
              <div class="flex items-baseline gap-2 mt-1">
                <span class="text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                  {{ dashboardData.data_quality.evidence_completeness_pct }}%
                </span>
                <span class="text-xs text-slate-500">
                  ({{ dashboardData.data_quality.records_with_evidence }}/{{ dashboardData.data_quality.total_active_records }} berkas)
                </span>
              </div>
              <div class="mt-2 w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                <div class="bg-slate-700 dark:bg-slate-300 h-full rounded-full" :style="{ width: `${dashboardData.data_quality.evidence_completeness_pct}%` }"></div>
              </div>
            </div>

            <!-- 2. Kesegaran Data -->
            <div>
              <span class="text-xs font-medium text-slate-500 uppercase tracking-wider block">Kesegaran Data Lapangan</span>
              <div class="flex items-baseline gap-2 mt-1">
                <span class="text-lg font-bold tabular-nums" :class="dashboardData.data_quality.stale_records_count > 0 ? 'text-amber-600' : 'text-slate-900 dark:text-white'">
                  {{ dashboardData.data_quality.stale_records_count }} rekaman
                </span>
                <span class="text-xs text-slate-500">&gt; {{ dashboardData.data_quality.freshness_threshold_days }} hari tanpa update</span>
              </div>
              <p class="text-[11px] text-slate-500 mt-2">
                Status: <span :class="dashboardData.data_quality.stale_records_count > 0 ? 'text-amber-600 font-semibold' : 'text-emerald-600 font-semibold'">{{ dashboardData.data_quality.stale_records_count > 0 ? 'Perlu Pembaruan' : 'Data Terverifikasi' }}</span>
              </p>
            </div>

            <!-- 3. Commitment Rate -->
            <div>
              <span class="text-xs font-medium text-slate-500 uppercase tracking-wider block">Tingkat Komitmen Anggaran</span>
              <div class="flex items-baseline gap-2 mt-1">
                <span class="text-lg font-bold tabular-nums" :class="dashboardData.budget.is_commitment_rate_warning ? 'text-[#E30613]' : 'text-slate-900 dark:text-white'">
                  {{ dashboardData.budget.commitment_rate }}%
                </span>
                <span class="text-xs font-medium" :class="dashboardData.budget.is_commitment_rate_warning ? 'text-[#E30613] font-semibold' : 'text-slate-500'">
                  {{ dashboardData.budget.is_commitment_rate_warning ? 'Peringatan Overspend (>90%)' : 'Ambang Batas Normal' }}
                </span>
              </div>
              <div class="mt-2 w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                <div
                  class="h-full rounded-full"
                  :class="dashboardData.budget.is_commitment_rate_warning ? 'bg-[#E30613]' : 'bg-slate-700 dark:bg-slate-300'"
                  :style="{ width: `${Math.min(dashboardData.budget.commitment_rate, 100)}%` }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- STRATEGIC EVALUATION & 2x2 MATRIX LINK STRIP -->
      <div
        @click="router.push('/nmcc/evaluation')"
        class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4 hover:border-slate-400 dark:hover:border-slate-600 transition cursor-pointer flex items-center justify-between shadow-2xs"
      >
        <div class="flex items-center gap-3">
          <div class="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0">
            <TrendingUp class="w-4 h-4" />
          </div>
          <div>
            <h3 class="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Matriks Pertumbuhan Cabang &amp; Scorecard Dampak Media
            </h3>
            <p class="text-xs text-slate-500 mt-0.5">
              Analisis korelasi investasi media terhadap pertumbuhan omzet 60 Cabang Kencana (Leader, Potential, Optimize, Evaluate) &amp; 4-Level Program Scorecard.
            </p>
          </div>
        </div>
        <div class="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-[#E30613] shrink-0 ml-4">
          <span>Buka Analisis</span>
          <ChevronRight class="w-4 h-4" />
        </div>
      </div>

      <!-- MAIN OPERATIONAL WORKSPACE (2 COLUMNS) -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

        <!-- Left Column (2 spans): Channel Breakdown & Regional Coverage -->
        <div class="lg:col-span-2 space-y-6">

          <!-- Channel Overview -->
          <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-5 shadow-2xs">
            <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h2 class="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Distribusi &amp; Status Per Kanal Media
              </h2>
              <span class="text-xs text-slate-500">Tahun {{ selectedYear }}</span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              <!-- OOH Card -->
              <div @click="router.push('/nmcc/ooh')" class="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-600 transition cursor-pointer group">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-xs font-medium text-slate-500 uppercase tracking-wide">OOH &amp; Baliho</span>
                  <Layers class="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition" />
                </div>
                <div class="text-xl font-bold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.active_media.ooh }}</div>
                <p class="text-[11px] text-slate-500 mt-1">Titik aktif terpasang</p>
              </div>

              <!-- PNT Card -->
              <div @click="router.push('/nmcc/pnt')" class="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-600 transition cursor-pointer group">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-xs font-medium text-slate-500 uppercase tracking-wide">Papan Nama Toko</span>
                  <Store class="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition" />
                </div>
                <div class="text-xl font-bold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.pnt_overview.qc_passed }}</div>
                <p class="text-[11px] text-slate-500 mt-1">{{ dashboardData.pnt_overview.in_production }} diproduksi &bull; {{ dashboardData.pnt_overview.defect }} defek</p>
              </div>

              <!-- TV Card -->
              <div @click="router.push('/nmcc/tv')" class="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-600 transition cursor-pointer group">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-xs font-medium text-slate-500 uppercase tracking-wide">Televisi</span>
                  <Tv class="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition" />
                </div>
                <div class="text-xl font-bold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.active_media.tv }}</div>
                <p class="text-[11px] text-slate-500 mt-1">Delivery: {{ dashboardData.compliance.tv_delivery_rate }}%</p>
              </div>

              <!-- Radio Card -->
              <div @click="router.push('/nmcc/radio')" class="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-600 transition cursor-pointer group">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-xs font-medium text-slate-500 uppercase tracking-wide">Radio Siaran</span>
                  <Radio class="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition" />
                </div>
                <div class="text-xl font-bold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.active_media.radio }}</div>
                <p class="text-[11px] text-slate-500 mt-1">Delivery: {{ dashboardData.compliance.radio_delivery_rate }}%</p>
              </div>

              <!-- Portal PR Card -->
              <div @click="router.push('/nmcc/portal')" class="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-600 transition cursor-pointer group">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-xs font-medium text-slate-500 uppercase tracking-wide">Portal &amp; PR</span>
                  <Newspaper class="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition" />
                </div>
                <div class="text-xl font-bold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.pr_overview.total }}</div>
                <p class="text-[11px] text-slate-500 mt-1">{{ dashboardData.pr_overview.with_backlink }} ada backlink</p>
              </div>

              <!-- Hijacking Card -->
              <div @click="router.push('/nmcc/hijacking')" class="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-600 transition cursor-pointer group">
                <div class="flex items-center justify-between mb-2">
                  <span class="text-xs font-medium text-slate-500 uppercase tracking-wide">Hijacking / Taktis</span>
                  <Zap class="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition" />
                </div>
                <div class="text-xl font-bold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.active_media.hijacking }}</div>
                <p class="text-[11px] text-slate-500 mt-1">Aktivitas live berjalan</p>
              </div>
            </div>
          </div>

          <!-- Sebaran Media Regional Table -->
          <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-5 shadow-2xs">
            <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-3">
              <h2 class="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Pemerataan Media Per Wilayah Operasional
              </h2>
              <span class="text-xs text-slate-500">Agregasi OOH &amp; PNT</span>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 uppercase">
                    <th class="py-2.5 px-3">Wilayah</th>
                    <th class="py-2.5 px-3 text-right">Jaringan Cabang</th>
                    <th class="py-2.5 px-3 text-right">Titik OOH</th>
                    <th class="py-2.5 px-3 text-right">Toko PNT</th>
                    <th class="py-2.5 px-3 text-right">Total Unit</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  <tr
                    v-for="reg in dashboardData.regional_distribution"
                    :key="reg.region"
                    class="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                  >
                    <td class="py-2.5 px-3 font-medium text-slate-900 dark:text-white">{{ reg.region }}</td>
                    <td class="py-2.5 px-3 text-right tabular-nums font-semibold text-slate-700 dark:text-slate-200">{{ reg.branch_count ?? '-' }} Titik</td>
                    <td class="py-2.5 px-3 text-right tabular-nums text-slate-600 dark:text-slate-300">{{ reg.ooh_count }}</td>
                    <td class="py-2.5 px-3 text-right tabular-nums text-slate-600 dark:text-slate-300">{{ reg.pnt_count }}</td>
                    <td class="py-2.5 px-3 text-right tabular-nums font-bold text-slate-900 dark:text-white">{{ reg.total }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Right Column (1 span): Financial & Pipeline Controls -->
        <div class="space-y-6">

          <!-- Ringkasan Anggaran (Budget Summary) -->
          <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-5 shadow-2xs">
            <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h2 class="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Tata Kelola Anggaran Media
              </h2>
            </div>

            <div class="space-y-3 text-xs">
              <div class="flex justify-between items-center py-1">
                <span class="text-slate-500">Pagu Disetujui (Approved)</span>
                <span class="font-bold text-slate-900 dark:text-white tabular-nums">{{ formatRupiah(dashboardData.budget.approved) }}</span>
              </div>
              <div class="flex justify-between items-center py-1 border-t border-slate-100 dark:border-slate-800">
                <span class="text-slate-500">Terikat Kontrak (Committed)</span>
                <span class="font-semibold text-slate-700 dark:text-slate-300 tabular-nums">{{ formatRupiah(dashboardData.budget.committed) }}</span>
              </div>
              <div class="flex justify-between items-center py-1 border-t border-slate-100 dark:border-slate-800">
                <span class="text-slate-500">Realisasi Kas (Actual)</span>
                <span class="font-semibold text-slate-700 dark:text-slate-300 tabular-nums">{{ formatRupiah(dashboardData.budget.actual) }}</span>
              </div>
              <div class="flex justify-between items-center py-1.5 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 px-2 rounded">
                <span class="font-semibold text-slate-700 dark:text-slate-300">Sisa Anggaran Tersedia</span>
                <span class="font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">{{ formatRupiah(dashboardData.budget.remaining) }}</span>
              </div>

              <!-- Utilisasi Bar -->
              <div class="pt-2">
                <div class="flex justify-between text-[11px] text-slate-500 mb-1">
                  <span>Tingkat Utilisasi Pagu</span>
                  <span class="font-semibold text-slate-700 dark:text-slate-300">{{ dashboardData.budget.utilization }}%</span>
                </div>
                <div class="w-full bg-slate-100 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                  <div
                    class="bg-[#E30613] h-full rounded-full"
                    :style="{ width: `${Math.min(100, dashboardData.budget.utilization)}%` }"
                  ></div>
                </div>
              </div>
            </div>

            <button
              @click="router.push('/nmcc/budget')"
              class="w-full mt-4 py-2 text-xs font-semibold text-center border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-slate-700 dark:text-slate-300 transition cursor-pointer"
            >
              Kelola Anggaran &amp; Kontrak &rarr;
            </button>
          </div>

          <!-- Pipeline Program Taktikal (Hijacking) -->
          <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-5 shadow-2xs">
            <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-4">
              <h2 class="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Pipeline Program Taktikal
              </h2>
            </div>

            <div class="space-y-2 text-xs">
              <div class="flex justify-between items-center py-2 px-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
                <span class="text-slate-600 dark:text-slate-400">1. Ide &amp; Asesmen Risiko</span>
                <span class="font-bold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.hijacking_pipeline.idea + dashboardData.hijacking_pipeline.assessment }}</span>
              </div>
              <div class="flex justify-between items-center py-2 px-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
                <span class="text-slate-600 dark:text-slate-400">2. Proposal &amp; Persetujuan</span>
                <span class="font-bold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.hijacking_pipeline.proposal + dashboardData.hijacking_pipeline.approval }}</span>
              </div>
              <div class="flex justify-between items-center py-2 px-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
                <span class="text-slate-600 dark:text-slate-400">3. Eksekusi Lapangan (Live)</span>
                <span class="font-bold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.hijacking_pipeline.execution }}</span>
              </div>
              <div class="flex justify-between items-center py-2 px-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
                <span class="text-slate-600 dark:text-slate-400">4. Evaluasi &amp; Penutupan</span>
                <span class="font-bold text-slate-900 dark:text-white tabular-nums">{{ dashboardData.hijacking_pipeline.evaluation + dashboardData.hijacking_pipeline.closed }}</span>
              </div>
            </div>

            <button
              @click="router.push('/nmcc/hijacking')"
              class="w-full mt-4 py-2 text-xs font-semibold text-center border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-slate-700 dark:text-slate-300 transition cursor-pointer"
            >
              Buka Program Hijacking &rarr;
            </button>
          </div>

        </div>
      </div>

    </template>

    <!-- MODAL AUDIT TRAIL LOG -->
    <div v-if="showAuditModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div class="bg-white dark:bg-slate-900 rounded-lg max-w-3xl w-full p-5 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 class="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Audit Trail Aktivitas Sistem</h2>
            <p class="text-xs text-slate-500 mt-0.5">Riwayat perubahan data, penguncian periode, dan persetujuan operasional.</p>
          </div>
          <button @click="showAuditModal = false" class="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X class="w-4 h-4" />
          </button>
        </div>

        <div v-if="loadingAudit" class="p-8 text-center text-slate-500">
          <RefreshCw class="w-5 h-5 animate-spin mx-auto mb-2 text-slate-400" />
          <span class="text-xs">Memuat log audit...</span>
        </div>

        <div v-else-if="auditLogs.length === 0" class="p-8 text-center text-slate-400 text-xs">
          Belum ada riwayat aktivitas yang tercatat.
        </div>

        <div v-else class="max-h-96 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
          <div
            v-for="log in auditLogs"
            :key="log.id"
            class="py-2.5 text-xs flex items-start justify-between gap-3"
          >
            <div class="space-y-0.5">
              <div class="flex items-center gap-2">
                <span class="font-semibold text-slate-900 dark:text-white">{{ log.user_name || 'System' }}</span>
                <span class="px-1.5 py-0.5 rounded text-[10px] font-medium uppercase bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                  {{ log.module }}
                </span>
                <span class="text-[10px] text-slate-400">{{ log.action }}</span>
              </div>
              <p class="text-slate-600 dark:text-slate-300">{{ log.description }}</p>
            </div>
            <span class="text-[10px] text-slate-400 shrink-0 tabular-nums">
              {{ new Date(log.created_at).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }) }}
            </span>
          </div>
        </div>

        <div class="flex justify-end pt-3 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            @click="showAuditModal = false"
            class="px-3.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
