<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import {
  ClipboardList,
  RefreshCw,
  Search,
  Download,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  X,
  BarChart3,
  FileText,
  Target,
  CheckCircle2,
  Eye,
  ChevronDown,
  ChevronUp,
  Copy,
  Check
} from 'lucide-vue-next'
import {
  articleSurveyService,
  type ArticleSurveyResponseItem,
  type ArticleSurveyStatsResponse
} from '../services/articleSurvey.service'
import { exportArticleSurveyToExcel } from '../utils/articleSurveyExport'

const emit = defineEmits<{
  (e: 'loaded', total: number): void
}>()

const isLoading = ref(false)
const isExporting = ref(false)
const stats = ref<ArticleSurveyStatsResponse | null>(null)
const search = ref('')
const selectedOption = ref('all')
const selectedPurpose = ref('all')
const selectedRelevance = ref('all')
const selectedArticleSlug = ref('')
const selectedArticleTitle = ref('')
const currentPage = ref(1)
const perPage = ref(15)
const expandedSuggestionIds = ref<Record<number, boolean>>({})
const detailModalResponse = ref<ArticleSurveyResponseItem | null>(null)
const copiedSuggestion = ref(false)

const fetchStats = async () => {
  isLoading.value = true
  try {
    const data = await articleSurveyService.getSurveyStats({
      search: search.value.trim() || undefined,
      option: selectedOption.value !== 'all' ? selectedOption.value : undefined,
      reading_purpose: selectedPurpose.value !== 'all' ? selectedPurpose.value : undefined,
      article_relevance: selectedRelevance.value !== 'all' ? selectedRelevance.value : undefined,
      article_slug: selectedArticleSlug.value || undefined,
      page: currentPage.value,
      per_page: perPage.value
    })
    stats.value = data
    if (
      selectedOption.value === 'all' &&
      selectedPurpose.value === 'all' &&
      selectedRelevance.value === 'all' &&
      !selectedArticleSlug.value &&
      !search.value.trim()
    ) {
      emit('loaded', data.total_responses)
    }
  } catch (err) {
    console.error('Failed to load article survey stats:', err)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  fetchStats()
})

watch([selectedOption, selectedPurpose, selectedRelevance, currentPage], () => {
  fetchStats()
})

const applySearch = () => {
  currentPage.value = 1
  fetchStats()
}

const filterByArticle = (slug: string, title: string) => {
  if (selectedArticleSlug.value === slug) {
    selectedArticleSlug.value = ''
    selectedArticleTitle.value = ''
  } else {
    selectedArticleSlug.value = slug
    selectedArticleTitle.value = title
  }
  currentPage.value = 1
  fetchStats()
}

const toggleOptionFilter = (option: string) => {
  selectedOption.value = selectedOption.value === option ? 'all' : option
  currentPage.value = 1
}

const togglePurposeFilter = (purpose: string) => {
  selectedPurpose.value = selectedPurpose.value === purpose ? 'all' : purpose
  currentPage.value = 1
}

const toggleRelevanceFilter = (rel: string) => {
  selectedRelevance.value = selectedRelevance.value === rel ? 'all' : rel
  currentPage.value = 1
}

const clearFilters = () => {
  search.value = ''
  selectedOption.value = 'all'
  selectedPurpose.value = 'all'
  selectedRelevance.value = 'all'
  selectedArticleSlug.value = ''
  selectedArticleTitle.value = ''
  currentPage.value = 1
  fetchStats()
}

const getArticleUrl = (slug: string) => {
  const base =
    typeof window !== 'undefined'
      ? window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
        ? 'http://localhost:3000'
        : window.location.origin
      : 'https://kencanaindonesia.co.id'
  return `${base}/berita/${slug}`
}

const formatDateTime = (iso?: string) => {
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

const isLongSuggestion = (text?: string | null): boolean => {
  if (!text) return false
  return text.length > 90 || text.includes('\n')
}

const toggleSuggestion = (id: number) => {
  expandedSuggestionIds.value[id] = !expandedSuggestionIds.value[id]
}

const openDetailModal = (row: ArticleSurveyResponseItem) => {
  detailModalResponse.value = row
  copiedSuggestion.value = false
}

const closeDetailModal = () => {
  detailModalResponse.value = null
  copiedSuggestion.value = false
}

const copySuggestionText = async (text?: string | null) => {
  if (!text || typeof navigator === 'undefined' || !navigator.clipboard) return
  try {
    await navigator.clipboard.writeText(text)
    copiedSuggestion.value = true
    setTimeout(() => {
      copiedSuggestion.value = false
    }, 2000)
  } catch (err) {
    console.error('Failed to copy feedback text:', err)
  }
}

const fetchAllFilteredResponses = async (): Promise<ArticleSurveyResponseItem[]> => {
  if (!stats.value) return []
  if (
    stats.value.pagination &&
    stats.value.pagination.last_page <= 1 &&
    stats.value.responses.length >= stats.value.pagination.total
  ) {
    return stats.value.responses
  }

  const baseParams = {
    search: search.value.trim() || undefined,
    option: selectedOption.value !== 'all' ? selectedOption.value : undefined,
    reading_purpose: selectedPurpose.value !== 'all' ? selectedPurpose.value : undefined,
    article_relevance: selectedRelevance.value !== 'all' ? selectedRelevance.value : undefined,
    article_slug: selectedArticleSlug.value || undefined,
    per_page: 100
  }

  const allItems: ArticleSurveyResponseItem[] = []
  let page = 1
  let lastPage = 1

  do {
    const pageData = await articleSurveyService.getSurveyStats({
      ...baseParams,
      page
    })
    allItems.push(...pageData.responses)
    lastPage = pageData.pagination?.last_page || 1
    page += 1
  } while (page <= lastPage)

  return allItems
}

const exportExcel = async () => {
  if (!stats.value || isExporting.value) return
  isExporting.value = true
  try {
    const allResponses = await fetchAllFilteredResponses()
    if (!allResponses.length) return

    await exportArticleSurveyToExcel({
      stats: stats.value,
      responses: allResponses,
      activeFilters: {
        search: search.value,
        articleTitle: selectedArticleTitle.value,
        articleSlug: selectedArticleSlug.value,
        purpose: selectedPurpose.value,
        relevance: selectedRelevance.value,
        option: selectedOption.value
      }
    })
  } catch (err) {
    console.error('Failed to export article survey Excel:', err)
  } finally {
    isExporting.value = false
  }
}
</script>

<template>
  <div class="space-y-4">
    <!-- Top Summary Header -->
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-xs">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="flex items-start gap-3">
          <div class="w-10 h-10 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-800/60 text-[#E3000F] flex items-center justify-center shrink-0">
            <ClipboardList class="w-5 h-5" />
          </div>
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <span class="text-[11px] font-semibold uppercase tracking-wider text-[#E3000F]">Kuisioner Pembaca Artikel</span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                4 Pertanyaan Survei
              </span>
            </div>
            <h2 class="text-sm sm:text-base font-semibold text-slate-900 dark:text-white mt-0.5">
              Bersama Menghadirkan Informasi Berkualitas
            </h2>
          </div>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <div class="px-3.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
            <span class="block text-[10px] text-slate-500 dark:text-slate-400 font-medium">Total Responden</span>
            <span class="text-lg font-semibold text-slate-900 dark:text-white">{{ stats?.total_responses ?? 0 }}</span>
          </div>

          <button
            type="button"
            @click="fetchStats"
            class="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            title="Muat ulang data"
          >
            <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': isLoading }" />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            @click="exportExcel"
            :disabled="!stats?.responses?.length || isExporting"
            class="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            title="Export hasil kuisioner ke Excel (.xlsx)"
          >
            <Download class="w-3.5 h-3.5" :class="{ 'animate-bounce': isExporting }" />
            <span>{{ isExporting ? 'Menyiapkan Excel...' : 'Export Excel (.xlsx)' }}</span>
          </button>
        </div>
      </div>

      <!-- Active filters bar -->
      <div
        v-if="selectedArticleSlug || selectedPurpose !== 'all' || selectedRelevance !== 'all' || selectedOption !== 'all'"
        class="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs"
      >
        <div class="flex flex-wrap items-center gap-2 text-slate-600 dark:text-slate-300">
          <span>Filter aktif:</span>
          <span v-if="selectedArticleSlug" class="font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 px-2.5 py-0.5 rounded-full border border-blue-200 dark:border-blue-800/60">
            Artikel: {{ selectedArticleTitle || selectedArticleSlug }}
          </span>
          <span v-if="selectedPurpose !== 'all'" class="font-semibold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200 dark:bg-amber-950/40 dark:border-amber-900/60 dark:text-amber-300">
            Q1: {{ selectedPurpose }}
          </span>
          <span v-if="selectedRelevance !== 'all'" class="font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-900/60 dark:text-emerald-300">
            Q2: {{ selectedRelevance }}
          </span>
          <span v-if="selectedOption !== 'all'" class="font-semibold text-[#E3000F] bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200 dark:bg-red-950/40 dark:border-red-900/60">
            Q3: {{ selectedOption }}
          </span>
        </div>
        <button
          type="button"
          @click="clearFilters"
          class="text-rose-600 hover:underline font-medium flex items-center gap-1 cursor-pointer"
        >
          <X class="w-3.5 h-3.5" />
          <span>Reset Semua Filter</span>
        </button>
      </div>
    </div>

    <!-- Breakdown Cards: Q1, Q2, Q3 + Top Articles -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <!-- Q1: Tujuan Membaca -->
      <div class="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-xs">
        <h3 class="text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-3">
          <Target class="w-4 h-4 text-[#E3000F] shrink-0" />
          <span>1. {{ stats?.questions?.q1 || 'Apa tujuan utama Anda membaca artikel KENCANA?' }}</span>
        </h3>
        <div class="space-y-2">
          <button
            v-for="item in stats?.purpose_breakdown || []"
            :key="item.option"
            type="button"
            @click="togglePurposeFilter(item.option)"
            class="w-full text-left p-2 rounded-lg border transition-all cursor-pointer"
            :class="selectedPurpose === item.option
              ? 'bg-rose-50/70 dark:bg-rose-950/30 border-[#E3000F]/50'
              : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-700/70 hover:border-slate-300'"
          >
            <div class="flex items-center justify-between gap-2 text-xs mb-1">
              <span class="font-medium text-slate-800 dark:text-slate-100">{{ item.option }}</span>
              <span class="font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-200 shrink-0">
                {{ item.count }} <span class="text-slate-400 font-normal">({{ item.percentage }}%)</span>
              </span>
            </div>
            <div class="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div
                class="h-full rounded-full bg-[#E3000F] transition-all duration-500"
                :style="{ width: `${Math.max(item.percentage, item.count > 0 ? 3 : 0)}%` }"
              ></div>
            </div>
          </button>
        </div>
      </div>

      <!-- Q2: Relevansi Artikel -->
      <div class="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-xs">
        <h3 class="text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2 mb-3">
          <CheckCircle2 class="w-4 h-4 text-emerald-600 shrink-0" />
          <span>2. {{ stats?.questions?.q2 || 'Seberapa relevan informasi dalam artikel ini dengan kebutuhan Anda?' }}</span>
        </h3>
        <div class="space-y-2.5">
          <button
            v-for="item in stats?.relevance_breakdown || []"
            :key="item.option"
            type="button"
            @click="toggleRelevanceFilter(item.option)"
            class="w-full text-left p-2.5 rounded-lg border transition-all cursor-pointer"
            :class="selectedRelevance === item.option
              ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-500/50'
              : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-700/70 hover:border-slate-300'"
          >
            <div class="flex items-center justify-between gap-2 text-xs mb-1">
              <span class="font-medium text-slate-800 dark:text-slate-100">{{ item.option }}</span>
              <span class="font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-200 shrink-0">
                {{ item.count }} <span class="text-slate-400 font-normal">({{ item.percentage }}%)</span>
              </span>
            </div>
            <div class="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div
                class="h-full rounded-full bg-emerald-600 transition-all duration-500"
                :style="{ width: `${Math.max(item.percentage, item.count > 0 ? 3 : 0)}%` }"
              ></div>
            </div>
          </button>
        </div>
      </div>

      <!-- Q3: Topik yang ingin ditemukan lebih banyak -->
      <div class="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-xs">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-xs font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <BarChart3 class="w-4 h-4 text-[#E3000F] shrink-0" />
            <span>3. {{ stats?.question || 'Informasi apa yang ingin Anda temukan lebih banyak di website KENCANA?' }}</span>
          </h3>
        </div>

        <div class="space-y-2.5">
          <button
            v-for="item in stats?.breakdown || []"
            :key="item.option"
            type="button"
            @click="toggleOptionFilter(item.option)"
            class="w-full text-left p-2.5 rounded-lg border transition-all cursor-pointer"
            :class="selectedOption === item.option
              ? 'bg-rose-50/70 dark:bg-rose-950/30 border-[#E3000F]/50'
              : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-700/70 hover:border-slate-300 dark:hover:border-slate-600'"
          >
            <div class="flex items-center justify-between gap-2 text-xs mb-1.5">
              <span class="font-semibold text-slate-800 dark:text-slate-100">{{ item.option }}</span>
              <span class="font-mono text-[11px] font-semibold text-slate-700 dark:text-slate-200 shrink-0">
                {{ item.count }} <span class="text-slate-400 font-normal">({{ item.percentage }}%)</span>
              </span>
            </div>
            <div class="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div
                class="h-full rounded-full bg-[#E3000F] transition-all duration-500"
                :style="{ width: `${Math.max(item.percentage, item.count > 0 ? 3 : 0)}%` }"
              ></div>
            </div>
          </button>
        </div>
      </div>

      <!-- Top Articles by Responses -->
      <div class="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 shadow-xs">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
            <FileText class="w-4 h-4 text-blue-600" />
            <span>Artikel dengan Respon Terbanyak</span>
          </h3>
        </div>

        <div v-if="stats?.top_articles?.length" class="divide-y divide-slate-100 dark:divide-slate-800">
          <button
            v-for="art in stats.top_articles"
            :key="art.article_slug"
            type="button"
            @click="filterByArticle(art.article_slug, art.article_title)"
            class="w-full text-left py-2.5 px-2 rounded-lg transition-colors flex items-start justify-between gap-3 cursor-pointer"
            :class="selectedArticleSlug === art.article_slug
              ? 'bg-blue-50 dark:bg-blue-950/40'
              : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'"
          >
            <div class="min-w-0 flex-1">
              <p class="text-xs font-semibold text-slate-800 dark:text-slate-100 line-clamp-1" :title="art.article_title">
                {{ art.article_title }}
              </p>
              <p v-if="art.top_option" class="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                Terbanyak: {{ art.top_option }}
              </p>
            </div>
            <span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-[#E3000F] border border-rose-200/80 dark:border-rose-800/60 shrink-0">
              {{ art.total_responses }}
            </span>
          </button>
        </div>
        <div v-else class="py-10 text-center text-xs text-slate-400">
          Belum ada data kuisioner yang masuk dari artikel.
        </div>
      </div>
    </div>

    <!-- Incoming Responses Table -->
    <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xs overflow-hidden">
      <div class="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h3 class="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
          Riwayat Jawaban Masuk (4 Pertanyaan)
        </h3>

        <div class="flex flex-wrap items-center gap-2">
          <div class="relative">
            <input
              v-model="search"
              @keydown.enter="applySearch"
              type="search"
              placeholder="Cari artikel, jawaban, atau saran..."
              class="w-64 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg text-xs py-1.5 pl-8 pr-3 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-[#2271b1]"
            />
            <Search class="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
          </div>

          <select
            v-model="selectedOption"
            class="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs py-1.5 px-2.5 text-slate-700 dark:text-slate-200"
          >
            <option value="all">Semua Topik (Q3)</option>
            <option v-for="opt in stats?.options || []" :key="opt" :value="opt">
              {{ opt }}
            </option>
          </select>

          <button
            type="button"
            @click="applySearch"
            class="px-3 py-1.5 bg-[#2271b1] hover:bg-[#135e96] text-white rounded-lg text-xs font-medium cursor-pointer"
          >
            Cari
          </button>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs">
          <thead class="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
            <tr>
              <th class="px-4 py-2.5 font-semibold min-w-[200px]">Artikel</th>
              <th class="px-4 py-2.5 font-semibold min-w-[180px]">1. Tujuan Membaca</th>
              <th class="px-4 py-2.5 font-semibold whitespace-nowrap">2. Relevansi</th>
              <th class="px-4 py-2.5 font-semibold min-w-[190px]">3. Topik Diinginkan</th>
              <th class="px-4 py-2.5 font-semibold min-w-[220px]">4. Saran / Topik Berikutnya</th>
              <th class="px-4 py-2.5 font-semibold whitespace-nowrap">Waktu</th>
              <th class="px-4 py-2.5 font-semibold text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800/80">
            <tr
              v-for="row in stats?.responses || []"
              :key="row.id"
              class="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors align-top"
            >
              <td class="px-4 py-3 font-medium text-slate-800 dark:text-slate-100 max-w-xs">
                <button
                  type="button"
                  @click="filterByArticle(row.article_slug, row.article_title)"
                  class="text-left hover:text-[#2271b1] hover:underline line-clamp-2 cursor-pointer"
                  :title="row.article_title"
                >
                  {{ row.article_title }}
                </button>
                <span class="block text-[11px] text-slate-400 truncate">{{ row.article_slug }}</span>
              </td>
              <td class="px-4 py-3 text-slate-700 dark:text-slate-200">
                {{ row.reading_purpose || '—' }}
              </td>
              <td class="px-4 py-3 whitespace-nowrap">
                <span
                  v-if="row.article_relevance"
                  class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60"
                >
                  {{ row.article_relevance }}
                </span>
                <span v-else class="text-slate-400">—</span>
              </td>
              <td class="px-4 py-3">
                <span class="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-[#E3000F] border border-rose-200/80 dark:border-rose-800/60">
                  {{ row.selected_option }}
                </span>
              </td>
              <td class="px-4 py-3 text-slate-600 dark:text-slate-300 min-w-[240px] max-w-sm">
                <template v-if="row.suggestion">
                  <p
                    class="leading-relaxed whitespace-pre-wrap break-words"
                    :class="expandedSuggestionIds[row.id] ? '' : 'line-clamp-3'"
                  >
                    {{ row.suggestion }}
                  </p>
                  <div v-if="isLongSuggestion(row.suggestion)" class="mt-1.5 flex items-center gap-3">
                    <button
                      type="button"
                      @click="toggleSuggestion(row.id)"
                      class="text-[#2271b1] dark:text-sky-400 hover:underline font-medium text-[11px] inline-flex items-center gap-0.5 cursor-pointer"
                    >
                      <span>{{ expandedSuggestionIds[row.id] ? 'Tutup' : 'Baca selengkapnya' }}</span>
                      <ChevronUp v-if="expandedSuggestionIds[row.id]" class="w-3 h-3" />
                      <ChevronDown v-else class="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      @click="openDetailModal(row)"
                      class="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:underline font-medium text-[11px] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Eye class="w-3 h-3" />
                      <span>Lihat di Modal</span>
                    </button>
                  </div>
                </template>
                <span v-else class="text-slate-400 italic">—</span>
              </td>
              <td class="px-4 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                {{ formatDateTime(row.submitted_at) }}
              </td>
              <td class="px-4 py-3 text-right whitespace-nowrap">
                <div class="inline-flex items-center gap-2.5">
                  <button
                    type="button"
                    @click="openDetailModal(row)"
                    class="text-slate-600 dark:text-slate-300 hover:text-[#E3000F] dark:hover:text-rose-400 font-medium inline-flex items-center gap-1 cursor-pointer"
                    title="Lihat detail jawaban lengkap"
                  >
                    <Eye class="w-3.5 h-3.5" />
                    <span>Detail</span>
                  </button>
                  <router-link
                    v-if="row.article_id"
                    :to="`/posts/edit/${row.article_id}`"
                    class="text-[#2271b1] hover:underline font-medium"
                  >
                    Edit
                  </router-link>
                  <a
                    :href="getArticleUrl(row.article_slug)"
                    target="_blank"
                    rel="noopener"
                    class="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 inline-flex items-center gap-0.5 dark:text-slate-400"
                  >
                    <span>Lihat</span>
                    <ExternalLink class="w-3 h-3" />
                  </a>
                </div>
              </td>
            </tr>
            <tr v-if="!isLoading && (!stats?.responses || stats.responses.length === 0)">
              <td colspan="7" class="px-4 py-10 text-center text-slate-400">
                Belum ada jawaban kuisioner yang sesuai dengan filter.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div
        v-if="stats?.pagination && stats.pagination.last_page > 1"
        class="px-4 py-3 bg-slate-50/80 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300"
      >
        <span>Total <strong>{{ stats.pagination.total }}</strong> jawaban</span>
        <div class="flex items-center gap-1.5">
          <button
            type="button"
            @click="currentPage--"
            :disabled="currentPage <= 1"
            class="p-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft class="w-3.5 h-3.5" />
          </button>
          <span class="px-2 font-medium">{{ currentPage }} / {{ stats.pagination.last_page }}</span>
          <button
            type="button"
            @click="currentPage++"
            :disabled="currentPage >= stats.pagination.last_page"
            class="p-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>

    <!-- Detail Jawaban Lengkap Modal -->
    <div
      v-if="detailModalResponse"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
      @click.self="closeDetailModal"
    >
      <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
        <!-- Modal Header -->
        <div class="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3">
          <div class="flex items-start gap-3 min-w-0">
            <div class="w-9 h-9 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-800/60 text-[#E3000F] flex items-center justify-center shrink-0">
              <ClipboardList class="w-5 h-5" />
            </div>
            <div class="min-w-0">
              <span class="text-[11px] font-semibold uppercase tracking-wider text-[#E3000F]">
                Detail Jawaban Kuisioner #{{ detailModalResponse.id }}
              </span>
              <h3 class="text-sm font-semibold text-slate-900 dark:text-white mt-0.5 break-words">
                {{ detailModalResponse.article_title }}
              </h3>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Dikirim pada {{ formatDateTime(detailModalResponse.submitted_at) }}
              </p>
            </div>
          </div>
          <button
            type="button"
            @click="closeDetailModal"
            class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Modal Body -->
        <div class="p-5 overflow-y-auto space-y-4 text-xs">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div class="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
              <span class="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                1. Tujuan Membaca
              </span>
              <p class="text-slate-800 dark:text-slate-100 font-medium leading-relaxed">
                {{ detailModalResponse.reading_purpose || '—' }}
              </p>
            </div>

            <div class="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
              <span class="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                2. Relevansi Artikel
              </span>
              <span
                v-if="detailModalResponse.article_relevance"
                class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60"
              >
                {{ detailModalResponse.article_relevance }}
              </span>
              <span v-else class="text-slate-400">—</span>
            </div>
          </div>

          <div class="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
            <span class="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
              3. {{ stats?.question || 'Informasi yang Diinginkan' }}
            </span>
            <span class="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-[#E3000F] border border-rose-200/80 dark:border-rose-800/60">
              {{ detailModalResponse.selected_option }}
            </span>
          </div>

          <div class="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
            <div class="flex items-center justify-between gap-2 mb-2">
              <span class="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                4. {{ stats?.questions?.q4 || 'Saran / Topik Artikel Berikutnya' }}
              </span>
              <button
                v-if="detailModalResponse.suggestion"
                type="button"
                @click="copySuggestionText(detailModalResponse.suggestion)"
                class="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                <Check v-if="copiedSuggestion" class="w-3 h-3 text-emerald-600" />
                <Copy v-else class="w-3 h-3" />
                <span>{{ copiedSuggestion ? 'Tersalin' : 'Salin Teks' }}</span>
              </button>
            </div>
            <p
              v-if="detailModalResponse.suggestion"
              class="text-sm text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-wrap break-words bg-white dark:bg-slate-900 p-3 rounded-md border border-slate-200/80 dark:border-slate-700"
            >
              {{ detailModalResponse.suggestion }}
            </p>
            <p v-else class="text-slate-400 italic">Tidak ada saran / masukan tertulis.</p>
          </div>
        </div>

        <!-- Modal Footer -->
        <div class="px-5 py-3 bg-slate-50 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
          <span class="text-[11px] text-slate-400 truncate">Slug: {{ detailModalResponse.article_slug }}</span>
          <div class="flex items-center gap-2 shrink-0">
            <router-link
              v-if="detailModalResponse.article_id"
              :to="`/posts/edit/${detailModalResponse.article_id}`"
              class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#2271b1] hover:bg-slate-50 font-medium"
            >
              Edit Artikel
            </router-link>
            <a
              :href="getArticleUrl(detailModalResponse.article_slug)"
              target="_blank"
              rel="noopener"
              class="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 inline-flex items-center gap-1 font-medium"
            >
              <span>Buka Artikel</span>
              <ExternalLink class="w-3 h-3" />
            </a>
            <button
              type="button"
              @click="closeDetailModal"
              class="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-slate-700 text-white hover:bg-slate-800 font-medium cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
