<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import Card from 'primevue/card'
import Chart from 'primevue/chart'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Select from 'primevue/select'
import InputText from 'primevue/inputtext'
import Button from 'primevue/button'
import Tag from 'primevue/tag'
import ProgressBar from 'primevue/progressbar'
import Panel from 'primevue/panel'
import Skeleton from 'primevue/skeleton'
import { socmedApi } from '../../services/socmedApi'
import { useAuthStore } from '../../stores/authStore'
import PageHeader from '../../components/common/PageHeader.vue'
import { useTheme } from '../../composables/useTheme'

const router = useRouter()
const authStore = useAuthStore()
const { isDark } = useTheme()

const loading = ref(true)
const selectedMonth = ref(new Date().toISOString().substring(0, 7))
const selectedAccountId = ref<string | number>('all')
const selectedTopPlatform = ref<string>('all')

const topPlatformOptions = [
  { label: 'Semua Platform', value: 'all' },
  { label: 'Instagram', value: 'instagram' },
  { label: 'TikTok', value: 'tiktok' },
  { label: 'YouTube', value: 'youtube' }
]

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
    active_kols: 0
  },
  available_accounts: [],
  pillars_quota: [],
  recent_logs: [],
  upcoming_deadlines: [],
  top_content: [],
  upload_trend: {
    labels: [],
    month_name: '',
    accounts: []
  },
  views_trend: {
    labels: [],
    current_month: [],
    last_month: [],
    current_month_name: '',
    last_month_name: ''
  }
})

const accountOptions = computed(() => {
  const base = [{ label: 'Semua Akun (Konsolidasi)', value: 'all' }]
  const list = (stats.value.available_accounts || []).map((acc: any) => ({
    label: `${acc.account_handle || acc.account_name} (${acc.platform})`,
    value: acc.id
  }))
  return [...base, ...list]
})

const trendChartData = computed(() => {
  const dark = isDark.value
  const vt = stats.value.views_trend
  if (!vt?.labels?.length) return null
  return {
    labels: vt.labels,
    datasets: [
      {
        label: vt.current_month_name || 'Bulan Ini',
        data: vt.current_month,
        borderColor: dark ? '#ef4444' : '#C8102E',
        backgroundColor: dark ? 'rgba(239, 68, 68, 0.16)' : 'rgba(200, 16, 46, 0.1)',
        borderWidth: 2,
        tension: 0.3,
        fill: true,
        pointRadius: 3,
        pointHoverRadius: 5,
        spanGaps: false
      },
      {
        label: vt.last_month_name || 'Bulan Lalu',
        data: vt.last_month,
        borderColor: dark ? '#38bdf8' : '#94A3B8',
        borderWidth: 1.5,
        borderDash: [4, 4],
        tension: 0.3,
        fill: false,
        pointRadius: 0,
        pointHoverRadius: 4
      }
    ]
  }
})

const trendChartOptions = computed(() => {
  const dark = isDark.value
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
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
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 10 }, color: dark ? '#94a3b8' : '#64748b' } },
      y: {
        beginAtZero: true,
        grid: { color: dark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(148, 163, 184, 0.18)' },
        ticks: {
          font: { size: 10 },
          color: dark ? '#94a3b8' : '#64748b',
          callback: (val: any) => {
            const num = Number(val)
            if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M'
            if (num >= 1000) return (num / 1000).toFixed(0) + 'k'
            return num
          }
        }
      }
    }
  }
})

const uploadTrendChartOptions = computed(() => {
  const dark = isDark.value
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: dark ? '#1e293b' : '#0f172a',
        titleColor: '#f8fafc',
        bodyColor: '#e2e8f0',
        padding: 8,
        cornerRadius: 6
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: dark ? '#94a3b8' : '#64748b', font: { size: 10 }, maxTicksLimit: 10 }
      },
      y: {
        beginAtZero: true,
        grid: { color: dark ? 'rgba(148, 163, 184, 0.12)' : '#f1f5f9' },
        ticks: { color: dark ? '#94a3b8' : '#64748b', font: { size: 10 }, stepSize: 1, precision: 0 }
      }
    }
  }
})

function getUploadTrendChartData(acc: any) {
  const labels = stats.value.upload_trend?.labels || []
  return {
    labels,
    datasets: [
      {
        label: 'Jumlah Unggahan',
        data: acc.data || [],
        backgroundColor: acc.color || '#C8102E',
        borderRadius: 4,
        barPercentage: 0.7
      }
    ]
  }
}

async function loadData() {
  loading.value = true
  try {
    const res = await socmedApi.getOverview(
      selectedMonth.value,
      selectedAccountId.value !== 'all' ? String(selectedAccountId.value) : undefined,
      selectedTopPlatform.value
    )
    stats.value = res
  } catch (error) {
    console.error('Failed to load socmed overview:', error)
  } finally {
    loading.value = false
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

function getStatusSeverity(status: string): 'info' | 'warn' | 'success' | 'danger' | 'secondary' {
  switch (status) {
    case 'request_baru': return 'info'
    case 'proses': return 'warn'
    case 'selesai': return 'success'
    case 'revisi': return 'danger'
    case 'ready_to_post': return 'success'
    case 'sudah_diposting': return 'contrast' as any
    default: return 'secondary'
  }
}

function getStatusText(status: string) {
  switch (status) {
    case 'request_baru': return 'Request Baru'
    case 'proses': return 'Proses'
    case 'selesai': return 'Ready to Review'
    case 'revisi': return 'Revisi'
    case 'ready_to_post': return 'Ready to Post'
    case 'sudah_diposting': return 'Sudah Diposting'
    default: return status
  }
}

function openExternal(url: string) {
  window.open(url, '_blank', 'noopener,noreferrer')
}

let refreshTimer: ReturnType<typeof setInterval> | null = null

function handleVisibilityChange() {
  if (document.visibilityState === 'visible' && !loading.value) {
    loadData()
  }
}

onMounted(() => {
  loadData()
  document.addEventListener('visibilitychange', handleVisibilityChange)
  refreshTimer = setInterval(() => {
    if (document.visibilityState === 'visible' && !loading.value) {
      loadData()
    }
  }, 30000)
})

onUnmounted(() => {
  document.removeEventListener('visibilitychange', handleVisibilityChange)
  if (refreshTimer) {
    clearInterval(refreshTimer)
    refreshTimer = null
  }
})
</script>

<template>
  <div class="space-y-5 pb-10">
    <!-- Top Page Header -->
    <PageHeader
      title="Overview Digital Marketing"
      subtitle="Perencanaan konten, pelacakan performa tayang, dan target kuota marketing"
      :totalCount="stats.overview.total_requests"
      totalLabel="Request"
    >
      <template #actions>
        <Button
          v-if="authStore.hasPermission('socmed.manage')"
          label="Buat Content Plan"
          icon="pi pi-plus"
          size="small"
          @click="router.push('/socmed/planning')"
        />
      </template>

      <template #right>
        <Select
          v-model="selectedAccountId"
          :options="accountOptions"
          optionLabel="label"
          optionValue="value"
          size="small"
          class="w-full sm:w-56 text-slate-800 dark:text-slate-100"
          @change="loadData"
        />
        <InputText
          v-model="selectedMonth"
          type="month"
          size="small"
          class="w-full sm:w-40"
          @change="loadData"
        />
        <Button
          label="Segarkan"
          icon="pi pi-refresh"
          severity="secondary"
          outlined
          size="small"
          :loading="loading"
          @click="loadData"
        />
      </template>
    </PageHeader>

    <!-- Perlu Tindakan (Deadline Terdekat) -->
    <Card v-if="stats.upcoming_deadlines?.length > 0">
      <template #title>
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="text-sm font-semibold text-slate-900 dark:text-white">Deadline Terdekat</span>
            <Tag
              v-if="stats.overview.overdue_count > 0"
              :value="`${stats.overview.overdue_count} overdue`"
              severity="danger"
              class="!text-xs"
            />
          </div>
          <Button
            label="Semua Request"
            icon="pi pi-arrow-right"
            iconPos="right"
            size="small"
            text
            @click="router.push('/socmed/requests')"
          />
        </div>
      </template>
      <template #content>
        <div class="divide-y divide-slate-100 dark:divide-slate-800 max-h-80 overflow-y-auto pr-1">
          <div
            v-for="item in stats.upcoming_deadlines"
            :key="item.id"
            class="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
          >
            <div class="min-w-0">
              <div class="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span class="font-medium uppercase">{{ item.platform }} &bull; {{ item.account_name }} &bull; {{ item.pillar }}</span>
                <Tag v-if="item.is_overdue" value="Terlambat" severity="danger" class="!text-xs !py-0" />
                <Tag v-else value="On Progress" severity="info" class="!text-xs !py-0" />
              </div>
              <div class="text-xs font-medium text-slate-900 dark:text-white truncate mt-0.5">{{ item.title }}</div>
              <div class="text-xs text-slate-400 mt-0.5">
                Deadline: {{ formatDate(item.deadline_at) }} &bull; PIC: {{ item.assignee }}
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <Tag :value="getStatusText(item.status)" :severity="getStatusSeverity(item.status)" class="!text-xs" />
              <Button label="Buka" icon="pi pi-arrow-right" iconPos="right" size="small" text @click="router.push('/socmed/requests')" />
            </div>
          </div>
        </div>
      </template>
    </Card>

    <!-- 4 KPI Metric Cards -->
    <div v-if="loading && !stats.overview.total_requests" class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Skeleton v-for="i in 4" :key="i" height="7rem" />
    </div>
    <div v-else class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Card class="h-full">
        <template #content>
          <div class="flex flex-col justify-between h-full gap-3">
            <div class="flex items-start justify-between gap-2">
              <div>
                <span class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Pipeline Konten</span>
                <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                  {{ stats.overview.total_requests }}
                  <span class="text-xs font-normal text-slate-400">Request</span>
                </div>
              </div>
              <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center shrink-0">
                <i class="pi pi-clone text-slate-600 dark:text-slate-300 text-sm" />
              </div>
            </div>
            <div class="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 flex items-center gap-1.5 flex-wrap dark:text-slate-400">
              <span>Proses: <span class="font-medium text-slate-800 dark:text-slate-200">{{ stats.overview.in_progress }}</span></span>
              <span>&bull;</span>
              <span>Ready: <span class="font-medium text-slate-800 dark:text-slate-200">{{ stats.overview.ready_to_post }}</span></span>
              <span>&bull;</span>
              <span class="text-emerald-600 font-medium">Tayang: {{ stats.overview.published }}</span>
            </div>
          </div>
        </template>
      </Card>

      <Card class="h-full">
        <template #content>
          <div class="flex flex-col justify-between h-full gap-3">
            <div class="flex items-start justify-between gap-2">
              <div>
                <span class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Total Views</span>
                <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                  {{ formatNumber(stats.overview.total_views) }}
                </div>
              </div>
              <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center shrink-0">
                <i class="pi pi-chart-line text-slate-600 dark:text-slate-300 text-sm" />
              </div>
            </div>
            <div class="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 flex items-center justify-between gap-2 dark:text-slate-400">
              <span>ER Rata-rata: <span class="font-medium text-slate-900 dark:text-white">{{ stats.overview.avg_engagement_rate }}%</span></span>
              <Tag v-if="stats.overview.views_growth_pct > 0" :value="`+${stats.overview.views_growth_pct}%`" severity="success" class="!text-xs" />
            </div>
          </div>
        </template>
      </Card>

      <Card class="h-full">
        <template #content>
          <div class="flex flex-col justify-between h-full gap-3">
            <div class="flex items-start justify-between gap-2">
              <div>
                <span class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Tracking 7 Hari</span>
                <div class="text-2xl font-semibold text-slate-900 dark:text-white tabular-nums">
                  {{ stats.overview.active_trackings }}
                  <span class="text-xs font-normal text-slate-400">Konten</span>
                </div>
              </div>
              <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center shrink-0">
                <i class="pi pi-clock text-slate-600 dark:text-slate-300 text-sm" />
              </div>
            </div>
            <div class="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
              Monitoring tiap 1–6 jam
            </div>
          </div>
        </template>
      </Card>

      <Card class="h-full">
        <template #content>
          <div class="flex flex-col justify-between h-full gap-3">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <span class="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">Realisasi Budget KOL</span>
                <div class="text-xl font-semibold text-slate-900 dark:text-white tabular-nums truncate">
                  {{ formatCurrency(stats.overview.net_to_kol) }}
                </div>
              </div>
              <div class="w-9 h-9 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-center shrink-0">
                <i class="pi pi-wallet text-slate-600 dark:text-slate-300 text-sm" />
              </div>
            </div>
            <div class="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 truncate dark:text-slate-400">
              <span class="font-medium text-slate-800 dark:text-slate-200">{{ stats.overview.active_kols }} Influencer</span> &bull; Pagu: {{ formatCurrency(stats.overview.endorsement_budget) }}
            </div>
          </div>
        </template>
      </Card>
    </div>

    <!-- Grafik Tren Views Kumulatif -->
    <div v-if="!isProductionTeam">
      <Card class="h-full">
        <template #title>
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div class="text-sm font-semibold text-slate-900 dark:text-white" title="Perbandingan akumulasi penayangan bulan ini vs bulan lalu">
              Tren Views Kumulatif
            </div>
            <div class="flex items-center gap-3 text-xs font-normal">
              <span class="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                <span class="w-2.5 h-2.5 rounded-full bg-[#C8102E] inline-block"></span>
                <span>{{ stats.views_trend?.current_month_name || 'Bulan Ini' }}</span>
              </span>
              <span class="flex items-center gap-1.5 text-slate-400">
                <span class="w-3 border-t-2 border-dashed border-slate-400 inline-block"></span>
                <span>{{ stats.views_trend?.last_month_name || 'Bulan Lalu' }}</span>
              </span>
            </div>
          </div>
        </template>
        <template #content>
          <div class="h-64">
            <Chart v-if="trendChartData" type="line" :data="trendChartData" :options="trendChartOptions" />
            <div v-else class="h-full flex items-center justify-center text-xs text-slate-400">
              Belum ada data tren views untuk periode ini.
            </div>
          </div>
        </template>
      </Card>
    </div>

    <!-- Trend Unggah Konten Per Akun -->
    <div v-if="!isProductionTeam && stats.upload_trend?.accounts?.length > 0" class="space-y-3">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-semibold text-slate-900 dark:text-white">
          Trend Unggah Konten Per Akun ({{ stats.upload_trend.month_name }})
        </h3>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card v-for="acc in stats.upload_trend.accounts" :key="acc.id" class="h-full">
          <template #title>
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0">
                <div class="text-xs font-semibold text-slate-900 dark:text-white truncate">
                  {{ acc.account_handle || acc.account_name }}
                </div>
                <div class="text-[11px] font-normal text-slate-500 dark:text-slate-400 uppercase">
                  {{ acc.platform }}
                </div>
              </div>
              <Tag :value="`${acc.total_uploads} post`" severity="secondary" class="!text-xs shrink-0" />
            </div>
          </template>
          <template #content>
            <div class="h-40">
              <Chart type="bar" :data="getUploadTrendChartData(acc)" :options="uploadTrendChartOptions" />
            </div>
          </template>
        </Card>
      </div>
    </div>

    <!-- Top Konten DataTable -->
    <Card v-if="!isProductionTeam">
      <template #title>
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div class="text-sm font-semibold text-slate-900 dark:text-white" title="Peringkat konten dengan penayangan dan rasio interaksi tertinggi bulan ini">
            Top Konten ({{ stats.views_trend?.current_month_name || selectedMonth }})
          </div>
          <div class="flex items-center gap-2">
            <Select
              v-model="selectedTopPlatform"
              :options="topPlatformOptions"
              optionLabel="label"
              optionValue="value"
              class="w-40 !text-xs"
              @change="loadData"
            />
            <Button
              label="Semua Insight"
              icon="pi pi-arrow-right"
              iconPos="right"
              size="small"
              text
              @click="router.push('/socmed/insights')"
            />
          </div>
        </div>
      </template>
      <template #content>
        <DataTable v-if="stats.top_content?.length > 0" :value="stats.top_content" size="small" stripedRows class="text-xs">
          <Column header="Rank" style="width: 4rem">
            <template #body="{ data }">
              <Tag :value="`#${data.rank}`" :severity="data.rank === 1 ? 'warn' : 'secondary'" class="!text-xs" />
            </template>
          </Column>
          <Column field="title" header="Konten">
            <template #body="{ data }">
              <span class="font-medium text-slate-900 dark:text-white line-clamp-1" :title="data.title">{{ data.title }}</span>
            </template>
          </Column>
          <Column header="Platform">
            <template #body="{ data }">
              <Tag :value="`${data.platform} · ${data.format}`" severity="secondary" class="!text-xs uppercase" />
            </template>
          </Column>
          <Column header="Pillar">
            <template #body="{ data }">
              <span
                class="text-xs font-medium px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700"
              >
                {{ data.pillar_name }}
              </span>
            </template>
          </Column>
          <Column field="posted_at" header="Tayang">
            <template #body="{ data }">
              <span class="font-mono text-xs text-slate-500 dark:text-slate-400">{{ data.posted_at }}</span>
            </template>
          </Column>
          <Column field="views" header="Views" sortable :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right">
            <template #body="{ data }">
              <span class="font-mono font-semibold text-slate-900 dark:text-white">{{ formatNumber(data.views) }}</span>
            </template>
          </Column>
          <Column field="er" header="ER" sortable :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right">
            <template #body="{ data }">
              <Tag :value="`${data.er}%`" severity="secondary" class="!text-xs tabular-nums" />
            </template>
          </Column>
          <Column header="Aksi" :pt="{ columnHeaderContent: { class: 'justify-end' } }" class="text-right">
            <template #body="{ data }">
              <Button
                v-if="data.post_url"
                label="Buka"
                icon="pi pi-external-link"
                iconPos="right"
                size="small"
                text
                @click="openExternal(data.post_url)"
              />
            </template>
          </Column>
        </DataTable>
        <div v-else class="py-8 text-center text-xs text-slate-400">
          Belum ada konten yang tayang pada bulan dan platform terpilih.
        </div>
      </template>
    </Card>

    <!-- Realisasi Kuota Pillar -->
    <Card v-if="stats.pillars_quota?.length > 0 && !isProductionTeam">
      <template #title>
        <div class="text-sm font-semibold text-slate-900 dark:text-white" title="Target jumlah konten bulanan per pillar">Kuota Content Pillar</div>
      </template>
      <template #content>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div
            v-for="pillar in stats.pillars_quota"
            :key="pillar.id"
            class="p-3 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex flex-col justify-between gap-2"
          >
            <div class="flex items-center justify-between text-xs">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="w-2 h-2 rounded-full shrink-0" :style="{ backgroundColor: pillar.color }"></span>
                <span class="font-medium text-slate-800 dark:text-slate-200 truncate">{{ pillar.name }}</span>
              </div>
              <span class="text-xs font-mono text-slate-500 dark:text-slate-400">{{ pillar.percentage }}%</span>
            </div>
            <div v-if="pillar.account_handle && selectedAccountId === 'all'" class="text-[11px] text-slate-400 truncate">
              {{ pillar.account_handle }}
            </div>
            <ProgressBar :value="Math.min(pillar.percentage, 100)" :showValue="false" style="height: 6px" />
            <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Target: {{ pillar.target_quota }}</span>
              <span class="font-medium text-slate-900 dark:text-white">{{ pillar.current_count }} konten</span>
            </div>
          </div>
        </div>
      </template>
    </Card>

    <!-- Activity Log -->
    <Panel
      v-if="stats.recent_logs?.length > 0"
      :header="`Log Status (${stats.recent_logs.length})`"
      toggleable
      collapsed
    >
      <div class="divide-y divide-slate-100 dark:divide-slate-800">
        <div
          v-for="log in stats.recent_logs.slice(0, 6)"
          :key="log.id"
          class="py-2.5 first:pt-0 last:pb-0 text-xs space-y-0.5"
        >
          <div class="flex items-center justify-between">
            <span class="font-medium text-slate-800 dark:text-slate-200">{{ log.user_name }}</span>
            <span class="text-xs text-slate-400">{{ formatDate(log.changed_at) }}</span>
          </div>
          <div class="text-xs text-slate-600 dark:text-slate-300">
            {{ log.request_title }}:
            <span class="text-slate-400">{{ log.from_status }}</span>
            &rarr; <span class="font-medium text-slate-800 dark:text-slate-200">{{ log.to_status }}</span>
          </div>
        </div>
      </div>
    </Panel>
  </div>
</template>
