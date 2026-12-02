<script setup lang="ts">
import { ref, computed, onMounted, watch, onBeforeUnmount } from 'vue'
import Card from 'primevue/card'
import Chart from 'primevue/chart'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import SelectButton from 'primevue/selectbutton'
import ProgressBar from 'primevue/progressbar'
import Tag from 'primevue/tag'
import Button from 'primevue/button'
import IconField from 'primevue/iconfield'
import InputIcon from 'primevue/inputicon'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import Skeleton from 'primevue/skeleton'
import { dashboardService } from '../services/dashboard.service'
import { useTheme } from '../../../composables/useTheme'

const { isDark } = useTheme()

const activePeriod = ref<'7d' | '14d' | '30d'>('30d')
const periodOptions = [
  { label: '7 Hari', value: '7d' },
  { label: '14 Hari', value: '14d' },
  { label: '30 Hari', value: '30d' }
]

const sideTab = ref<'cities' | 'channels'>('cities')
const sideTabOptions = [
  { label: 'Kota', value: 'cities', icon: 'pi pi-map-marker' },
  { label: 'Saluran', value: 'channels', icon: 'pi pi-compass' }
]

const isLoading = ref(true)
const showSetupGuide = ref(false)
const analyticsData = ref<any>(null)
const pageSearchQuery = ref('')

const trendChartData = ref<any>(null)
const deviceChartData = ref<any>(null)
const consentChartData = ref<any>(null)

const cookieStatusFilter = ref<'all' | 'accepted' | 'declined'>('all')
const cookieSearchQuery = ref('')
const cookieLogs = ref<any[]>([])
const cookiePagination = ref({ current_page: 1, last_page: 1, total: 0 })
const isLoadingCookieLogs = ref(false)

const cookieConsentSummary = computed(() => analyticsData.value?.cookie_consent || {
  total_events: 0,
  accepted_count: 0,
  declined_count: 0,
  unique_visitors: 0,
  unique_accepted: 0,
  unique_declined: 0,
  accept_rate: 0,
  decline_rate: 0,
  by_locale: { id: { accepted: 0, declined: 0 }, en: { accepted: 0, declined: 0 } },
  daily_trend: [],
  recent_logs: []
})

const formatConsentTime = (iso?: string) => {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch {
    return iso
  }
}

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

const trendChartOptions = computed(() => {
  const dark = isDark.value
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        display: true,
        position: 'top',
        align: 'end',
        labels: {
          color: dark ? '#cbd5e1' : '#334155',
          boxWidth: 10,
          usePointStyle: true,
          pointStyle: 'circle',
          font: { size: 11, weight: '600' }
        }
      },
      tooltip: {
        backgroundColor: dark ? '#1e293b' : '#0f172a',
        borderColor: dark ? '#334155' : 'transparent',
        borderWidth: dark ? 1 : 0,
        titleColor: '#f8fafc',
        bodyColor: '#e2e8f0',
        padding: 10,
        cornerRadius: 6
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: {
          color: dark ? '#94a3b8' : '#64748b',
          font: { size: 10 }
        }
      },
      y: {
        beginAtZero: true,
        grid: { color: dark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(148, 163, 184, 0.18)' },
        ticks: {
          color: dark ? '#94a3b8' : '#64748b',
          font: { size: 10 }
        }
      }
    }
  }
})

const deviceChartOptions = computed(() => {
  const dark = isDark.value
  return {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: dark ? '#1e293b' : '#0f172a',
        borderColor: dark ? '#334155' : 'transparent',
        borderWidth: dark ? 1 : 0,
        titleColor: '#f8fafc',
        bodyColor: '#e2e8f0',
        padding: 10,
        cornerRadius: 6
      }
    }
  }
})

const syncChartData = () => {
  const dark = isDark.value
  const trend = analyticsData.value?.daily_trend || []
  trendChartData.value = {
    labels: trend.map((t: any) => t.label),
    datasets: [
      {
        label: 'Tayangan (Pageviews)',
        data: trend.map((t: any) => t.pageviews),
        borderColor: dark ? '#ef4444' : '#C8102E',
        backgroundColor: dark ? 'rgba(239, 68, 68, 0.16)' : 'rgba(200, 16, 46, 0.08)',
        pointBackgroundColor: dark ? '#ef4444' : '#C8102E',
        fill: true,
        tension: 0.35,
        borderWidth: 2,
        pointRadius: trend.length > 14 ? 2 : 3.5,
        pointHoverRadius: 5
      },
      {
        label: 'Pengunjung (Users)',
        data: trend.map((t: any) => t.users),
        borderColor: dark ? '#38bdf8' : '#334155',
        backgroundColor: dark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(51, 65, 85, 0.08)',
        pointBackgroundColor: dark ? '#38bdf8' : '#334155',
        fill: true,
        tension: 0.35,
        borderWidth: 2,
        pointRadius: trend.length > 14 ? 1.5 : 3,
        pointHoverRadius: 5
      }
    ]
  }

  const devices = analyticsData.value?.devices || {}
  deviceChartData.value = {
    labels: ['Mobile (HP)', 'Desktop', 'Tablet'],
    datasets: [
      {
        data: [devices.mobile ?? 72, devices.desktop ?? 24, devices.tablet ?? 4],
        backgroundColor: dark
          ? ['#e2e8f0', '#ef4444', '#64748b']
          : ['#1E293B', '#C8102E', '#94A3B8'],
        borderColor: dark ? '#0f172a' : '#ffffff',
        borderWidth: 2,
        hoverOffset: 4
      }
    ]
  }

  const consentTrend = analyticsData.value?.cookie_consent?.daily_trend || []
  consentChartData.value = {
    labels: consentTrend.map((c: any) => c.label),
    datasets: [
      {
        label: 'Terima Semua',
        data: consentTrend.map((c: any) => c.accepted),
        backgroundColor: dark ? 'rgba(16, 185, 129, 0.8)' : '#10B981',
        borderRadius: 4
      },
      {
        label: 'Tolak Semua',
        data: consentTrend.map((c: any) => c.declined),
        backgroundColor: dark ? 'rgba(239, 68, 68, 0.8)' : '#EF4444',
        borderRadius: 4
      }
    ]
  }
}

watch(isDark, () => {
  if (analyticsData.value) {
    syncChartData()
  }
})

const cookieStatusOptions = [
  { label: 'Semua', value: 'all' },
  { label: 'Terima', value: 'accepted' },
  { label: 'Tolak', value: 'declined' }
]

const fetchCookieLogs = async (page = 1, silent = false) => {
  try {
    if (!silent) isLoadingCookieLogs.value = true
    const res = await dashboardService.fetchCookieConsents({
      period: activePeriod.value,
      status: cookieStatusFilter.value !== 'all' ? cookieStatusFilter.value : undefined,
      search: cookieSearchQuery.value.trim() || undefined,
      page,
      per_page: 10
    })
    const data = res?.data
    cookieLogs.value = data?.logs || []
    cookiePagination.value = data?.pagination || { current_page: 1, last_page: 1, total: 0 }
  } catch (err) {
    console.warn('Gagal memuat log cookie consent:', err)
  } finally {
    if (!silent) isLoadingCookieLogs.value = false
  }
}

const fetchReport = async (options?: any) => {
  const isSilent = options === true || (typeof options === 'object' && options !== null && !(options instanceof Event) && Boolean(options.silent))
  try {
    if (!isSilent) isLoading.value = true
    const res = await dashboardService.fetchAnalytics(activePeriod.value)
    analyticsData.value = res?.data || null
    syncChartData()
    await fetchCookieLogs(cookiePagination.value.current_page, isSilent)
  } catch (err) {
    console.warn('Gagal memuat data Google Analytics:', err)
  } finally {
    if (!isSilent) isLoading.value = false
  }
}

watch(activePeriod, () => {
  cookiePagination.value.current_page = 1
  fetchReport()
})

watch(cookieStatusFilter, () => {
  fetchCookieLogs(1)
})

let cookieSearchTimer: any = null
watch(cookieSearchQuery, () => {
  clearTimeout(cookieSearchTimer)
  cookieSearchTimer = setTimeout(() => {
    fetchCookieLogs(1)
  }, 300)
})

let analyticsPollTimer: any = null

onMounted(() => {
  fetchReport()
  analyticsPollTimer = setInterval(() => {
    fetchReport(true)
  }, 30000)
})

onBeforeUnmount(() => {
  if (analyticsPollTimer) {
    clearInterval(analyticsPollTimer)
    analyticsPollTimer = null
  }
  clearTimeout(cookieSearchTimer)
})
</script>

<template>
  <div class="space-y-5">
    <!-- Section Toolbar -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div class="space-y-0.5">
        <div class="flex items-center gap-2.5 flex-wrap">
          <h2 class="text-base font-semibold text-slate-900 dark:text-white m-0">
            Trafik Pengunjung Website
          </h2>
          <span
            v-if="analyticsData?.is_live"
            class="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/50 px-2 py-0.5 rounded"
          >
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Live Tracking
          </span>
          <Tag
            v-else-if="!analyticsData?.ga_id"
            value="Mode Pratinjau"
            severity="warn"
            class="!text-[10px]"
          />
        </div>
        <p class="text-xs text-slate-500 dark:text-slate-400 m-0">
          Statistik tayangan halaman publik situs resmi Kencana
          <span v-if="analyticsData?.ga_id" class="hidden sm:inline font-mono text-[11px] text-slate-400">
            &middot; {{ analyticsData.ga_id }}<template v-if="analyticsData?.gtm_id"> / {{ analyticsData.gtm_id }}</template>
          </span>
        </p>
      </div>

      <div class="flex items-center gap-2 flex-wrap shrink-0">
        <SelectButton
          v-model="activePeriod"
          :options="periodOptions"
          optionLabel="label"
          optionValue="value"
          :allowEmpty="false"
          size="small"
        />
        <Button
          icon="pi pi-question-circle"
          severity="secondary"
          outlined
          size="small"
          v-tooltip.top="showSetupGuide ? 'Tutup panduan setup' : 'Panduan integrasi GA4'"
          @click="showSetupGuide = !showSetupGuide"
        />
        <Button
          icon="pi pi-refresh"
          severity="secondary"
          outlined
          size="small"
          :loading="isLoading"
          v-tooltip.top="'Segarkan data analitik'"
          @click="fetchReport"
        />
      </div>
    </div>

    <!-- Setup Guide -->
    <Message v-if="showSetupGuide" severity="warn" closable @close="showSetupGuide = false">
      <div class="text-xs space-y-1.5">
        <div class="font-semibold">Cara Menghubungkan Google Analytics 4 (GA4) ke Dashboard Kencana:</div>
        <ol class="list-decimal list-inside space-y-1 pl-1">
          <li>Buka Google Cloud Console &gt; buat Service Account baru dan unduh kunci JSON.</li>
          <li>Di Google Analytics 4 &gt; Admin &gt; Property Access Management, undang email Service Account dengan peran Viewer.</li>
          <li>Simpan file JSON di <code class="font-mono">backend/laravel/storage/app/analytics/service-account.json</code> atau isi env <code class="font-mono">GA_SERVICE_ACCOUNT_CLIENT_EMAIL</code> &amp; <code class="font-mono">GA_SERVICE_ACCOUNT_PRIVATE_KEY</code>.</li>
          <li>Tambahkan <code class="font-mono">GA_PROPERTY_ID=&lt;ID_Property_Anda&gt;</code> di <code class="font-mono">.env</code> backend Laravel.</li>
        </ol>
      </div>
    </Message>

    <!-- Unified Compact 4-Metric Traffic Strip -->
    <div v-if="isLoading && !analyticsData" class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Skeleton v-for="i in 4" :key="i" height="4.5rem" />
    </div>
    <div
      v-else
      class="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/40 dark:bg-slate-900 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800"
    >
      <div class="px-4 py-3 flex items-center justify-between gap-2">
        <div>
          <div class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Tayangan Halaman</div>
          <div class="text-xl font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
            {{ analyticsData?.summary?.pageviews?.toLocaleString('id-ID') || 0 }}
          </div>
        </div>
        <div class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/50 text-[#C8102E] dark:text-red-400 flex items-center justify-center shrink-0">
          <i class="pi pi-eye text-sm" />
        </div>
      </div>

      <div class="px-4 py-3 flex items-center justify-between gap-2">
        <div>
          <div class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Pengunjung Unik</div>
          <div class="text-xl font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
            {{ analyticsData?.summary?.total_users?.toLocaleString('id-ID') || 0 }}
          </div>
        </div>
        <div class="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
          <i class="pi pi-users text-sm" />
        </div>
      </div>

      <div class="px-4 py-3 flex items-center justify-between gap-2">
        <div>
          <div class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Sesi Kunjungan</div>
          <div class="text-xl font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
            {{ analyticsData?.summary?.sessions?.toLocaleString('id-ID') || 0 }}
          </div>
        </div>
        <div class="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <i class="pi pi-chart-line text-sm" />
        </div>
      </div>

      <div class="px-4 py-3 flex items-center justify-between gap-2">
        <div>
          <div class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Kedalaman Sesi</div>
          <div class="text-xl font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
            {{ analyticsData?.summary?.avg_pages_per_session || 0 }}
            <span class="text-xs font-normal text-slate-400">hlm/sesi</span>
          </div>
        </div>
        <div class="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300 flex items-center justify-center shrink-0">
          <i class="pi pi-clone text-sm" />
        </div>
      </div>
    </div>

    <!-- Main Charts Row -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <Card class="lg:col-span-8 h-full">
        <template #title>
          <div class="flex items-center justify-between gap-2">
            <div>
              <div class="text-sm font-semibold text-slate-900 dark:text-white">Tren Trafik Harian</div>
              <div class="text-xs font-normal text-slate-500 dark:text-slate-400">
                Perbandingan tayangan halaman dan pengguna aktif
              </div>
            </div>
            <Tag
              :value="activePeriod === '7d' ? '7 Hari' : activePeriod === '14d' ? '14 Hari' : '30 Hari'"
              severity="secondary"
              class="!text-[11px]"
            />
          </div>
        </template>
        <template #content>
          <div class="h-64 sm:h-72">
            <Chart
              v-if="trendChartData"
              type="line"
              :data="trendChartData"
              :options="trendChartOptions"
            />
          </div>
        </template>
      </Card>

      <Card class="lg:col-span-4 h-full">
        <template #title>
          <div class="text-sm font-semibold text-slate-900 dark:text-white">Perangkat Pengunjung</div>
          <div class="text-xs font-normal text-slate-500 dark:text-slate-400">
            Distribusi platform Mobile, Desktop, dan Tablet
          </div>
        </template>
        <template #content>
          <div class="h-44 relative flex items-center justify-center">
            <Chart
              v-if="deviceChartData"
              type="doughnut"
              :data="deviceChartData"
              :options="deviceChartOptions"
              class="h-full w-full"
            />
            <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span class="text-xl font-semibold text-slate-900 dark:text-white tabular-nums">
                {{ analyticsData?.devices?.mobile ?? 72 }}%
              </span>
              <span class="text-[11px] text-slate-400">Mobile</span>
            </div>
          </div>

          <div class="mt-4 divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            <div class="py-2 flex items-center justify-between">
              <div class="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <span class="w-2.5 h-2.5 rounded-sm bg-[#1E293B] dark:bg-slate-200 inline-block"></span>
                <span>Mobile (Smartphone)</span>
              </div>
              <span class="font-semibold tabular-nums text-slate-900 dark:text-white">
                {{ analyticsData?.devices?.mobile ?? 72 }}%
              </span>
            </div>
            <div class="py-2 flex items-center justify-between">
              <div class="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <span class="w-2.5 h-2.5 rounded-sm bg-[#C8102E] dark:bg-red-500 inline-block"></span>
                <span>Desktop / Laptop</span>
              </div>
              <span class="font-semibold tabular-nums text-slate-900 dark:text-white">
                {{ analyticsData?.devices?.desktop ?? 24 }}%
              </span>
            </div>
            <div class="py-2 flex items-center justify-between">
              <div class="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <span class="w-2.5 h-2.5 rounded-sm bg-slate-400 dark:bg-slate-500 inline-block"></span>
                <span>Tablet</span>
              </div>
              <span class="font-semibold tabular-nums text-slate-900 dark:text-white">
                {{ analyticsData?.devices?.tablet ?? 4 }}%
              </span>
            </div>
          </div>
        </template>
      </Card>
    </div>

    <!-- Bottom Grid: Top Pages DataTable & Traffic Origin -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <Card class="lg:col-span-7 h-full">
        <template #title>
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div class="text-sm font-semibold text-slate-900 dark:text-white">Rincian Trafik per Halaman</div>
              <div class="text-xs font-normal text-slate-500 dark:text-slate-400">
                Statistik tayangan dan pembaca unik per URL publik
              </div>
            </div>
            <IconField>
              <InputIcon class="pi pi-search" />
              <InputText
                v-model="pageSearchQuery"
                placeholder="Cari URL / judul..."
                size="small"
                class="w-full sm:w-48"
              />
            </IconField>
          </div>
        </template>
        <template #content>
          <DataTable
            :value="filteredPages"
            size="small"
            stripedRows
            scrollable
            scrollHeight="280px"
            class="text-xs"
          >
            <template #empty>
              <div class="py-6 text-center text-slate-400 text-xs">
                Tidak ada halaman yang cocok dengan pencarian "{{ pageSearchQuery }}".
              </div>
            </template>
            <Column header="Judul & URL Halaman">
              <template #body="{ data }">
                <div class="font-medium text-slate-800 dark:text-slate-100 truncate max-w-[180px] sm:max-w-xs" :title="data.title">
                  {{ data.title }}
                </div>
                <div class="flex items-center gap-1.5 mt-0.5">
                  <span class="text-[11px] text-slate-400 font-mono truncate max-w-[160px] sm:max-w-[220px]">
                    {{ data.path }}
                  </span>
                  <a
                    :href="getPublicPageUrl(data.path)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-slate-400 hover:text-[#C8102E]"
                    title="Buka halaman"
                  >
                    <i class="pi pi-external-link text-[10px]" />
                  </a>
                </div>
              </template>
            </Column>
            <Column field="pageviews" header="Tayangan" sortable :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right">
              <template #body="{ data }">
                <span class="font-medium tabular-nums">{{ Number(data.pageviews || 0).toLocaleString('id-ID') }}</span>
              </template>
            </Column>
            <Column field="users" header="Pengunjung" sortable :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right">
              <template #body="{ data }">
                <span class="text-slate-500 dark:text-slate-400 tabular-nums">{{ Number(data.users || 0).toLocaleString('id-ID') }}</span>
              </template>
            </Column>
          </DataTable>
        </template>
      </Card>

      <Card class="lg:col-span-5 h-full">
        <template #title>
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div class="text-sm font-semibold text-slate-900 dark:text-white">
                {{ sideTab === 'cities' ? 'Asal Wilayah / Kota' : 'Sumber Kunjungan' }}
              </div>
              <div class="text-xs font-normal text-slate-500 dark:text-slate-400">
                {{ sideTab === 'cities' ? 'Persebaran kota pengunjung Indonesia' : 'Saluran akuisisi trafik website' }}
              </div>
            </div>
            <SelectButton
              v-model="sideTab"
              :options="sideTabOptions"
              optionLabel="label"
              optionValue="value"
              :allowEmpty="false"
              size="small"
            >
              <template #option="{ option }">
                <i :class="option.icon" class="text-xs mr-1" />
                <span class="text-xs">{{ option.label }}</span>
              </template>
            </SelectButton>
          </div>
        </template>
        <template #content>
          <div v-if="sideTab === 'cities'" class="space-y-3 max-h-[280px] overflow-y-auto pr-1">
            <div v-for="city in analyticsData?.top_cities || []" :key="city.city" class="space-y-1">
              <div class="flex items-center justify-between text-xs">
                <span class="font-medium text-slate-800 dark:text-slate-200 truncate max-w-[180px]">{{ city.city }}</span>
                <div class="flex items-center gap-2 shrink-0 tabular-nums">
                  <span class="text-[11px] text-slate-400">{{ city.users.toLocaleString('id-ID') }} user</span>
                  <span class="font-semibold text-slate-900 dark:text-white">{{ city.percentage }}%</span>
                </div>
              </div>
              <ProgressBar :value="city.percentage" :showValue="false" style="height: 6px" />
            </div>
          </div>

          <div v-else class="space-y-3 max-h-[280px] overflow-y-auto pr-1">
            <div v-for="channel in analyticsData?.channels || []" :key="channel.channel" class="space-y-1">
              <div class="flex items-center justify-between text-xs">
                <span class="font-medium text-slate-800 dark:text-slate-200">{{ channel.channel }}</span>
                <span class="font-semibold text-slate-900 dark:text-white tabular-nums">
                  {{ channel.percentage }}% ({{ channel.sessions.toLocaleString('id-ID') }})
                </span>
              </div>
              <ProgressBar :value="channel.percentage" :showValue="false" style="height: 6px" />
            </div>
          </div>
        </template>
      </Card>
    </div>

    <!-- Cookie Consent Analytics Parameter -->
    <div class="pt-2 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 class="text-sm font-semibold text-slate-900 dark:text-white m-0">
            Parameter Persetujuan Cookie (Accept / Reject)
          </h3>
          <p class="text-xs text-slate-500 dark:text-slate-400 m-0">
            Rekap pengunjung yang memilih Terima Semua atau Tolak Semua pada banner cookie website
          </p>
        </div>
        <div class="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span>Bahasa ID: <strong class="text-slate-800 dark:text-slate-200">{{ (cookieConsentSummary.by_locale?.id?.accepted || 0) + (cookieConsentSummary.by_locale?.id?.declined || 0) }}</strong></span>
          <span>&middot;</span>
          <span>EN: <strong class="text-slate-800 dark:text-slate-200">{{ (cookieConsentSummary.by_locale?.en?.accepted || 0) + (cookieConsentSummary.by_locale?.en?.declined || 0) }}</strong></span>
        </div>
      </div>

      <!-- 4-Metric Cookie Consent Strip -->
      <div class="grid grid-cols-2 lg:grid-cols-4 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/40 dark:bg-slate-900 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
        <div class="px-4 py-3 flex items-center justify-between gap-2">
          <div>
            <div class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Total Respon Cookie</div>
            <div class="text-xl font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
              {{ Number(cookieConsentSummary.total_events || 0).toLocaleString('id-ID') }}
            </div>
            <div class="text-[10px] text-slate-400 tabular-nums">
              {{ Number(cookieConsentSummary.unique_visitors || 0).toLocaleString('id-ID') }} perangkat unik
            </div>
          </div>
          <div class="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
            <i class="pi pi-shield text-sm" />
          </div>
        </div>

        <div class="px-4 py-3 flex items-center justify-between gap-2">
          <div>
            <div class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Terima Semua (Accept)</div>
            <div class="text-xl font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5 tabular-nums">
              {{ Number(cookieConsentSummary.accepted_count || 0).toLocaleString('id-ID') }}
            </div>
            <div class="text-[10px] text-slate-400 tabular-nums">
              {{ Number(cookieConsentSummary.unique_accepted || 0).toLocaleString('id-ID') }} perangkat unik
            </div>
          </div>
          <div class="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <i class="pi pi-check-circle text-sm" />
          </div>
        </div>

        <div class="px-4 py-3 flex items-center justify-between gap-2">
          <div>
            <div class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Tolak Semua (Reject)</div>
            <div class="text-xl font-semibold text-rose-600 dark:text-rose-400 mt-0.5 tabular-nums">
              {{ Number(cookieConsentSummary.declined_count || 0).toLocaleString('id-ID') }}
            </div>
            <div class="text-[10px] text-slate-400 tabular-nums">
              {{ Number(cookieConsentSummary.unique_declined || 0).toLocaleString('id-ID') }} perangkat unik
            </div>
          </div>
          <div class="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <i class="pi pi-times-circle text-sm" />
          </div>
        </div>

        <div class="px-4 py-3 flex flex-col justify-center gap-1.5">
          <div class="flex items-center justify-between text-[11px]">
            <span class="font-medium text-slate-500 dark:text-slate-400">Accept Rate</span>
            <span class="font-semibold text-slate-900 dark:text-white tabular-nums">
              {{ cookieConsentSummary.accept_rate ?? 0 }}%
            </span>
          </div>
          <div class="w-full h-2 rounded-full bg-rose-100 dark:bg-rose-950/60 overflow-hidden">
            <div
              class="h-full bg-emerald-500 transition-all duration-500"
              :style="{ width: `${Math.min(100, Math.max(0, cookieConsentSummary.accept_rate || 0))}%` }"
            />
          </div>
          <div class="flex items-center justify-between text-[10px] text-slate-400 tabular-nums">
            <span>Terima {{ cookieConsentSummary.accept_rate ?? 0 }}%</span>
            <span>Tolak {{ cookieConsentSummary.decline_rate ?? 0 }}%</span>
          </div>
        </div>
      </div>

      <!-- Daily Consent Chart + Visitor Log Table -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card class="lg:col-span-5 h-full">
          <template #title>
            <div class="text-sm font-semibold text-slate-900 dark:text-white">Tren Accept vs Reject Harian</div>
            <div class="text-xs font-normal text-slate-500 dark:text-slate-400">
              Perbandingan klik persetujuan cookie per hari
            </div>
          </template>
          <template #content>
            <div class="h-64">
              <Chart
                v-if="consentChartData"
                type="bar"
                :data="consentChartData"
                :options="trendChartOptions"
              />
            </div>
          </template>
        </Card>

        <Card class="lg:col-span-7 h-full">
          <template #title>
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div class="text-sm font-semibold text-slate-900 dark:text-white">Riwayat Pengunjung Cookie</div>
                <div class="text-xs font-normal text-slate-500 dark:text-slate-400">
                  Identitas akun (jika login) atau ID perangkat, IP, browser, dan halaman
                </div>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <SelectButton
                  v-model="cookieStatusFilter"
                  :options="cookieStatusOptions"
                  optionLabel="label"
                  optionValue="value"
                  :allowEmpty="false"
                  size="small"
                />
                <IconField>
                  <InputIcon class="pi pi-search" />
                  <InputText
                    v-model="cookieSearchQuery"
                    placeholder="Cari ID / nama / path..."
                    size="small"
                    class="w-full sm:w-44"
                  />
                </IconField>
              </div>
            </div>
          </template>
          <template #content>
            <DataTable
              :value="cookieLogs"
              :loading="isLoadingCookieLogs"
              size="small"
              stripedRows
              scrollable
              scrollHeight="260px"
              class="text-xs"
            >
              <template #empty>
                <div class="py-6 text-center text-slate-400 text-xs">
                  Belum ada data klik cookie pada periode / filter ini.
                </div>
              </template>
              <Column header="Pengunjung">
                <template #body="{ data }">
                  <div v-if="data.is_member" class="space-y-0.5">
                    <div class="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                      <span>{{ data.visitor_name || 'Member Kencana' }}</span>
                      <Tag value="Member" severity="info" class="!text-[9px] !py-0 !px-1.5" />
                    </div>
                    <div class="text-[11px] text-slate-400 truncate max-w-[200px]">
                      {{ data.visitor_email || data.device_id }}
                    </div>
                  </div>
                  <div v-else class="space-y-0.5">
                    <div class="font-medium text-slate-800 dark:text-slate-100">Pengunjung Tamu</div>
                    <div class="text-[11px] font-mono text-slate-400 truncate max-w-[180px]" :title="data.device_id">
                      {{ data.device_id }}
                    </div>
                  </div>
                  <div v-if="data.ip_address" class="text-[10px] font-mono text-slate-400">
                    IP: {{ data.ip_address }}
                  </div>
                </template>
              </Column>
              <Column header="Pilihan">
                <template #body="{ data }">
                  <Tag
                    :value="data.status === 'accepted' ? 'Terima Semua' : 'Tolak Semua'"
                    :severity="data.status === 'accepted' ? 'success' : 'danger'"
                    class="!text-[10px]"
                  />
                </template>
              </Column>
              <Column header="Perangkat &amp; Bahasa">
                <template #body="{ data }">
                  <div class="text-slate-700 dark:text-slate-200 capitalize">
                    {{ data.device_category || 'desktop' }} &middot; {{ data.browser || 'Other' }}
                  </div>
                  <div class="text-[11px] text-slate-400">
                    {{ data.os || 'Other' }} &middot; {{ (data.locale || 'id').toUpperCase() }}
                  </div>
                </template>
              </Column>
              <Column header="Halaman &amp; Waktu">
                <template #body="{ data }">
                  <div class="font-mono text-[11px] text-slate-600 dark:text-slate-300 truncate max-w-[150px]" :title="data.path">
                    {{ data.path || '/' }}
                  </div>
                  <div class="text-[11px] text-slate-400 whitespace-nowrap">
                    {{ formatConsentTime(data.consented_at) }}
                  </div>
                </template>
              </Column>
            </DataTable>

            <div
              v-if="cookiePagination.last_page > 1"
              class="mt-3 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400"
            >
              <span>Total <strong>{{ cookiePagination.total }}</strong> log</span>
              <div class="flex items-center gap-1.5">
                <Button
                  icon="pi pi-chevron-left"
                  size="small"
                  severity="secondary"
                  outlined
                  :disabled="cookiePagination.current_page <= 1"
                  @click="fetchCookieLogs(cookiePagination.current_page - 1)"
                />
                <span class="px-2">{{ cookiePagination.current_page }} / {{ cookiePagination.last_page }}</span>
                <Button
                  icon="pi pi-chevron-right"
                  size="small"
                  severity="secondary"
                  outlined
                  :disabled="cookiePagination.current_page >= cookiePagination.last_page"
                  @click="fetchCookieLogs(cookiePagination.current_page + 1)"
                />
              </div>
            </div>
          </template>
        </Card>
      </div>
    </div>
  </div>
</template>
