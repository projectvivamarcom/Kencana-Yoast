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

const trendChartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  plugins: {
    legend: {
      display: true,
      position: 'top',
      align: 'end',
      labels: {
        boxWidth: 10,
        usePointStyle: true,
        pointStyle: 'circle',
        font: { size: 11, weight: '600' }
      }
    },
    tooltip: {
      backgroundColor: '#0f172a',
      padding: 10,
      cornerRadius: 6
    }
  },
  scales: {
    x: {
      grid: { display: false },
      ticks: { font: { size: 10 } }
    },
    y: {
      beginAtZero: true,
      grid: { color: 'rgba(148, 163, 184, 0.18)' },
      ticks: { font: { size: 10 } }
    }
  }
}))

const deviceChartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  cutout: '72%',
  plugins: {
    legend: { display: false }
  }
}))

const syncChartData = () => {
  const trend = analyticsData.value?.daily_trend || []
  trendChartData.value = {
    labels: trend.map((t: any) => t.label),
    datasets: [
      {
        label: 'Tayangan (Pageviews)',
        data: trend.map((t: any) => t.pageviews),
        borderColor: '#E30613',
        backgroundColor: 'rgba(227, 6, 19, 0.12)',
        fill: true,
        tension: 0.35,
        borderWidth: 2,
        pointRadius: trend.length > 14 ? 2 : 3.5,
        pointHoverRadius: 5
      },
      {
        label: 'Pengunjung (Users)',
        data: trend.map((t: any) => t.users),
        borderColor: '#2563EB',
        backgroundColor: 'rgba(37, 99, 235, 0.10)',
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
        backgroundColor: ['#E30613', '#2563EB', '#D97706'],
        borderWidth: 2,
        hoverOffset: 4
      }
    ]
  }
}

const fetchReport = async (options?: any) => {
  const isSilent = options === true || (typeof options === 'object' && options !== null && !(options instanceof Event) && Boolean(options.silent))
  try {
    if (!isSilent) isLoading.value = true
    const res = await dashboardService.fetchAnalytics(activePeriod.value)
    analyticsData.value = res?.data || null
    syncChartData()
  } catch (err) {
    console.warn('Gagal memuat data Google Analytics:', err)
  } finally {
    if (!isSilent) isLoading.value = false
  }
}

watch(activePeriod, () => {
  fetchReport()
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
})
</script>

<template>
  <div class="space-y-5">
    <!-- Section Toolbar -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div class="space-y-1">
        <div class="flex items-center gap-2 flex-wrap">
          <h2 class="text-base font-semibold text-slate-900 dark:text-white m-0">
            Trafik Pengunjung Website
          </h2>
          <Tag
            v-if="analyticsData?.is_live"
            value="Live Tracking"
            severity="success"
            icon="pi pi-check-circle"
            class="!text-[10px]"
          />
          <Tag
            v-if="analyticsData?.ga_id"
            :value="`GA4: ${analyticsData.ga_id}`"
            severity="info"
            class="!text-[10px] hidden sm:inline-flex"
          />
          <Tag
            v-if="analyticsData?.gtm_id"
            :value="`GTM: ${analyticsData.gtm_id}`"
            severity="secondary"
            class="!text-[10px] hidden md:inline-flex"
          />
          <Tag
            v-else-if="!analyticsData?.ga_id"
            value="Mode Pratinjau"
            severity="warn"
            icon="pi pi-exclamation-triangle"
            class="!text-[10px]"
          />
        </div>
        <p class="text-xs text-slate-500 dark:text-slate-400 m-0">
          Statistik tayangan halaman publik dan perilaku pengunjung situs resmi Kencana.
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

    <!-- 4 Summary Metrics -->
    <div v-if="isLoading && !analyticsData" class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Skeleton v-for="i in 4" :key="i" height="5.5rem" />
    </div>
    <div v-else class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <template #content>
          <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Tayangan Halaman</span>
            <i class="pi pi-eye text-slate-400" />
          </div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-1.5 tabular-nums">
            {{ analyticsData?.summary?.pageviews?.toLocaleString('id-ID') || 0 }}
          </div>
          <div class="text-[11px] text-slate-400 mt-1">Total pageviews terhitung</div>
        </template>
      </Card>

      <Card>
        <template #content>
          <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Pengunjung Unik</span>
            <i class="pi pi-users text-slate-400" />
          </div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-1.5 tabular-nums">
            {{ analyticsData?.summary?.total_users?.toLocaleString('id-ID') || 0 }}
          </div>
          <div class="text-[11px] text-slate-400 mt-1">Active users dalam periode</div>
        </template>
      </Card>

      <Card>
        <template #content>
          <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Sesi Kunjungan</span>
            <i class="pi pi-chart-line text-slate-400" />
          </div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-1.5 tabular-nums">
            {{ analyticsData?.summary?.sessions?.toLocaleString('id-ID') || 0 }}
          </div>
          <div class="text-[11px] text-slate-400 mt-1">Sesi interaksi pengguna</div>
        </template>
      </Card>

      <Card>
        <template #content>
          <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Kedalaman Sesi</span>
            <i class="pi pi-clone text-slate-400" />
          </div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-1.5 tabular-nums">
            {{ analyticsData?.summary?.avg_pages_per_session || 0 }}
            <span class="text-xs font-normal text-slate-400">hlm/sesi</span>
          </div>
          <div class="text-[11px] text-slate-400 mt-1">Rata-rata halaman dijelajahi</div>
        </template>
      </Card>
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
                <i class="pi pi-mobile text-[#E30613]" />
                <span>Mobile (Smartphone)</span>
              </div>
              <span class="font-semibold tabular-nums text-slate-900 dark:text-white">
                {{ analyticsData?.devices?.mobile ?? 72 }}%
              </span>
            </div>
            <div class="py-2 flex items-center justify-between">
              <div class="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <i class="pi pi-desktop text-blue-600" />
                <span>Desktop / Laptop</span>
              </div>
              <span class="font-semibold tabular-nums text-slate-900 dark:text-white">
                {{ analyticsData?.devices?.desktop ?? 24 }}%
              </span>
            </div>
            <div class="py-2 flex items-center justify-between">
              <div class="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <i class="pi pi-tablet text-amber-600" />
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
                    class="text-slate-400 hover:text-[#E30613]"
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
  </div>
</template>
