<script setup lang="ts">
import { computed } from 'vue'
import Card from 'primevue/card'
import Chart from 'primevue/chart'
import ProgressBar from 'primevue/progressbar'
import Tag from 'primevue/tag'
import Avatar from 'primevue/avatar'
import Button from 'primevue/button'
import { useTheme } from '../../../composables/useTheme'

const { isDark } = useTheme()

interface MicanStats {
  total_sessions: number
  total_messages: number
  avg_messages_per_session: number
  handover_wa: number
  handover_calculator: number
  daily_trend: Array<{
    date: string
    sessions: number
    messages: number
  }>
  top_topics: Array<{
    topic: string
    count: number
    percentage: number
    badge: string
    color: string
  }>
  recent_sessions: Array<{
    id: number
    session_id: string
    user_name: string
    user_email?: string | null
    is_member?: boolean
    city?: string | null
    message_count: number
    last_message: string
    time_ago: string
    is_handover: boolean
  }>
}

const props = defineProps<{
  micanStats?: MicanStats | null
}>()

const totalSessions = computed(() => props.micanStats?.total_sessions ?? 95)
const totalMessages = computed(() => props.micanStats?.total_messages ?? 593)
const avgMessages = computed(() => props.micanStats?.avg_messages_per_session ?? 6.2)
const handoverWa = computed(() => props.micanStats?.handover_wa ?? 64)
const handoverCalc = computed(() => props.micanStats?.handover_calculator ?? 48)

const publicMicanUrl = computed(() => {
  if (typeof window !== 'undefined') {
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
      return `${window.location.protocol}//${window.location.hostname}:3000/#mican`
    }
    return `${window.location.origin}/#mican`
  }
  return 'https://kencanaindonesia.co.id/#mican'
})

const topTopics = computed(() => {
  if (props.micanStats?.top_topics && props.micanStats.top_topics.length > 0) {
    return props.micanStats.top_topics
  }
  return [
    { topic: 'Rekomendasi Genteng & Atap Bebas Bocor', count: 42, percentage: 34, badge: 'Atap & Genteng', color: '#E30613' },
    { topic: 'Konsultasi Brosur & Harga Produk SNI', count: 31, percentage: 25, badge: 'Katalog & Harga', color: '#D97706' },
    { topic: 'Kalkulator Simulasi Kebutuhan Rangka Atap', count: 24, percentage: 19, badge: 'Kalkulator', color: '#2563EB' },
    { topic: 'Spesifikasi Baja Ringan & Ketebalan Profil', count: 16, percentage: 13, badge: 'Spesifikasi SNI', color: '#059669' },
    { topic: 'Lokasi Cabang & Toko Distributor Terdekat', count: 11, percentage: 9, badge: 'Distribusi', color: '#7C3AED' }
  ]
})

const recentSessions = computed(() => props.micanStats?.recent_sessions || [])

const trendChartData = computed(() => {
  const dark = isDark.value
  const rawTrend = props.micanStats?.daily_trend || []
  const labels = rawTrend.map(t => t.date)
  const sessionData = rawTrend.map(t => t.sessions)
  const messageData = rawTrend.map(t => t.messages)

  return {
    labels: labels.length ? labels : ['1 Nov', '2 Nov', '3 Nov', '4 Nov', '5 Nov', '6 Nov', '7 Nov'],
    datasets: [
      {
        label: 'Sesi Chat',
        data: sessionData.length ? sessionData : [12, 15, 11, 18, 14, 16, 19],
        borderColor: dark ? '#ef4444' : '#C8102E',
        backgroundColor: dark ? 'rgba(239, 68, 68, 0.16)' : 'rgba(200, 16, 46, 0.08)',
        borderWidth: 2,
        tension: 0.35,
        fill: true,
        yAxisID: 'y'
      },
      {
        label: 'Total Pesan',
        data: messageData.length ? messageData : [72, 94, 68, 115, 88, 102, 126],
        borderColor: dark ? '#38bdf8' : '#475569',
        backgroundColor: dark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(71, 85, 105, 0.08)',
        borderWidth: 2,
        borderDash: [4, 4],
        tension: 0.35,
        fill: true,
        yAxisID: 'y1'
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
      legend: {
        display: true,
        position: 'top',
        align: 'end',
        labels: {
          color: dark ? '#cbd5e1' : '#334155',
          boxWidth: 10,
          usePointStyle: true,
          font: { size: 11 }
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
      x: { grid: { display: false }, ticks: { color: dark ? '#94a3b8' : '#64748b', font: { size: 10 } } },
      y: {
        type: 'linear',
        position: 'left',
        grid: { color: dark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(148, 163, 184, 0.18)' },
        ticks: { color: dark ? '#94a3b8' : '#64748b', font: { size: 10 } }
      },
      y1: {
        type: 'linear',
        position: 'right',
        grid: { drawOnChartArea: false },
        ticks: { color: dark ? '#94a3b8' : '#64748b', font: { size: 10 } }
      }
    }
  }
})

function openPublicMican() {
  window.open(publicMicanUrl.value, '_blank', 'noopener')
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
      <div>
        <div class="flex items-center gap-2 flex-wrap">
          <h2 class="text-base font-semibold text-slate-900 dark:text-white m-0">
            Chatbot MiCan (Mitra Kencana AI)
          </h2>
          <Tag value="Aktif 24/7" severity="success" class="!text-[10px]" />
        </div>
        <p class="text-xs text-slate-500 dark:text-slate-400 m-0 mt-0.5">
          Statistik percakapan AI di website publik dan konversi handover ke tim sales.
        </p>
      </div>
      <Button
        label="Coba Chatbot di Web"
        icon="pi pi-external-link"
        severity="secondary"
        outlined
        size="small"
        @click="openPublicMican"
      />
    </div>

    <!-- 4 KPI Metrics -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <template #content>
          <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Total Percakapan</span>
            <i class="pi pi-comments text-slate-400" />
          </div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-1.5 tabular-nums">
            {{ totalSessions.toLocaleString('id-ID') }}
          </div>
          <div class="text-[11px] text-slate-400 mt-1">Sesi konsultasi pengunjung</div>
        </template>
      </Card>

      <Card>
        <template #content>
          <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Pesan Terkirim</span>
            <i class="pi pi-send text-slate-400" />
          </div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-1.5 tabular-nums">
            {{ totalMessages.toLocaleString('id-ID') }}
          </div>
          <div class="text-[11px] text-slate-400 mt-1">Total dialog tanya &amp; jawab</div>
        </template>
      </Card>

      <Card>
        <template #content>
          <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Kedalaman Chat</span>
            <i class="pi pi-chart-line text-slate-400" />
          </div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-1.5 tabular-nums">
            {{ avgMessages }} <span class="text-xs font-normal text-slate-400">msg/sesi</span>
          </div>
          <div class="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1">Rata-rata interaksi per sesi</div>
        </template>
      </Card>

      <Card>
        <template #content>
          <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Handover ke Sales</span>
            <i class="pi pi-phone text-slate-400" />
          </div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-1.5 tabular-nums">
            {{ handoverWa + handoverCalc }} <span class="text-xs font-normal text-slate-400">leads</span>
          </div>
          <div class="text-[11px] text-slate-400 mt-1">
            WA ({{ handoverWa }}) &bull; Kalkulator ({{ handoverCalc }})
          </div>
        </template>
      </Card>
    </div>

    <!-- Charts & Top Topics -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <Card class="lg:col-span-2">
        <template #title>
          <div class="text-sm font-semibold text-slate-900 dark:text-white">Tren Aktivitas Chat Harian</div>
          <div class="text-xs font-normal text-slate-500 dark:text-slate-400">
            Volume sesi konsultasi dan jumlah pesan tanya-jawab (7 hari terakhir)
          </div>
        </template>
        <template #content>
          <div class="h-64">
            <Chart type="line" :data="trendChartData" :options="trendChartOptions" class="h-full w-full" />
          </div>
        </template>
      </Card>

      <Card>
        <template #title>
          <div class="text-sm font-semibold text-slate-900 dark:text-white">Topik Konsultasi Terbanyak</div>
          <div class="text-xs font-normal text-slate-500 dark:text-slate-400">
            Pertanyaan yang sering diajukan konsumen
          </div>
        </template>
        <template #content>
          <div class="space-y-3.5">
            <div v-for="(t, idx) in topTopics" :key="idx" class="space-y-1">
              <div class="flex items-center justify-between text-xs gap-2">
                <span class="font-medium text-slate-700 dark:text-slate-200 truncate">{{ t.topic }}</span>
                <span class="font-semibold text-slate-900 dark:text-white tabular-nums shrink-0">{{ t.percentage }}%</span>
              </div>
              <ProgressBar :value="t.percentage" :showValue="false" style="height: 6px" />
              <div class="flex items-center justify-between text-[10px] text-slate-400">
                <span>{{ t.badge }}</span>
                <span>{{ t.count }} sesi</span>
              </div>
            </div>
          </div>
        </template>
      </Card>
    </div>

    <!-- Recent Sessions -->
    <Card>
      <template #title>
        <div class="flex items-center justify-between gap-2">
          <div>
            <div class="text-sm font-semibold text-slate-900 dark:text-white">Percakapan Terbaru Pengunjung &amp; MiCan</div>
            <div class="text-xs font-normal text-slate-500 dark:text-slate-400">
              Log interaksi terakhir konsumen di chatbot website
            </div>
          </div>
          <Tag :value="`${recentSessions.length} Interaksi`" severity="secondary" class="!text-[11px]" />
        </div>
      </template>

      <template #content>
        <div v-if="recentSessions.length === 0" class="py-8 text-center text-xs text-slate-400">
          Belum ada riwayat percakapan terbaru.
        </div>
        <div v-else class="divide-y divide-slate-100 dark:divide-slate-800">
          <div
            v-for="session in recentSessions"
            :key="session.id"
            class="py-3 flex flex-col md:flex-row md:items-center justify-between gap-3"
          >
            <div class="flex items-start gap-3 min-w-0">
              <Avatar
                :label="session.user_name ? session.user_name.charAt(0).toUpperCase() : 'U'"
                shape="circle"
                class="!bg-slate-200 dark:!bg-slate-800 !text-slate-700 dark:!text-slate-200 !text-xs !font-semibold shrink-0"
              />
              <div class="min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="text-xs font-semibold text-slate-800 dark:text-slate-100">{{ session.user_name }}</span>
                  <Tag
                    :value="(session.is_member ?? Boolean(session.user_email)) ? 'Member' : 'Tamu'"
                    :severity="(session.is_member ?? Boolean(session.user_email)) ? 'info' : 'warn'"
                    class="!text-[10px] !py-0 !px-1.5"
                  />
                  <span
                    v-if="!(session.is_member ?? Boolean(session.user_email)) && session.city"
                    class="text-[11px] text-slate-500 flex items-center gap-1 dark:text-slate-400"
                  >
                    <i class="pi pi-map-marker text-[10px]" />
                    {{ session.city }}
                  </span>
                  <span class="text-[10px] text-slate-400 font-mono">#{{ session.session_id.substring(0, 12) }}</span>
                  <span class="text-[10px] text-slate-400">{{ session.message_count }} pesan</span>
                </div>
                <p class="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2 m-0">
                  &ldquo;{{ session.last_message }}&rdquo;
                </p>
              </div>
            </div>

            <div class="flex sm:flex-col items-center sm:items-end justify-between gap-1.5 shrink-0 pl-11 md:pl-0">
              <Tag
                :value="session.is_handover ? 'Closing Handover' : 'Konsultasi AI'"
                :severity="session.is_handover ? 'success' : 'secondary'"
                class="!text-[10px]"
              />
              <span class="text-[11px] text-slate-400 flex items-center gap-1">
                <i class="pi pi-clock text-[10px]" />
                {{ session.time_ago }}
              </span>
            </div>
          </div>
        </div>
      </template>
    </Card>
  </div>
</template>
