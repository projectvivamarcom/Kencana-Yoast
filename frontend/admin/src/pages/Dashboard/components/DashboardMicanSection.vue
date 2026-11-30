<script setup lang="ts">
import { ref, computed, onMounted, watch, onBeforeUnmount, nextTick } from 'vue'
import { 
  Bot, 
  MessageSquare, 
  MessagesSquare, 
  Sparkles, 
  PhoneForwarded, 
  Calculator, 
  TrendingUp, 
  User, 
  Clock, 
  ArrowUpRight,
  HelpCircle,
  CheckCircle2,
  PhoneCall,
  MapPin
} from 'lucide-vue-next'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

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

const chartCanvas = ref<HTMLCanvasElement | null>(null)
let chartInstance: Chart | null = null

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
    { topic: 'Konsultasi Brosur & Harga Produk SNI', count: 31, percentage: 25, badge: 'Katalog & Harga', color: '#F59E0B' },
    { topic: 'Kalkulator Simulasi Kebutuhan Rangka Atap', count: 24, percentage: 19, badge: 'Kalkulator', color: '#3B82F6' },
    { topic: 'Spesifikasi Baja Ringan & Ketebalan Profil', count: 16, percentage: 13, badge: 'Spesifikasi SNI', color: '#10B981' },
    { topic: 'Lokasi Cabang & Toko Distributor Terdekat', count: 11, percentage: 9, badge: 'Distribusi', color: '#8B5CF6' },
  ]
})

const recentSessions = computed(() => {
  return props.micanStats?.recent_sessions || []
})

const renderTrendChart = () => {
  if (!chartCanvas.value) return
  if (chartInstance) {
    chartInstance.destroy()
    chartInstance = null
  }

  const rawTrend = props.micanStats?.daily_trend || []
  const labels = rawTrend.map(t => t.date)
  const sessionData = rawTrend.map(t => t.sessions)
  const messageData = rawTrend.map(t => t.messages)

  const isDark = document.documentElement.classList.contains('dark')
  const gridColor = isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)'
  const textColor = isDark ? '#94A3B8' : '#64748B'

  chartInstance = new Chart(chartCanvas.value, {
    type: 'line',
    data: {
      labels: labels.length ? labels : ['1 Nov', '2 Nov', '3 Nov', '4 Nov', '5 Nov', '6 Nov', '7 Nov'],
      datasets: [
        {
          label: 'Sesi Chat Konsumen',
          data: sessionData.length ? sessionData : [12, 15, 11, 18, 14, 16, 19],
          borderColor: '#E30613',
          backgroundColor: 'rgba(227, 6, 19, 0.12)',
          borderWidth: 2.5,
          tension: 0.35,
          fill: true,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointBackgroundColor: '#E30613',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 1.5,
          yAxisID: 'y'
        },
        {
          label: 'Total Pesan Tanya-Jawab',
          data: messageData.length ? messageData : [72, 94, 68, 115, 88, 102, 126],
          borderColor: '#3B82F6',
          backgroundColor: 'rgba(59, 130, 246, 0.08)',
          borderWidth: 2.5,
          borderDash: [4, 4],
          tension: 0.35,
          fill: true,
          pointRadius: 3.5,
          pointHoverRadius: 5.5,
          pointBackgroundColor: '#3B82F6',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 1.5,
          yAxisID: 'y1'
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
            boxHeight: 12,
            color: textColor,
            font: { size: 11, weight: 'bold' }
          }
        },
        tooltip: {
          backgroundColor: isDark ? '#1E293B' : '#0F172A',
          titleColor: '#ffffff',
          bodyColor: '#E2E8F0',
          padding: 10,
          cornerRadius: 8,
          borderColor: isDark ? '#334155' : '#1E293B',
          borderWidth: 1
        }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: textColor, font: { size: 10 } }
        },
        y: {
          type: 'linear',
          display: true,
          position: 'left',
          grid: { color: gridColor },
          ticks: { color: textColor, font: { size: 10 }, stepSize: 5 },
          title: {
            display: true,
            text: 'Sesi Chat',
            color: textColor,
            font: { size: 10 }
          }
        },
        y1: {
          type: 'linear',
          display: true,
          position: 'right',
          grid: { drawOnChartArea: false },
          ticks: { color: textColor, font: { size: 10 } },
          title: {
            display: true,
            text: 'Volume Pesan',
            color: textColor,
            font: { size: 10 }
          }
        }
      }
    }
  })
}

onMounted(() => {
  nextTick(() => {
    renderTrendChart()
  })
})

watch(() => props.micanStats, () => {
  nextTick(() => {
    renderTrendChart()
  })
}, { deep: true })

onBeforeUnmount(() => {
  if (chartInstance) {
    chartInstance.destroy()
    chartInstance = null
  }
})
</script>

<template>
  <div class="space-y-6">
    <!-- Header Card -->
    <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="flex items-start space-x-3.5">
          <div class="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#E30613] to-red-600 flex items-center justify-center text-white shadow-md shadow-red-500/20 shrink-0">
            <Bot class="w-6 h-6" />
          </div>
          <div>
            <div class="flex items-center space-x-2 flex-wrap gap-y-1">
              <h2 class="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Analisis Interaksi Chatbot MiCan (Mitra Kencana AI)
              </h2>
              <span class="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Aktif 24/7</span>
              </span>
            </div>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Statistik percakapan virtual AI di website publik, penjaringan leads otomatis, dan efektivitas alur konsultasi material.
            </p>
          </div>
        </div>

        <div class="flex items-center space-x-2 shrink-0 w-full sm:w-auto">
          <a
            :href="publicMicanUrl"
            target="_blank"
            class="w-full sm:w-auto justify-center inline-flex items-center space-x-1.5 px-3 py-2 sm:py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:text-[#E30613] dark:hover:text-red-400 hover:border-red-300 dark:hover:border-red-800 text-xs font-semibold transition-all cursor-pointer"
          >
            <Sparkles class="w-3.5 h-3.5 text-amber-500" />
            <span>Coba Chatbot di Web</span>
            <ArrowUpRight class="w-3 h-3" />
          </a>
        </div>
      </div>

      <!-- 4 KPI Metrics -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-5 pt-5 border-t border-slate-100 dark:border-slate-800/80">
        <!-- 1. Total Sesi Chat -->
        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Total Percakapan</span>
            <div class="w-7 h-7 rounded-lg bg-red-100 dark:bg-red-950/60 text-[#E30613] flex items-center justify-center">
              <MessageSquare class="w-3.5 h-3.5" />
            </div>
          </div>
          <div class="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1.5 truncate">
            {{ totalSessions.toLocaleString('id-ID') }}
          </div>
          <div class="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 truncate">
            Sesi konsultasi pengunjung
          </div>
        </div>

        <!-- 2. Total Pesan Interaksi -->
        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Pesan Terkirim</span>
            <div class="w-7 h-7 rounded-lg bg-blue-100 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center">
              <MessagesSquare class="w-3.5 h-3.5" />
            </div>
          </div>
          <div class="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1.5 truncate">
            {{ totalMessages.toLocaleString('id-ID') }}
          </div>
          <div class="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 truncate">
            Total dialog tanya &amp; jawab
          </div>
        </div>

        <!-- 3. Rata-rata Kedalaman Sesi -->
        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Kedalaman Chat</span>
            <div class="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center">
              <TrendingUp class="w-3.5 h-3.5" />
            </div>
          </div>
          <div class="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1.5 truncate">
            {{ avgMessages }} <span class="text-xs font-semibold text-slate-400">msg/sesi</span>
          </div>
          <div class="text-[11px] text-emerald-600 dark:text-emerald-400 mt-0.5 font-medium truncate">
            Engagement interaktif tinggi
          </div>
        </div>

        <!-- 4. Konversi Leads Handover -->
        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800">
          <div class="flex items-center justify-between">
            <span class="text-xs font-medium text-slate-500 dark:text-slate-400">Handover ke Sales</span>
            <div class="w-7 h-7 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center">
              <PhoneForwarded class="w-3.5 h-3.5" />
            </div>
          </div>
          <div class="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1.5 truncate">
            {{ handoverWa + handoverCalc }} <span class="text-xs font-semibold text-slate-400">leads</span>
          </div>
          <div class="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 truncate">
            WA ({{ handoverWa }}) &bull; Kalkulator ({{ handoverCalc }})
          </div>
        </div>
      </div>
    </div>

    <!-- Charts & Analytics Row -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Left: Line / Trend Chart (2 cols) -->
      <div class="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <TrendingUp class="w-4 h-4 text-[#E30613]" />
              <span>Tren Aktivitas Chat Harian (7 Hari Terakhir)</span>
            </h3>
            <p class="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
              Volume sesi konsultasi baru dan dinamika jumlah pesan tanya-jawab yang masuk
            </p>
          </div>
          <div class="flex items-center space-x-1.5 text-[11px] text-slate-500 font-medium">
            <span class="inline-block w-2.5 h-2.5 rounded-sm bg-[#E30613]"></span>
            <span>Sesi</span>
            <span class="inline-block w-2.5 h-2.5 rounded-sm bg-blue-500 ml-2"></span>
            <span>Pesan</span>
          </div>
        </div>

        <div class="h-64 relative w-full grow">
          <canvas ref="chartCanvas"></canvas>
        </div>
      </div>

      <!-- Right: Top 5 Topics Consulted (1 col) -->
      <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs flex flex-col">
        <div class="mb-4">
          <h3 class="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <HelpCircle class="w-4 h-4 text-amber-500" />
            <span>Topik Konsultasi Terbanyak</span>
          </h3>
          <p class="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
            Pertanyaan yang paling sering diajukan konsumen kepada MiCan
          </p>
        </div>

        <div class="space-y-3.5 grow flex flex-col justify-center">
          <div 
            v-for="(t, idx) in topTopics" 
            :key="idx"
            class="space-y-1.5"
          >
            <div class="flex items-center justify-between text-xs">
              <div class="font-medium text-slate-700 dark:text-slate-200 truncate pr-2 flex items-center space-x-1.5">
                <span class="w-1.5 h-1.5 rounded-full shrink-0" :style="{ backgroundColor: t.color }"></span>
                <span class="truncate">{{ t.topic }}</span>
              </div>
              <span class="text-slate-500 dark:text-slate-400 font-bold shrink-0">{{ t.percentage }}%</span>
            </div>
            <!-- Progress Bar -->
            <div class="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div 
                class="h-full rounded-full transition-all duration-500" 
                :style="{ width: `${t.percentage}%`, backgroundColor: t.color }"
              ></div>
            </div>
            <div class="flex items-center justify-between text-[10px] text-slate-400">
              <span>{{ t.badge }}</span>
              <span>{{ t.count }} sesi</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Recent Chat Sessions Log (Bottom) -->
    <div class="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xs">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 gap-2 mb-4">
        <div>
          <h3 class="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <MessageSquare class="w-4 h-4 text-[#E30613]" />
            <span>Percakapan Terbaru Pengunjung &amp; MiCan</span>
          </h3>
          <p class="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
            Pemantauan langsung isi obrolan, pertanyaan spesifik material, dan respon cerdas bot
          </p>
        </div>
        <span class="text-xs text-slate-400 font-medium">
          Menampilkan {{ recentSessions.length }} interaksi terakhir
        </span>
      </div>

      <div class="divide-y divide-slate-100 dark:divide-slate-800/80">
        <div 
          v-for="session in recentSessions" 
          :key="session.id"
          class="py-3.5 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 px-2 rounded-xl transition-colors"
        >
          <!-- Left: User info and snippet -->
          <div class="flex items-start space-x-3 grow min-w-0">
            <div class="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center text-xs font-bold shrink-0 border border-slate-200 dark:border-slate-700">
              <User class="w-4 h-4 text-slate-500" />
            </div>
            <div class="min-w-0 grow">
              <div class="flex items-center space-x-2 flex-wrap">
                <span class="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {{ session.user_name }}
                </span>
                <span
                  v-if="session.is_member ?? Boolean(session.user_email)"
                  class="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800"
                >
                  Member
                </span>
                <span
                  v-else
                  class="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800"
                >
                  Tamu
                </span>
                <span
                  v-if="!(session.is_member ?? Boolean(session.user_email)) && session.city"
                  class="inline-flex items-center gap-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-400"
                >
                  <MapPin class="w-3 h-3 shrink-0" />
                  {{ session.city }}
                </span>
                <span class="text-[10px] text-slate-400 font-mono">
                  #{{ session.session_id.substring(0, 14) }}...
                </span>
                <span class="px-1.5 py-0.2 rounded text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                  {{ session.message_count }} pesan
                </span>
              </div>
              <p class="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                &ldquo;{{ session.last_message }}&rdquo;
              </p>
            </div>
          </div>

          <!-- Right: Handover Status & Time -->
          <div class="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1.5 shrink-0 pl-11 md:pl-0">
            <span 
              v-if="session.is_handover"
              class="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60"
            >
              <CheckCircle2 class="w-3 h-3 text-emerald-500" />
              <span>Closing Handover</span>
            </span>
            <span 
              v-else
              class="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700"
            >
              <Bot class="w-3 h-3 text-slate-400" />
              <span>Konsultasi AI</span>
            </span>
            <div class="flex items-center space-x-1 text-[11px] text-slate-400">
              <Clock class="w-3 h-3" />
              <span>{{ session.time_ago }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

