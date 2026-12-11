<script setup lang="ts">
import { ref, reactive, onMounted, watch, computed } from 'vue'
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
  Download,
  RotateCcw,
  Layers,
  Pencil
} from 'lucide-vue-next'
import { socmedApi } from '../../services/socmedApi'
import * as XLSX from 'xlsx'
import PageHeader from '../../components/common/PageHeader.vue'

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

const insightsKpiStats = computed(() => {
  const total = pagination.total || posts.value.length
  let activeTracking = 0
  let totalViews = 0
  let avgErSum = 0

  posts.value.forEach(p => {
    if (p.tracking_status === 'active') activeTracking++
    totalViews += Number(p.views) || 0
    avgErSum += Number(p.engagement_rate) || 0
  })

  const avgEr = posts.value.length > 0 ? (avgErSum / posts.value.length).toFixed(2) : '0.00'
  return { total, activeTracking, totalViews, avgEr }
})

// Modal Detail Insight & Growth Chart
const showInsightModal = ref(false)
const selectedInsight = ref<any>(null)
const insightLoading = ref(false)
const snapshotTriggering = ref(false)

// Modal Edit Tanggal Posting & URL
const showEditPostModal = ref(false)
const editPostSaving = ref(false)
const editPostForm = reactive({
  id: 0 as number,
  title: '',
  posted_at: '',
  post_url: '',
})

function toLocalDateTimeInput(isoStr: string): string {
  if (!isoStr) return ''
  const d = new Date(isoStr)
  if (isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function openEditPostModal(post: any) {
  editPostForm.id = post.id
  editPostForm.title = post.title || ''
  editPostForm.posted_at = toLocalDateTimeInput(post.posted_at)
  editPostForm.post_url = post.post_url || ''
  showEditPostModal.value = true
}

async function submitEditPost() {
  if (!editPostForm.id || !editPostForm.posted_at) return
  editPostSaving.value = true
  try {
    await socmedApi.updatePost(editPostForm.id, {
      posted_at: editPostForm.posted_at,
      post_url: editPostForm.post_url || undefined,
    })
    showEditPostModal.value = false
    await loadPosts()
    if (showInsightModal.value && selectedInsight.value?.post?.id === editPostForm.id) {
      const res = await socmedApi.getPostInsight(editPostForm.id)
      selectedInsight.value = res
    }
  } catch (e: any) {
    alert(e?.response?.data?.message || 'Gagal memperbarui tanggal posting')
  } finally {
    editPostSaving.value = false
  }
}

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
    <!-- Top Page Header -->
    <PageHeader
      title="Insight &amp; Tracking 7 Hari"
      subtitle="Pengambilan metrik performa berkala selama tepat 7 x 24 jam (UTC/WIB) dan dikunci otomatis setelah snapshot final"
      :totalCount="pagination.total || posts.length"
      totalLabel="Post"
    >
      <template #actions>
        <button
          @click="exportQuickExcel"
          class="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
          title="Download rekapan metriks insight ke Excel"
        >
          <Download class="w-3.5 h-3.5" />
          <span>Ekspor Excel</span>
        </button>
      </template>

      <template #right>
        <button
          @click="loadPosts"
          class="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 text-xs font-semibold transition cursor-pointer dark:hover:bg-slate-800"
          title="Segarkan Data"
        >
          <RotateCcw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" />
          <span>Segarkan</span>
        </button>
      </template>
    </PageHeader>

    <!-- KPI Metric Cards Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- Total Postingan -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
          <Layers class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Postingan</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ insightsKpiStats.total }} <span class="text-xs font-normal text-slate-400">Konten</span></div>
          <div class="text-xs text-slate-500 mt-1 dark:text-slate-400">
            <span>Seluruh konten terlacak</span>
          </div>
        </div>
      </div>

      <!-- Tracking Aktif 7 Hari -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
          <Clock class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Tracking Aktif 7 Hari</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ insightsKpiStats.activeTracking }} <span class="text-xs font-normal text-emerald-600 font-semibold">Aktif</span></div>
          <div class="text-xs text-slate-500 mt-1 dark:text-slate-400">
            <span>Snapshot tiap 1–6 jam</span>
          </div>
        </div>
      </div>

      <!-- Total Views -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
          <TrendingUp class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Total Penayangan</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">{{ formatNumber(insightsKpiStats.totalViews) }}</div>
          <div class="text-xs text-slate-500 mt-1 dark:text-slate-400">
            <span>Views organik &amp; paid</span>
          </div>
        </div>
      </div>

      <!-- Rata-rata ER -->
      <div class="p-5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs flex items-center space-x-4">
        <div class="w-12 h-12 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
          <Award class="w-6 h-6" />
        </div>
        <div>
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Rata-rata ER</div>
          <div class="text-2xl font-semibold text-slate-900 dark:text-white mt-0.5 text-rose-600">{{ insightsKpiStats.avgEr }}%</div>
          <div class="text-xs text-slate-500 mt-1 dark:text-slate-400">
            <span>Target &gt; 3%</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Filter & Toolbar Bar -->
    <div class="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs space-y-3">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-3">
        <!-- Search Input -->
        <div class="relative w-full sm:w-80">
          <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            v-model="filters.search"
            @input="loadPosts"
            type="text"
            placeholder="Cari konten..."
            class="w-full bg-slate-50 dark:bg-slate-800 text-xs pl-9 pr-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-red-500 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder-slate-500"
          />
        </div>

        <div
          v-tooltip.top="'ER = (Likes + Comments + Shares + Saves) ÷ Views × 100%'"
          class="text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-help"
        >
          Rumus ER
        </div>
      </div>

      <!-- Second Line: Dropdowns -->
      <div class="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
        <select
          v-model="filters.platform"
          @change="loadPosts"
          class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium"
        >
          <option value="all">Semua Platform</option>
          <option value="instagram">Instagram</option>
          <option value="tiktok">TikTok</option>
          <option value="youtube">YouTube</option>
        </select>

        <select
          v-model="filters.account_id"
          @change="loadPosts"
          class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium"
        >
          <option value="all">Semua Akun</option>
          <option v-for="acc in accounts" :key="acc.id" :value="acc.id">
            {{ acc.account_name }} ({{ acc.account_handle }})
          </option>
        </select>

        <select
          v-model="filters.tracking_status"
          @change="loadPosts"
          class="bg-slate-50 dark:bg-slate-800 text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium"
        >
          <option value="all">Semua Status</option>
          <option value="active">Aktif (7 Hari)</option>
          <option value="completed">Selesai (Final)</option>
        </select>
      </div>
    </div>

    <!-- Table of Published Posts -->
    <div class="bg-white dark:bg-slate-900 rounded-lg border border-slate-200/90 dark:border-slate-800 shadow-xs overflow-hidden">
      <!-- Card Header -->
      <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 rounded-lg bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center shrink-0">
            <TrendingUp class="w-4 h-4" />
          </div>
          <div>
            <h3 class="text-sm font-semibold text-slate-900 dark:text-white" title="Pelacakan otomatis per jam, snapshot performa, dan rasio interaksi">
              Konten Terlacak (7 Hari)
            </h3>
          </div>
        </div>
      </div>
      <div v-if="loading" class="p-12 text-center text-xs text-slate-400">
        Memuat data tracking insight...
      </div>

      <div v-else-if="posts.length === 0" class="p-12 text-center text-xs text-slate-400">
        Belum ada konten yang diposting untuk dilacak.
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left text-xs text-slate-600 dark:text-slate-300">
          <thead class="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold border-b border-slate-200/80 dark:border-slate-800 dark:text-slate-400">
            <tr>
              <th class="p-3.5">Konten &amp; Akun</th>
              <th class="p-3.5">Status 7 Hari</th>
              <th class="p-3.5 text-right">Views</th>
              <th class="p-3.5 text-right">Reach</th>
              <th class="p-3.5 text-right">Likes</th>
              <th class="p-3.5 text-right">Komentar</th>
              <th class="p-3.5 text-right">Shares</th>
              <th class="p-3.5 text-right">Saves</th>
              <th class="p-3.5 text-right">ER</th>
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
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span class="text-xs uppercase font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {{ post.platform }} • {{ post.format }}
                    </span>
                    <span class="text-xs font-semibold" :style="{ color: post.pillar_color }">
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
                    <span class="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-semibold bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200/50 dark:border-blue-900/40">
                      {{ post.account_handle }}
                    </span>
                    <a :href="post.post_url" target="_blank" class="text-xs text-slate-400 hover:text-rose-600 flex items-center space-x-0.5">
                      <ExternalLink class="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </td>

              <!-- Status Tracking & Countdown -->
              <td class="p-3.5">
                <div class="space-y-1">
                  <div v-if="post.is_active_tracking" class="flex items-center space-x-1.5 text-emerald-600 dark:text-emerald-400 font-semibold text-xs">
                    <span class="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                    <span>Aktif</span>
                  </div>
                  <div v-else class="flex items-center space-x-1.5 text-slate-500 font-semibold text-xs dark:text-slate-400">
                    <Lock class="w-3.5 h-3.5" />
                    <span>Final</span>
                  </div>

                  <p class="text-xs text-slate-400">
                    {{ post.is_active_tracking ? `Sisa ${post.remaining_hours} jam` : '7×24 Jam' }}
                  </p>
                </div>
              </td>

              <!-- Metrics Views, Reach, Likes, etc. -->
              <td class="p-3.5 text-right font-semibold text-slate-900 dark:text-white">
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
                  <span class="font-semibold text-xs px-2 py-0.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/60">
                    {{ post.engagement_rate }}%
                  </span>
                  <span
                    class="text-xs font-semibold px-1.5 py-0.5 rounded-md border inline-flex items-center whitespace-nowrap"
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
                  Detail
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
          <span class="font-semibold text-slate-700 dark:text-slate-300">{{ pagination.from || 1 }}</span>–<span class="font-semibold text-slate-700 dark:text-slate-300">{{ pagination.to || posts.length }}</span>
          dari
          <span class="font-semibold text-slate-700 dark:text-slate-300">{{ pagination.total }}</span>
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
      <div class="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-lg border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col max-h-[92vh]">
        <!-- Modal Top Bar -->
        <div class="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {{ selectedInsight?.post?.platform }} • {{ selectedInsight?.post?.format }}
              </span>
              <span v-if="selectedInsight?.post?.account_handle" class="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300">
                {{ selectedInsight?.post?.account_handle }}
              </span>
              <span v-if="selectedInsight?.benchmark?.is_top_performer" class="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500 text-white flex items-center space-x-1">
                <Award class="w-3 h-3" />
                <span>TOP PERFORMER</span>
              </span>
            </div>
            <h2 class="text-base font-semibold text-slate-900 dark:text-white mt-1">
              {{ selectedInsight?.post?.title }}
            </h2>
          </div>
          <button @click="showInsightModal = false" class="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white">
            <X class="w-5 h-5" />
          </button>
        </div>

        <!-- Modal Body Content -->
        <div v-if="insightLoading" class="p-16 text-center text-xs text-slate-400">
          Memuat snapshot &amp; metrik postingan...
        </div>

        <div v-else class="p-6 overflow-y-auto space-y-6 text-xs">
          <!-- Tracking Window Card -->
          <div class="p-4 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="space-y-1">
              <div class="flex items-center space-x-2">
                <Clock class="w-4 h-4 text-rose-600" />
                <span class="font-semibold text-slate-800 dark:text-slate-200">Window 7 Hari (WIB):</span>
                <span v-if="selectedInsight?.post?.is_active" class="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  AKTIF (Sisa {{ selectedInsight?.post?.remaining_hours }} jam)
                </span>
                <span v-else class="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                  FINAL
                </span>
              </div>
              <p class="text-xs text-slate-500 dark:text-slate-400">
                Tayang: <strong>{{ selectedInsight?.post?.posted_at_wib }}</strong> &bull; Batas: <strong>{{ selectedInsight?.post?.tracking_end_wib }}</strong>
              </p>
            </div>

            <!-- Action Buttons -->
            <div class="flex items-center gap-2">
              <button
                @click="openEditPostModal(selectedInsight.post)"
                class="flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 px-3 py-2 rounded-lg text-xs font-semibold"
              >
                <Pencil class="w-3.5 h-3.5" />
                <span>Edit Tanggal</span>
              </button>

              <!-- Trigger Snapshot Button -->
              <button
                v-if="selectedInsight?.post?.is_active"
                @click="triggerSnapshot(selectedInsight.post.id)"
                :disabled="snapshotTriggering"
                class="flex items-center space-x-1.5 bg-rose-600 hover:bg-rose-700 text-white px-3.5 py-2 rounded-lg text-xs font-semibold shadow-xs"
              >
                <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': snapshotTriggering }" />
                <span>{{ snapshotTriggering ? 'Mengambil...' : 'Ambil Snapshot' }}</span>
              </button>
            </div>
          </div>

          <!-- 6 Metric Summary Cards -->
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-center">
            <div class="p-3 bg-white dark:bg-slate-800 border rounded-lg shadow-2xs">
              <span class="text-slate-400 text-xs block">Views</span>
              <span class="text-base font-semibold text-slate-900 dark:text-white">{{ formatNumber(selectedInsight?.summary?.views) }}</span>
            </div>
            <div class="p-3 bg-white dark:bg-slate-800 border rounded-lg shadow-2xs">
              <span class="text-slate-400 text-xs block">Reach</span>
              <span class="text-base font-semibold text-slate-900 dark:text-white">{{ formatNumber(selectedInsight?.summary?.reach) }}</span>
            </div>
            <div class="p-3 bg-white dark:bg-slate-800 border rounded-lg shadow-2xs">
              <span class="text-slate-400 text-xs block">Likes</span>
              <span class="text-base font-semibold text-slate-900 dark:text-white">{{ formatNumber(selectedInsight?.summary?.likes) }}</span>
            </div>
            <div class="p-3 bg-white dark:bg-slate-800 border rounded-lg shadow-2xs">
              <span class="text-slate-400 text-xs block">Komentar</span>
              <span class="text-base font-semibold text-slate-900 dark:text-white">{{ formatNumber(selectedInsight?.summary?.comments) }}</span>
            </div>
            <div class="p-3 bg-white dark:bg-slate-800 border rounded-lg shadow-2xs">
              <span class="text-slate-400 text-xs block">Shares</span>
              <span class="text-base font-semibold text-slate-900 dark:text-white">{{ formatNumber(selectedInsight?.summary?.shares) }}</span>
            </div>
            <div class="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 rounded-lg shadow-2xs dark:border-red-900/60">
              <span class="text-rose-600 dark:text-rose-400 text-xs block font-semibold">ER</span>
              <span class="text-base font-semibold text-rose-600 dark:text-rose-400">{{ selectedInsight?.summary?.engagement_rate }}%</span>
            </div>
          </div>

          <!-- Benchmark Section: Perbandingan dengan rata-rata konten sejenis -->
          <div class="p-4 rounded-lg bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700 space-y-2">
            <h3 class="font-semibold text-slate-900 dark:text-white flex items-center space-x-2">
              <Award class="w-4 h-4 text-amber-500" />
              <span>Benchmark Pillar: {{ selectedInsight?.post?.pillar }}</span>
            </h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
              <div class="p-3 bg-white dark:bg-slate-800 rounded-lg border">
                <span class="text-slate-400 text-xs">Rata-rata Views</span>
                <div class="flex items-baseline space-x-2 mt-1">
                  <span class="text-lg font-semibold">{{ formatNumber(selectedInsight?.benchmark?.similar_avg_views) }}</span>
                  <span
                    class="font-semibold text-xs"
                    :class="selectedInsight?.benchmark?.views_comparison_pct >= 0 ? 'text-emerald-600' : 'text-rose-600'"
                  >
                    {{ selectedInsight?.benchmark?.views_comparison_pct >= 0 ? '+' : '' }}{{ selectedInsight?.benchmark?.views_comparison_pct }}%
                  </span>
                </div>
              </div>

              <div class="p-3 bg-white dark:bg-slate-800 rounded-lg border">
                <span class="text-slate-400 text-xs">Rata-rata ER</span>
                <div class="flex items-baseline space-x-2 mt-1">
                  <span class="text-lg font-semibold">{{ selectedInsight?.benchmark?.similar_avg_er }}%</span>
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
            <h3 class="font-semibold text-slate-900 dark:text-white mb-2">Riwayat Snapshot</h3>
            <div class="border rounded-lg overflow-hidden">
              <table class="w-full text-left text-xs">
                <thead class="bg-slate-50 dark:bg-slate-800 text-slate-500 font-semibold border-b dark:text-slate-400">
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
                  <tr v-for="snap in selectedInsight?.timeline_snapshots" :key="snap.id" class="hover:bg-slate-50 dark:hover:bg-slate-800">
                    <td class="p-2.5 font-medium flex items-center space-x-1.5">
                      <span v-if="snap.is_final" class="text-xs px-1.5 py-0.5 rounded bg-slate-200 font-semibold dark:bg-slate-700">FINAL</span>
                      <span>{{ snap.captured_at_wib }}</span>
                    </td>
                    <td class="p-2.5 text-right font-semibold">{{ formatNumber(snap.views) }}</td>
                    <td class="p-2.5 text-right">{{ formatNumber(snap.reach) }}</td>
                    <td class="p-2.5 text-right">{{ formatNumber(snap.likes) }}</td>
                    <td class="p-2.5 text-right">{{ formatNumber(snap.comments) }}</td>
                    <td class="p-2.5 text-right">{{ formatNumber(snap.shares) }}</td>
                    <td class="p-2.5 text-right">{{ formatNumber(snap.saves) }}</td>
                    <td class="p-2.5 text-right font-semibold text-rose-600">{{ snap.engagement_rate }}%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="p-4 border-t border-slate-100 dark:border-slate-800 flex justify-end bg-slate-50/50 dark:bg-slate-800/60">
          <button @click="showInsightModal = false" class="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-semibold">
            Tutup
          </button>
        </div>
      </div>
    </div>

    <!-- Modal Edit Tanggal Posting -->
    <div v-if="showEditPostModal" class="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div class="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-md shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div class="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 class="font-semibold text-sm text-slate-900 dark:text-white">Edit Tanggal Posting</h3>
          <button @click="showEditPostModal = false" class="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
            <X class="w-4 h-4" />
          </button>
        </div>
        <form @submit.prevent="submitEditPost" class="p-4 space-y-4">
          <div>
            <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Tanggal & Jam Tayang</label>
            <input
              v-model="editPostForm.posted_at"
              type="datetime-local"
              required
              class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
            <p class="text-[11px] text-slate-500 mt-1">Jendela tracking 7 hari akan dihitung ulang dari tanggal ini.</p>
          </div>
          <div>
            <label class="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">URL Postingan</label>
            <input
              v-model="editPostForm.post_url"
              type="url"
              required
              class="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div class="flex justify-end gap-2 pt-2">
            <button
              type="button"
              @click="showEditPostModal = false"
              class="px-4 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Batal
            </button>
            <button
              type="submit"
              :disabled="editPostSaving"
              class="px-4 py-2 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white disabled:opacity-50"
            >
              {{ editPostSaving ? 'Menyimpan...' : 'Simpan' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
