<script setup lang="ts">
import { ref, computed, onMounted, watch, onBeforeUnmount } from 'vue'
import { 
  Users, 
  Eye, 
  Activity, 
  Layers, 
  Smartphone, 
  Monitor, 
  Tablet, 
  ExternalLink, 
  HelpCircle, 
  CheckCircle2, 
  AlertTriangle,
  RefreshCw,
  Globe,
  Search,
  MapPin,
  Compass
} from 'lucide-vue-next'
import { Chart, registerables } from 'chart.js'
import { dashboardService } from '../services/dashboard.service'

Chart.register(...registerables)

const activePeriod = ref<'7d' | '14d' | '30d'>('30d')
const sideTab = ref<'cities' | 'channels'>('cities')
const isLoading = ref(true)
const showSetupGuide = ref(false)
const analyticsData = ref<any>(null)

const trendCanvas = ref<HTMLCanvasElement | null>(null)
const deviceCanvas = ref<HTMLCanvasElement | null>(null)

const pageSearchQuery = ref('')

const publicWebsiteUrl = computed(() => {
  if (typeof window !== 'undefined') {
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return `${window.location.protocol}//${window.location.hostname}:3000`
    }
    return window.location.origin
  }
  return 'https://kencanaindonesia.co.id'
})

const getPublicPageUrl = (path?: string) => {
  if (!path) return publicWebsiteUrl.value
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${publicWebsiteUrl.value}${normalizedPath}`
}

const filteredPages = computed(() => {
  const list = analyticsData.value?.top_pages || []
  if (!pageSearchQuery.value.trim()) return list
  const q = pageSearchQuery.value.toLowerCase()
  return list.filter((p: any) => 
    p.path.toLowerCase().includes(q) || 
    (p.title && p.title.toLowerCase().includes(q))
  )
})

let trendChartInstance: Chart | null = null
let deviceChartInstance: Chart | null = null

const fetchReport = async (options?: any) => {
  const isSilent = options === true || (typeof options === 'object' && options !== null && !(options instanceof Event) && Boolean(options.silent))
  try {
    if (!isSilent) isLoading.value = true
    const res = await dashboardService.fetchAnalytics(activePeriod.value)
    analyticsData.value = res?.data || null
    renderCharts(isSilent)
  } catch (err) {
    console.warn('Gagal memuat data Google Analytics:', err)
  } finally {
    if (!isSilent) isLoading.value = false
  }
}

const renderTrendChart = (silent: boolean = false) => {
  if (!trendCanvas.value || !analyticsData.value?.daily_trend) return

  const trend = analyticsData.value.daily_trend
  const labels = trend.map((t: any) => t.label)
  const pageviews = trend.map((t: any) => t.pageviews)
  const users = trend.map((t: any) => t.users)

  // Silent update in place: prevents canvas flicker and layout jumps
  if (silent && trendChartInstance) {
    trendChartInstance.data.labels = labels
    if (trendChartInstance.data.datasets[0]) {
      trendChartInstance.data.datasets[0].data = pageviews
    }
    if (trendChartInstance.data.datasets[1]) {
      trendChartInstance.data.datasets[1].data = users
    }
    trendChartInstance.update('none')
    return
  }

  if (trendChartInstance) {
    trendChartInstance.destroy()
    trendChartInstance = null
  }

  const ctx = trendCanvas.value.getContext('2d')
  if (!ctx) return

  // Gradient fill for Pageviews (Kencana Red)
  const redGradient = ctx.createLinearGradient(0, 0, 0, 240)
  redGradient.addColorStop(0, 'rgba(227, 6, 19, 0.25)')
  redGradient.addColorStop(1, 'rgba(227, 6, 19, 0.01)')

  // Gradient fill for Users (Blue)
  const blueGradient = ctx.createLinearGradient(0, 0, 0, 240)
  blueGradient.addColorStop(0, 'rgba(59, 130, 246, 0.20)')
  blueGradient.addColorStop(1, 'rgba(59, 130, 246, 0.01)')

  trendChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Total Tayangan (Pageviews)',
          data: pageviews,
          borderColor: '#E30613',
          backgroundColor: redGradient,
          fill: true,
          tension: 0.35,
          borderWidth: 2.5,
          pointRadius: trend.length > 14 ? 2 : 3.5,
          pointHoverRadius: 6,
          pointBackgroundColor: '#E30613',
        },
        {
          label: 'Pengunjung Unik (Users)',
          data: users,
          borderColor: '#3B82F6',
          backgroundColor: blueGradient,
          fill: true,
          tension: 0.35,
          borderWidth: 2,
          pointRadius: trend.length > 14 ? 1.5 : 3,
          pointHoverRadius: 5,
          pointBackgroundColor: '#3B82F6',
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false
      },
      plugins: {
        legend: {
          display: true,
          position: 'top',
          align: 'end',
          labels: {
            boxWidth: 12,
            usePointStyle: true,
            pointStyle: 'circle',
            font: { size: 11, weight: 'bold' }
          }
        },
        tooltip: {
          backgroundColor: 'rgba(15, 23, 42, 0.95)',
          padding: 10,
          cornerRadius: 8,
          titleFont: { size: 12, weight: 'bold' },
          bodyFont: { size: 11 },
          callbacks: {
            label: (context) => ` ${context.dataset.label}: ${(context.parsed.y ?? 0).toLocaleString('id-ID')}`
          }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 10 } }
        },
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(226, 232, 240, 0.6)' },
          ticks: { font: { size: 10 } }
        }
      }
    }
  })
}

const renderDeviceChart = (silent: boolean = false) => {
  if (!deviceCanvas.value || !analyticsData.value?.devices) return

  const devices = analyticsData.value.devices || {}
  const dataValues = [
    devices.mobile ?? 72, 
    devices.desktop ?? 24, 
    devices.tablet ?? 4
  ]

  // Silent update in place: prevents doughnut flicker and layout shift
  if (silent && deviceChartInstance) {
    if (deviceChartInstance.data.datasets[0]) {
      deviceChartInstance.data.datasets[0].data = dataValues
    }
    deviceChartInstance.update('none')
    return
  }

  if (deviceChartInstance) {
    deviceChartInstance.destroy()
    deviceChartInstance = null
  }

  const ctx = deviceCanvas.value.getContext('2d')
  if (!ctx) return

  deviceChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Mobile (HP)', 'Desktop', 'Tablet'],
      datasets: [
        {
          data: dataValues,
          backgroundColor: ['#E30613', '#3B82F6', '#F59E0B'],
          borderWidth: 2,
          hoverOffset: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '72%',
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: (context) => ` ${context.label}: ${context.parsed}%`
          }
        }
      }
    }
  })
}

const renderCharts = (silent: boolean = false) => {
  if (silent) {
    renderTrendChart(true)
    renderDeviceChart(true)
  } else {
    setTimeout(() => {
      renderTrendChart(false)
      renderDeviceChart(false)
    }, 100)
  }
}

watch(activePeriod, () => {
  fetchReport()
})

let analyticsPollTimer: any = null

onMounted(() => {
  fetchReport()
  // Silent background auto-refresh every 30 seconds for live Google/Internal Analytics
  analyticsPollTimer = setInterval(() => {
    fetchReport(true)
  }, 30000)
})

onBeforeUnmount(() => {
  if (analyticsPollTimer) {
    clearInterval(analyticsPollTimer)
    analyticsPollTimer = null
  }
  if (trendChartInstance) trendChartInstance.destroy()
  if (deviceChartInstance) deviceChartInstance.destroy()
})
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden transition-all">
    <!-- Header -->
    <div class="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div class="flex items-center space-x-3">
        <div class="w-9 h-9 rounded-xl bg-red-50 dark:bg-red-950/40 text-[#E30613] dark:text-red-400 flex items-center justify-center shrink-0">
          <Globe class="w-5 h-5" />
        </div>
        <div>
          <div class="flex items-center space-x-2 flex-wrap gap-y-1">
            <h2 class="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white tracking-tight">
              Trafik Pengunjung Website
            </h2>
            <!-- Status Badge -->
            <span 
              v-if="analyticsData?.is_live"
              class="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60"
            >
              <CheckCircle2 class="w-3 h-3 text-emerald-600" />
              <span>Live Pelacak Kencana</span>
            </span>
            <span 
              v-if="analyticsData?.ga_id"
              class="hidden sm:inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/60"
            >
              <span>GA4: {{ analyticsData.ga_id }} Aktif</span>
            </span>
            <span 
              v-if="analyticsData?.gtm_id"
              class="hidden md:inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/60"
            >
              <span>GTM: {{ analyticsData.gtm_id }} Terpasang</span>
            </span>
            <span 
              v-else-if="!analyticsData?.ga_id"
              class="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/60"
            >
              <AlertTriangle class="w-3 h-3 text-amber-600" />
              <span>Mode Pratinjau</span>
            </span>
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Statistik tayangan halaman publik dan perilaku pengunjung situs resmi Kencana
          </p>
        </div>
      </div>

      <!-- Controls: Period Selector & Refresh -->
      <div class="flex items-center space-x-2 self-start md:self-auto shrink-0 flex-wrap gap-y-2">
        <!-- Period Switcher -->
        <div class="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-semibold">
          <button
            @click="activePeriod = '7d'"
            :class="activePeriod === '7d' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'"
            class="px-2.5 py-1 rounded-lg transition-all cursor-pointer"
          >
            7 Hari
          </button>
          <button
            @click="activePeriod = '14d'"
            :class="activePeriod === '14d' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'"
            class="px-2.5 py-1 rounded-lg transition-all cursor-pointer"
          >
            14 Hari
          </button>
          <button
            @click="activePeriod = '30d'"
            :class="activePeriod === '30d' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900'"
            class="px-2.5 py-1 rounded-lg transition-all cursor-pointer"
          >
            30 Hari
          </button>
        </div>

        <!-- Setup Guide Toggle -->
        <button
          @click="showSetupGuide = !showSetupGuide"
          class="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white bg-slate-100 dark:bg-slate-800 rounded-xl transition-all cursor-pointer"
          :title="showSetupGuide ? 'Tutup panduan setup' : 'Lihat panduan integrasi GA4'"
        >
          <HelpCircle class="w-4 h-4" />
        </button>

        <!-- Refresh Button -->
        <button
          @click="fetchReport"
          :disabled="isLoading"
          class="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white bg-slate-100 dark:bg-slate-800 rounded-xl transition-all disabled:opacity-50 cursor-pointer"
          title="Segarkan data analitik"
        >
          <RefreshCw class="w-4 h-4" :class="{ 'animate-spin text-[#E30613]': isLoading }" />
        </button>
      </div>
    </div>

    <!-- Setup Guide Banner (Collapsible) -->
    <div 
      v-if="showSetupGuide || (!analyticsData?.is_live && showSetupGuide)" 
      class="p-4 bg-gradient-to-r from-amber-50/90 to-orange-50/80 dark:from-amber-950/30 dark:to-orange-950/20 border-b border-amber-200/80 dark:border-amber-900/40 text-xs transition-all"
    >
      <div class="flex items-start justify-between">
        <div class="space-y-2">
          <div class="font-bold text-amber-900 dark:text-amber-200 flex items-center space-x-1.5">
            <AlertTriangle class="w-4 h-4 text-amber-600" />
            <span>Cara Menghubungkan Google Analytics 4 (GA4) ke Dashboard Kencana:</span>
          </div>
          <ol class="list-decimal list-inside space-y-1 text-amber-800 dark:text-amber-300 pl-1">
            <li>Buka <strong>Google Cloud Console</strong> &gt; buat <strong>Service Account</strong> baru, lalu buat dan download kunci <strong>JSON</strong>.</li>
            <li>Buka <strong>Google Analytics 4</strong> &gt; Admin &gt; Property Access Management, undang email Service Account tersebut dengan peran <strong>Viewer</strong>.</li>
            <li>Simpan file JSON di: <code class="bg-amber-100 dark:bg-amber-900/60 px-1 py-0.5 rounded font-mono text-[11px]">backend/laravel/storage/app/analytics/service-account.json</code> (atau isi variabel env <code class="bg-amber-100 dark:bg-amber-900/60 px-1 py-0.5 rounded font-mono text-[11px]">GA_SERVICE_ACCOUNT_CLIENT_EMAIL</code> &amp; <code class="bg-amber-100 dark:bg-amber-900/60 px-1 py-0.5 rounded font-mono text-[11px]">GA_SERVICE_ACCOUNT_PRIVATE_KEY</code>).</li>
            <li>Tambahkan <code class="bg-amber-100 dark:bg-amber-900/60 px-1 py-0.5 rounded font-mono text-[11px]">GA_PROPERTY_ID=&lt;ID_Property_Anda&gt;</code> di file <code class="bg-amber-100 dark:bg-amber-900/60 px-1 py-0.5 rounded font-mono text-[11px]">.env</code> backend Laravel.</li>
          </ol>
          <div class="text-[11px] text-amber-700 dark:text-amber-400">
            * Saat ini grafik menampilkan data <strong>simulasi pratinjau</strong> agar tim dapat melihat tata letak dan fungsionalitasnya.
          </div>
        </div>
        <button 
          @click="showSetupGuide = false" 
          class="text-amber-700 hover:text-amber-900 dark:text-amber-400 font-bold text-xs"
        >
          ✕
        </button>
      </div>
    </div>

    <!-- Metric Cards -->
    <div class="p-4 sm:p-5">
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <!-- 1. Total Tayangan (Pageviews) -->
        <div class="p-3.5 rounded-xl bg-red-50/40 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-bold text-slate-500 dark:text-slate-400">Tayangan Halaman</span>
            <Eye class="w-4 h-4 text-[#E30613]" />
          </div>
          <div class="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1.5 truncate">
            {{ analyticsData?.summary?.pageviews?.toLocaleString('id-ID') || 0 }}
          </div>
          <div class="text-[10px] text-slate-500 dark:text-slate-400 mt-1 truncate">Total pageviews terhitung</div>
        </div>

        <!-- 2. Pengunjung Unik (Users) -->
        <div class="p-3.5 rounded-xl bg-blue-50/40 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-bold text-slate-500 dark:text-slate-400">Pengunjung Unik</span>
            <Users class="w-4 h-4 text-blue-600" />
          </div>
          <div class="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1.5 truncate">
            {{ analyticsData?.summary?.total_users?.toLocaleString('id-ID') || 0 }}
          </div>
          <div class="text-[10px] text-slate-500 dark:text-slate-400 mt-1 truncate">Active users dalam periode</div>
        </div>

        <!-- 3. Total Sesi (Sessions) -->
        <div class="p-3.5 rounded-xl bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-bold text-slate-500 dark:text-slate-400">Sesi Kunjungan</span>
            <Activity class="w-4 h-4 text-emerald-600" />
          </div>
          <div class="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1.5 truncate">
            {{ analyticsData?.summary?.sessions?.toLocaleString('id-ID') || 0 }}
          </div>
          <div class="text-[10px] text-slate-500 dark:text-slate-400 mt-1 truncate">Sesi interaksi pengguna</div>
        </div>

        <!-- 4. Rata-rata Halaman per Sesi -->
        <div class="p-3.5 rounded-xl bg-purple-50/40 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/30">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-bold text-slate-500 dark:text-slate-400">Kedalaman Sesi</span>
            <Layers class="w-4 h-4 text-purple-600" />
          </div>
          <div class="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1.5 truncate">
            {{ analyticsData?.summary?.avg_pages_per_session || 0 }}
            <span class="text-xs font-normal text-slate-500">hlm/sesi</span>
          </div>
          <div class="text-[10px] text-slate-500 dark:text-slate-400 mt-1 truncate">Rata-rata halaman dijelajahi</div>
        </div>
      </div>

      <!-- Main Visual Section: Line Chart + Device Donut -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-6">
        <!-- Daily Trend Area Chart (8 Cols) -->
        <div class="lg:col-span-8 p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/30 flex flex-col justify-between">
          <div class="flex items-center justify-between mb-3">
            <div>
              <div class="text-xs font-bold text-slate-800 dark:text-slate-100">Tren Trafik Harian</div>
              <div class="text-[11px] text-slate-400">Perbandingan jumlah tayangan halaman dan pengguna aktif</div>
            </div>
            <div class="text-[11px] text-slate-500 dark:text-slate-400">
              Periode: {{ activePeriod === '7d' ? '7 Hari Terakhir' : activePeriod === '14d' ? '14 Hari Terakhir' : '30 Hari Terakhir' }}
            </div>
          </div>
          <div class="h-64 sm:h-72 w-full relative">
            <canvas ref="trendCanvas"></canvas>
          </div>
        </div>

        <!-- Devices Breakdown Donut (4 Cols) -->
        <div class="lg:col-span-4 p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/30 flex flex-col justify-between">
          <div>
            <div class="text-xs font-bold text-slate-800 dark:text-slate-100 mb-1">Perangkat Pengunjung</div>
            <div class="text-[11px] text-slate-400 mb-4">Distribusi platform HP, Komputer, dan Tablet</div>
          </div>

          <div class="h-44 w-full relative flex items-center justify-center">
            <canvas ref="deviceCanvas"></canvas>
            <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span class="text-xl font-black text-slate-800 dark:text-slate-100">
                {{ analyticsData?.devices?.mobile ?? 72 }}%
              </span>
              <span class="text-[10px] text-slate-400 font-medium">Mobile User</span>
            </div>
          </div>

          <!-- Device Legend Details -->
          <div class="mt-4 space-y-2 text-xs">
            <div class="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
              <div class="flex items-center space-x-2">
                <Smartphone class="w-3.5 h-3.5 text-[#E30613]" />
                <span class="font-medium text-slate-700 dark:text-slate-200">Mobile (Smartphone)</span>
              </div>
              <span class="font-bold text-slate-900 dark:text-white">{{ analyticsData?.devices?.mobile ?? 72 }}%</span>
            </div>

            <div class="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
              <div class="flex items-center space-x-2">
                <Monitor class="w-3.5 h-3.5 text-blue-500" />
                <span class="font-medium text-slate-700 dark:text-slate-200">Desktop / Laptop</span>
              </div>
              <span class="font-bold text-slate-900 dark:text-white">{{ analyticsData?.devices?.desktop ?? 24 }}%</span>
            </div>

            <div class="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800">
              <div class="flex items-center space-x-2">
                <Tablet class="w-3.5 h-3.5 text-amber-500" />
                <span class="font-medium text-slate-700 dark:text-slate-200">Tablet</span>
              </div>
              <span class="font-bold text-slate-900 dark:text-white">{{ analyticsData?.devices?.tablet ?? 4 }}%</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom Grid: Top Pages & Traffic Channels -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <!-- Top Pages Table (7 Cols) -->
        <div class="lg:col-span-7 p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/30 flex flex-col justify-between">
          <div>
            <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200/60 dark:border-slate-800 mb-3 gap-2">
              <div>
                <div class="text-xs font-bold text-slate-800 dark:text-slate-100">Rincian Trafik per Halaman (Pageviews)</div>
                <div class="text-[11px] text-slate-400">Statistik tayangan dan pembaca unik per URL publik</div>
              </div>

              <!-- Quick Search Input -->
              <div class="relative shrink-0">
                <Search class="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                <input
                  v-model="pageSearchQuery"
                  type="text"
                  placeholder="Cari URL / judul..."
                  class="pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#E30613] w-full sm:w-44 transition-all"
                />
              </div>
            </div>

            <div class="overflow-x-auto max-h-72 overflow-y-auto pr-1">
              <table class="w-full text-left text-xs min-w-[320px]">
                <thead>
                  <tr class="border-b border-slate-200 dark:border-slate-700 text-slate-400 text-[10px] uppercase font-bold tracking-wider sticky top-0 bg-slate-50/90 dark:bg-slate-900/90 backdrop-blur-xs">
                    <th class="pb-2">Judul &amp; URL Halaman</th>
                    <th class="pb-2 text-right">Tayangan</th>
                    <th class="pb-2 text-right">Pengunjung</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
                  <tr v-for="page in filteredPages" :key="page.path" class="hover:bg-slate-100/50 dark:hover:bg-slate-800/50 transition-colors">
                    <td class="py-2.5 pr-2">
                      <div class="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[150px] sm:max-w-xs" :title="page.title">
                        {{ page.title }}
                      </div>
                      <div class="flex items-center space-x-1.5 mt-0.5">
                        <span class="text-[10px] text-slate-400 font-mono truncate max-w-[120px] sm:max-w-[200px]">{{ page.path }}</span>
                        <a 
                          :href="getPublicPageUrl(page.path)" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          class="text-slate-400 hover:text-[#E30613] transition-colors shrink-0"
                          title="Buka halaman ini"
                        >
                          <ExternalLink class="w-3 h-3" />
                        </a>
                      </div>
                    </td>
                    <td class="py-2.5 text-right font-bold text-slate-800 dark:text-slate-100 font-mono">
                      {{ page.pageviews.toLocaleString('id-ID') }}
                    </td>
                    <td class="py-2.5 text-right text-slate-500 dark:text-slate-400 font-mono">
                      {{ page.users.toLocaleString('id-ID') }}
                    </td>
                  </tr>

                  <tr v-if="filteredPages.length === 0">
                    <td colspan="3" class="py-6 text-center text-slate-400 text-xs">
                      Tidak ada halaman yang cocok dengan pencarian "{{ pageSearchQuery }}"
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="pt-2 text-[10px] text-slate-400 text-right">
            Menampilkan {{ filteredPages.length }} dari {{ analyticsData?.top_pages?.length || 0 }} halaman terlacak
          </div>
        </div>

        <!-- Traffic Origin: Cities vs Channels (5 Cols) -->
        <div class="lg:col-span-5 p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/30 flex flex-col justify-between">
          <div>
            <!-- Header with Sub-tab Switcher -->
            <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-200/60 dark:border-slate-800 mb-3 gap-2">
              <div>
                <div class="text-xs font-bold text-slate-800 dark:text-slate-100">
                  {{ sideTab === 'cities' ? 'Asal Wilayah / Kota Pengunjung' : 'Sumber Kunjungan (Traffic Channels)' }}
                </div>
                <div class="text-[11px] text-slate-400">
                  {{ sideTab === 'cities' ? 'Persebaran kota pengunjung di Indonesia' : 'Dari mana pengunjung menemukan situs Kencana' }}
                </div>
              </div>

              <!-- Pill Toggle -->
              <div class="flex items-center bg-slate-200/80 dark:bg-slate-800 p-0.5 rounded-lg text-[10px] font-bold shrink-0 self-start sm:self-auto">
                <button
                  @click="sideTab = 'cities'"
                  :class="sideTab === 'cities' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'"
                  class="px-2 py-1 rounded-md transition-all flex items-center gap-1 cursor-pointer"
                  title="Lihat kota asal pengunjung"
                >
                  <MapPin class="w-3 h-3 text-[#E30613]" />
                  <span>Kota</span>
                </button>
                <button
                  @click="sideTab = 'channels'"
                  :class="sideTab === 'channels' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-2xs' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'"
                  class="px-2 py-1 rounded-md transition-all flex items-center gap-1 cursor-pointer"
                  title="Lihat saluran trafik"
                >
                  <Compass class="w-3 h-3 text-blue-500" />
                  <span>Saluran</span>
                </button>
              </div>
            </div>

            <!-- View 1: Top Cities & Provinces -->
            <div v-if="sideTab === 'cities'" class="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              <div 
                v-for="city in analyticsData?.top_cities || []" 
                :key="city.city"
                class="space-y-1 group"
              >
                <div class="flex items-center justify-between text-xs">
                  <div class="flex items-center space-x-1.5 truncate max-w-[180px]">
                    <span class="w-1.5 h-1.5 rounded-full bg-[#E30613]"></span>
                    <span class="font-semibold text-slate-800 dark:text-slate-200 truncate">{{ city.city }}</span>
                  </div>
                  <div class="flex items-center space-x-1.5 shrink-0">
                    <span class="text-[10px] text-slate-400 font-mono">{{ city.users.toLocaleString('id-ID') }} user</span>
                    <span class="font-bold text-slate-900 dark:text-white font-mono">{{ city.percentage }}%</span>
                  </div>
                </div>
                <div class="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                  <div 
                    class="bg-[#E30613] h-full rounded-full transition-all duration-500" 
                    :style="{ width: `${city.percentage}%` }"
                  ></div>
                </div>
              </div>
            </div>

            <!-- View 2: Acquisition Channels -->
            <div v-else class="space-y-3 mt-1 text-xs max-h-72 overflow-y-auto pr-1">
              <div v-for="channel in analyticsData?.channels || []" :key="channel.channel" class="space-y-1">
                <div class="flex items-center justify-between text-xs">
                  <span class="font-medium text-slate-700 dark:text-slate-300">{{ channel.channel }}</span>
                  <span class="font-bold text-slate-900 dark:text-white">{{ channel.percentage }}% ({{ channel.sessions.toLocaleString('id-ID') }})</span>
                </div>
                <div class="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                  <div 
                    class="bg-blue-600 h-full rounded-full transition-all duration-500" 
                    :style="{ width: `${channel.percentage}%` }"
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <div class="pt-2 text-[10px] text-slate-400 text-right">
            {{ sideTab === 'cities' ? 'Persebaran kota se-Indonesia' : 'Sumber kanal trafik digital' }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
