<script setup lang="ts">
import { ref } from 'vue'
import { Search, RotateCcw, RefreshCw } from 'lucide-vue-next'
import { usePostStore } from '../../../stores/postStore'

const postStore = usePostStore()

const selectedBulkAction = ref('')
const isRefreshing = ref(false)

const refreshData = async () => {
  isRefreshing.value = true
  try {
    await postStore.fetchPosts(true)
  } finally {
    isRefreshing.value = false
  }
}

const applyBulk = () => {
  if (selectedBulkAction.value) {
    postStore.applyBulkAction(selectedBulkAction.value)
    selectedBulkAction.value = ''
  }
}

const resetFilters = () => {
  postStore.filters.search = ''
  postStore.filters.category = ''
  postStore.filters.seoScoreFilter = 'all'
  postStore.filters.readabilityFilter = 'all'
  postStore.filters.indexStatusFilter = 'all'
  postStore.filters.statusFilter = 'all'
  postStore.filters.sortBy = 'date'
  postStore.filters.sortOrder = 'desc'
  postStore.filters.page = 1
}
</script>

<template>
  <div class="space-y-3 mb-3 select-none">
    <!-- Top Row: Status Tabs & Search Box -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-200 dark:border-slate-800 shadow-2xs">
      <!-- Status Tabs: Semua | Terbit | Draf | Menunggu Review -->
      <div class="flex items-center space-x-2 text-xs text-slate-600 dark:text-slate-300 overflow-x-auto pb-1 sm:pb-0">
        <button 
          @click="postStore.filters.statusFilter = 'all'"
          class="px-2.5 py-1 rounded-md transition-all cursor-pointer whitespace-nowrap"
          :class="postStore.filters.statusFilter === 'all' 
            ? 'bg-slate-900 dark:bg-slate-700 text-white font-semibold shadow-2xs' 
            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'"
        >
          Semua <span :class="postStore.filters.statusFilter === 'all' ? 'text-slate-300' : 'text-slate-400 dark:text-slate-500'">({{ postStore.postCountsByStatus.all }})</span>
        </button>

        <button 
          @click="postStore.filters.statusFilter = 'Published'"
          class="px-2.5 py-1 rounded-md transition-all cursor-pointer whitespace-nowrap"
          :class="postStore.filters.statusFilter === 'Published' 
            ? 'bg-emerald-700 dark:bg-emerald-600 text-white font-semibold shadow-2xs' 
            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'"
        >
          Terbit <span :class="postStore.filters.statusFilter === 'Published' ? 'text-emerald-200' : 'text-slate-400 dark:text-slate-500'">({{ postStore.postCountsByStatus.published }})</span>
        </button>

        <button 
          @click="postStore.filters.statusFilter = 'Draft'"
          class="px-2.5 py-1 rounded-md transition-all cursor-pointer whitespace-nowrap"
          :class="postStore.filters.statusFilter === 'Draft' 
            ? 'bg-amber-600 dark:bg-amber-600 text-white font-semibold shadow-2xs' 
            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'"
        >
          Draf <span :class="postStore.filters.statusFilter === 'Draft' ? 'text-amber-200' : 'text-slate-400 dark:text-slate-500'">({{ postStore.postCountsByStatus.draft }})</span>
        </button>

        <button 
          @click="postStore.filters.statusFilter = 'Pending Review'"
          class="px-2.5 py-1 rounded-md transition-all cursor-pointer whitespace-nowrap"
          :class="postStore.filters.statusFilter === 'Pending Review' 
            ? 'bg-blue-600 dark:bg-blue-600 text-white font-semibold shadow-2xs' 
            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'"
        >
          Menunggu Review <span :class="postStore.filters.statusFilter === 'Pending Review' ? 'text-blue-200' : 'text-slate-400 dark:text-slate-500'">({{ postStore.postCountsByStatus.pending }})</span>
        </button>

        <button 
          @click="postStore.filters.statusFilter = 'Scheduled'"
          class="px-2.5 py-1 rounded-md transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5"
          :class="postStore.filters.statusFilter === 'Scheduled' 
            ? 'bg-purple-700 dark:bg-purple-600 text-white font-semibold shadow-2xs' 
            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'"
        >
          <span>Terjadwal</span>
          <span :class="postStore.filters.statusFilter === 'Scheduled' ? 'text-purple-200' : 'text-slate-400 dark:text-slate-500'">({{ postStore.postCountsByStatus.scheduled }})</span>
        </button>
      </div>

      <!-- Search Input -->
      <div class="flex items-center space-x-1.5 shrink-0">
        <div class="relative flex-1 sm:w-72">
          <input 
            type="search" 
            v-model="postStore.filters.search" 
            @keydown.enter="postStore.filters.page = 1"
            placeholder="Cari judul, penulis, kata kunci..."
            class="w-full bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg text-xs py-1.5 pl-8 pr-3 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:outline-none focus:ring-1 focus:ring-[#2271b1] transition-all"
          />
          <Search class="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-2.5 top-2.5" />
        </div>
        <button 
          @click="postStore.filters.page = 1"
          class="px-3 py-1.5 bg-[#2271b1] hover:bg-[#135e96] text-white rounded-lg text-xs font-medium transition-colors cursor-pointer shadow-xs"
        >
          Cari
        </button>
      </div>
    </div>

    <!-- Bottom Row: Bulk Action + Category, SEO Score, Readability, Index Filters -->
    <div class="flex flex-wrap items-center justify-between gap-2.5">
      <!-- Bulk Actions -->
      <div class="flex items-center space-x-1.5">
        <select 
          v-model="selectedBulkAction" 
          class="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs py-1.5 px-2.5 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#2271b1]"
        >
          <option value="">Tindakan Masal</option>
          <option value="publish">Tandai sebagai Terbit</option>
          <option value="schedule">Tandai sebagai Terjadwal</option>
          <option value="draft">Ubah ke Draf</option>
          <option value="delete">Pindahkan ke Sampah</option>
        </select>
        <button 
          @click="applyBulk"
          :disabled="!selectedBulkAction || postStore.selectedPostIds.length === 0"
          class="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          Terapkan
        </button>
      </div>

      <!-- Filters Group -->
      <div class="flex flex-wrap items-center gap-2">
        <!-- Category Filter -->
        <select 
          v-model="postStore.filters.category" 
          @change="postStore.filters.page = 1"
          class="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs py-1.5 px-2.5 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#2271b1]"
        >
          <option value="">Semua Kategori</option>
          <option v-for="cat in postStore.categories" :key="cat.id" :value="cat.name">
            {{ cat.name }}
          </option>
        </select>

        <!-- SEO Score Filter -->
        <select 
          v-model="postStore.filters.seoScoreFilter" 
          @change="postStore.filters.page = 1"
          class="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs py-1.5 px-2.5 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#2271b1]"
        >
          <option value="all">Semua Skor SEO</option>
          <option value="good">🟢 SEO: Baik (80-100)</option>
          <option value="improvement">🟡 SEO: Perlu Perbaikan (50-79)</option>
          <option value="poor">🔴 SEO: Rendah (0-49)</option>
        </select>

        <!-- Readability Filter -->
        <select 
          v-model="postStore.filters.readabilityFilter" 
          @change="postStore.filters.page = 1"
          class="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs py-1.5 px-2.5 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#2271b1]"
        >
          <option value="all">Semua Keterbacaan</option>
          <option value="good">🟢 Keterbacaan: Baik</option>
          <option value="improvement">🟡 Keterbacaan: Cukup</option>
          <option value="poor">🔴 Keterbacaan: Rendah</option>
        </select>

        <!-- Index Status Filter -->
        <select 
          v-model="postStore.filters.indexStatusFilter" 
          @change="postStore.filters.page = 1"
          class="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs py-1.5 px-2.5 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#2271b1]"
        >
          <option value="all">Status Indeks</option>
          <option value="Indexed">Indexed</option>
          <option value="Noindex">Noindex</option>
        </select>

        <!-- Reset Button -->
        <button 
          @click="resetFilters"
          class="p-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg border border-slate-200 dark:border-slate-700 transition-colors flex items-center gap-1 cursor-pointer"
          title="Reset semua filter"
        >
          <RotateCcw class="w-3.5 h-3.5" />
          <span class="text-xs">Reset</span>
        </button>

        <!-- Segarkan / Refresh Button -->
        <button 
          @click="refreshData"
          :disabled="isRefreshing"
          class="p-1.5 bg-blue-50 dark:bg-blue-950/40 hover:bg-blue-100 dark:hover:bg-blue-900/40 text-[#2271b1] dark:text-blue-400 rounded-lg border border-blue-200 dark:border-blue-800 transition-colors flex items-center gap-1 cursor-pointer font-medium disabled:opacity-50"
          title="Segarkan data artikel dari server sekarang"
        >
          <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': isRefreshing }" />
          <span class="text-xs">Segarkan</span>
        </button>
      </div>
    </div>
  </div>
</template>
