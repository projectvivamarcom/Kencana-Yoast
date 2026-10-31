<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { 
  ChevronLeft, 
  ChevronRight, 
  ChevronsLeft, 
  ChevronsRight,
  Eye,
  FileText,
  SlidersHorizontal,
  LayoutList,
  ExternalLink,
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  Search,
  Sparkles
} from 'lucide-vue-next'
import { usePostStore } from '../../../stores/postStore'
import type { Post } from '../types/post.types'
import ScoreBadge from '../../../components/common/ScoreBadge.vue'

const router = useRouter()
const postStore = usePostStore()

// View Mode: 'compact' (neat, 100% screen fit) vs 'detailed' (shows SEO details card below each article without horizontal scroll)
const isDetailedView = ref(false)

// Track individual row expansions
const expandedRowIds = ref<number[]>([])

const toggleExpandRow = (id: number) => {
  const idx = expandedRowIds.value.indexOf(id)
  if (idx === -1) {
    expandedRowIds.value.push(id)
  } else {
    expandedRowIds.value.splice(idx, 1)
  }
}

const isRowExpanded = (id: number) => {
  return isDetailedView.value || expandedRowIds.value.includes(id)
}

// Select all checkbox
const isAllSelected = computed(() => {
  if (!postStore.paginatedPosts.length) return false
  return postStore.paginatedPosts.every((p) => postStore.selectedPostIds.includes(p.id))
})

const toggleSelectAll = () => {
  if (isAllSelected.value) {
    postStore.selectedPostIds = []
  } else {
    postStore.selectedPostIds = postStore.paginatedPosts.map((p) => p.id)
  }
}

const toggleSelectPost = (id: number) => {
  const idx = postStore.selectedPostIds.indexOf(id)
  if (idx === -1) {
    postStore.selectedPostIds.push(id)
  } else {
    postStore.selectedPostIds.splice(idx, 1)
  }
}

// Actions
const handleEdit = (post: Post) => {
  router.push(`/posts/edit/${post.id}`)
}

const handleQuickEdit = (post: Post) => {
  postStore.openQuickEdit(post)
}

const handleDelete = (post: Post) => {
  if (confirm(`Yakin ingin memindahkan postingan "${post.title}" ke tong sampah?`)) {
    postStore.deletePost(post.id)
  }
}

// Helpers
const formatViews = (views?: number) => {
  const n = views || 0
  return new Intl.NumberFormat('id-ID').format(n)
}

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '—'
  try {
    const raw = dateStr.includes(' at ') ? dateStr.split(' at ')[0] : dateStr
    const d = new Date(raw.replace(/\//g, '-'))
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })
    }
    return raw
  } catch {
    return dateStr
  }
}
</script>

<template>
  <div class="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden w-full">
    <!-- Top Table Control Bar -->
    <div class="px-4 py-3 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs select-none">
      <!-- Left: View Mode Toggle -->
      <div class="flex items-center gap-2">
        <span class="font-medium text-slate-600">Mode Tampilan:</span>
        <div class="inline-flex rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs">
          <button 
            type="button"
            @click="isDetailedView = false" 
            :class="!isDetailedView 
              ? 'bg-[#2271b1] text-white font-medium shadow-xs' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'"
            class="px-3 py-1.5 rounded-md text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Tampilan ringkas, pas 1 layar tanpa scroll ke samping"
          >
            <LayoutList class="w-3.5 h-3.5" />
            <span>Ringkas (Rapi)</span>
          </button>
          <button 
            type="button"
            @click="isDetailedView = true" 
            :class="isDetailedView 
              ? 'bg-[#2271b1] text-white font-medium shadow-xs' 
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'"
            class="px-3 py-1.5 rounded-md text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Tampilkan detail SEO lengkap tanpa perlu scroll ke samping"
          >
            <SlidersHorizontal class="w-3.5 h-3.5" />
            <span>Detail SEO Lengkap</span>
          </button>
        </div>
      </div>

      <!-- Right: Per Page & Selection Counter -->
      <div class="flex items-center gap-4 text-slate-500">
        <span v-if="postStore.selectedPostIds.length" class="text-blue-600 font-semibold bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
          ✓ {{ postStore.selectedPostIds.length }} artikel dipilih
        </span>

        <div class="flex items-center gap-2">
          <span>Baris:</span>
          <select 
            v-model="postStore.filters.perPage" 
            @change="postStore.filters.page = 1"
            class="bg-white border border-slate-300 rounded px-2 py-1 text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#2271b1]"
          >
            <option :value="10">10</option>
            <option :value="20">20</option>
            <option :value="50">50</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Table Container - Full width, Zero Horizontal Scroll -->
    <div class="w-full overflow-hidden">
      <table class="w-full text-left border-collapse text-xs">
        <!-- Table Header (Sticky) -->
        <thead class="sticky top-0 bg-slate-100/95 backdrop-blur-xs border-b border-slate-200 text-slate-700 select-none z-10">
          <tr>
            <!-- Checkbox -->
            <th class="w-10 px-3 py-3 text-center">
              <input 
                type="checkbox" 
                :checked="isAllSelected"
                @change="toggleSelectAll"
                class="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
              />
            </th>

            <!-- Judul Artikel (Auto flex width) -->
            <th class="px-3 py-3 font-semibold text-slate-800">
              Judul Artikel
            </th>

            <!-- Kategori -->
            <th class="w-28 px-3 py-3 font-semibold text-slate-800">
              Kategori
            </th>

            <!-- Penulis -->
            <th class="w-28 px-3 py-3 font-semibold text-slate-800">
              Penulis
            </th>

            <!-- Views / Pembaca (Sortable) -->
            <th 
              @click="postStore.toggleSortByViews()"
              class="w-24 px-3 py-3 font-semibold text-slate-800 text-center cursor-pointer hover:bg-slate-200/60 transition-colors group/viewhdr select-none"
              title="Klik untuk mengurutkan berdasarkan pembaca terbanyak"
            >
              <div class="inline-flex items-center justify-center gap-1">
                <span>Pembaca</span>
                <Eye class="w-3.5 h-3.5 text-blue-600 group-hover/viewhdr:scale-110 transition-transform" />
                <span v-if="postStore.filters.sortBy === 'views'" class="text-[11px] text-blue-600 font-bold">
                  {{ postStore.filters.sortOrder === 'desc' ? '▼' : '▲' }}
                </span>
                <ArrowUpDown v-else class="w-3 h-3 text-slate-400 opacity-60 group-hover/viewhdr:opacity-100" />
              </div>
            </th>

            <!-- Skor SEO & Keterbacaan -->
            <th class="w-28 px-3 py-3 font-semibold text-slate-800 text-center" title="Skor SEO & Keterbacaan Yoast">
              Skor SEO
            </th>

            <!-- Status Indeks -->
            <th class="w-24 px-3 py-3 font-semibold text-slate-800 text-center">
              Status Indeks
            </th>

            <!-- Tanggal -->
            <th class="w-24 px-3 py-3 font-semibold text-slate-800">
              Tanggal
            </th>
          </tr>
        </thead>

        <!-- Table Body -->
        <tbody class="divide-y divide-slate-100">
          <template v-for="post in postStore.paginatedPosts" :key="post.id">
            <!-- Main Article Row -->
            <tr 
              class="hover:bg-slate-50/80 transition-colors group"
              :class="{ 'bg-blue-50/40': postStore.selectedPostIds.includes(post.id) }"
            >
              <!-- Checkbox -->
              <td class="px-3 py-3 text-center align-top">
                <input 
                  type="checkbox" 
                  :checked="postStore.selectedPostIds.includes(post.id)"
                  @change="toggleSelectPost(post.id)"
                  class="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer mt-1"
                />
              </td>

              <!-- Judul Artikel & Actions -->
              <td class="px-3 py-3 align-top min-w-0">
                <div class="flex items-start gap-3">
                  <!-- Thumbnail Artikel -->
                  <div class="w-10 h-10 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0 shadow-2xs mt-0.5">
                    <img 
                      v-if="post.featuredImage" 
                      :src="post.featuredImage" 
                      :alt="post.title"
                      loading="lazy"
                      class="w-full h-full object-cover"
                      @error="($event.target as HTMLElement).style.display = 'none'"
                    />
                    <div v-else class="w-full h-full flex items-center justify-center text-slate-400">
                      <FileText class="w-4 h-4" />
                    </div>
                  </div>

                  <!-- Info Judul & Action links -->
                  <div class="space-y-1 flex-1 min-w-0">
                    <div class="flex items-center gap-2 flex-wrap">
                      <a 
                        @click.prevent="handleEdit(post)"
                        href="#"
                        class="font-semibold text-xs sm:text-sm text-slate-900 hover:text-[#2271b1] hover:underline leading-snug cursor-pointer line-clamp-2"
                        :title="post.title"
                      >
                        {{ post.title }}
                      </a>

                      <!-- Status Pill if not Published -->
                      <span 
                        v-if="post.status !== 'Published'" 
                        class="inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 shrink-0"
                      >
                        Draf
                      </span>
                    </div>

                    <!-- Quick Focus Keyword Pill -->
                    <div v-if="post.focusKeyword" class="flex items-center gap-1.5 text-[11px]">
                      <span class="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 bg-blue-50 text-blue-700 rounded-md border border-blue-200/80">
                        🎯 {{ post.focusKeyword }}
                      </span>
                    </div>

                    <!-- Quick Row Actions -->
                    <div class="flex items-center flex-wrap gap-x-2 gap-y-1 text-[11px] text-slate-400 pt-0.5">
                      <button 
                        @click="handleEdit(post)"
                        class="text-[#2271b1] hover:underline font-medium cursor-pointer"
                      >
                        Edit
                      </button>
                      <span>|</span>
                      <button 
                        @click="handleQuickEdit(post)"
                        class="text-[#2271b1] hover:underline font-medium cursor-pointer"
                      >
                        Quick Edit
                      </button>
                      <span>|</span>
                      <button 
                        @click="handleDelete(post)"
                        class="text-rose-600 hover:underline font-medium cursor-pointer"
                      >
                        Trash
                      </button>
                      <span>|</span>
                      <a 
                        :href="post.canonicalUrl?.startsWith('/') ? post.canonicalUrl : `/articles/${post.slug}`" 
                        target="_blank" 
                        rel="noopener"
                        class="text-slate-500 hover:text-slate-800 hover:underline flex items-center gap-0.5"
                      >
                        <span>Lihat</span>
                        <ExternalLink class="w-2.5 h-2.5" />
                      </a>
                      <span>|</span>
                      <!-- Toggle Detail SEO Button -->
                      <button 
                        @click="toggleExpandRow(post.id)"
                        class="text-slate-500 hover:text-blue-700 font-medium flex items-center gap-0.5 cursor-pointer"
                        :class="{ 'text-blue-600': isRowExpanded(post.id) }"
                      >
                        <span>{{ isRowExpanded(post.id) ? 'Tutup SEO' : 'Detail SEO' }}</span>
                        <ChevronUp v-if="isRowExpanded(post.id)" class="w-3 h-3" />
                        <ChevronDown v-else class="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              </td>

              <!-- Kategori -->
              <td class="w-28 px-3 py-3 align-top">
                <div v-if="post.categories && post.categories.length" class="flex flex-wrap gap-1">
                  <span 
                    v-for="cat in post.categories" 
                    :key="cat"
                    class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-700 border border-slate-200/60"
                  >
                    {{ cat }}
                  </span>
                </div>
                <span v-else class="text-slate-400 italic text-[11px]">—</span>
              </td>

              <!-- Penulis -->
              <td class="w-28 px-3 py-3 align-top text-slate-600 text-[11px]">
                <span class="font-medium text-slate-700 block truncate" :title="post.author">
                  {{ post.author }}
                </span>
              </td>

              <!-- Views / Pembaca -->
              <td class="w-24 px-3 py-3 align-top text-center whitespace-nowrap">
                <div 
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-all"
                  :class="post.views && post.views > 0
                    ? 'bg-blue-50 text-blue-700 border border-blue-200 shadow-2xs' 
                    : 'bg-slate-50 text-slate-400 border border-slate-200/60'"
                  :title="`${post.views || 0} pembaca`"
                >
                  <Eye class="w-3 h-3" :class="post.views && post.views > 0 ? 'text-blue-500' : 'text-slate-400'" />
                  <span>{{ formatViews(post.views) }}</span>
                </div>
              </td>

              <!-- Skor SEO & Keterbacaan -->
              <td class="w-28 px-3 py-3 align-top text-center">
                <div class="inline-flex items-center gap-1.5 justify-center">
                  <!-- SEO Badge with hover tooltip -->
                  <div class="relative group/seo inline-block">
                    <ScoreBadge :score="post.seoScore" type="seo" size="sm" class="cursor-pointer" />
                    <!-- Floating SEO Tooltip -->
                    <div class="hidden group-hover/seo:block absolute z-30 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-2.5 bg-slate-900/95 text-white text-[11px] rounded-lg shadow-xl backdrop-blur-xs text-left pointer-events-none transition-all">
                      <div class="font-bold text-emerald-400 mb-1 flex items-center justify-between border-b border-slate-800 pb-1">
                        <span>Skor SEO</span>
                        <span>{{ post.seoScore !== null && post.seoScore !== undefined ? post.seoScore : 'N/A' }}/100</span>
                      </div>
                      <div class="space-y-1 text-slate-300">
                        <div class="truncate">
                          <span class="text-slate-400">Kata Kunci:</span> 
                          <span class="font-medium text-white ml-1">{{ post.focusKeyword || '—' }}</span>
                        </div>
                        <div class="line-clamp-2">
                          <span class="text-slate-400">SEO Title:</span> 
                          <span class="text-slate-200 ml-1">{{ post.seoTitle || post.title }}</span>
                        </div>
                      </div>
                      <div class="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900/95"></div>
                    </div>
                  </div>

                  <!-- Readability Badge -->
                  <div class="relative group/read inline-block">
                    <ScoreBadge :score="post.readabilityScore" type="readability" size="sm" class="cursor-pointer" />
                    <!-- Readability Tooltip -->
                    <div class="hidden group-hover/read:block absolute z-30 bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-slate-900/95 text-white text-[11px] rounded-lg shadow-xl text-center pointer-events-none">
                      <span class="text-slate-300">Keterbacaan: </span>
                      <span class="font-bold text-white">{{ post.readabilityScore || 0 }}/100</span>
                      <div class="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900/95"></div>
                    </div>
                  </div>
                </div>
              </td>

              <!-- Status Indeks -->
              <td class="w-24 px-3 py-3 align-top text-center whitespace-nowrap">
                <span 
                  class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold inline-block"
                  :class="post.indexStatus === 'Indexed' 
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                    : 'bg-slate-100 text-slate-600 border border-slate-200'"
                >
                  {{ post.indexStatus }}
                </span>
              </td>

              <!-- Tanggal Publikasi -->
              <td class="w-24 px-3 py-3 align-top text-slate-600 text-[11px] whitespace-nowrap">
                <div class="font-medium text-slate-800">{{ formatDate(post.date) }}</div>
                <div class="text-[10px] text-slate-400">
                  {{ post.status === 'Published' ? 'Terbit' : 'Draf' }}
                </div>
              </td>
            </tr>

            <!-- Expandable SEO Detail Panel (No Horizontal Scrolling, Expands Vertically!) -->
            <tr v-if="isRowExpanded(post.id)" class="bg-slate-50/70 border-b border-slate-200/80">
              <td colspan="8" class="px-4 py-3">
                <div class="bg-white rounded-lg border border-slate-200 p-3 shadow-2xs grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
                  <!-- Left: Google Search Snippet Preview (7 cols) -->
                  <div class="md:col-span-7 space-y-1">
                    <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Sparkles class="w-3 h-3 text-blue-500" />
                      <span>Pratinjau Google Search</span>
                    </div>
                    <div class="text-[11px] text-emerald-700 font-mono truncate">
                      kencanaindonesia.co.id &rsaquo; berita &rsaquo; {{ post.slug }}
                    </div>
                    <div class="text-xs font-semibold text-blue-700 leading-snug line-clamp-1">
                      {{ post.seoTitle || post.title }}
                    </div>
                    <div class="text-[11px] text-slate-600 leading-relaxed line-clamp-2">
                      {{ post.metaDescription || 'Belum ada meta description. Mesin pencari akan otomatis mengambil kutipan awal dari isi konten artikel.' }}
                    </div>
                  </div>

                  <!-- Right: Parameters & Tags (5 cols) -->
                  <div class="md:col-span-5 md:border-l md:border-slate-100 md:pl-3 space-y-1.5 text-[11px]">
                    <div class="flex items-center justify-between">
                      <span class="text-slate-500">Kata Kunci Utama:</span>
                      <span v-if="post.focusKeyword" class="font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                        🎯 {{ post.focusKeyword }}
                      </span>
                      <span v-else class="text-slate-400 italic">Belum diisi</span>
                    </div>

                    <div class="flex items-center justify-between">
                      <span class="text-slate-500">Robots Meta:</span>
                      <span class="font-mono text-slate-700 font-medium">{{ post.robotsMeta || 'index, follow' }}</span>
                    </div>

                    <div class="flex items-start justify-between gap-2">
                      <span class="text-slate-500 shrink-0">Tags:</span>
                      <div v-if="post.tags && post.tags.length" class="flex flex-wrap gap-1 justify-end">
                        <span v-for="t in post.tags" :key="t" class="px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded text-[10px]">
                          #{{ t }}
                        </span>
                      </div>
                      <span v-else class="text-slate-400 italic">—</span>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
          </template>

          <!-- Empty State -->
          <tr v-if="postStore.paginatedPosts.length === 0">
            <td colspan="8" class="text-center py-12 text-slate-500 text-sm">
              <div class="flex flex-col items-center justify-center space-y-2">
                <FileText class="w-8 h-8 text-slate-300" />
                <p class="font-medium text-slate-600">Tidak ada artikel yang sesuai dengan filter.</p>
                <button 
                  @click="postStore.filters.search = ''; postStore.filters.category = ''; postStore.filters.seoScoreFilter = 'all'; postStore.filters.statusFilter = 'all'" 
                  class="text-xs text-blue-600 hover:underline cursor-pointer"
                >
                  Reset semua filter
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Table Footer / Pagination -->
    <div class="px-4 py-3 bg-slate-50/80 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600 select-none">
      <!-- Total items count -->
      <div>
        <span>Total <strong>{{ postStore.filteredPosts.length }}</strong> artikel ditemukan</span>
      </div>

      <!-- Pagination Buttons -->
      <div class="flex items-center space-x-1.5">
        <button 
          @click="postStore.filters.page = 1"
          :disabled="postStore.filters.page <= 1"
          class="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          title="Halaman Pertama"
        >
          <ChevronsLeft class="w-3.5 h-3.5" />
        </button>

        <button 
          @click="postStore.filters.page--"
          :disabled="postStore.filters.page <= 1"
          class="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          title="Halaman Sebelumnya"
        >
          <ChevronLeft class="w-3.5 h-3.5" />
        </button>

        <div class="flex items-center space-x-1 px-2 font-medium">
          <span class="text-slate-500">Hal</span>
          <span class="font-bold text-slate-800">{{ postStore.filters.page }}</span>
          <span class="text-slate-400">/</span>
          <span class="font-bold text-slate-800">{{ postStore.totalPages }}</span>
        </div>

        <button 
          @click="postStore.filters.page++"
          :disabled="postStore.filters.page >= postStore.totalPages"
          class="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          title="Halaman Berikutnya"
        >
          <ChevronRight class="w-3.5 h-3.5" />
        </button>

        <button 
          @click="postStore.filters.page = postStore.totalPages"
          :disabled="postStore.filters.page >= postStore.totalPages"
          class="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
          title="Halaman Terakhir"
        >
          <ChevronsRight class="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  </div>
</template>
