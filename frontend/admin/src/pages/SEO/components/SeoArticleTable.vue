<script setup lang="ts">
import { computed } from 'vue'
import {
  Search, Filter, ChevronUp, ChevronDown, ChevronLeft, ChevronRight,
  ExternalLink, Pencil, X, RotateCw, ChevronsUpDown
} from 'lucide-vue-next'
import type { SeoArticleRow } from '../composables/useSeoAudit'

const props = defineProps<{
  articles: SeoArticleRow[]
  pagedArticles: SeoArticleRow[]
  totalPages: number
  currentPage: number
  isLoading: boolean
  searchQuery: string
  filterStatus: string
  filterScore: string
  filterNoKeyword: boolean
  filterNoImage: boolean
  filterNoindex: boolean
  sortBy: string
  sortDir: string
}>()

const emit = defineEmits<{
  (e: 'update:searchQuery', v: string): void
  (e: 'update:filterStatus', v: string): void
  (e: 'update:filterScore', v: string): void
  (e: 'update:filterNoKeyword', v: boolean): void
  (e: 'update:filterNoImage', v: boolean): void
  (e: 'update:filterNoindex', v: boolean): void
  (e: 'update:currentPage', v: number): void
  (e: 'setSort', field: string): void
  (e: 'resetFilters'): void
  (e: 'openQuickEdit', article: SeoArticleRow): void
  (e: 'refresh'): void
}>()

function scoreBadge(score: number | null) {
  if (score === null) return 'bg-gray-100 text-gray-500'
  if (score >= 70) return 'bg-emerald-100 text-emerald-800'
  if (score >= 50) return 'bg-amber-100 text-amber-800'
  return 'bg-rose-100 text-rose-800'
}

function statusBadge(status: string) {
  if (status === 'published') return 'bg-emerald-50 text-emerald-700 border-emerald-200'
  if (status === 'draft') return 'bg-amber-50 text-amber-700 border-amber-200'
  return 'bg-gray-100 text-gray-600 border-gray-200'
}

function robotsBadge(index: string) {
  return index === 'noindex'
    ? 'bg-rose-50 text-rose-700 border-rose-200'
    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
}

function formatDate(dt: string | null) {
  if (!dt) return '—'
  return new Date(dt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}

const activeFiltersCount = computed(() => {
  let count = 0
  if (props.filterStatus !== 'all') count++
  if (props.filterScore !== 'all') count++
  if (props.filterNoKeyword) count++
  if (props.filterNoImage) count++
  if (props.filterNoindex) count++
  return count
})
</script>

<template>
  <div class="space-y-4">
    <!-- Toolbar: Search + Filters -->
    <div class="bg-white border border-[#e2e8f0] rounded-xl p-4 space-y-3 shadow-xs">
      <!-- Search Row -->
      <div class="flex flex-wrap items-center gap-3">
        <div class="relative flex-1 min-w-48">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
          <input
            type="text"
            :value="searchQuery"
            @input="emit('update:searchQuery', ($event.target as HTMLInputElement).value)"
            placeholder="Cari judul, slug, atau keyword..."
            class="w-full pl-9 pr-3 py-2 text-xs border border-[#e2e8f0] rounded-lg bg-white outline-none focus:border-[#2271b1] focus:ring-1 focus:ring-[#2271b1]/20"
          />
        </div>

        <div class="flex items-center gap-2 text-xs">
          <!-- Status Filter -->
          <select
            :value="filterStatus"
            @change="emit('update:filterStatus', ($event.target as HTMLSelectElement).value)"
            class="px-3 py-2 border border-[#e2e8f0] rounded-lg text-xs bg-white outline-none focus:border-[#2271b1] cursor-pointer"
          >
            <option value="all">Semua Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>

          <!-- Score Filter -->
          <select
            :value="filterScore"
            @change="emit('update:filterScore', ($event.target as HTMLSelectElement).value)"
            class="px-3 py-2 border border-[#e2e8f0] rounded-lg text-xs bg-white outline-none focus:border-[#2271b1] cursor-pointer"
          >
            <option value="all">Semua Skor</option>
            <option value="good">SEO Good (≥70)</option>
            <option value="warn">Perlu Perbaikan (&lt;70)</option>
            <option value="none">Belum Di-set</option>
          </select>

          <button
            type="button"
            @click="emit('refresh')"
            class="px-3 py-2 border border-[#e2e8f0] rounded-lg text-xs bg-white text-gray-600 hover:bg-gray-50 flex items-center gap-1.5 cursor-pointer"
            title="Refresh data"
          >
            <RotateCw class="w-3.5 h-3.5" />
          </button>

          <button
            v-if="activeFiltersCount > 0"
            type="button"
            @click="emit('resetFilters')"
            class="px-3 py-2 border border-rose-200 rounded-lg text-xs bg-rose-50 text-rose-700 hover:bg-rose-100 flex items-center gap-1.5 cursor-pointer"
          >
            <X class="w-3 h-3" />
            Reset ({{ activeFiltersCount }})
          </button>
        </div>
      </div>

      <!-- Toggle Filters Row -->
      <div class="flex flex-wrap items-center gap-2">
        <span class="text-[11px] text-[#64748b] font-medium flex items-center gap-1">
          <Filter class="w-3 h-3" /> Filter Cepat:
        </span>
        <button
          type="button"
          @click="emit('update:filterNoKeyword', !filterNoKeyword)"
          class="px-2.5 py-1 rounded-full text-[11px] font-medium border cursor-pointer transition-colors"
          :class="filterNoKeyword ? 'bg-violet-600 text-white border-violet-600' : 'bg-white text-violet-700 border-violet-200 hover:bg-violet-50'"
        >
          Tanpa Keyword
        </button>
        <button
          type="button"
          @click="emit('update:filterNoImage', !filterNoImage)"
          class="px-2.5 py-1 rounded-full text-[11px] font-medium border cursor-pointer transition-colors"
          :class="filterNoImage ? 'bg-orange-500 text-white border-orange-500' : 'bg-white text-orange-700 border-orange-200 hover:bg-orange-50'"
        >
          Tanpa OG Image
        </button>
        <button
          type="button"
          @click="emit('update:filterNoindex', !filterNoindex)"
          class="px-2.5 py-1 rounded-full text-[11px] font-medium border cursor-pointer transition-colors"
          :class="filterNoindex ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-rose-700 border-rose-200 hover:bg-rose-50'"
        >
          Noindex
        </button>
        <span class="ml-auto text-[11px] text-[#64748b]">
          {{ articles.length }} artikel ditemukan
        </span>
      </div>
    </div>

    <!-- Table -->
    <div class="bg-white border border-[#e2e8f0] rounded-xl shadow-xs overflow-hidden">
      <!-- Loading -->
      <div v-if="isLoading" class="py-16 flex flex-col items-center gap-3 text-sm text-gray-400">
        <RotateCw class="w-6 h-6 animate-spin text-[#2271b1]" />
        <span>Memuat data artikel...</span>
      </div>

      <template v-else>
        <!-- Table Header -->
        <div class="overflow-x-auto">
          <table class="w-full text-xs">
            <thead>
              <tr class="bg-[#f8fafc] border-b border-[#e2e8f0] text-[#475569] uppercase tracking-wider text-[10px]">
                <th class="px-4 py-3 text-left font-semibold">
                  <button type="button" @click="emit('setSort', 'title')" class="flex items-center gap-1 cursor-pointer hover:text-[#0f172a]">
                    Judul Artikel
                    <ChevronsUpDown class="w-3 h-3 opacity-50" />
                  </button>
                </th>
                <th class="px-3 py-3 text-left font-semibold hidden md:table-cell">Focus Keyword</th>
                <th class="px-3 py-3 text-center font-semibold">
                  <button type="button" @click="emit('setSort', 'seo_score')" class="flex items-center gap-1 mx-auto cursor-pointer hover:text-[#0f172a]">
                    SEO
                    <ChevronUp v-if="sortBy === 'seo_score' && sortDir === 'asc'" class="w-3 h-3" />
                    <ChevronDown v-else-if="sortBy === 'seo_score' && sortDir === 'desc'" class="w-3 h-3" />
                    <ChevronsUpDown v-else class="w-3 h-3 opacity-50" />
                  </button>
                </th>
                <th class="px-3 py-3 text-center font-semibold hidden sm:table-cell">
                  <button type="button" @click="emit('setSort', 'readability_score')" class="flex items-center gap-1 mx-auto cursor-pointer hover:text-[#0f172a]">
                    Read
                    <ChevronsUpDown class="w-3 h-3 opacity-50" />
                  </button>
                </th>
                <th class="px-3 py-3 text-center font-semibold hidden lg:table-cell">Robots</th>
                <th class="px-3 py-3 text-center font-semibold">Status</th>
                <th class="px-3 py-3 text-center font-semibold hidden xl:table-cell">Tanggal</th>
                <th class="px-4 py-3 text-center font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#f1f5f9]">
              <tr
                v-for="article in pagedArticles"
                :key="article.id"
                class="hover:bg-slate-50/60 transition-colors"
              >
                <!-- Title -->
                <td class="px-4 py-3">
                  <router-link
                    :to="`/posts/edit/${article.id}`"
                    class="font-semibold text-[#1e293b] hover:text-[#2271b1] hover:underline max-w-xs block truncate transition-colors"
                    :title="`Klik untuk mengedit artikel: ${article.title}`"
                  >
                    {{ article.title }}
                  </router-link>
                  <div class="text-[11px] text-[#94a3b8] font-mono truncate max-w-xs mt-0.5">
                    /{{ article.slug }}/
                  </div>
                </td>

                <!-- Focus Keyword -->
                <td class="px-3 py-3 hidden md:table-cell">
                  <span v-if="article.focus_keyword" class="text-[#1e293b] font-medium">{{ article.focus_keyword }}</span>
                  <span v-else class="text-gray-300 italic text-[11px]">— belum di-set</span>
                </td>

                <!-- SEO Score -->
                <td class="px-3 py-3 text-center">
                  <span
                    class="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold"
                    :class="scoreBadge(article.seo_score)"
                  >
                    {{ article.seo_score ?? '—' }}
                  </span>
                </td>

                <!-- Readability -->
                <td class="px-3 py-3 text-center hidden sm:table-cell">
                  <span
                    class="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold"
                    :class="scoreBadge(article.readability_score)"
                  >
                    {{ article.readability_score ?? '—' }}
                  </span>
                </td>

                <!-- Robots -->
                <td class="px-3 py-3 text-center hidden lg:table-cell">
                  <span
                    class="inline-flex px-2 py-0.5 rounded border text-[10px] font-semibold uppercase tracking-wide"
                    :class="robotsBadge(article.robots_index)"
                  >
                    {{ article.robots_index }}
                  </span>
                </td>

                <!-- Status -->
                <td class="px-3 py-3 text-center">
                  <span
                    class="inline-flex px-2 py-0.5 rounded border text-[10px] font-semibold capitalize"
                    :class="statusBadge(article.status)"
                  >
                    {{ article.status }}
                  </span>
                </td>

                <!-- Date -->
                <td class="px-3 py-3 text-center text-[11px] text-[#94a3b8] hidden xl:table-cell">
                  {{ formatDate(article.published_at) }}
                </td>

                <!-- Actions -->
                <td class="px-4 py-3 text-center">
                  <div class="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      @click="emit('openQuickEdit', article)"
                      class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-[#2271b1] text-white hover:bg-[#1a5a96] cursor-pointer transition-colors shadow-xs"
                      title="Edit SEO"
                    >
                      <Pencil class="w-3 h-3" />
                      Edit SEO
                    </button>
                    <a
                      :href="`https://kencanaindonesia.co.id/${article.slug}/`"
                      target="_blank"
                      class="inline-flex items-center p-1.5 rounded-lg text-gray-400 hover:text-[#2271b1] hover:bg-blue-50 cursor-pointer transition-colors"
                      title="Lihat di website"
                    >
                      <ExternalLink class="w-3.5 h-3.5" />
                    </a>
                  </div>
                </td>
              </tr>

              <!-- Empty State -->
              <tr v-if="pagedArticles.length === 0">
                <td colspan="8" class="py-16 text-center text-sm text-gray-400">
                  <div class="space-y-2">
                    <Search class="w-8 h-8 mx-auto text-gray-300" />
                    <p>Tidak ada artikel yang sesuai dengan filter.</p>
                    <button type="button" @click="emit('resetFilters')" class="text-[#2271b1] text-xs hover:underline cursor-pointer">
                      Reset filter
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="flex items-center justify-between px-4 py-3 border-t border-[#f1f5f9] text-xs text-[#64748b]">
          <span>Halaman {{ currentPage }} dari {{ totalPages }}</span>
          <div class="flex items-center gap-1">
            <button
              type="button"
              :disabled="currentPage === 1"
              @click="emit('update:currentPage', currentPage - 1)"
              class="p-1.5 rounded border border-[#e2e8f0] hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft class="w-4 h-4" />
            </button>
            <template v-for="p in Math.min(totalPages, 7)" :key="p">
              <button
                type="button"
                @click="emit('update:currentPage', p)"
                class="px-2.5 py-1 rounded border text-[11px] font-medium cursor-pointer transition-colors"
                :class="p === currentPage ? 'bg-[#2271b1] text-white border-[#2271b1]' : 'border-[#e2e8f0] hover:bg-gray-50'"
              >{{ p }}</button>
            </template>
            <button
              type="button"
              :disabled="currentPage === totalPages"
              @click="emit('update:currentPage', currentPage + 1)"
              class="p-1.5 rounded border border-[#e2e8f0] hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight class="w-4 h-4" />
            </button>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

