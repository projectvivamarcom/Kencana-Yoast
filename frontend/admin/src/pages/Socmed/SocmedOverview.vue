<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  Calendar,
  RefreshCw,
  Plus,
  ChevronDown,
  TrendingUp,
  Award,
  Eye,
  Heart,
  Share2,
  ExternalLink,
  Flame,
  PieChart as PieChartIcon,
  Sparkles,
  ArrowUpRight
} from 'lucide-vue-next'
import { Chart, registerables } from 'chart.js'
import { socmedApi } from '../../services/socmedApi'
import { useAuthStore } from '../../stores/authStore'

Chart.register(...registerables)

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(true)
const selectedMonth = ref(new Date().toISOString().substring(0, 7))
const logsExpanded = ref(false)

// Canvas Refs
const trendCanvas = ref<HTMLCanvasElement | null>(null)
const platformCanvas = ref<HTMLCanvasElement | null>(null)

let trendChartInstance: Chart | null = null
let platformChartInstance: Chart | null = null

// Computed role helpers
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

async function loadData() {
  loading.value = true
  try {
    const res = await socmedApi.getOverview(selectedMonth.value)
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
      const gradient = ctx.createLinearGradient(0, 0, 0, 300)
      gradient.addColorStop(0, 'rgba(225, 29, 72, 0.22)')
      gradient.addColorStop(1, 'rgba(225, 29, 72, 0.0)')

      trendChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
          labels: stats.value.views_trend.labels,
          datasets: [
            {
              label: stats.value.views_trend.current_month_name || 'Bulan Ini',
              data: stats.value.views_trend.current_month,
              borderColor: '#E11D48',
              backgroundColor: gradient,
              borderWidth: 2.5,
              tension: 0.35,
              fill: true,
              pointBackgroundColor: '#E11D48',
              pointBorderColor: '#FFFFFF',
              pointBorderWidth: 1.5,
              pointRadius: 3,
              pointHoverRadius: 6,
            },
            {
              label: stats.value.views_trend.last_month_name || 'Bulan Lalu',
              data: stats.value.views_trend.last_month,
              borderColor: '#94A3B8',
              borderWidth: 1.8,
              borderDash: [5, 5],
              tension: 0.35,
              fill: false,
              pointRadius: 0,
              pointHoverRadius: 4,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: {
            mode: 'index',
            intersect: false,
          },
          plugins: {
            legend: {
              position: 'top',
              align: 'end',
              labels: {
                boxWidth: 10,
                boxHeight: 10,
                usePointStyle: true,
                pointStyle: 'circle',
                font: { size: 11, weight: 'bold' },
                color: '#64748B',
              },
            },
            tooltip: {
              backgroundColor: '#0F172A',
              titleFont: { size: 12, weight: 'bold' },
              bodyFont: { size: 11 },
              padding: 10,
              cornerRadius: 10,
              callbacks: {
                label: (ctx) => {
                  const val = ctx.parsed.y
                  return ` ${ctx.dataset.label}: ${new Intl.NumberFormat('id-ID').format(val || 0)} views`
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
              border: { dash: [4, 4] },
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

  // 2. Doughnut Chart: Share Platform (Instagram, TikTok, YouTube)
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
              hoverOffset: 6,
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
              backgroundColor: '#0F172A',
              padding: 10,
              cornerRadius: 10,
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
    case 'request_baru': return { text: 'Request Baru', color: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300' }
    case 'proses': return { text: 'Proses Produksi', color: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300' }
    case 'selesai': return { text: 'Selesai', color: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/40 dark:text-teal-300' }
    case 'revisi': return { text: 'Perlu Revisi', color: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300' }
    case 'ready_to_post': return { text: 'Ready to Post', color: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300' }
    case 'sudah_diposting': return { text: 'Sudah Diposting', color: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300' }
    default: return { text: status, color: 'bg-slate-100 text-slate-700 border-slate-200' }
  }
}

function getPlatformBadge(platform: string) {
  switch (platform?.toLowerCase()) {
    case 'instagram':
      return { label: 'Instagram', cls: 'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-950/40 dark:border-rose-900/40' }
    case 'tiktok':
      return { label: 'TikTok', cls: 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' }
    case 'youtube':
      return { label: 'YouTube', cls: 'bg-red-50 text-red-600 border-red-200 dark:bg-red-950/40 dark:border-red-900/40' }
    default:
      return { label: platform || 'Sosmed', cls: 'bg-slate-100 text-slate-700' }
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
  <div class="max-w-7xl mx-auto pb-12 px-0 space-y-6">

    <!-- ① Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
      <div>
        <h1 class="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <span>Overview Sosial Media</span>
          <span class="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-400">
            Analytics &amp; Planning
          </span>
        </h1>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Monitoring performa konten, pertumbuhan audiens, dan siklus produksi PT Kencana Maju Bersama
        </p>
      </div>

      <div class="flex items-center gap-2">
        <!-- Month Picker -->
        <div class="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
          <Calendar class="w-4 h-4 text-slate-400" />
          <input
            v-model="selectedMonth"
            type="month"
            @change="loadData"
            class="bg-transparent text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-hidden"
          />
        </div>

        <!-- Refresh -->
        <button
          @click="loadData"
          class="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
          title="Segarkan Data"
        >
          <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': loading }" />
        </button>

        <!-- CTA: Buat Content Plan -->
        <router-link
          v-if="authStore.hasPermission('socmed.manage')"
          to="/socmed/planning"
          class="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E30613] text-white text-xs font-semibold rounded-xl hover:bg-[#C90510] transition-colors cursor-pointer shadow-xs"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>Buat Content Plan</span>
        </router-link>
      </div>
    </div>

    <!-- ② Blok "Perlu Tindakan" -->
    <div v-if="stats.upcoming_deadlines?.length > 0">
      <div class="flex items-center justify-between mb-2">
        <div class="flex items-center gap-2">
          <span
            v-if="stats.overview.overdue_count > 0"
            class="w-2 h-2 rounded-full bg-red-500 animate-pulse"
          ></span>
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Perlu Tindakan &amp; Mendekati Deadline</h2>
          <span
            v-if="stats.overview.overdue_count > 0"
            class="text-xs text-red-600 dark:text-red-400 font-medium"
          >
            {{ stats.overview.overdue_count }} overdue
          </span>
        </div>
        <router-link
          to="/socmed/requests"
          class="text-xs text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
        >
          Lihat semua request →
        </router-link>
      </div>

      <!-- List items (max 5) -->
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 shadow-2xs">
        <div
          v-for="item in stats.upcoming_deadlines.slice(0, 4)"
          :key="item.id"
          class="flex items-center gap-3 px-4 py-3"
        >
          <span
            :class="item.is_overdue
              ? 'w-1.5 h-10 rounded-full bg-red-500 shrink-0'
              : 'w-1.5 h-10 rounded-full bg-slate-200 dark:bg-slate-700 shrink-0'"
          ></span>

          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-1.5 mb-0.5">
              <span class="text-xs text-slate-400 font-medium uppercase">{{ item.platform }} &bull; {{ item.pillar }}</span>
              <span v-if="item.is_overdue" class="text-[10px] font-semibold text-red-600 dark:text-red-400">Overdue</span>
            </div>
            <p class="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{{ item.title }}</p>
            <p class="text-[11px] text-slate-400 mt-0.5">
              Deadline:
              <span :class="item.is_overdue ? 'text-red-600 font-medium' : ''">{{ formatDate(item.deadline_at) }}</span>
              &bull; PIC: <span class="text-slate-700 dark:text-slate-300 font-medium">{{ item.assignee }}</span>
            </p>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <span
              class="text-[10px] font-medium px-2.5 py-0.5 rounded-full border"
              :class="getStatusBadge(item.status).color"
            >
              {{ getStatusBadge(item.status).text }}
            </span>
            <router-link
              to="/socmed/requests"
              class="text-[11px] text-rose-600 hover:text-rose-700 font-semibold"
            >
              Buka →
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- ③ KPI Cards Row -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- Card 1: Pipeline Konten -->
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4.5 shadow-2xs">
        <p class="text-[11px] text-slate-400 uppercase font-semibold tracking-wider mb-1">Pipeline Konten</p>
        <p class="text-2xl font-black text-slate-900 dark:text-white mb-2">{{ stats.overview.total_requests }}</p>
        <div class="flex h-2 rounded-full overflow-hidden gap-0.5 bg-slate-100 dark:bg-slate-800">
          <div
            class="bg-amber-400"
            :style="{ width: `${stats.overview.total_requests > 0 ? (stats.overview.in_progress / stats.overview.total_requests * 100) : 0}%` }"
          ></div>
          <div
            class="bg-emerald-400"
            :style="{ width: `${stats.overview.total_requests > 0 ? (stats.overview.ready_to_post / stats.overview.total_requests * 100) : 0}%` }"
          ></div>
          <div
            class="bg-purple-500"
            :style="{ width: `${stats.overview.total_requests > 0 ? (stats.overview.published / stats.overview.total_requests * 100) : 0}%` }"
          ></div>
        </div>
        <div class="flex items-center justify-between text-[10.5px] text-slate-400 mt-2">
          <span>Proses {{ stats.overview.in_progress }}</span>
          <span>Ready {{ stats.overview.ready_to_post }}</span>
          <span>Posted {{ stats.overview.published }}</span>
        </div>
      </div>

      <!-- Card 2: Total Views & Growth -->
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4.5 shadow-2xs">
        <div class="flex items-center justify-between mb-1">
          <p class="text-[11px] text-slate-400 uppercase font-semibold tracking-wider">Total Views Tayang</p>
          <span
            v-if="stats.overview.views_growth_pct > 0"
            class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 flex items-center space-x-0.5"
          >
            <TrendingUp class="w-3 h-3" />
            <span>+{{ stats.overview.views_growth_pct }}%</span>
          </span>
        </div>
        <p class="text-2xl font-black text-slate-900 dark:text-white">{{ formatNumber(stats.overview.total_views) }}</p>
        <p class="text-[11px] text-slate-400 mt-2">
          Rata-rata ER: <span class="font-bold text-rose-600">{{ stats.overview.avg_engagement_rate }}%</span>
        </p>
      </div>

      <!-- Card 3: Tracking Insight 7 Hari -->
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4.5 shadow-2xs">
        <p class="text-[11px] text-slate-400 uppercase font-semibold tracking-wider mb-1">Tracking Insight 7 Hari</p>
        <p class="text-2xl font-black text-slate-900 dark:text-white">{{ stats.overview.active_trackings }}</p>
        <p class="text-[11px] text-slate-400 mt-2 flex items-center space-x-1">
          <Sparkles class="w-3.5 h-3.5 text-blue-500" />
          <span>Postingan aktif dipantau berkala</span>
        </p>
      </div>

      <!-- Card 4: Budget KOL / Endorsement -->
      <div class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4.5 shadow-2xs">
        <p class="text-[11px] text-slate-400 uppercase font-semibold tracking-wider mb-1">Realisasi Budget KOL</p>
        <p class="text-2xl font-black text-slate-900 dark:text-white">{{ formatCurrency(stats.overview.net_to_kol) }}</p>
        <p class="text-[11px] text-slate-400 mt-2">
          dari total {{ formatCurrency(stats.overview.endorsement_budget) }} ({{ stats.overview.active_kols }} KOL)
        </p>
      </div>
    </div>

    <!-- ④ VISUALISASI GRAFIK: Tren Views Harian & Share Platform -->
    <div v-if="!isProductionTeam" class="grid grid-cols-1 lg:grid-cols-3 gap-6">

      <!-- Grafik Garis Tren Views Harian (2 Kolom) -->
      <div class="lg:col-span-2 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs flex flex-col justify-between">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-3">
          <div>
            <h2 class="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <TrendingUp class="w-4 h-4 text-rose-600" />
              <span>Grafik Pergerakan Views Kumulatif Harian</span>
            </h2>
            <p class="text-[11px] text-slate-400 mt-0.5">
              Perbandingan tren pertumbuhan impresi &amp; views bulan ini terhadap bulan sebelumnya
            </p>
          </div>

          <span class="text-[11px] font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg">
            {{ stats.views_trend?.current_month_name }}
          </span>
        </div>

        <div class="h-64 sm:h-72 w-full relative">
          <canvas ref="trendCanvas"></canvas>
        </div>
      </div>

      <!-- Share Platform: Instagram vs TikTok vs YouTube (1 Kolom) -->
      <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs flex flex-col justify-between">
        <div class="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 mb-3">
          <div>
            <h2 class="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <PieChartIcon class="w-4 h-4 text-blue-600" />
              <span>Pangsa Platform</span>
            </h2>
            <p class="text-[11px] text-slate-400 mt-0.5">
              Kontribusi views antar channel
            </p>
          </div>
        </div>

        <!-- Doughnut Canvas -->
        <div class="h-44 w-full relative mb-3">
          <canvas ref="platformCanvas"></canvas>
        </div>

        <!-- Breakdown List -->
        <div class="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div
            v-for="p in stats.platform_distribution"
            :key="p.platform"
            class="flex items-center justify-between text-xs"
          >
            <div class="flex items-center space-x-2">
              <span class="w-2.5 h-2.5 rounded-full" :style="{ backgroundColor: p.color }"></span>
              <span class="font-semibold text-slate-700 dark:text-slate-300">{{ p.name }}</span>
            </div>
            <div class="flex items-center space-x-2 font-mono text-[11px]">
              <span class="font-bold text-slate-900 dark:text-white">{{ formatNumber(p.views) }}</span>
              <span class="text-slate-400">({{ p.percentage }}%)</span>
            </div>
          </div>
        </div>
      </div>

    </div>

    <!-- ⑤ TOP CONTENT HIGHLIGHT: 3 Konten Terbaik Bulan Ini -->
    <div v-if="!isProductionTeam && stats.top_content?.length > 0" class="space-y-3">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Flame class="w-4 h-4 text-amber-500" />
            <span>Top 3 Konten Terbaik Bulan Ini</span>
          </h2>
          <p class="text-[11px] text-slate-400">
            Postingan dengan views dan interaksi audiens tertinggi di saluran media sosial Kencana
          </p>
        </div>

        <router-link
          to="/socmed/insights"
          class="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center space-x-1"
        >
          <span>Lihat Semua Insight</span>
          <ArrowUpRight class="w-3.5 h-3.5" />
        </router-link>
      </div>

      <!-- Grid 3 Top Content -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          v-for="item in stats.top_content"
          :key="item.id"
          class="p-4.5 rounded-2xl border bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 shadow-2xs flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition"
        >
          <div class="space-y-2.5">
            <!-- Header Badges -->
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-1.5">
                <span
                  class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shadow-2xs"
                  :class="item.rank === 1
                    ? 'bg-amber-100 text-amber-800 border border-amber-300'
                    : (item.rank === 2 ? 'bg-slate-200 text-slate-700 border border-slate-300' : 'bg-orange-100 text-orange-800 border border-orange-300')"
                >
                  #{{ item.rank }}
                </span>
                <span
                  class="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md border"
                  :class="getPlatformBadge(item.platform).cls"
                >
                  {{ item.platform }} &bull; {{ item.format }}
                </span>
              </div>

              <span
                class="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                :style="{ color: item.pillar_color, backgroundColor: `${item.pillar_color}15` }"
              >
                {{ item.pillar_name }}
              </span>
            </div>

            <!-- Title -->
            <h3 class="font-bold text-sm text-slate-900 dark:text-white line-clamp-2 leading-snug">
              {{ item.title }}
            </h3>

            <p class="text-[10.5px] text-slate-400">
              Tayang: {{ item.posted_at }}
            </p>
          </div>

          <!-- Metrics Footer -->
          <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div class="flex items-center space-x-3 text-xs">
              <div class="flex items-center space-x-1 text-slate-800 dark:text-slate-100 font-bold">
                <Eye class="w-3.5 h-3.5 text-slate-400" />
                <span>{{ formatNumber(item.views) }}</span>
              </div>
              <div class="flex items-center space-x-1 text-rose-600 font-bold">
                <Flame class="w-3.5 h-3.5" />
                <span>{{ item.er }}% ER</span>
              </div>
            </div>

            <a
              v-if="item.post_url"
              :href="item.post_url"
              target="_blank"
              class="text-xs text-rose-600 hover:underline flex items-center space-x-1 font-semibold"
              title="Buka postingan live"
            >
              <span>Lihat</span>
              <ExternalLink class="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </div>

    <!-- ⑥ Kuota Pillar — chips (hanya non-production) -->
    <div v-if="stats.pillars_quota?.length > 0 && !isProductionTeam" class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs">
      <div class="flex items-center justify-between mb-3">
        <div>
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Realisasi Kuota Pillar Bulan Ini</h2>
          <p class="text-[11px] text-slate-400">Standar komposisi pillar marketing Kencana berdasarkan panduan resmi</p>
        </div>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div
          v-for="pillar in stats.pillars_quota"
          :key="pillar.id"
          class="p-3 rounded-xl border flex flex-col justify-between space-y-2"
          :class="(pillar.current_count ?? pillar.actual) >= (pillar.target_quota ?? pillar.target)
            ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/40 text-emerald-800 dark:text-emerald-300'
            : 'bg-slate-50/50 dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-700/70 text-slate-700 dark:text-slate-300'"
        >
          <div class="flex items-center justify-between">
            <span class="text-xs font-bold truncate" :style="{ color: pillar.color }">{{ pillar.name }}</span>
            <span class="text-[10px] font-mono font-bold">{{ pillar.percentage }}%</span>
          </div>

          <div class="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
            <div
              class="h-full rounded-full transition-all"
              :style="{ width: `${Math.min(pillar.percentage, 100)}%`, backgroundColor: pillar.color }"
            ></div>
          </div>

          <div class="text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
            <span>Target: {{ pillar.target_quota }}</span>
            <span class="font-bold text-slate-800 dark:text-slate-100">{{ pillar.current_count }} konten</span>
          </div>
        </div>
      </div>
    </div>

    <!-- ⑦ Activity Log — collapsed by default -->
    <div v-if="stats.recent_logs?.length > 0">
      <button
        @click="logsExpanded = !logsExpanded"
        class="flex items-center gap-2 text-xs text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 mb-2 cursor-pointer"
      >
        <ChevronDown
          class="w-3.5 h-3.5 transition-transform"
          :class="logsExpanded ? 'rotate-0' : '-rotate-90'"
        />
        <span>Aktivitas Perubahan Status Terbaru ({{ stats.recent_logs.length }})</span>
      </button>

      <div
        v-if="logsExpanded"
        class="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 shadow-2xs"
      >
        <div
          v-for="log in stats.recent_logs.slice(0, 4)"
          :key="log.id"
          class="px-4 py-3 text-xs space-y-0.5"
        >
          <div class="flex items-center justify-between">
            <span class="font-semibold text-slate-800 dark:text-slate-200">{{ log.user_name }}</span>
            <span class="text-[10px] text-slate-400">{{ formatDate(log.changed_at) }}</span>
          </div>
          <p class="text-[11px] text-slate-600 dark:text-slate-300">
            Mengubah status
            <span class="font-medium text-slate-900 dark:text-white">{{ log.request_title }}</span>:
            <span class="font-semibold text-slate-500">{{ log.from_status }}</span>
            → <span class="font-bold text-rose-600 dark:text-rose-400">{{ log.to_status }}</span>
          </p>
          <p
            v-if="log.note"
            class="text-[10.5px] italic text-slate-500 bg-slate-50 dark:bg-slate-800/80 p-1.5 rounded-lg border border-slate-100 dark:border-slate-700/60"
          >
            "{{ log.note }}"
          </p>
        </div>
      </div>
    </div>

  </div>
</template>
