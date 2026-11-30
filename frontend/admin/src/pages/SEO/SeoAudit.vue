<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  BarChart2, LayoutDashboard, List, FlaskConical,
  Settings2, ExternalLink, RotateCw
} from 'lucide-vue-next'
import { useSeoAudit } from './composables/useSeoAudit'
import SeoAnalyzerPanel from './components/SeoAnalyzerPanel.vue'
import SeoOverviewCards from './components/SeoOverviewCards.vue'
import SeoArticleTable from './components/SeoArticleTable.vue'
import SeoQuickEditModal from './components/SeoQuickEditModal.vue'
import SeoGlobalSettings from './components/SeoGlobalSettings.vue'

const activeTab = ref<'overview' | 'articles' | 'tester' | 'settings'>('overview')

const {
  postStore,
  // Tester
  testTitle, testSlug, testFocusKeyphrase, testSeoTitle,
  testMetaDescription, testContent, testCanonicalUrl, testRobotsMeta,
  featuredImage, seoScore, readabilityScore, runAudit,
  // Articles
  articles, isLoadingArticles, fetchArticles,
  filteredArticles, pagedArticles, totalPages,
  currentPage,
  // Filters
  searchQuery, filterStatus, filterScore,
  filterNoKeyword, filterNoImage, filterNoindex,
  sortBy, sortDir, setSort, resetFilters,
  // Stats
  seoStats, isLoadingStats, fetchStats,
  // Quick Edit
  quickEditOpen, quickEditArticle, isSavingQuickEdit,
  openQuickEdit, closeQuickEdit, saveQuickEdit,
  // Settings
  settingsByGroup, isLoadingSettings, isSavingSettings, settingsDirty,
  fetchSeoSettings, updateSettingValue, saveSeoSettings,
} = useSeoAudit()

const tabs = [
  { key: 'overview',  label: 'Overview',    icon: LayoutDashboard },
  { key: 'articles',  label: 'Artikel SEO', icon: List },
  { key: 'tester',    label: 'SEO Tester',  icon: FlaskConical },
  { key: 'settings',  label: 'Pengaturan',  icon: Settings2 },
]

// Load data based on active tab
async function switchTab(tab: typeof activeTab.value) {
  activeTab.value = tab
  if (tab === 'overview' && !seoStats.value) {
    await fetchStats()
  }
  if (tab === 'articles' && articles.value.length === 0) {
    await fetchArticles()
  }
  if (tab === 'settings' && Object.keys(settingsByGroup.value).length === 0) {
    await fetchSeoSettings()
  }
}

function handleFilterStatus(v: string) {
  filterStatus.value = v as any
}

function handleFilterScore(v: string) {
  filterScore.value = v as any
}

function handleSort(field: string) {
  setSort(field as any)
}

onMounted(async () => {
  // Load Overview data and Articles data on mount
  await Promise.all([
    fetchStats(),
    fetchArticles()
  ])
})
</script>

<template>
  <div class="space-y-0">
    <!-- Page Header -->
    <div class="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-5">
      <div class="flex items-center gap-3">
        <div class="p-2 bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/60 rounded-md">
          <BarChart2 class="w-5 h-5 text-slate-600 dark:text-slate-300" />
        </div>
        <div>
          <h1 class="text-xl font-semibold text-slate-900 dark:text-white">Kencana SEO</h1>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Dashboard SEO terpadu — analisis, optimasi & pengaturan semua artikel</p>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-[11px] px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 font-medium flex items-center gap-1.5">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block"></span>
          Kencana SEO Engine Active
        </span>
        <a
          href="http://127.0.0.1:8000/docs"
          target="_blank"
          class="text-xs px-3 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-1.5 cursor-pointer"
        >
          <ExternalLink class="w-3.5 h-3.5" />
          FastAPI Docs
        </a>
      </div>
    </div>

    <!-- Tab Navigation -->
    <div class="flex items-center border-b border-slate-200 dark:border-slate-800 mb-5 text-sm gap-1">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        type="button"
        @click="switchTab(tab.key as any)"
        class="flex items-center gap-2 px-4 py-3 border-b-2 font-medium transition-all cursor-pointer whitespace-nowrap"
        :class="activeTab === tab.key
          ? 'border-[#C8102E] text-[#C8102E]'
          : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-slate-700'"
      >
        <component :is="tab.icon" class="w-4 h-4" />
        {{ tab.label }}
        <!-- Badge for article count -->
        <span
          v-if="tab.key === 'articles' && articles.length > 0"
          class="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium"
        >{{ articles.length }}</span>
      </button>
    </div>

    <!-- ==================== TAB 1: OVERVIEW ==================== -->
    <div v-show="activeTab === 'overview'">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-sm font-semibold text-slate-800 dark:text-slate-100">Ringkasan Performa SEO Website</h2>
        <button
          type="button"
          @click="fetchStats"
          :disabled="isLoadingStats"
          class="text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCw class="w-3.5 h-3.5" :class="{ 'animate-spin': isLoadingStats }" />
          Refresh
        </button>
      </div>
      <SeoOverviewCards :stats="seoStats" :is-loading="isLoadingStats" />
    </div>

    <!-- ==================== TAB 2: ARTICLE MANAGER ==================== -->
    <div v-show="activeTab === 'articles'">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-sm font-semibold text-[#1e293b] dark:text-slate-100">Manajemen SEO Artikel</h2>
        <span class="text-[11px] text-[#64748b] dark:text-slate-400">Klik "Edit SEO" untuk mengubah pengaturan SEO per artikel</span>
      </div>

      <SeoArticleTable
        :articles="filteredArticles"
        :paged-articles="pagedArticles"
        :total-pages="totalPages"
        :current-page="currentPage"
        :is-loading="isLoadingArticles"
        :search-query="searchQuery"
        :filter-status="filterStatus"
        :filter-score="filterScore"
        :filter-no-keyword="filterNoKeyword"
        :filter-no-image="filterNoImage"
        :filter-noindex="filterNoindex"
        :sort-by="sortBy"
        :sort-dir="sortDir"
        @update:searchQuery="searchQuery = $event"
        @update:filterStatus="handleFilterStatus"
        @update:filterScore="handleFilterScore"
        @update:filterNoKeyword="filterNoKeyword = $event"
        @update:filterNoImage="filterNoImage = $event"
        @update:filterNoindex="filterNoindex = $event"
        @update:currentPage="currentPage = $event"
        @setSort="handleSort"
        @resetFilters="resetFilters"
        @openQuickEdit="openQuickEdit($event)"
        @refresh="() => fetchArticles(true)"
      />
    </div>

    <!-- ==================== TAB 3: SEO TESTER ==================== -->
    <div v-show="activeTab === 'tester'">
      <div class="bg-white dark:bg-slate-900 border border-wp-border dark:border-slate-800 rounded-lg shadow-xs p-5 space-y-4 mb-5">
        <div>
          <h2 class="text-sm font-semibold text-gray-800 dark:text-slate-100">Kencana SEO Interactive Tester</h2>
          <p class="text-xs text-gray-500 dark:text-slate-400 mt-0.5">
            Uji coba analisis SEO dan Readability secara langsung menggunakan endpoint <code class="bg-gray-100 px-1 rounded dark:bg-slate-800">POST /analyze</code>.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div class="space-y-1">
            <label class="font-semibold text-gray-700 dark:text-slate-300">Page Title</label>
            <input type="text" v-model="testTitle" class="wp-input text-xs text-slate-800 dark:text-slate-100" />
          </div>
          <div class="space-y-1">
            <label class="font-semibold text-gray-700 dark:text-slate-300">Focus Keyphrase</label>
            <input type="text" v-model="testFocusKeyphrase" class="wp-input text-xs text-slate-800 dark:text-slate-100" />
          </div>
          <div class="space-y-1">
            <label class="font-semibold text-gray-700 dark:text-slate-300">SEO Title</label>
            <input type="text" v-model="testSeoTitle" class="wp-input text-xs text-slate-800 dark:text-slate-100" />
          </div>
          <div class="space-y-1">
            <label class="font-semibold text-gray-700 dark:text-slate-300">URL Slug</label>
            <input type="text" v-model="testSlug" class="wp-input text-xs font-mono text-slate-800 dark:text-slate-100" />
          </div>
          <div class="md:col-span-2 space-y-1">
            <label class="font-semibold text-gray-700 dark:text-slate-300">Meta Description</label>
            <textarea v-model="testMetaDescription" rows="2" class="wp-input text-xs text-slate-800 dark:text-slate-100" />
          </div>
          <div class="md:col-span-2 space-y-1">
            <label class="font-semibold text-gray-700 dark:text-slate-300">Article Content</label>
            <textarea v-model="testContent" rows="5" class="wp-input text-xs text-slate-800 dark:text-slate-100" />
          </div>
        </div>

        <div class="flex justify-end">
          <button
            @click="runAudit"
            :disabled="postStore.isAnalyzing"
            class="wp-btn-primary py-1.5 px-5 text-xs font-semibold flex items-center space-x-1.5 cursor-pointer"
          >
            <RotateCw class="w-3.5 h-3.5" :class="{ 'animate-spin': postStore.isAnalyzing }" />
            <span>{{ postStore.isAnalyzing ? 'Running SEO Analysis...' : 'Run Analysis Now' }}</span>
          </button>
        </div>
      </div>

      <SeoAnalyzerPanel
        :title="testSeoTitle || testTitle"
        :slug="testSlug"
        :meta-description="testMetaDescription"
        :focus-keyphrase="testFocusKeyphrase"
        :content="testContent"
        :canonical-url="testCanonicalUrl"
        :robots-meta="testRobotsMeta"
        :featured-image="featuredImage"
        :seo-score="seoScore"
        :readability-score="readabilityScore"
        :analysis-response="postStore.lastAnalysisResponse"
        :is-analyzing="postStore.isAnalyzing"
        @update:focus-keyphrase="testFocusKeyphrase = $event"
        @update:seo-title="testSeoTitle = $event"
        @update:meta-description="testMetaDescription = $event"
        @run-analysis="runAudit"
      />
    </div>

    <!-- ==================== TAB 4: SETTINGS ==================== -->
    <div v-show="activeTab === 'settings'">
      <SeoGlobalSettings
        :settings-by-group="settingsByGroup"
        :is-loading="isLoadingSettings"
        :is-saving="isSavingSettings"
        :is-dirty="settingsDirty"
        @update="updateSettingValue"
        @save="saveSeoSettings"
        @refresh="fetchSeoSettings"
      />
    </div>

    <!-- Quick Edit Modal (slide-over) -->
    <SeoQuickEditModal
      :open="quickEditOpen"
      :article="quickEditArticle"
      :is-saving="isSavingQuickEdit"
      @close="closeQuickEdit"
      @save="saveQuickEdit"
      @update:article="quickEditArticle = $event"
    />
  </div>
</template>
