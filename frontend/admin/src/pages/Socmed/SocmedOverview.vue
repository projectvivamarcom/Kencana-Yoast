<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import {
  Calendar,
  RefreshCw,
  Plus,
  ChevronDown,
  TrendingUp,
  Eye,
  ExternalLink,
  Flame,
  PieChart as PieChartIcon,
  ArrowUpRight,
  Clock,
  Layers
} from 'lucide-vue-next'
import { Chart, registerables } from 'chart.js'
import { socmedApi } from '../../services/socmedApi'
import { useAuthStore } from '../../stores/authStore'

Chart.register(...registerables)

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(true)
const selectedMonth = ref(new Date().toISOString().substring(0, 7))
const selectedAccountId = ref('all')
const logsExpanded = ref(false)

// Canvas Refs
const trendCanvas = ref<HTMLCanvasElement | null>(null)
const platformCanvas = ref<HTMLCanvasElement | null>(null)

let trendChartInstance: Chart | null = null
let platformChartInstance: Chart | null = null

const isProductionTeam = computed(() => authStore.isProductionTeam)

const stats = ref<any>({
  overview: {
    total_requests: 0,
    in_progress: 0,
    in_review: 0,
    ready_to_post: 0,
    published: 0,
    overdue_count: 0,
    active_trackings: 0,
    avg_engagement_rate: 0,
    total_views: 0,
    views_growth_pct: 0,
    endorsement_budget: 0,
    net_to_kol: 0,
    active_kols: 0,
  },
  pillars_quota: [],
  recent_logs: [],
  upcoming_deadlines: [],
  top_content: [],
  platform_distribution: [],
  views_trend: {
    labels: [],
    current_month: [],
    last_month: [],
    current_month_name: '',
    last_month_name: '',
  },
})

const grandTotalPlatformViews = computed(() => {
  if (!stats.value.platform_distribution?.length) return 0
  return stats.value.platform_distribution.reduce((acc: number, item: any) => acc + (item.views || 0), 0)
})

async function loadData() {
  loading.value = true
  try {
    const res = await socmedApi.getOverview(
      selectedMonth.value,
      selectedAccountId.value !== 'all' ? selectedAccountId.value : undefined
    )
    stats.value = res
    await nextTick()
    renderCharts()
  } catch (error) {
    console.error('Failed to load socmed overview:', error)
  } finally {
    loading.value = false
  }
}

function renderCharts() {
  if (isProductionTeam.value) return

  // 1. Line Chart: Tren Views Harian
  if (trendCanvas.value && stats.value.views_trend?.labels?.length) {
    if (trendChartInstance) {
      trendChartInstance.destroy()
    }

    const ctx = trendCanvas.value.getContext('2d')
    if (ctx) {
      const gradient = ctx.createLinearGradient(0, 0, 0, 240)
      gradient.addColorStop(0, 'rgba(227, 6, 19, 0.15)')
      gradient.addColorStop(1, 'rgba(227, 6, 19, 0.0)')

      trendChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
          labels: stats.value.views_trend.labels,
          datasets: [
            {
              label: stats.value.views_trend.current_month_name || 'Bulan Ini',
              data: stats.value.views_trend.current_month,
              borderColor: '#E30613',
              backgroundColor: gradient,
              borderWidth: 2,
              tension: 0.3,
              fill: true,
              pointBackgroundColor: '#E30613',
              pointBorderColor: '#FFFFFF',
              pointBorderWidth: 1.5,
              pointRadius: 3,
              pointHoverRadius: 5,
              spanGaps: false,
            },
            {
              label: stats.value.views_trend.last_month_name || 'Bulan Lalu',
              data: stats.value.views_trend.last_month,
              borderColor: '#94A3B8',
              borderWidth: 1.5,
              borderDash: [4, 4],
              tension: 0.3,
              fill: false,
              pointRadius: 0,
              pointHoverRadius: 4,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          layout: {
            padding: { top: 8, bottom: 4, left: 0, right: 8 },
          },
          interaction: {
            mode: 'index',
            intersect: false,
          },
          plugins: {
            legend: {
              display: false,
            },
            tooltip: {
              backgroundColor: '#1E293B',
              titleFont: { size: 11, weight: 'bold' },
              bodyFont: { size: 11 },
              padding: 8,
              cornerRadius: 8,
              callbacks: {
                label: (ctx) => {
                  const val = ctx.parsed.y
                  if (val === null || val === undefined) return ` ${ctx.dataset.label}: -`
                  return ` ${ctx.dataset.label}: ${new Intl.NumberFormat('id-ID').format(val)} views`
                },
              },
            },
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { font: { size: 10 }, color: '#94A3B8' },
            },
            y: {
              beginAtZero: true,
              border: { dash: [3, 3] },
              grid: { color: '#F1F5F9' },
              ticks: {
                font: { size: 10 },
                color: '#94A3B8',
                callback: (val) => {
                  const num = Number(val)
                  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
                  if (num >= 1000) return (num / 1000).toFixed(0) + 'k'
                  return num
                },
              },
            },
          },
        },
      })
    }
  }

  // 2. Doughnut Chart: Pangsa Platform
  if (platformCanvas.value && stats.value.platform_distribution?.length) {
    if (platformChartInstance) {
      platformChartInstance.destroy()
    }

    const ctx = platformCanvas.value.getContext('2d')
    if (ctx) {
      const labels = stats.value.platform_distribution.map((p: any) => p.name)
      const data = stats.value.platform_distribution.map((p: any) => p.views)
      const colors = stats.value.platform_distribution.map((p: any) => p.color)

      platformChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels,
          datasets: [
            {
              data,
              backgroundColor: colors,
              borderWidth: 2,
              borderColor: '#FFFFFF',
              hoverOffset: 3,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '72%',
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#1E293B',
              padding: 8,
              cornerRadius: 8,
              callbacks: {
                label: (ctx) => {
                  const val = ctx.parsed
                  const total = (ctx.dataset.data as number[]).reduce((a, b) => a + b, 0)
                  const pct = total > 0 ? ((val / total) * 100).toFixed(1) : 0
                  return ` ${ctx.label}: ${new Intl.NumberFormat('id-ID').format(val)} views (${pct}%)`
                },
              },
            },
          },
        },
      })
    }
  }
}

function formatCurrency(val: number) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0)
}

function formatNumber(val: number) {
  return new Intl.NumberFormat('id-ID').format(val || 0)
}

function formatDate(dateStr: string) {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'request_baru': return { text: 'Request Baru', color: 'bg-blue-50 text-blue-700 border-blue-200' }
    case 'proses': return { text: 'Proses', color: 'bg-amber-50 text-amber-700 border-amber-200' }
    case 'selesai': return { text: 'Selesai', color: 'bg-teal-50 text-teal-700 border-teal-200' }
    case 'revisi': return { text: 'Revisi', color: 'bg-rose-50 text-rose-700 border-rose-200' }
    case 'ready_to_post': return { text: 'Ready to Post', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' }
    case 'sudah_diposting': return { text: 'Sudah Diposting', color: 'bg-purple-50 text-purple-700 border-purple-200' }
    default: return { text: status, color: 'bg-slate-100 text-slate-700 border-slate-200' }
  }
}

function getPlatformPillClass(platform: string) {
  switch (platform?.toLowerCase()) {
    case 'instagram': return 'bg-rose-50 text-rose-700 border-rose-200'
    case 'tiktok': return 'bg-slate-900 text-white'
    case 'youtube': return 'bg-red-50 text-red-700 border-red-200'
    default: return 'bg-slate-100 text-slate-700'
  }
}

onMounted(() => {
  loadData()
})

onBeforeUnmount(() => {
  if (trendChartInstance) trendChartInstance.destroy()
  if (platformChartInstance) platformChartInstance.destroy()
})
</script>

<template>
  <div class="max-w-7xl mx-auto pb-12 pt-1 space-y-5">

    <!-- ① Header Panel -->
    <div class="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200/80 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-xl font-bold text-slate-900 dark:text-white">
          Overview Sosial Media
        </h1>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Perencanaan konten, pelacakan performa tayang, dan target kuota marketing
        </p>
      </div>

      <div class="flex items-center gap-2 flex-wrap">
        <!-- Multi-Account Filter -->
        <div class="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Akun:</span>
          <select
            v-model="selectedAccountId"
            @change="loadData"
            class="bg-transparent text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-hidden cursor-pointer"
          >
            <option value="all">Semua Akun (Konsolidasi)</option>
            <option
              v-for="acc in stats.available_accounts || []"
              :key="acc.id"
              :value="acc.id"
            >
              {{ acc.account_handle || acc.account_name }} ({{ acc.platform }})
            </option>
          </select>
        </div>

        <div class="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
          <Calendar class="w-4 h-4 text-slate-400" />
          <input
            v-model="selectedMonth"
            type="month"
            @change="loadData"
            class="bg-transparent text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-hidden cursor-pointer"
          />
        </div>

        <button
          @click="loadData"
          class="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          title="Segarkan Data"
        >
          <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': loading }" />
        </button>

        <router-link
          v-if="authStore.hasPermission('socmed.manage')"
          to="/socmed/planning"
          class="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#E30613] text-white text-xs font-semibold rounded-lg hover:bg-[#C90510] transition-colors cursor-pointer"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>Buat Content Plan</span>
        </router-link>
      </div>
    </div>

    <!-- ② Perlu Tindakan (Jika Ada Overdue / Deadline) -->
    <div v-if="stats.upcoming_deadlines?.length > 0">
      <div class="flex items-center justify-between mb-2 px-0.5">
        <div class="flex items-center gap-2">
          <span
            v-if="stats.overview.overdue_count > 0"
            class="w-2 h-2 rounded-full bg-red-600"
          ></span>
          <h2 class="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            Perlu Tindakan &bull; Deadline Terdekat
          </h2>
          <span
            v-if="stats.overview.overdue_count > 0"
            class="text-[10px] font-bold px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200/60 dark:bg-red-950/40 dark:text-red-300 dark:border-red-900/40"
          >
            {{ stats.overview.overdue_count }} overdue
          </span>
        </div>
        <router-link
          to="/socmed/requests"
          class="text-xs font-medium text-slate-500 hover:text-[#E30613]"
        >
          Lihat semua request →
        </router-link>
      </div>

      <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
        <div
          v-for="item in stats.upcoming_deadlines.slice(0, 3)"
          :key="item.id"
          class="flex items-center gap-3 px-4 py-2.5"
        >
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-1.5 mb-0.5">
              <span class="text-[10px] font-semibold uppercase text-slate-400">
                {{ item.platform }} &bull; {{ item.pillar }}
              </span>
              <span v-if="item.is_overdue" class="text-[10px] font-bold text-red-600">
                &bull; Terlambat
              </span>
            </div>
            <p class="text-xs font-semibold text-slate-900 dark:text-white truncate">{{ item.title }}</p>
            <p class="text-[10.5px] text-slate-400 mt-0.5">
              Deadline: {{ formatDate(item.deadline_at) }} &bull; PIC: {{ item.assignee }}
            </p>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <span
              class="text-[10px] font-medium px-2 py-0.5 rounded-full border"
              :class="getStatusBadge(item.status).color"
            >
              {{ getStatusBadge(item.status).text }}
            </span>
            <router-link
              to="/socmed/requests"
              class="text-xs text-rose-600 hover:underline font-semibold"
            >
              Buka →
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- ③ KPI Summary Cards Row -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- Card 1: Pipeline Konten -->
      <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4">
        <span class="text-[11px] text-slate-400 uppercase font-semibold block mb-1">Pipeline Konten</span>
        <div class="flex items-baseline space-x-1">
          <span class="text-2xl font-bold text-slate-900 dark:text-white">{{ stats.overview.total_requests }}</span>
          <span class="text-xs text-slate-400">request</span>
        </div>
        <div class="mt-2.5 flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
          <span>Proses: <strong>{{ stats.overview.in_progress }}</strong></span>
          <span>Ready: <strong>{{ stats.overview.ready_to_post }}</strong></span>
          <span>Posted: <strong>{{ stats.overview.published }}</strong></span>
        </div>
      </div>

      <!-- Card 2: Views -->
      <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4">
        <div class="flex items-center justify-between">
          <span class="text-[11px] text-slate-400 uppercase font-semibold">Total Views</span>
          <span v-if="stats.overview.views_growth_pct > 0" class="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
            +{{ stats.overview.views_growth_pct }}%
          </span>
        </div>
        <div class="mt-1">
          <span class="text-2xl font-bold text-slate-900 dark:text-white">{{ formatNumber(stats.overview.total_views) }}</span>
        </div>
        <div class="mt-2.5 text-[11px] text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span>Rata-rata ER:</span>
          <strong class="text-rose-600">{{ stats.overview.avg_engagement_rate }}%</strong>
        </div>
      </div>

      <!-- Card 3: Tracking 7 Hari -->
      <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4">
        <span class="text-[11px] text-slate-400 uppercase font-semibold block mb-1">Pelacakan 7 Hari</span>
        <div class="flex items-baseline space-x-1">
          <span class="text-2xl font-bold text-slate-900 dark:text-white">{{ stats.overview.active_trackings }}</span>
          <span class="text-xs text-slate-400">konten aktif</span>
        </div>
        <div class="mt-2.5 text-[11px] text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
          <span>Dipantau berkala tiap 1–6 jam</span>
        </div>
      </div>

      <!-- Card 4: Budget KOL -->
      <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4">
        <span class="text-[11px] text-slate-400 uppercase font-semibold block mb-1">Realisasi Budget KOL</span>
        <div class="mt-1">
          <span class="text-xl font-bold text-slate-900 dark:text-white truncate block">
            {{ formatCurrency(stats.overview.net_to_kol) }}
          </span>
        </div>
        <div class="mt-2.5 text-[11px] text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span>{{ stats.overview.active_kols }} Influencer</span>
          <span>Pagu: {{ formatCurrency(stats.overview.endorsement_budget) }}</span>
        </div>
      </div>
    </div>

    <!-- ④ Grafik Tren Views & Pangsa Platform -->
    <div v-if="!isProductionTeam" class="grid grid-cols-1 lg:grid-cols-3 gap-5">

      <!-- Line Chart -->
      <div class="lg:col-span-2 bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 gap-2 mb-2">
          <div>
            <h2 class="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <TrendingUp class="w-4 h-4 text-rose-600" />
              <span>Tren Pergerakan Views Kumulatif</span>
            </h2>
            <p class="text-[11px] text-slate-400 mt-0.5">
              Perbandingan akumulasi penayangan bulan ini vs bulan lalu
            </p>
          </div>

          <!-- Clean Header Legend -->
          <div class="flex items-center space-x-3 text-xs">
            <span class="flex items-center space-x-1.5 text-slate-700 dark:text-slate-300 font-semibold">
              <span class="w-2.5 h-2.5 rounded-full bg-[#E30613] inline-block"></span>
              <span>{{ stats.views_trend?.current_month_name || 'Bulan Ini' }}</span>
            </span>
            <span class="flex items-center space-x-1.5 text-slate-400">
              <span class="w-3 border-t-2 border-dashed border-slate-400 inline-block"></span>
              <span>{{ stats.views_trend?.last_month_name || 'Bulan Lalu' }}</span>
            </span>
          </div>
        </div>

        <div class="h-60 w-full relative">
          <canvas ref="trendCanvas"></canvas>
        </div>
      </div>

      <!-- Doughnut Chart: Pangsa Platform -->
      <div class="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200/80 dark:border-slate-800 flex flex-col justify-between">
        <div class="pb-3 border-b border-slate-100 dark:border-slate-800">
          <h2 class="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <PieChartIcon class="w-4 h-4 text-slate-600 dark:text-slate-300" />
            <span>Pangsa Saluran Platform</span>
          </h2>
          <p class="text-[11px] text-slate-400 mt-0.5">
            Distribusi views per saluran sosmed
          </p>
        </div>

        <!-- Doughnut Canvas -->
        <div class="relative flex items-center justify-center my-2">
          <div class="h-40 w-40 relative">
            <canvas ref="platformCanvas"></canvas>
          </div>
          <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
            <span class="text-[10px] uppercase font-bold text-slate-400">Total Views</span>
            <span class="text-sm font-bold text-slate-900 dark:text-white">
              {{ formatNumber(grandTotalPlatformViews) }}
            </span>
          </div>
        </div>

        <!-- List Breakdown -->
        <div class="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div
            v-for="p in stats.platform_distribution"
            :key="p.platform"
            class="flex items-center justify-between text-xs"
          >
            <div class="flex items-center space-x-2">
              <span class="w-2.5 h-2.5 rounded-full" :style="{ backgroundColor: p.color }"></span>
              <span class="font-medium text-slate-700 dark:text-slate-300">{{ p.name }}</span>
            </div>
            <div class="font-mono text-[11px] text-slate-600 dark:text-slate-400">
              <span class="font-bold text-slate-900 dark:text-white">{{ formatNumber(p.views) }}</span>
              <span>({{ p.percentage }}%)</span>
            </div>
          </div>
        </div>
      </div>

    </div>

    <!-- ⑤ Top 3 Konten Bulan Ini -->
    <div v-if="!isProductionTeam && stats.top_content?.length > 0" class="space-y-3">
      <div class="flex items-center justify-between px-0.5">
        <div>
          <h2 class="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Flame class="w-4 h-4 text-amber-500" />
            <span>Top 3 Konten Bulan Ini</span>
          </h2>
          <p class="text-[11px] text-slate-400 mt-0.5">
            Konten dengan perolehan views dan interaksi tertinggi
          </p>
        </div>

        <router-link
          to="/socmed/insights"
          class="text-xs font-semibold text-rose-600 hover:underline flex items-center gap-1"
        >
          <span>Semua insight</span>
          <ArrowUpRight class="w-3.5 h-3.5" />
        </router-link>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          v-for="item in stats.top_content"
          :key="item.id"
          class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition"
        >
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-1.5">
                <span class="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {{ item.rank }}
                </span>
                <span
                  class="text-[10px] font-semibold uppercase px-2 py-0.5 rounded border"
                  :class="getPlatformPillClass(item.platform)"
                >
                  {{ item.platform }} &bull; {{ item.format }}
                </span>
              </div>

              <span
                class="text-[10px] font-semibold px-2 py-0.5 rounded"
                :style="{ color: item.pillar_color, backgroundColor: `${item.pillar_color}15` }"
              >
                {{ item.pillar_name }}
              </span>
            </div>

            <h3 class="font-bold text-xs text-slate-900 dark:text-white line-clamp-2 leading-relaxed">
              {{ item.title }}
            </h3>

            <p class="text-[10.5px] text-slate-400">
              Tayang: {{ item.posted_at }}
            </p>
          </div>

          <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <div class="flex items-center space-x-3">
              <span class="font-bold text-slate-900 dark:text-white flex items-center gap-1">
                <Eye class="w-3.5 h-3.5 text-slate-400" />
                {{ formatNumber(item.views) }}
              </span>
              <span class="font-bold text-rose-600">
                {{ item.er }}% ER
              </span>
            </div>

            <a
              v-if="item.post_url"
              :href="item.post_url"
              target="_blank"
              class="text-slate-500 hover:text-rose-600 font-semibold inline-flex items-center gap-0.5 text-xs"
            >
              <span>Buka</span>
              <ExternalLink class="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </div>

    <!-- ⑥ Realisasi Kuota Pillar -->
    <div v-if="stats.pillars_quota?.length > 0 && !isProductionTeam" class="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-3">
      <div class="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h2 class="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Layers class="w-4 h-4 text-slate-600 dark:text-slate-300" />
            <span>Realisasi Kuota Content Pillar</span>
          </h2>
          <p class="text-[11px] text-slate-400 mt-0.5">
            Target jumlah konten bulanan per pillar
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div
          v-for="pillar in stats.pillars_quota"
          :key="pillar.id"
          class="p-3 rounded-lg border border-slate-200/70 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex flex-col justify-between space-y-2"
        >
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-1.5">
              <span class="w-2 h-2 rounded-full" :style="{ backgroundColor: pillar.color }"></span>
              <span class="text-xs font-semibold text-slate-800 dark:text-slate-200">{{ pillar.name }}</span>
            </div>
            <span class="text-[10px] font-mono text-slate-500">
              {{ pillar.percentage }}%
            </span>
          </div>

          <div class="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
            <div
              class="h-full rounded-full"
              :style="{ width: `${Math.min(pillar.percentage, 100)}%`, backgroundColor: pillar.color }"
            ></div>
          </div>

          <div class="flex items-center justify-between text-[10.5px] text-slate-500">
            <span>Target: {{ pillar.target_quota }}</span>
            <span class="font-semibold text-slate-900 dark:text-white">{{ pillar.current_count }} konten</span>
          </div>
        </div>
      </div>
    </div>

    <!-- ⑦ Activity Log -->
    <div v-if="stats.recent_logs?.length > 0">
      <button
        @click="logsExpanded = !logsExpanded"
        class="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 mb-2 cursor-pointer font-medium"
      >
        <ChevronDown
          class="w-3.5 h-3.5 transition-transform"
          :class="logsExpanded ? 'rotate-0' : '-rotate-90'"
        />
        <span>Aktivitas Perubahan Status ({{ stats.recent_logs.length }})</span>
      </button>

      <div
        v-if="logsExpanded"
        class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800"
      >
        <div
          v-for="log in stats.recent_logs.slice(0, 4)"
          :key="log.id"
          class="px-4 py-2.5 text-xs space-y-0.5"
        >
          <div class="flex items-center justify-between">
            <span class="font-semibold text-slate-800 dark:text-slate-200">{{ log.user_name }}</span>
            <span class="text-[10px] text-slate-400">{{ formatDate(log.changed_at) }}</span>
          </div>
          <p class="text-[11px] text-slate-600 dark:text-slate-300">
            {{ log.request_title }}:
            <span class="text-slate-400">{{ log.from_status }}</span>
            → <span class="font-semibold text-slate-800 dark:text-slate-200">{{ log.to_status }}</span>
          </p>
        </div>
      </div>
    </div>

  </div>
</template>
