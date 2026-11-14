<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  Share2,
  Calendar,
  Layers,
  FileText,
  TrendingUp,
  AlertCircle,
  Clock,
  CheckCircle2,
  Users,
  Flame,
  ArrowUpRight,
  RefreshCw,
  PlusCircle,
  ExternalLink
} from 'lucide-vue-next'
import { socmedApi } from '../../services/socmedApi'
import { useAuthStore } from '../../stores/authStore'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(true)
const selectedMonth = ref(new Date().toISOString().substring(0, 7))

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
    endorsement_budget: 0,
    net_to_kol: 0,
    active_kols: 0,
  },
  pillars_quota: [],
  recent_logs: [],
  upcoming_deadlines: [],
})

async function loadData() {
  loading.value = true
  try {
    const res = await socmedApi.getOverview(selectedMonth.value)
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

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto pb-12">
    <!-- Top Header -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
      <div>
        <div class="flex items-center space-x-2.5">
          <div class="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400">
            <Share2 class="w-6 h-6" />
          </div>
          <div>
            <h1 class="text-xl font-bold text-slate-900 dark:text-white">
              Dashboard Content Planning &amp; Analytics Sosial Media
            </h1>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              Divisi Marketing PT Kencana Maju Bersama • Instagram, TikTok &amp; YouTube
            </p>
          </div>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-3">
        <!-- Month Picker -->
        <div class="flex items-center space-x-2 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700">
          <Calendar class="w-4 h-4 text-slate-400" />
          <input
            v-model="selectedMonth"
            type="month"
            @change="loadData"
            class="bg-transparent text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-hidden"
          />
        </div>

        <button
          @click="loadData"
          class="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
          title="Segarkan Data"
        >
          <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': loading }" />
        </button>

        <router-link
          v-if="authStore.hasPermission('socmed.manage') || authStore.isSuperAdmin || authStore.isSocialMediaAnalyst"
          to="/socmed/planning"
          class="flex items-center space-x-2 bg-[#E30613] hover:bg-red-700 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-xs transition-all"
        >
          <PlusCircle class="w-4 h-4" />
          <span>+ Buat Content Plan</span>
        </router-link>
      </div>
    </div>

    <!-- Alert Overdue Notice -->
    <div
      v-if="stats.overview.overdue_count > 0"
      class="flex items-center justify-between p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-2xl text-rose-700 dark:text-rose-300"
    >
      <div class="flex items-center space-x-3">
        <AlertCircle class="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
        <span class="text-xs font-medium">
          Terdapat <strong>{{ stats.overview.overdue_count }} request konten</strong> yang telah melewati deadline pengerjaan! Mohon tinjau segera.
        </span>
      </div>
      <router-link
        to="/socmed/requests?overdue_only=true"
        class="text-xs font-semibold underline hover:no-underline text-rose-700 dark:text-rose-300"
      >
        Lihat Request Lewat Deadline &rarr;
      </router-link>
    </div>

    <!-- 4 Primary KPI Summary Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- Card 1: Content Planning Pipeline -->
      <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs relative overflow-hidden">
        <div class="flex items-center justify-between">
          <p class="text-xs font-medium text-slate-500 dark:text-slate-400">Pipeline Konten</p>
          <div class="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400">
            <Layers class="w-4 h-4" />
          </div>
        </div>
        <div class="mt-2 flex items-baseline space-x-2">
          <span class="text-2xl font-bold text-slate-900 dark:text-white">{{ stats.overview.total_requests }}</span>
          <span class="text-xs text-slate-500">total request</span>
        </div>
        <div class="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px]">
          <span class="text-amber-600 dark:text-amber-400 font-medium">{{ stats.overview.in_progress }} Proses</span>
          <span class="text-teal-600 dark:text-teal-400 font-medium">{{ stats.overview.ready_to_post }} Ready</span>
          <span class="text-purple-600 dark:text-purple-400 font-medium">{{ stats.overview.published }} Posted</span>
        </div>
      </div>

      <!-- Card 2: Tracking Insight 7 Hari -->
      <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs relative overflow-hidden">
        <div class="flex items-center justify-between">
          <p class="text-xs font-medium text-slate-500 dark:text-slate-400">Tracking Insight 7 Hari</p>
          <div class="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
            <Clock class="w-4 h-4" />
          </div>
        </div>
        <div class="mt-2 flex items-baseline space-x-2">
          <span class="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{{ stats.overview.active_trackings }}</span>
          <span class="text-xs text-slate-500">post aktif dilacak</span>
        </div>
        <div class="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
          <span>Total Views Dilacak:</span>
          <span class="font-bold text-slate-800 dark:text-slate-200">{{ formatNumber(stats.overview.total_views) }}</span>
        </div>
      </div>

      <!-- Card 3: Engagement Rate Rata-rata -->
      <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs relative overflow-hidden">
        <div class="flex items-center justify-between">
          <p class="text-xs font-medium text-slate-500 dark:text-slate-400">Rata-rata Engagement Rate</p>
          <div class="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400">
            <TrendingUp class="w-4 h-4" />
          </div>
        </div>
        <div class="mt-2 flex items-baseline space-x-2">
          <span class="text-2xl font-bold text-rose-600 dark:text-rose-400">{{ stats.overview.avg_engagement_rate }}%</span>
          <span class="text-[10px] text-slate-400">ER resmi</span>
        </div>
        <div class="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400">
          <span>(Likes + Komentar + Share + Save) ÷ Views × 100%</span>
        </div>
      </div>

      <!-- Card 4: Endorsement Paid Budget -->
      <div class="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs relative overflow-hidden">
        <div class="flex items-center justify-between">
          <p class="text-xs font-medium text-slate-500 dark:text-slate-400">Budget Endorsement KOL</p>
          <div class="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400">
            <Flame class="w-4 h-4" />
          </div>
        </div>
        <div class="mt-2 flex items-baseline space-x-2">
          <span class="text-lg font-bold text-slate-900 dark:text-white">{{ formatCurrency(stats.overview.endorsement_budget) }}</span>
        </div>
        <div class="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
          <span>Net KOL: <strong>{{ formatCurrency(stats.overview.net_to_kol) }}</strong></span>
          <span class="text-amber-600 font-bold">{{ stats.overview.active_kols }} KOL Aktif</span>
        </div>
      </div>
    </div>

    <!-- Section: Target vs Realisasi Kuota Content Pillar -->
    <div class="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
      <div class="flex items-center justify-between mb-4">
        <div>
          <h2 class="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <span>Target vs. Realisasi Kuota Content Pillar</span>
            <span class="text-[10px] font-normal px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">Bulan Ini ({{ selectedMonth }})</span>
          </h2>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Panduan Kuota Excel Kencana: Interaksi (3), Edukasi (5), Informasi (2), Promosi (3), Inspirasi (3)
          </p>
        </div>
        <router-link to="/socmed/master" class="text-xs font-medium text-rose-600 hover:text-rose-700 flex items-center space-x-1">
          <span>Atur Kuota</span>
          <ArrowUpRight class="w-3.5 h-3.5" />
        </router-link>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div
          v-for="pillar in stats.pillars_quota"
          :key="pillar.id"
          class="p-4 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-800/40"
        >
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-semibold text-slate-800 dark:text-slate-200">{{ pillar.name }}</span>
            <span class="text-[11px] font-bold" :style="{ color: pillar.color }">
              {{ pillar.current_count }} / {{ pillar.target_quota }}
            </span>
          </div>
          <!-- Progress bar -->
          <div class="w-full bg-slate-200 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
            <div
              class="h-full rounded-full transition-all duration-500"
              :style="{ width: `${Math.min(pillar.percentage, 100)}%`, backgroundColor: pillar.color }"
            ></div>
          </div>
          <div class="mt-2 flex items-center justify-between text-[10px] text-slate-400">
            <span>Tercapai {{ pillar.percentage }}%</span>
            <span v-if="pillar.current_count >= pillar.target_quota" class="text-emerald-500 font-semibold flex items-center space-x-0.5">
              <CheckCircle2 class="w-3 h-3" />
              <span>Target Ok</span>
            </span>
            <span v-else class="text-amber-500">
              Sisa {{ Math.max(0, pillar.target_quota - pillar.current_count) }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Two-column bottom section: Upcoming Deadlines & Activity Logs -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Left: Upcoming Deadlines -->
      <div class="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center space-x-2">
              <Clock class="w-4 h-4 text-rose-600" />
              <h2 class="text-sm font-bold text-slate-900 dark:text-white">Jadwal Deadline Produksi Terdekat</h2>
            </div>
            <router-link to="/socmed/requests" class="text-xs font-medium text-rose-600 hover:text-rose-700">
              Lihat Semua &rarr;
            </router-link>
          </div>

          <div v-if="stats.upcoming_deadlines.length === 0" class="text-center py-8 text-xs text-slate-400">
            Tidak ada deadline request mendesak saat ini.
          </div>

          <div v-else class="space-y-3">
            <div
              v-for="item in stats.upcoming_deadlines"
              :key="item.id"
              class="p-3.5 rounded-xl border transition-all flex items-center justify-between"
              :class="item.is_overdue 
                ? 'bg-rose-50/60 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/50' 
                : 'bg-white dark:bg-slate-800/40 border-slate-100 dark:border-slate-800 hover:border-slate-200'"
            >
              <div class="space-y-1">
                <div class="flex items-center space-x-2">
                  <span class="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase" :style="{ backgroundColor: `${item.pillar_color}15`, color: item.pillar_color }">
                    {{ item.platform }} • {{ item.pillar }}
                  </span>
                  <span v-if="item.is_overdue" class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-600 text-white animate-pulse">
                    LEWAT DEADLINE
                  </span>
                </div>
                <h3 class="text-xs font-semibold text-slate-800 dark:text-slate-200 line-clamp-1">
                  {{ item.title }}
                </h3>
                <p class="text-[11px] text-slate-400">
                  PIC: <span class="font-medium text-slate-600 dark:text-slate-300">{{ item.assignee }}</span> • Deadline: <span :class="item.is_overdue ? 'text-rose-600 font-bold' : ''">{{ formatDate(item.deadline_at) }}</span>
                </p>
              </div>

              <div>
                <span class="text-[10px] font-semibold px-2 py-1 rounded-lg border" :class="getStatusBadge(item.status).color">
                  {{ getStatusBadge(item.status).text }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div class="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <router-link to="/socmed/calendar" class="text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center space-x-1">
            <Calendar class="w-3.5 h-3.5" />
            <span>Buka Kalender Konten</span>
          </router-link>
        </div>
      </div>

      <!-- Right: Activity Logs -->
      <div class="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center space-x-2">
              <CheckCircle2 class="w-4 h-4 text-emerald-600" />
              <h2 class="text-sm font-bold text-slate-900 dark:text-white">Activity Log &amp; Riwayat Status</h2>
            </div>
            <span class="text-[10px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-400">Audit Trail</span>
          </div>

          <div v-if="stats.recent_logs.length === 0" class="text-center py-8 text-xs text-slate-400">
            Belum ada aktivitas status konten terbaru.
          </div>

          <div v-else class="space-y-3">
            <div
              v-for="log in stats.recent_logs"
              :key="log.id"
              class="p-3 rounded-xl bg-slate-50/60 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs space-y-1"
            >
              <div class="flex items-center justify-between">
                <span class="font-semibold text-slate-800 dark:text-slate-200">{{ log.user_name }}</span>
                <span class="text-[10px] text-slate-400">{{ formatDate(log.changed_at) }}</span>
              </div>
              <p class="text-[11px] text-slate-600 dark:text-slate-300">
                Mengubah status <span class="font-medium text-slate-900 dark:text-white">{{ log.request_title }}</span>:
                <span class="font-semibold text-slate-500">{{ log.from_status }}</span> &rarr; <span class="font-bold text-rose-600 dark:text-rose-400">{{ log.to_status }}</span>
              </p>
              <p v-if="log.note" class="text-[10.5px] italic text-slate-500 bg-white dark:bg-slate-800/80 p-1.5 rounded border border-slate-100 dark:border-slate-700/60">
                "{{ log.note }}"
              </p>
            </div>
          </div>
        </div>

        <div class="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <router-link to="/socmed/requests" class="text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200">
            Lihat Semua Request &rarr;
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>
