<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import Card from 'primevue/card'
import Chart from 'primevue/chart'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import SelectButton from 'primevue/selectbutton'
import Tag from 'primevue/tag'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import Message from 'primevue/message'
import ProgressBar from 'primevue/progressbar'
import Skeleton from 'primevue/skeleton'
import {
  TrendingUp,
  ShieldCheck,
  BarChart3,
  Search,
  Share2,
  Settings,
  Download,
  RefreshCw,
  CheckCircle2,
  AlertCircle
} from 'lucide-vue-next'
import {
  marketingHubService,
  type MarketingHubOverviewResponse
} from './services/marketingHub.service'
import { exportMarketingHubToExcel } from './utils/marketingHubExport'
import { useTheme } from '../../composables/useTheme'

const { isDark } = useTheme()

type HubTab = 'audience' | 'ga4' | 'gsc' | 'meta' | 'settings'
const activeTab = ref<HubTab>('audience')
const activePeriod = ref<'7d' | '14d' | '30d'>('30d')
const periodOptions = [
  { label: '7 Hari', value: '7d' },
  { label: '14 Hari', value: '14d' },
  { label: '30 Hari', value: '30d' }
]

const isLoading = ref(true)
const isExporting = ref(false)
const overview = ref<MarketingHubOverviewResponse | null>(null)
const errorNotice = ref<string | null>(null)

// Settings form state
const isLoadingSettings = ref(false)
const isSavingSettings = ref(false)
const settingsSavedMsg = ref<string | null>(null)
const settingsErrorMsg = ref<string | null>(null)
const settingsMeta = ref<{
  has_service_account: boolean
  service_account_source: string
  masked_service_account: string | null
  has_meta_access_token: boolean
}>({
  has_service_account: false,
  service_account_source: 'none',
  masked_service_account: null,
  has_meta_access_token: false
})

const form = ref({
  google_analytics_id: 'G-7BMXTL20L6',
  ga_property_id: '',
  google_tag_manager_id: 'GTM-T2WBP736',
  google_ads_id: 'AW-574466501',
  google_site_verification: '',
  gsc_site_url: '',
  ga_service_account_json: '',
  meta_pixel_id: '623854014991132',
  meta_ad_account_id: '',
  meta_access_token: ''
})

const fetchOverview = async () => {
  isLoading.value = true
  errorNotice.value = null
  try {
    overview.value = await marketingHubService.getOverview(activePeriod.value)
  } catch (err: any) {
    errorNotice.value = err?.response?.data?.message || 'Gagal memuat data Marketing & Analytics Hub.'
  } finally {
    isLoading.value = false
  }
}

const fetchSettings = async () => {
  isLoadingSettings.value = true
  try {
    const s = await marketingHubService.getSettings()
    form.value.google_analytics_id = s.google_analytics_id || ''
    form.value.ga_property_id = s.ga_property_id || ''
    form.value.google_tag_manager_id = s.google_tag_manager_id || ''
    form.value.google_ads_id = s.google_ads_id || ''
    form.value.google_site_verification = s.google_site_verification || ''
    form.value.gsc_site_url = s.gsc_site_url || ''
    form.value.meta_pixel_id = s.meta_pixel_id || '623854014991132'
    form.value.meta_ad_account_id = s.meta_ad_account_id || ''
    form.value.ga_service_account_json = ''
    form.value.meta_access_token = ''
    settingsMeta.value = {
      has_service_account: !!s.has_service_account,
      service_account_source: s.service_account_source || 'none',
      masked_service_account: s.masked_service_account || null,
      has_meta_access_token: !!s.has_meta_access_token
    }
  } catch (err) {
    console.warn('Gagal memuat settings marketing hub:', err)
  } finally {
    isLoadingSettings.value = false
  }
}

const saveSettings = async () => {
  isSavingSettings.value = true
  settingsSavedMsg.value = null
  settingsErrorMsg.value = null
  try {
    const payload: Record<string, string> = {
      google_analytics_id: form.value.google_analytics_id,
      ga_property_id: form.value.ga_property_id,
      google_tag_manager_id: form.value.google_tag_manager_id,
      google_ads_id: form.value.google_ads_id,
      google_site_verification: form.value.google_site_verification,
      gsc_site_url: form.value.gsc_site_url,
      meta_pixel_id: form.value.meta_pixel_id,
      meta_ad_account_id: form.value.meta_ad_account_id
    }
    if (form.value.ga_service_account_json.trim()) {
      payload.ga_service_account_json = form.value.ga_service_account_json.trim()
    }
    if (form.value.meta_access_token.trim()) {
      payload.meta_access_token = form.value.meta_access_token.trim()
    }
    const res = await marketingHubService.saveSettings(payload)
    settingsSavedMsg.value = res?.message || 'Kredensial integrasi berhasil disimpan.'
    await Promise.all([fetchSettings(), fetchOverview()])
  } catch (err: any) {
    settingsErrorMsg.value = err?.response?.data?.message || 'Gagal menyimpan pengaturan integrasi.'
  } finally {
    isSavingSettings.value = false
  }
}

const handleExportExcel = async () => {
  if (!overview.value || isExporting.value) return
  isExporting.value = true
  try {
    await exportMarketingHubToExcel(overview.value)
  } finally {
    isExporting.value = false
  }
}

watch(activePeriod, () => {
  fetchOverview()
})

onMounted(() => {
  fetchOverview()
  fetchSettings()
})

const formatDateTime = (iso?: string) => {
  if (!iso) return '—'
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch {
    return iso
  }
}

const formatRupiah = (val: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val || 0)

// Chart options
const commonChartOptions = computed(() => {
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
        labels: { color: dark ? '#cbd5e1' : '#334155', boxWidth: 10, usePointStyle: true, font: { size: 11 } }
      }
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: dark ? '#94a3b8' : '#64748b', font: { size: 10 } } },
      y: {
        beginAtZero: true,
        grid: { color: dark ? 'rgba(148,163,184,0.14)' : 'rgba(148,163,184,0.18)' },
        ticks: { color: dark ? '#94a3b8' : '#64748b', font: { size: 10 } }
      }
    }
  }
})

// Chart datasets
const consentTrendChart = computed(() => {
  const trend = overview.value?.consent_audience?.summary?.daily_trend || []
  return {
    labels: trend.map((t) => t.label),
    datasets: [
      { label: 'Terima Semua (Accept)', data: trend.map((t) => t.accepted), backgroundColor: '#10B981', borderRadius: 4 },
      { label: 'Tolak Semua (Reject)', data: trend.map((t) => t.declined), backgroundColor: '#EF4444', borderRadius: 4 }
    ]
  }
})

const ga4MetricFilter = ref<'all' | 'users' | 'pageviews'>('all')
const gscMetrics = ref({
  clicks: true,
  impressions: true,
  ctr: false,
  position: false
})
const gscSubTab = ref<'queries' | 'pages' | 'devices'>('queries')
const gscSearch = ref('')

const toggleGscMetric = (key: keyof typeof gscMetrics.value) => {
  const activeCount = Object.values(gscMetrics.value).filter(Boolean).length
  if (gscMetrics.value[key] && activeCount <= 1) return
  gscMetrics.value[key] = !gscMetrics.value[key]
}

const ga4Channels = computed(() => {
  const channels = overview.value?.ga4?.channels || overview.value?.consent_audience?.profile?.channels || []
  const maxVal = Math.max(1, ...channels.map((c: any) => Number(c.users || c.visits || 0)))
  return channels.slice(0, 6).map((c: any) => ({
    label: c.channel || c.label || 'Direct',
    users: Number(c.users || c.visits || 0),
    pct: Math.round((Number(c.users || c.visits || 0) / maxVal) * 100)
  }))
})

const ga4TopPages = computed(() => {
  return (overview.value?.ga4?.top_pages || overview.value?.consent_audience?.profile?.top_pages || []).slice(0, 8)
})

const ga4Devices = computed(() => {
  const devices = overview.value?.ga4?.devices || overview.value?.consent_audience?.profile?.devices || []
  const total = Math.max(1, devices.reduce((sum: number, d: any) => sum + Number(d.count || d.users || 0), 0))
  return devices.slice(0, 5).map((d: any) => ({
    label: d.label || d.device || 'Unknown',
    count: Number(d.count || d.users || 0),
    pct: Math.round((Number(d.count || d.users || 0) / total) * 100)
  }))
})

const filteredGscQueries = computed(() => {
  const rows = overview.value?.gsc?.top_queries || []
  const q = gscSearch.value.trim().toLowerCase()
  return q ? rows.filter((r) => r.query.toLowerCase().includes(q)) : rows
})

const filteredGscPages = computed(() => {
  const rows = overview.value?.gsc?.top_pages || []
  const q = gscSearch.value.trim().toLowerCase()
  return q ? rows.filter((r) => r.page.toLowerCase().includes(q)) : rows
})

const ga4TrendChart = computed(() => {
  const trend = overview.value?.ga4?.daily_trend || []
  const datasets: any[] = []
  if (ga4MetricFilter.value === 'all' || ga4MetricFilter.value === 'pageviews') {
    datasets.push({
      label: 'Tayangan (Pageviews)',
      data: trend.map((t: any) => t.pageviews),
      borderColor: '#1a73e8',
      backgroundColor: 'rgba(26,115,232,0.12)',
      fill: true,
      tension: 0.35
    })
  }
  if (ga4MetricFilter.value === 'all' || ga4MetricFilter.value === 'users') {
    datasets.push({
      label: 'Pengguna (Users)',
      data: trend.map((t: any) => t.users),
      borderColor: '#f97316',
      backgroundColor: 'rgba(249,115,22,0.1)',
      fill: true,
      tension: 0.35
    })
  }
  return {
    labels: trend.map((t: any) => t.label),
    datasets
  }
})

const gscTrendChart = computed(() => {
  const trend = overview.value?.gsc?.daily_trend || []
  const datasets: any[] = []
  if (gscMetrics.value.clicks) {
    datasets.push({
      label: 'Total Klik',
      data: trend.map((t) => t.clicks),
      borderColor: '#1a73e8',
      backgroundColor: 'rgba(26,115,232,0.14)',
      fill: true,
      tension: 0.35
    })
  }
  if (gscMetrics.value.impressions) {
    datasets.push({
      label: 'Total Impresi',
      data: trend.map((t) => t.impressions),
      borderColor: '#9333ea',
      backgroundColor: 'rgba(147,51,234,0.08)',
      fill: true,
      tension: 0.35
    })
  }
  if (gscMetrics.value.ctr) {
    datasets.push({
      label: 'CTR (%)',
      data: trend.map((t) => t.ctr),
      borderColor: '#0d9488',
      backgroundColor: 'rgba(13,148,136,0.08)',
      fill: false,
      tension: 0.35
    })
  }
  if (gscMetrics.value.position) {
    datasets.push({
      label: 'Posisi Rata-rata',
      data: trend.map((t) => t.position),
      borderColor: '#d97706',
      backgroundColor: 'rgba(217,119,6,0.08)',
      fill: false,
      tension: 0.35
    })
  }
  return {
    labels: trend.map((t) => t.label),
    datasets
  }
})

const metaTrendChart = computed(() => {
  const trend = overview.value?.meta?.internal_mirror?.daily_trend || []
  return {
    labels: trend.map((t) => t.label),
    datasets: [
      { label: 'ViewContent (Produk)', data: trend.map((t) => t.view_contents), backgroundColor: '#3B82F6', borderRadius: 4 },
      { label: 'Konversi (Lead & Contact)', data: trend.map((t) => t.conversions), backgroundColor: '#10B981', borderRadius: 4 }
    ]
  }
})
</script>

<template>
  <div class="space-y-5">
    <!-- Header Banner -->
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div class="flex items-start gap-3">
          <div class="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-[#E3000F] flex items-center justify-center shrink-0">
            <TrendingUp class="w-5 h-5" />
          </div>
          <div>
            <h1 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white m-0">
              Marketing &amp; Analytics Hub
            </h1>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-0">
              Pusat ringkasan audiens Cookie Accept, Google Analytics 4, Google Search Console, dan Meta Pixel / Ads
            </p>
            <!-- Connection status pills -->
            <div class="flex flex-wrap items-center gap-1.5 mt-2.5">
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60">
                <CheckCircle2 class="w-3 h-3" /> Cookie &amp; Pixel Mirror: Live
              </span>
              <span
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border"
                :class="overview?.integration_status?.ga4_configured
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
                  : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60'"
              >
                <CheckCircle2 v-if="overview?.integration_status?.ga4_configured" class="w-3 h-3" />
                <AlertCircle v-else class="w-3 h-3" />
                GA4: {{ overview?.integration_status?.ga4_configured ? 'Live' : 'Preview' }}
              </span>
              <span
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border"
                :class="overview?.integration_status?.gsc_configured
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'"
              >
                GSC: {{ overview?.integration_status?.gsc_configured ? 'Live' : 'Belum Diatur' }}
              </span>
              <span
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border"
                :class="overview?.integration_status?.meta_graph_configured
                  ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800/60'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'"
              >
                Meta Graph API: {{ overview?.integration_status?.meta_graph_configured ? 'Live' : 'Mirror Internal' }}
              </span>
            </div>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2 shrink-0">
          <SelectButton
            v-model="activePeriod"
            :options="periodOptions"
            optionLabel="label"
            optionValue="value"
            :allowEmpty="false"
            size="small"
          />
          <button
            type="button"
            @click="fetchOverview"
            class="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-600 dark:text-slate-300 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': isLoading }" />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            @click="handleExportExcel"
            :disabled="!overview || isExporting"
            class="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <Download class="w-3.5 h-3.5" />
            <span>{{ isExporting ? 'Menyiapkan...' : 'Export Excel (.xlsx)' }}</span>
          </button>
        </div>
      </div>

      <!-- Navigation Tabs -->
      <div class="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-2">
        <button
          type="button"
          @click="activeTab = 'audience'"
          class="px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer"
          :class="activeTab === 'audience' ? 'bg-[#E3000F] text-white shadow-xs' : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100'"
        >
          <ShieldCheck class="w-3.5 h-3.5" />
          <span>Audiens Accept &amp; Cookie</span>
        </button>

        <button
          type="button"
          @click="activeTab = 'ga4'"
          class="px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer"
          :class="activeTab === 'ga4' ? 'bg-slate-900 dark:bg-slate-700 text-white shadow-xs' : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100'"
        >
          <BarChart3 class="w-3.5 h-3.5" />
          <span>Google Analytics (GA4)</span>
        </button>

        <button
          type="button"
          @click="activeTab = 'gsc'"
          class="px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer"
          :class="activeTab === 'gsc' ? 'bg-slate-900 dark:bg-slate-700 text-white shadow-xs' : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100'"
        >
          <Search class="w-3.5 h-3.5" />
          <span>Google Search Console</span>
        </button>

        <button
          type="button"
          @click="activeTab = 'meta'"
          class="px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer"
          :class="activeTab === 'meta' ? 'bg-blue-600 text-white shadow-xs' : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100'"
        >
          <Share2 class="w-3.5 h-3.5" />
          <span>Meta Pixel &amp; Ads</span>
        </button>

        <button
          type="button"
          @click="activeTab = 'settings'"
          class="px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer ml-auto"
          :class="activeTab === 'settings' ? 'bg-slate-900 dark:bg-slate-700 text-white shadow-xs' : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100'"
        >
          <Settings class="w-3.5 h-3.5" />
          <span>Pengaturan Integrasi API</span>
        </button>
      </div>
    </div>

    <Message v-if="errorNotice" severity="error" closable @close="errorNotice = null">
      {{ errorNotice }}
    </Message>

    <div v-if="isLoading && !overview && activeTab !== 'settings'" class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Skeleton v-for="i in 4" :key="i" height="5rem" />
    </div>

    <!-- =================================================================== -->
    <!-- TAB 1: AUDIENS ACCEPT & COOKIE CONSENT                              -->
    <!-- =================================================================== -->
    <div v-else-if="activeTab === 'audience' && overview" class="space-y-5">
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <template #content>
            <div class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Total Respon Cookie</div>
            <div class="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
              {{ overview.consent_audience.summary.total_events.toLocaleString('id-ID') }}
            </div>
            <div class="text-[11px] text-slate-400 mt-0.5">
              {{ overview.consent_audience.summary.unique_visitors }} perangkat unik
            </div>
          </template>
        </Card>

        <Card>
          <template #content>
            <div class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Pengunjung Accept (Izin Iklan)</div>
            <div class="text-2xl font-bold text-emerald-600 mt-1 tabular-nums">
              {{ overview.consent_audience.summary.accepted_count.toLocaleString('id-ID') }}
            </div>
            <div class="text-[11px] text-emerald-600/80 mt-0.5">
              Accept Rate: {{ overview.consent_audience.summary.accept_rate }}%
            </div>
          </template>
        </Card>

        <Card>
          <template #content>
            <div class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Pengunjung Reject</div>
            <div class="text-2xl font-bold text-rose-600 mt-1 tabular-nums">
              {{ overview.consent_audience.summary.declined_count.toLocaleString('id-ID') }}
            </div>
            <div class="text-[11px] text-rose-600/80 mt-0.5">
              Reject Rate: {{ overview.consent_audience.summary.decline_rate }}%
            </div>
          </template>
        </Card>

        <Card>
          <template #content>
            <div class="text-[11px] font-medium text-slate-500 dark:text-slate-400">Konversi dari Audiens Accept</div>
            <div class="text-2xl font-bold text-blue-600 mt-1 tabular-nums">
              {{ (overview.meta.internal_mirror.funnel.Lead + overview.meta.internal_mirror.funnel.Contact).toLocaleString('id-ID') }}
            </div>
            <div class="text-[11px] text-slate-400 mt-0.5">
              {{ overview.meta.internal_mirror.funnel.Lead }} Lead &middot; {{ overview.meta.internal_mirror.funnel.Contact }} Contact
            </div>
          </template>
        </Card>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card class="lg:col-span-6">
          <template #title>
            <div class="text-sm font-semibold">Tren Accept vs Reject Harian</div>
          </template>
          <template #content>
            <div class="h-64">
              <Chart type="bar" :data="consentTrendChart" :options="commonChartOptions" />
            </div>
          </template>
        </Card>

        <Card class="lg:col-span-6">
          <template #title>
            <div class="text-sm font-semibold">Sumber Masuk &amp; Perangkat Audiens Accept</div>
            <div class="text-xs font-normal text-slate-500">Saluran kedatangan &amp; perangkat user yang menyetujui cookie</div>
          </template>
          <template #content>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div class="space-y-2.5">
                <div class="font-semibold text-slate-700 dark:text-slate-200">Channel Akuisisi</div>
                <div v-if="!overview.consent_audience.profile.channels.length" class="text-slate-400 italic">
                  Belum ada data channel untuk audiens Accept.
                </div>
                <div v-for="ch in overview.consent_audience.profile.channels" :key="ch.channel" class="space-y-1">
                  <div class="flex justify-between">
                    <span class="font-medium">{{ ch.channel }}</span>
                    <span class="font-semibold tabular-nums">{{ ch.users }} user ({{ ch.visits }}x)</span>
                  </div>
                  <ProgressBar
                    :value="Math.min(100, Math.round((ch.users / Math.max(1, overview.consent_audience.profile.accepted_devices)) * 100))"
                    :showValue="false"
                    style="height: 5px"
                  />
                </div>
              </div>

              <div class="space-y-3">
                <div>
                  <div class="font-semibold text-slate-700 dark:text-slate-200 mb-1.5">Perangkat</div>
                  <div class="flex flex-wrap gap-1.5">
                    <Tag
                      v-for="d in overview.consent_audience.profile.devices"
                      :key="d.label"
                      :value="`${d.label}: ${d.count}`"
                      severity="secondary"
                    />
                    <span v-if="!overview.consent_audience.profile.devices.length" class="text-slate-400 italic">—</span>
                  </div>
                </div>
                <div>
                  <div class="font-semibold text-slate-700 dark:text-slate-200 mb-1.5">Browser Dominan</div>
                  <div class="flex flex-wrap gap-1.5">
                    <Tag
                      v-for="b in overview.consent_audience.profile.browsers"
                      :key="b.label"
                      :value="`${b.label}: ${b.count}`"
                      severity="info"
                    />
                    <span v-if="!overview.consent_audience.profile.browsers.length" class="text-slate-400 italic">—</span>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </Card>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card class="lg:col-span-6">
          <template #title>
            <div class="text-sm font-semibold">Produk Paling Diminati Audiens Accept</div>
            <div class="text-xs font-normal text-slate-500">Berdasarkan event ViewContent produk pada user yang Accept</div>
          </template>
          <template #content>
            <DataTable :value="overview.consent_audience.profile.top_products" size="small" stripedRows class="text-xs">
              <template #empty><div class="py-4 text-center text-slate-400">Belum ada data produk dilihat oleh audiens Accept.</div></template>
              <Column field="product" header="Produk" />
              <Column field="category" header="Kategori" />
              <Column field="views" header="Views" class="text-right" />
              <Column field="users" header="User" class="text-right" />
            </DataTable>
          </template>
        </Card>

        <Card class="lg:col-span-6">
          <template #title>
            <div class="text-sm font-semibold">Kampanye UTM &amp; Sumber Iklan</div>
            <div class="text-xs font-normal text-slate-500">Atribusi link iklan (?utm_source=...&amp;utm_campaign=...)</div>
          </template>
          <template #content>
            <DataTable :value="overview.consent_audience.profile.utm_campaigns" size="small" stripedRows class="text-xs">
              <template #empty><div class="py-4 text-center text-slate-400">Belum ada trafik dengan parameter UTM pada periode ini.</div></template>
              <Column field="utm_source" header="Source" />
              <Column field="utm_medium" header="Medium" />
              <Column field="utm_campaign" header="Campaign" />
              <Column field="events" header="Event" class="text-right" />
              <Column field="conversions" header="Konversi" class="text-right" />
            </DataTable>
          </template>
        </Card>
      </div>
    </div>

    <!-- =================================================================== -->
    <!-- TAB 2: GOOGLE ANALYTICS 4 (GA4)                                     -->
    <!-- =================================================================== -->
    <div v-else-if="activeTab === 'ga4' && overview" class="space-y-5">
      <Message v-if="!overview.ga4?.is_live" severity="warn" :closable="false">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <span>{{ overview.ga4?.message || 'GA4 Data API belum terhubung — menampilkan mode pratinjau.' }}</span>
          <Button label="Atur Kredensial GA4" size="small" severity="warning" @click="activeTab = 'settings'" />
        </div>
      </Message>

      <!-- GA4 Scorecards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card class="border-t-2 border-t-[#1a73e8]">
          <template #content>
            <div class="text-[11px] font-medium text-slate-500 uppercase tracking-wide">Users</div>
            <div class="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
              {{ Number(overview.ga4?.summary?.total_users || 0).toLocaleString('id-ID') }}
            </div>
            <div class="text-[11px] text-slate-400 mt-1">Total pengguna aktif</div>
          </template>
        </Card>
        <Card class="border-t-2 border-t-orange-500">
          <template #content>
            <div class="text-[11px] font-medium text-slate-500 uppercase tracking-wide">Sessions</div>
            <div class="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
              {{ Number(overview.ga4?.summary?.sessions || 0).toLocaleString('id-ID') }}
            </div>
            <div class="text-[11px] text-slate-400 mt-1">Total sesi kunjungan</div>
          </template>
        </Card>
        <Card class="border-t-2 border-t-emerald-500">
          <template #content>
            <div class="text-[11px] font-medium text-slate-500 uppercase tracking-wide">Views</div>
            <div class="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
              {{ Number(overview.ga4?.summary?.pageviews || 0).toLocaleString('id-ID') }}
            </div>
            <div class="text-[11px] text-slate-400 mt-1">Tayangan halaman</div>
          </template>
        </Card>
        <Card class="border-t-2 border-t-purple-500">
          <template #content>
            <div class="text-[11px] font-medium text-slate-500 uppercase tracking-wide">Views / Session</div>
            <div class="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
              {{ overview.ga4?.summary?.avg_pages_per_session || 0 }}
            </div>
            <div class="text-[11px] text-slate-400 mt-1">Rata-rata halaman per sesi</div>
          </template>
        </Card>
      </div>

      <!-- GA4 Trend & Demographics -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card class="lg:col-span-8">
          <template #title>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span class="text-sm font-semibold">Reports Snapshot — Tren Trafik GA4</span>
              <div class="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg text-xs font-normal">
                <button
                  type="button"
                  @click="ga4MetricFilter = 'all'"
                  class="px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                  :class="ga4MetricFilter === 'all' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white font-semibold shadow-xs' : 'text-slate-500'"
                >
                  Semua
                </button>
                <button
                  type="button"
                  @click="ga4MetricFilter = 'users'"
                  class="px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                  :class="ga4MetricFilter === 'users' ? 'bg-white dark:bg-slate-700 text-orange-600 font-semibold shadow-xs' : 'text-slate-500'"
                >
                  Users
                </button>
                <button
                  type="button"
                  @click="ga4MetricFilter = 'pageviews'"
                  class="px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                  :class="ga4MetricFilter === 'pageviews' ? 'bg-white dark:bg-slate-700 text-[#1a73e8] font-semibold shadow-xs' : 'text-slate-500'"
                >
                  Pageviews
                </button>
              </div>
            </div>
          </template>
          <template #content>
            <div class="h-64"><Chart type="line" :data="ga4TrendChart" :options="commonChartOptions" /></div>
          </template>
        </Card>

        <Card class="lg:col-span-4">
          <template #title><div class="text-sm font-semibold">Demographics &amp; Cities (GA4)</div></template>
          <template #content>
            <div v-if="!overview.ga4?.demographics?.configured" class="text-xs text-slate-400 py-8 text-center">
              Aktifkan GA4 Property ID &amp; Service Account untuk melihat usia, gender, dan kota dari Google Analytics.
            </div>
            <div v-else class="space-y-4 text-xs">
              <div>
                <div class="font-semibold mb-2">Kota Teratas</div>
                <div v-for="c in overview.ga4.demographics.cities" :key="c.label" class="space-y-1 mb-2">
                  <div class="flex justify-between">
                    <span class="truncate">{{ c.label }}</span>
                    <span class="font-semibold tabular-nums">{{ c.users }} ({{ c.percentage }}%)</span>
                  </div>
                  <ProgressBar :value="Number(c.percentage || 0)" :showValue="false" class="!h-1.5" />
                </div>
              </div>
              <div>
                <div class="font-semibold mb-1.5">Rentang Usia</div>
                <div class="flex flex-wrap gap-1.5">
                  <Tag v-for="a in overview.ga4.demographics.ages" :key="a.label" :value="`${a.label}: ${a.percentage}%`" severity="secondary" />
                </div>
              </div>
              <div>
                <div class="font-semibold mb-1.5">Gender</div>
                <div class="flex flex-wrap gap-1.5">
                  <Tag v-for="g in overview.ga4.demographics.genders" :key="g.label" :value="`${g.label}: ${g.percentage}%`" severity="info" />
                </div>
              </div>
            </div>
          </template>
        </Card>
      </div>

      <!-- GA4 Acquisition, Pages & Tech Breakdown -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card class="lg:col-span-4">
          <template #title><div class="text-sm font-semibold">Traffic Acquisition (Channels)</div></template>
          <template #content>
            <div v-if="!ga4Channels.length" class="py-6 text-center text-xs text-slate-400">Belum ada data channel.</div>
            <div v-else class="space-y-3 text-xs">
              <div v-for="ch in ga4Channels" :key="ch.label" class="space-y-1">
                <div class="flex justify-between">
                  <span class="font-medium text-slate-700 dark:text-slate-200">{{ ch.label }}</span>
                  <span class="font-semibold tabular-nums">{{ ch.users.toLocaleString('id-ID') }}</span>
                </div>
                <ProgressBar :value="ch.pct" :showValue="false" class="!h-1.5" />
              </div>
            </div>
          </template>
        </Card>

        <Card class="lg:col-span-5">
          <template #title><div class="text-sm font-semibold">Pages &amp; Screens (Top Pages)</div></template>
          <template #content>
            <DataTable :value="ga4TopPages" size="small" stripedRows class="text-xs">
              <template #empty><div class="py-4 text-center text-slate-400">Belum ada data halaman.</div></template>
              <Column field="path" header="Page Path">
                <template #body="{ data }">
                  <span class="font-mono text-[11px] block truncate max-w-[200px]" :title="data.path">{{ data.path }}</span>
                </template>
              </Column>
              <Column field="views" header="Views" class="text-right" />
              <Column field="users" header="Users" class="text-right" />
            </DataTable>
          </template>
        </Card>

        <Card class="lg:col-span-3">
          <template #title><div class="text-sm font-semibold">Tech Details (Devices)</div></template>
          <template #content>
            <div v-if="!ga4Devices.length" class="py-6 text-center text-xs text-slate-400">Belum ada data perangkat.</div>
            <div v-else class="space-y-3 text-xs">
              <div v-for="dev in ga4Devices" :key="dev.label" class="space-y-1">
                <div class="flex justify-between">
                  <span class="font-medium capitalize">{{ dev.label }}</span>
                  <span class="font-semibold tabular-nums">{{ dev.pct }}%</span>
                </div>
                <ProgressBar :value="dev.pct" :showValue="false" class="!h-1.5" />
              </div>
            </div>
          </template>
        </Card>
      </div>
    </div>

    <!-- =================================================================== -->
    <!-- TAB 3: GOOGLE SEARCH CONSOLE (GSC)                                  -->
    <!-- =================================================================== -->
    <div v-else-if="activeTab === 'gsc' && overview" class="space-y-5">
      <Message v-if="!overview.gsc.is_live" severity="info" :closable="false">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <span>{{ overview.gsc.message }}</span>
          <Button label="Hubungkan Search Console" size="small" @click="activeTab = 'settings'" />
        </div>
      </Message>

      <!-- GSC Interactive Toggle Scorecards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          @click="toggleGscMetric('clicks')"
          class="text-left p-4 rounded-xl border transition-all cursor-pointer"
          :class="gscMetrics.clicks
            ? 'bg-[#1a73e8] text-white border-[#1a73e8] shadow-md'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-[#1a73e8]/60'"
        >
          <div class="text-[11px] font-medium opacity-85">Total Clicks</div>
          <div class="text-2xl font-bold mt-1 tabular-nums">{{ overview.gsc.summary.clicks.toLocaleString('id-ID') }}</div>
        </button>

        <button
          type="button"
          @click="toggleGscMetric('impressions')"
          class="text-left p-4 rounded-xl border transition-all cursor-pointer"
          :class="gscMetrics.impressions
            ? 'bg-purple-600 text-white border-purple-600 shadow-md'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-purple-500/60'"
        >
          <div class="text-[11px] font-medium opacity-85">Total Impressions</div>
          <div class="text-2xl font-bold mt-1 tabular-nums">{{ overview.gsc.summary.impressions.toLocaleString('id-ID') }}</div>
        </button>

        <button
          type="button"
          @click="toggleGscMetric('ctr')"
          class="text-left p-4 rounded-xl border transition-all cursor-pointer"
          :class="gscMetrics.ctr
            ? 'bg-teal-600 text-white border-teal-600 shadow-md'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-teal-500/60'"
        >
          <div class="text-[11px] font-medium opacity-85">Average CTR</div>
          <div class="text-2xl font-bold mt-1 tabular-nums">{{ overview.gsc.summary.ctr }}%</div>
        </button>

        <button
          type="button"
          @click="toggleGscMetric('position')"
          class="text-left p-4 rounded-xl border transition-all cursor-pointer"
          :class="gscMetrics.position
            ? 'bg-amber-600 text-white border-amber-600 shadow-md'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-amber-500/60'"
        >
          <div class="text-[11px] font-medium opacity-85">Average Position</div>
          <div class="text-2xl font-bold mt-1 tabular-nums">#{{ overview.gsc.summary.position }}</div>
        </button>
      </div>

      <!-- GSC Performance Chart -->
      <Card v-if="overview.gsc.daily_trend.length">
        <template #title>
          <div class="flex items-center justify-between">
            <span class="text-sm font-semibold">Performance on Google Search</span>
            <span class="text-[11px] text-slate-400 font-normal">Klik kartu metrik di atas untuk toggle grafik</span>
          </div>
        </template>
        <template #content>
          <div class="h-64"><Chart type="line" :data="gscTrendChart" :options="commonChartOptions" /></div>
        </template>
      </Card>

      <!-- GSC Tabbed Breakdown Table (Queries | Pages | Devices) -->
      <Card>
        <template #title>
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="flex items-center gap-1 border-b sm:border-b-0 border-slate-200 dark:border-slate-800 text-xs">
              <button
                type="button"
                @click="gscSubTab = 'queries'"
                class="px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer"
                :class="gscSubTab === 'queries' ? 'bg-blue-50 dark:bg-blue-950/40 text-[#1a73e8]' : 'text-slate-500 hover:text-slate-700'"
              >
                Queries ({{ filteredGscQueries.length }})
              </button>
              <button
                type="button"
                @click="gscSubTab = 'pages'"
                class="px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer"
                :class="gscSubTab === 'pages' ? 'bg-blue-50 dark:bg-blue-950/40 text-[#1a73e8]' : 'text-slate-500 hover:text-slate-700'"
              >
                Pages ({{ filteredGscPages.length }})
              </button>
              <button
                type="button"
                @click="gscSubTab = 'devices'"
                class="px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer"
                :class="gscSubTab === 'devices' ? 'bg-blue-50 dark:bg-blue-950/40 text-[#1a73e8]' : 'text-slate-500 hover:text-slate-700'"
              >
                Devices ({{ overview.gsc.devices?.length || 0 }})
              </button>
            </div>
            <InputText
              v-if="gscSubTab !== 'devices'"
              v-model="gscSearch"
              placeholder="Filter query atau URL..."
              class="w-full sm:w-64 !text-xs !py-1.5"
            />
          </div>
        </template>
        <template #content>
          <DataTable v-if="gscSubTab === 'queries'" :value="filteredGscQueries" paginator :rows="10" size="small" stripedRows class="text-xs">
            <template #empty><div class="py-4 text-center text-slate-400">Belum ada data keyword Search Console.</div></template>
            <Column field="query" header="Top Queries" sortable />
            <Column field="clicks" header="Clicks" sortable class="text-right" />
            <Column field="impressions" header="Impressions" sortable class="text-right" />
            <Column field="ctr" header="CTR (%)" sortable class="text-right" />
            <Column field="position" header="Position" sortable class="text-right" />
          </DataTable>

          <DataTable v-else-if="gscSubTab === 'pages'" :value="filteredGscPages" paginator :rows="10" size="small" stripedRows class="text-xs">
            <template #empty><div class="py-4 text-center text-slate-400">Belum ada data halaman Search Console.</div></template>
            <Column field="page" header="Top Pages" sortable>
              <template #body="{ data }">
                <span class="font-mono text-[11px] block truncate max-w-[360px]" :title="data.page">{{ data.page }}</span>
              </template>
            </Column>
            <Column field="clicks" header="Clicks" sortable class="text-right" />
            <Column field="impressions" header="Impressions" sortable class="text-right" />
            <Column field="ctr" header="CTR (%)" sortable class="text-right" />
            <Column field="position" header="Position" sortable class="text-right" />
          </DataTable>

          <DataTable v-else :value="overview.gsc.devices" size="small" stripedRows class="text-xs">
            <template #empty><div class="py-4 text-center text-slate-400">Belum ada data perangkat Search Console.</div></template>
            <Column field="device" header="Device" sortable />
            <Column field="clicks" header="Clicks" sortable class="text-right" />
            <Column field="impressions" header="Impressions" sortable class="text-right" />
            <Column field="ctr" header="CTR (%)" sortable class="text-right" />
            <Column field="position" header="Position" sortable class="text-right" />
          </DataTable>
        </template>
      </Card>
    </div>

    <!-- =================================================================== -->
    <!-- TAB 4: META PIXEL & META ADS                                        -->
    <!-- =================================================================== -->
    <div v-else-if="activeTab === 'meta' && overview" class="space-y-5">
      <!-- Part A: Live Internal Meta Pixel Funnel -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <template #content>
            <div class="text-[11px] text-slate-500">Pixel PageView (Mirror Live)</div>
            <div class="text-2xl font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
              {{ overview.meta.internal_mirror.funnel.PageView.toLocaleString('id-ID') }}
            </div>
            <div class="text-[10px] text-slate-400 mt-0.5">Pixel ID: {{ overview.meta.pixel_id }}</div>
          </template>
        </Card>
        <Card>
          <template #content>
            <div class="text-[11px] text-slate-500">ViewContent (Detail Produk)</div>
            <div class="text-2xl font-bold text-blue-600 mt-1 tabular-nums">
              {{ overview.meta.internal_mirror.funnel.ViewContent.toLocaleString('id-ID') }}
            </div>
          </template>
        </Card>
        <Card>
          <template #content>
            <div class="text-[11px] text-slate-500">Lead (Form / Newsletter)</div>
            <div class="text-2xl font-bold text-emerald-600 mt-1 tabular-nums">
              {{ overview.meta.internal_mirror.funnel.Lead.toLocaleString('id-ID') }}
            </div>
          </template>
        </Card>
        <Card>
          <template #content>
            <div class="text-[11px] text-slate-500">Contact (WhatsApp / Sales)</div>
            <div class="text-2xl font-bold text-[#E3000F] mt-1 tabular-nums">
              {{ overview.meta.internal_mirror.funnel.Contact.toLocaleString('id-ID') }}
            </div>
          </template>
        </Card>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card class="lg:col-span-6">
          <template #title><div class="text-sm font-semibold">Tren Event Meta Pixel Harian</div></template>
          <template #content>
            <div class="h-64"><Chart type="bar" :data="metaTrendChart" :options="commonChartOptions" /></div>
          </template>
        </Card>

        <Card class="lg:col-span-6">
          <template #title><div class="text-sm font-semibold">Produk Terbanyak Memicu ViewContent &amp; Lead</div></template>
          <template #content>
            <DataTable :value="overview.meta.internal_mirror.top_products" size="small" stripedRows class="text-xs">
              <template #empty><div class="py-4 text-center text-slate-400">Belum ada event produk tercatat.</div></template>
              <Column field="content_name" header="Produk / Konten" />
              <Column field="content_category" header="Kategori" />
              <Column field="views" header="ViewContent" class="text-right" />
              <Column field="leads" header="Lead/Contact" class="text-right" />
            </DataTable>
          </template>
        </Card>
      </div>

      <!-- Part B: Meta Graph API Insights (Optional with Token) -->
      <Message v-if="!overview.meta.graph_api.is_live" severity="info" :closable="false">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <span>{{ overview.meta.graph_api.message }}</span>
          <Button label="Hubungkan Meta Graph API" size="small" @click="activeTab = 'settings'" />
        </div>
      </Message>

      <template v-else-if="overview.meta.graph_api.summary">
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card><template #content><div class="text-[11px] text-slate-500">Total Spend Iklan</div><div class="text-xl font-bold mt-1">{{ formatRupiah(overview.meta.graph_api.summary.spend) }}</div></template></Card>
          <Card><template #content><div class="text-[11px] text-slate-500">Reach &amp; Impresi</div><div class="text-xl font-bold mt-1">{{ overview.meta.graph_api.summary.reach.toLocaleString('id-ID') }} / {{ overview.meta.graph_api.summary.impressions.toLocaleString('id-ID') }}</div></template></Card>
          <Card><template #content><div class="text-[11px] text-slate-500">Klik &amp; CTR</div><div class="text-xl font-bold mt-1">{{ overview.meta.graph_api.summary.clicks.toLocaleString('id-ID') }} ({{ overview.meta.graph_api.summary.ctr }}%)</div></template></Card>
          <Card><template #content><div class="text-[11px] text-slate-500">Leads dari Meta Ads</div><div class="text-xl font-bold text-emerald-600 mt-1">{{ overview.meta.graph_api.summary.leads }}</div></template></Card>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card class="lg:col-span-6">
            <template #title><div class="text-sm font-semibold">Demografi Audiens Iklan (Usia &amp; Gender)</div></template>
            <template #content>
              <DataTable :value="overview.meta.graph_api.demographics.ages_genders" size="small" stripedRows class="text-xs">
                <Column field="age" header="Usia" />
                <Column field="gender" header="Gender" />
                <Column field="reach" header="Reach" class="text-right" />
                <Column field="clicks" header="Klik" class="text-right" />
              </DataTable>
            </template>
          </Card>

          <Card class="lg:col-span-6">
            <template #title><div class="text-sm font-semibold">Kampanye Meta Ads</div></template>
            <template #content>
              <DataTable :value="overview.meta.graph_api.campaigns" size="small" stripedRows class="text-xs">
                <Column field="name" header="Kampanye" />
                <Column field="status" header="Status" />
                <Column field="clicks" header="Klik" class="text-right" />
                <Column field="ctr" header="CTR (%)" class="text-right" />
              </DataTable>
            </template>
          </Card>
        </div>
      </template>

      <Card>
        <template #title><div class="text-sm font-semibold">Log Event Pixel Terbaru</div></template>
        <template #content>
          <DataTable :value="overview.meta.internal_mirror.recent_events" size="small" stripedRows scrollable scrollHeight="250px" class="text-xs">
            <template #empty><div class="py-4 text-center text-slate-400">Belum ada event Pixel tercatat.</div></template>
            <Column field="event_name" header="Event">
              <template #body="{ data }">
                <Tag :value="data.event_name" :severity="data.event_name === 'Lead' || data.event_name === 'Contact' ? 'success' : 'info'" class="!text-[10px]" />
              </template>
            </Column>
            <Column field="content_name" header="Produk / Konten" />
            <Column field="channel" header="Channel" />
            <Column field="path" header="Halaman" />
            <Column header="Perangkat">
              <template #body="{ data }">{{ data.device_category }} &middot; {{ data.browser }}</template>
            </Column>
            <Column header="Waktu">
              <template #body="{ data }">{{ formatDateTime(data.occurred_at) }}</template>
            </Column>
          </DataTable>
        </template>
      </Card>
    </div>

    <!-- =================================================================== -->
    <!-- TAB 5: PENGATURAN INTEGRASI API                                     -->
    <!-- =================================================================== -->
    <div v-else-if="activeTab === 'settings'" class="space-y-5">
      <Message v-if="settingsSavedMsg" severity="success" closable @close="settingsSavedMsg = null">{{ settingsSavedMsg }}</Message>
      <Message v-if="settingsErrorMsg" severity="error" closable @close="settingsErrorMsg = null">{{ settingsErrorMsg }}</Message>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <!-- Google Analytics & Search Console -->
        <Card>
          <template #title>
            <div class="text-sm font-semibold">Google Analytics 4 &amp; Search Console</div>
            <div class="text-xs font-normal text-slate-500">Gunakan Service Account JSON yang diberi akses Viewer di GA4 &amp; User di GSC</div>
          </template>
          <template #content>
            <div class="space-y-3 text-xs">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block font-medium mb-1">GA4 Measurement ID</label>
                  <InputText v-model="form.google_analytics_id" placeholder="G-7BMXTL20L6" class="w-full" size="small" />
                </div>
                <div>
                  <label class="block font-medium mb-1">GA4 Property ID (Angka)</label>
                  <InputText v-model="form.ga_property_id" placeholder="Contoh: 412345678" class="w-full" size="small" />
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block font-medium mb-1">Google Tag Manager ID</label>
                  <InputText v-model="form.google_tag_manager_id" placeholder="GTM-T2WBP736" class="w-full" size="small" />
                </div>
                <div>
                  <label class="block font-medium mb-1">Google Ads ID</label>
                  <InputText v-model="form.google_ads_id" placeholder="AW-574466501" class="w-full" size="small" />
                </div>
              </div>

              <div>
                <label class="block font-medium mb-1">Google Search Console Site URL</label>
                <InputText v-model="form.gsc_site_url" placeholder="https://kencanaindonesia.co.id/ atau sc-domain:kencanaindonesia.co.id" class="w-full" size="small" />
              </div>

              <div>
                <label class="block font-medium mb-1">
                  Google Service Account JSON
                  <span v-if="settingsMeta.has_service_account" class="text-emerald-600 font-semibold ml-1">
                    (Sudah terpasang: {{ settingsMeta.masked_service_account }})
                  </span>
                </label>
                <Textarea
                  v-model="form.ga_service_account_json"
                  rows="4"
                  placeholder="Tempel isi file service-account.json di sini (kosongkan jika tidak ingin mengganti)"
                  class="w-full font-mono text-[11px]"
                />
              </div>
            </div>
          </template>
        </Card>

        <!-- Meta Pixel & Marketing API -->
        <Card>
          <template #title>
            <div class="text-sm font-semibold">Meta Pixel &amp; Meta Marketing API</div>
            <div class="text-xs font-normal text-slate-500">Isi Ad Account ID &amp; System User Token untuk menarik demografi iklan &amp; kampanye dari Meta</div>
          </template>
          <template #content>
            <div class="space-y-3 text-xs">
              <div>
                <label class="block font-medium mb-1">Meta Pixel ID</label>
                <InputText v-model="form.meta_pixel_id" placeholder="623854014991132" class="w-full" size="small" />
              </div>

              <div>
                <label class="block font-medium mb-1">Meta Ad Account ID</label>
                <InputText v-model="form.meta_ad_account_id" placeholder="Contoh: 123456789012345 (tanpa act_)" class="w-full" size="small" />
              </div>

              <div>
                <label class="block font-medium mb-1">
                  Meta System User Access Token
                  <span v-if="settingsMeta.has_meta_access_token" class="text-emerald-600 font-semibold ml-1">
                    (Token tersimpan)
                  </span>
                </label>
                <Textarea
                  v-model="form.meta_access_token"
                  rows="4"
                  placeholder="Tempel System User Token dari Meta Business Manager (kosongkan jika tidak ingin mengganti)"
                  class="w-full font-mono text-[11px]"
                />
              </div>

              <div class="pt-2 flex justify-end">
                <Button
                  label="Simpan &amp; Hubungkan Integrasi"
                  icon="pi pi-save"
                  :loading="isSavingSettings"
                  @click="saveSettings"
                />
              </div>
            </div>
          </template>
        </Card>
      </div>
    </div>
  </div>
</template>
