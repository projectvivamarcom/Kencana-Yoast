<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  Calendar,
  RefreshCw,
  Plus,
  ChevronDown,
} from 'lucide-vue-next'
import { socmedApi } from '../../services/socmedApi'
import { useAuthStore } from '../../stores/authStore'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(true)
const selectedMonth = ref(new Date().toISOString().substring(0, 7))
const logsExpanded = ref(false)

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
  <div class="max-w-7xl mx-auto pb-12 px-0">

    <!-- ① Header -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
      <div>
        <h1 class="text-xl font-extrabold text-slate-900 dark:text-white">Overview Sosial Media</h1>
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
          class="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors"
          title="Segarkan Data"
        >
          <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': loading }" />
        </button>

        <!-- CTA: Buat Content Plan -->
        <router-link
          v-if="authStore.hasPermission('socmed.manage')"
          to="/socmed/planning"
          class="inline-flex items-center gap-1.5 px-4 py-2 bg-[#E30613] text-white text-xs font-semibold rounded-xl hover:bg-[#C90510] transition-colors"
        >
          <Plus class="w-3.5 h-3.5" /> Buat Content Plan
        </router-link>
      </div>
    </div>

    <!-- ② Blok "Perlu Tindakan" -->
    <div class="mb-6" v-if="stats.upcoming_deadlines.length > 0">
      <!-- Section header -->
      <div class="flex items-center justify-between mb-3">
        <div class="flex items-center gap-2">
          <span
            v-if="stats.overview.overdue_count > 0"
            class="w-2 h-2 rounded-full bg-red-500 animate-pulse"
          ></span>
          <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Perlu Tindakan</h2>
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
          Lihat semua →
        </router-link>
      </div>

      <!-- List items (max 5) -->
      <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
        <div
          v-for="item in stats.upcoming_deadlines.slice(0, 5)"
          :key="item.id"
          class="flex items-center gap-3 px-4 py-3"
        >
          <!-- Indikator kiri -->
          <span
            :class="item.is_overdue
              ? 'w-1 h-10 rounded-full bg-red-500 flex-shrink-0'
              : 'w-1 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex-shrink-0'"
          ></span>

          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-1.5 mb-0.5">
              <span class="text-xs text-slate-400">{{ item.platform }} · {{ item.pillar }}</span>
              <span v-if="item.is_overdue" class="text-[10px] font-semibold text-red-600 dark:text-red-400">Overdue</span>
            </div>
            <p class="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{{ item.title }}</p>
            <p class="text-[11px] text-slate-400 mt-0.5">
              Deadline:
              <span :class="item.is_overdue ? 'text-red-600 font-medium' : ''">{{ formatDate(item.deadline_at) }}</span>
              · {{ item.assignee }}
            </p>
          </div>

          <div class="flex items-center gap-2 flex-shrink-0">
            <span
              class="text-[10px] font-medium px-2 py-0.5 rounded-full border"
              :class="getStatusBadge(item.status).color"
            >
              {{ getStatusBadge(item.status).text }}
            </span>
            <router-link
              to="/socmed/requests"
              class="text-[10px] text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 font-medium"
            >
              Buka →
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- ③ KPI Cards Row -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">

      <!-- Card 1: Pipeline Konten (selalu tampil) -->
      <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4">
        <p class="text-[11px] text-slate-400 uppercase tracking-wide mb-1">Pipeline Konten</p>
        <p class="text-2xl font-extrabold text-slate-900 dark:text-white mb-3">{{ stats.overview.total_requests }}</p>
        <!-- Bar horizontal bertumpuk per status -->
        <div class="flex h-2 rounded-full overflow-hidden gap-0.5">
          <div
            class="bg-amber-400"
            :style="{ width: `${stats.overview.total_requests > 0 ? (stats.overview.in_progress / stats.overview.total_requests * 100) : 0}%` }"
          ></div>
          <div
            class="bg-emerald-400"
            :style="{ width: `${stats.overview.total_requests > 0 ? (stats.overview.ready_to_post / stats.overview.total_requests * 100) : 0}%` }"
          ></div>
          <div
            class="bg-slate-300 dark:bg-slate-600"
            :style="{ width: `${stats.overview.total_requests > 0 ? (stats.overview.published / stats.overview.total_requests * 100) : 0}%` }"
          ></div>
        </div>
        <div class="flex items-center gap-3 mt-2">
          <span class="flex items-center gap-1 text-[10px] text-slate-400">
            <span class="w-2 h-2 rounded-sm bg-amber-400 inline-block"></span>Proses {{ stats.overview.in_progress }}
          </span>
          <span class="flex items-center gap-1 text-[10px] text-slate-400">
            <span class="w-2 h-2 rounded-sm bg-emerald-400 inline-block"></span>Ready {{ stats.overview.ready_to_post }}
          </span>
          <span class="flex items-center gap-1 text-[10px] text-slate-400">
            <span class="w-2 h-2 rounded-sm bg-slate-300 dark:bg-slate-600 inline-block"></span>Posted {{ stats.overview.published }}
          </span>
        </div>
      </div>

      <!-- Non-production: Tracking Insight + Budget KOL -->
      <template v-if="!isProductionTeam">
        <!-- Card 2: Tracking Insight 7 Hari -->
        <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4">
          <p class="text-[11px] text-slate-400 uppercase tracking-wide mb-1">Tracking Insight 7 Hari</p>
          <p class="text-2xl font-extrabold text-slate-900 dark:text-white">{{ stats.overview.active_trackings }}</p>
          <p class="text-[11px] text-slate-400 mt-1">konten aktif dilacak</p>
        </div>

        <!-- Card 3: Budget KOL -->
        <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4">
          <p class="text-[11px] text-slate-400 uppercase tracking-wide mb-1">Budget KOL</p>
          <p class="text-2xl font-extrabold text-slate-900 dark:text-white">{{ formatCurrency(stats.overview.net_to_kol) }}</p>
          <p class="text-[11px] text-slate-400 mt-1">dari {{ formatCurrency(stats.overview.endorsement_budget) }} total</p>
        </div>
      </template>

      <!-- Production team: antrean request -->
      <template v-if="isProductionTeam">
        <!-- Card 2: In Progress -->
        <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4">
          <p class="text-[11px] text-slate-400 uppercase tracking-wide mb-1">Proses Produksi</p>
          <p class="text-2xl font-extrabold text-amber-600 dark:text-amber-400">{{ stats.overview.in_progress }}</p>
          <p class="text-[11px] text-slate-400 mt-1">sedang dikerjakan</p>
        </div>

        <!-- Card 3: Perlu Revisi + Request Baru -->
        <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4">
          <p class="text-[11px] text-slate-400 uppercase tracking-wide mb-1">Antrean Masuk</p>
          <p class="text-2xl font-extrabold text-slate-900 dark:text-white">{{ (stats.overview.in_review ?? 0) }}</p>
          <p class="text-[11px] text-slate-400 mt-1">perlu ditinjau / revisi</p>
        </div>
      </template>

    </div>

    <!-- ④ Kuota Pillar — satu baris chips (hanya non-production) -->
    <div class="mb-6" v-if="stats.pillars_quota.length > 0 && !isProductionTeam">
      <div class="flex items-center justify-between mb-2">
        <h2 class="text-sm font-semibold text-slate-900 dark:text-white">Kuota Pillar Bulan Ini</h2>
      </div>
      <div class="flex flex-wrap gap-2">
        <div
          v-for="pillar in stats.pillars_quota"
          :key="pillar.id"
          class="flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs"
          :class="(pillar.actual ?? pillar.current_count) >= (pillar.target ?? pillar.target_quota)
            ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900/50 text-emerald-700 dark:text-emerald-300'
            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'"
        >
          <span class="font-medium">{{ pillar.name }}</span>
          <span class="font-semibold">{{ pillar.actual ?? pillar.current_count }}/{{ pillar.target ?? pillar.target_quota }}</span>
        </div>
      </div>
    </div>

    <!-- ⑤ Activity Log — collapsed by default -->
    <div class="mb-6" v-if="stats.recent_logs.length > 0">
      <button
        @click="logsExpanded = !logsExpanded"
        class="flex items-center gap-2 text-xs text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 mb-2"
      >
        <ChevronDown
          class="w-3.5 h-3.5 transition-transform"
          :class="logsExpanded ? 'rotate-0' : '-rotate-90'"
        />
        <span>Aktivitas Terbaru ({{ stats.recent_logs.length }})</span>
      </button>

      <div
        v-if="logsExpanded"
        class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800"
      >
        <div
          v-for="log in stats.recent_logs.slice(0, 3)"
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
            class="text-[10.5px] italic text-slate-500 bg-slate-50 dark:bg-slate-800/80 p-1.5 rounded border border-slate-100 dark:border-slate-700/60"
          >
            "{{ log.note }}"
          </p>
        </div>
      </div>
    </div>

  </div>
</template>
