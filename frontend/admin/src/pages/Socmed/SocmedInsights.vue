<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue'
import {
  TrendingUp,
  Clock,
  Eye,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  RefreshCw,
  ExternalLink,
  Lock,
  Search,
  CheckCircle2,
  AlertTriangle,
  Award,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Download
} from 'lucide-vue-next'
import { socmedApi } from '../../services/socmedApi'
import * as XLSX from 'xlsx'

const loading = ref(true)
const posts = ref<any[]>([])
const accounts = ref<any[]>([])

const filters = reactive({
  platform: 'all',
  tracking_status: 'all',
  account_id: 'all',
  search: '',
  page: 1,
})

const pagination = reactive({
  current_page: 1,
  last_page: 1,
  total: 0,
  from: 0,
  to: 0,
  per_page: 15,
})

// Modal Detail Insight & Growth Chart
const showInsightModal = ref(false)
const selectedInsight = ref<any>(null)
const insightLoading = ref(false)
const snapshotTriggering = ref(false)

async function loadAccounts() {
  try {
    const res = await socmedApi.getAccounts()
    accounts.value = res || []
  } catch (e) {
    console.error('Failed to load accounts:', e)
  }
}

async function loadPosts() {
  loading.value = true
  try {
    const res = await socmedApi.getPosts({
      platform: filters.platform,
      tracking_status: filters.tracking_status,
      account_id: filters.account_id !== 'all' ? filters.account_id : undefined,
      search: filters.search,
      page: filters.page,
    })
    if (res && res.data) {
      posts.value = res.data
      pagination.current_page = res.current_page || 1
      pagination.last_page = res.last_page || 1
      pagination.total = res.total || res.data.length || 0
      pagination.from = res.from || 1
      pagination.to = res.to || res.data.length || 0
      pagination.per_page = res.per_page || 15
    } else if (Array.isArray(res)) {
      posts.value = res
      pagination.total = res.length
      pagination.from = 1
      pagination.to = res.length
    }
  } catch (e) {
    console.error('Failed to load posts:', e)
  } finally {
    loading.value = false
  }
}

function goToPage(page: number) {
  if (page < 1 || page > pagination.last_page || page === filters.page) return
  filters.page = page
  loadPosts()
}

watch(
  () => [filters.platform, filters.tracking_status, filters.account_id],
  () => {
    filters.page = 1
    loadPosts()
  }
)

let searchTimeout: any = null
watch(
  () => filters.search,
  () => {
    clearTimeout(searchTimeout)
    searchTimeout = setTimeout(() => {
      filters.page = 1
      loadPosts()
    }, 400)
  }
)

async function openDetailInsight(postId: number) {
  insightLoading.value = true
  showInsightModal.value = true
  try {
    const data = await socmedApi.getPostInsight(postId)
    selectedInsight.value = data
  } catch (e) {
    console.error('Failed to get insight detail:', e)
  } finally {
    insightLoading.value = false
  }
}

async function triggerSnapshot(postId: number) {
  snapshotTriggering.value = true
  try {
    await socmedApi.triggerSnapshot(postId)
    await openDetailInsight(postId)
    loadPosts()
  } catch (e: any) {
    alert(e.response?.data?.message || 'Gagal mengambil snapshot.')
  } finally {
    snapshotTriggering.value = false
  }
}

function getBenchmarkBadge(er: number | string) {
  const val = Number(er) || 0
  if (val >= 10) {
    return {
      label: 'Top Performer',
      class: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
    }
  } else if (val >= 4) {
    return {
      label: 'Optimal / Sehat',
      class: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800'
    }
  } else {
    return {
      label: 'Perlu Optimasi',
      class: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
    }
  }
}

function exportQuickExcel() {
  const wb = XLSX.utils.book_new()
  const data = posts.value.map(p => ({
    'ID Post': p.id,
    'Target Akun': p.account_handle || '-',
    'Judul Postingan': p.title,
    'Platform': p.platform,
    'Format': p.format,
    'Pillar': p.pillar,
    'URL Post': p.post_url,
    'Waktu Tayang': p.posted_at,
    'Views': p.views,
    'Reach': p.reach,
    'Likes': p.likes,
    'Comments': p.comments,
    'Shares': p.shares,
    'Saves': p.saves,
    'Engagement Rate (%)': p.engagement_rate,
    'Benchmark Performa': getBenchmarkBadge(p.engagement_rate).label,
    'Status Tracking': p.tracking_status,
  }))
  const ws = XLSX.utils.json_to_sheet(data)
  XLSX.utils.book_append_sheet(wb, ws, 'Insight Konten')
  XLSX.writeFile(wb, `Insight_Konten_7Hari_Kencana_${new Date().toISOString().substring(0, 10)}.xlsx`)
}

function formatNumber(val: number) {
  return new Intl.NumberFormat('id-ID').format(val || 0)
}

function formatDate(dateStr: string) {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
}

onMounted(() => {
  loadAccounts()
  loadPosts()
})
</script>

<template>
  <div class="space-y-6 max-w-7xl mx-auto pb-12">
    <!-- Header -->
    <div class="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <div class="flex items-center space-x-2.5">
          <div class="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400">
            <TrendingUp class="w-6 h-6" />
          </div>
          <div>
            <h1 class="text-xl font-bold text-slate-900 dark:text-white">
              Insight &amp; Pelacakan Konten Otomatis 7 Hari
            </h1>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              Pengambilan metrik performa berkala selama tepat 7 &times; 24 jam (UTC/WIB) dan dikunci otomatis setelah snapshot final
            </p>
          </div>
        </div>
      </div>

      <!-- Formula Notice Badge -->
      <div class="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-xs">
        <span class="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">Rumus Engagement Rate Resmi:</span>
        <span class="font-mono font-bold text-slate-800 dark:text-slate-200">
          ER = (Likes + Comments + Shares + Saves) ÷ Views &times; 100%
        </span>
      </div>
    </div>

    <!-- Filters Bar -->
    <div class="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs flex flex-wrap items-center gap-3">
      <div class="relative flex-1 min-w-[220px]">
        <Search class="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          v-model="filters.search"
          @input="loadPosts"
          type="text"
          placeholder="Cari judul postingan..."
          class="w-full bg-slate-50 dark:bg-slate-800 text-xs pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-hidden"
        />
      </div>

      <select
        v-model="filters.platform"
        @change="loadPosts"
        class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 focus:outline-hidden cursor-pointer"
      >
        <option value="all">Semua Platform</option>
        <option value="instagram">Instagram</option>
        <option value="tiktok">TikTok</option>
        <option value="youtube">YouTube</option>
      </select>

      <select
        v-model="filters.account_id"
        @change="loadPosts"
        class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 focus:outline-hidden"
      >
        <option value="all">Semua Akun Sosmed</option>
        <option v-for="acc in accounts" :key="acc.id" :value="acc.id">
          {{ acc.account_name }} ({{ acc.account_handle }})
        </option>
      </select>

      <select
        v-model="filters.tracking_status"
        @change="loadPosts"
        class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 focus:outline-hidden"
      >
        <option value="all">Semua Status Tracking</option>
        <option value="active">Sedang Aktif (7 Hari)</option>
        <option value="completed">Tracking Selesai (Final Terkunci)</option>
      </select>

      <button
        @click="exportQuickExcel"
        class="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-semibold shadow-xs transition cursor-pointer"
        title="Download rekapan metriks insight ke Excel"
      >
        <Download class="w-3.5 h-3.5" />
        <span>Export Excel</span>
      </button>
    </div>

    <!-- Table of Published Posts -->
    <div class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-2xs overflow-hidden">
      <div v-if="loading" class="p-12 text-center text-xs text-slate-400">
        Memuat data tracking insight...
      </div>

      <div v-else-if="posts.length === 0" class="p-12 text-center text-xs text-slate-400">
        Belum ada konten yang diposting untuk dilacak.
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-xs text-slate-600 dark:text-slate-300">
          <thead class="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold border-b border-slate-200/80 dark:border-slate-800">
            <tr>
              <th class="p-3.5">Postingan &amp; Akun</th>
              <th class="p-3.5">Status Tracking 7 Hari</th>
              <th class="p-3.5 text-right">Views</th>
              <th class="p-3.5 text-right">Reach</th>
              <th class="p-3.5 text-right">Likes</th>
              <th class="p-3.5 text-right">Komentar</th>
              <th class="p-3.5 text-right">Shares</th>
              <th class="p-3.5 text-right">Saves</th>
              <th class="p-3.5 text-right">Engagement Rate</th>
              <th class="p-3.5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800/60">
            <tr
              v-for="post in posts"
              :key="post.id"
              class="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
            >
              <!-- Judul & Akun -->
              <td class="p-3.5">
                <div class="space-y-1 max-w-xs">
                  <div class="flex items-center space-x-1.5">
                    <span class="text-[9.5px] uppercase font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                      {{ post.platform }} • {{ post.format }}
                    </span>
                    <span class="text-[10px] font-bold" :style="{ color: post.pillar_color }">
                      {{ post.pillar }}
                    </span>
                  </div>
                  <h3
                    @click="openDetailInsight(post.id)"
                    class="font-semibold text-slate-900 dark:text-white hover:text-rose-600 cursor-pointer line-clamp-1"
                  >
                    {{ post.title }}
                  </h3>
                  <div class="flex items-center space-x-1.5 pt-0.5">
                    <span class="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200/50 dark:border-blue-900/40">
                      {{ post.account_handle }}
                    </span>
                    <a :href="post.post_url" target="_blank" class="text-[11px] text-slate-400 hover:text-rose-600 flex items-center space-x-0.5">
                      <ExternalLink class="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </td>

              <!-- Status Tracking & Countdown -->
              <td class="p-3.5">
                <div class="space-y-1">
                  <div v-if="post.is_active_tracking" class="flex items-center space-x-1.5 text-emerald-600 dark:text-emerald-400 font-bold text-[11px]">
                    <span class="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                    <span>Aktif Dilacak</span>
                  </div>
                  <div v-else class="flex items-center space-x-1.5 text-slate-500 font-semibold text-[11px]">
                    <Lock class="w-3.5 h-3.5" />
                    <span>Final Terkunci</span>
                  </div>

                  <p class="text-[10.5px] text-slate-400">
                    {{ post.is_active_tracking ? `Sisa ${post.remaining_hours} jam lagi` : 'Selesai 7×24 Jam' }}
                  </p>
                </div>
              </td>

              <!-- Metrics Views, Reach, Likes, etc. -->
              <td class="p-3.5 text-right font-bold text-slate-900 dark:text-white">
                {{ formatNumber(post.views) }}
              </td>
              <td class="p-3.5 text-right font-medium text-slate-700 dark:text-slate-300">
                {{ formatNumber(post.reach) }}
              </td>
              <td class="p-3.5 text-right font-medium text-slate-700 dark:text-slate-300">
                {{ formatNumber(post.likes) }}
              </td>
              <td class="p-3.5 text-right font-medium text-slate-700 dark:text-slate-300">
                {{ formatNumber(post.comments) }}
              </td>
              <td class="p-3.5 text-right font-medium text-slate-700 dark:text-slate-300">
                {{ formatNumber(post.shares) }}
              </td>
              <td class="p-3.5 text-right font-medium text-slate-700 dark:text-slate-300">
                {{ formatNumber(post.saves) }}
              </td>

              <!-- Engagement Rate & Benchmark Evaluation -->
              <td class="p-3.5 text-right">
                <div class="flex flex-col items-end gap-1">
                  <span class="font-bold text-xs px-2 py-0.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/60">
                    {{ post.engagement_rate }}%
                  </span>
                  <span
                    class="text-[9.5px] font-bold px-1.5 py-0.5 rounded-md border inline-flex items-center whitespace-nowrap"
                    :class="getBenchmarkBadge(post.engagement_rate).class"
                  >
                    {{ getBenchmarkBadge(post.engagement_rate).label }}
                  </span>
                </div>
              </td>

              <!-- Actions -->
              <td class="p-3.5 text-right">
                <button
                  @click="openDetailInsight(post.id)"
                  class="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors"
                >
                  Detail Insight &rarr;
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination Bar Insights -->
      <div
        v-if="pagination.total > 0"
        class="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500"
      >
        <div>
          Menampilkan
          <span class="font-bold text-slate-700 dark:text-slate-300">{{ pagination.from || 1 }}</span>
          -
          <span class="font-bold text-slate-700 dark:text-slate-300">{{ pagination.to || posts.length }}</span>
          dari
          <span class="font-bold text-slate-700 dark:text-slate-300">{{ pagination.total }}</span> konten tayang
        </div>

        <div class="flex items-center space-x-2">
          <button
            :disabled="pagination.current_page === 1"
            @click="goToPage(1)"
            class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
            title="Halaman Pertama"
          >
            <ChevronsLeft class="w-4 h-4" />
          </button>
          <button
            :disabled="pagination.current_page === 1"
            @click="goToPage(pagination.current_page - 1)"
            class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
            title="Halaman Sebelumnya"
          >
            <ChevronLeft class="w-4 h-4" />
          </button>

          <span class="px-3 py-1 font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
            {{ pagination.current_page }} / {{ pagination.last_page }}
          </span>

          <button
            :disabled="pagination.current_page >= pagination.last_page"
            @click="goToPage(pagination.current_page + 1)"
            class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
            title="Halaman Selanjutnya"
          >
            <ChevronRight class="w-4 h-4" />
          </button>
          <button
            :disabled="pagination.current_page >= pagination.last_page"
            @click="goToPage(pagination.last_page)"
            class="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
            title="Halaman Terakhir"
          >
            <ChevronsRight class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Detail Insight & Snapshot Growth -->
    <div v-if="showInsightModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col max-h-[92vh]">
        <!-- Modal Top Bar -->
        <div class="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <div class="flex items-center space-x-2">
              <span class="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                {{ selectedInsight?.post?.platform }} • {{ selectedInsight?.post?.format }}
              </span>
              <span v-if="selectedInsight?.post?.account_handle" class="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
                {{ selectedInsight?.post?.account_handle }}
              </span>
              <span v-if="selectedInsight?.benchmark?.is_top_performer" class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500 text-white flex items-center space-x-1">
                <Award class="w-3 h-3" />
                <span>TOP PERFORMER</span>
              </span>
            </div>
            <h2 class="text-base font-bold text-slate-900 dark:text-white mt-1">
              {{ selectedInsight?.post?.title }}
            </h2>
          </div>
          <button @click="showInsightModal = false" class="p-1 text-slate-400 hover:text-slate-600">
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Modal Body Content -->
        <div v-if="insightLoading" class="p-16 text-center text-xs text-slate-400">
          Memuat snapshot &amp; metrik postingan...
        </div>

        <div v-else class="p-6 overflow-y-auto space-y-6 text-xs">
          <!-- Tracking Window Card -->
          <div class="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="space-y-1">
              <div class="flex items-center space-x-2">
                <Clock class="w-4 h-4 text-rose-600" />
                <span class="font-bold text-slate-800 dark:text-slate-200">Window Pelacakan 7 Hari (WIB):</span>
                <span v-if="selectedInsight?.post?.is_active" class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                  AKTIF (Sisa {{ selectedInsight?.post?.remaining_hours }} jam)
                </span>
                <span v-else class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                  FINAL TERKUNCI
                </span>
              </div>
              <p class="text-[11px] text-slate-500">
                Waktu Tayang: <strong>{{ selectedInsight?.post?.posted_at_wib }}</strong> &bull; Batas 7x24 Jam: <strong>{{ selectedInsight?.post?.tracking_end_wib }}</strong>
              </p>
            </div>

            <!-- Trigger Snapshot Button -->
            <button
              v-if="selectedInsight?.post?.is_active"
              @click="triggerSnapshot(selectedInsight.post.id)"
              :disabled="snapshotTriggering"
              class="flex items-center space-x-1.5 bg-rose-600 hover:bg-rose-700 text-white px-3.5 py-2 rounded-xl text-xs font-semibold shadow-xs"
            >
              <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': snapshotTriggering }" />
              <span>{{ snapshotTriggering ? 'Mengambil...' : 'Ambil Snapshot Baru' }}</span>
            </button>
          </div>

          <!-- 6 Metric Summary Cards -->
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-center">
            <div class="p-3 bg-white dark:bg-slate-800 border rounded-xl shadow-2xs">
              <span class="text-slate-400 text-[10px] block">Views</span>
              <span class="text-base font-bold text-slate-900 dark:text-white">{{ formatNumber(selectedInsight?.summary?.views) }}</span>
            </div>
            <div class="p-3 bg-white dark:bg-slate-800 border rounded-xl shadow-2xs">
              <span class="text-slate-400 text-[10px] block">Reach</span>
              <span class="text-base font-bold text-slate-900 dark:text-white">{{ formatNumber(selectedInsight?.summary?.reach) }}</span>
            </div>
            <div class="p-3 bg-white dark:bg-slate-800 border rounded-xl shadow-2xs">
              <span class="text-slate-400 text-[10px] block">Likes</span>
              <span class="text-base font-bold text-slate-900 dark:text-white">{{ formatNumber(selectedInsight?.summary?.likes) }}</span>
            </div>
            <div class="p-3 bg-white dark:bg-slate-800 border rounded-xl shadow-2xs">
              <span class="text-slate-400 text-[10px] block">Komentar</span>
              <span class="text-base font-bold text-slate-900 dark:text-white">{{ formatNumber(selectedInsight?.summary?.comments) }}</span>
            </div>
            <div class="p-3 bg-white dark:bg-slate-800 border rounded-xl shadow-2xs">
              <span class="text-slate-400 text-[10px] block">Shares</span>
              <span class="text-base font-bold text-slate-900 dark:text-white">{{ formatNumber(selectedInsight?.summary?.shares) }}</span>
            </div>
            <div class="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 rounded-xl shadow-2xs">
              <span class="text-rose-600 dark:text-rose-400 text-[10px] block font-semibold">Engagement Rate</span>
              <span class="text-base font-bold text-rose-600 dark:text-rose-400">{{ selectedInsight?.summary?.engagement_rate }}%</span>
            </div>
          </div>

          <!-- Benchmark Section: Perbandingan dengan rata-rata konten sejenis -->
          <div class="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700 space-y-2">
            <h3 class="font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <Award class="w-4 h-4 text-amber-500" />
              <span>Benchmark vs. Konten Sejenis (Pillar: {{ selectedInsight?.post?.pillar }})</span>
            </h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
              <div class="p-3 bg-white dark:bg-slate-800 rounded-xl border">
                <span class="text-slate-400 text-[11px]">Rata-rata Views Pillar Ini:</span>
                <div class="flex items-baseline space-x-2 mt-1">
                  <span class="text-lg font-bold">{{ formatNumber(selectedInsight?.benchmark?.similar_avg_views) }}</span>
                  <span
                    class="font-semibold text-xs"
                    :class="selectedInsight?.benchmark?.views_comparison_pct >= 0 ? 'text-emerald-600' : 'text-rose-600'"
                  >
                    {{ selectedInsight?.benchmark?.views_comparison_pct >= 0 ? '+' : '' }}{{ selectedInsight?.benchmark?.views_comparison_pct }}%
                  </span>
                </div>
              </div>

              <div class="p-3 bg-white dark:bg-slate-800 rounded-xl border">
                <span class="text-slate-400 text-[11px]">Rata-rata ER Pillar Ini:</span>
                <div class="flex items-baseline space-x-2 mt-1">
                  <span class="text-lg font-bold">{{ selectedInsight?.benchmark?.similar_avg_er }}%</span>
                  <span
                    class="font-semibold text-xs"
                    :class="selectedInsight?.benchmark?.er_comparison_diff >= 0 ? 'text-emerald-600' : 'text-rose-600'"
                  >
                    {{ selectedInsight?.benchmark?.er_comparison_diff >= 0 ? '+' : '' }}{{ selectedInsight?.benchmark?.er_comparison_diff }}% poin
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Snapshot Timeline History Table -->
          <div>
            <h3 class="font-bold text-slate-900 dark:text-white mb-2">Riwayat Pertumbuhan Snapshot Kumulatif</h3>
            <div class="border rounded-xl overflow-hidden">
              <table class="w-full text-left text-[11px]">
                <thead class="bg-slate-50 dark:bg-slate-800 text-slate-500 font-semibold border-b">
                  <tr>
                    <th class="p-2.5">Waktu Snapshot (WIB)</th>
                    <th class="p-2.5 text-right">Views</th>
                    <th class="p-2.5 text-right">Reach</th>
                    <th class="p-2.5 text-right">Likes</th>
                    <th class="p-2.5 text-right">Komentar</th>
                    <th class="p-2.5 text-right">Shares</th>
                    <th class="p-2.5 text-right">Saves</th>
                    <th class="p-2.5 text-right">ER %</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100 dark:divide-slate-800">
                  <tr v-for="snap in selectedInsight?.timeline_snapshots" :key="snap.id" class="hover:bg-slate-50">
                    <td class="p-2.5 font-medium flex items-center space-x-1.5">
                      <span v-if="snap.is_final" class="text-[9px] px-1 rounded bg-slate-200 font-bold">FINAL</span>
                      <span>{{ snap.captured_at_wib }}</span>
                    </td>
                    <td class="p-2.5 text-right font-bold">{{ formatNumber(snap.views) }}</td>
                    <td class="p-2.5 text-right">{{ formatNumber(snap.reach) }}</td>
                    <td class="p-2.5 text-right">{{ formatNumber(snap.likes) }}</td>
                    <td class="p-2.5 text-right">{{ formatNumber(snap.comments) }}</td>
                    <td class="p-2.5 text-right">{{ formatNumber(snap.shares) }}</td>
                    <td class="p-2.5 text-right">{{ formatNumber(snap.saves) }}</td>
                    <td class="p-2.5 text-right font-bold text-rose-600">{{ snap.engagement_rate }}%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="p-4 border-t border-slate-100 dark:border-slate-800 flex justify-end bg-slate-50/50">
          <button @click="showInsightModal = false" class="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-semibold">
            Tutup
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
