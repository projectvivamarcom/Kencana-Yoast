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
  ArrowUpDown
} from 'lucide-vue-next'
import { usePostStore } from '../../../stores/postStore'
import type { Post } from '../types/post.types'
import ScoreBadge from '../../../components/common/ScoreBadge.vue'

const router = useRouter()
const postStore = usePostStore()

// View Mode: 'compact' (neat, fits screen) vs 'detailed' (shows raw SEO title & meta desc)
const isDetailedView = ref(false)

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
  <div class="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
    <!-- Top Table Control Bar -->
    <div class="px-4 py-3 bg-slate-50/70 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs select-none">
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
            title="Tampilan ringkas, rapi, dan pas di layar tanpa geser horizontal"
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
            title="Tampilkan semua kolom teks SEO Title, Meta Description, dan Tags"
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

    <!-- Responsive Table Container with sticky header -->
    <div class="overflow-x-auto min-h-[360px]">
      <table class="w-full text-left border-collapse text-xs">
        <!-- Table Header -->
        <thead class="sticky top-0 bg-slate-100/90 backdrop-blur-xs border-b border-slate-200 text-slate-700 select-none z-10">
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

            <!-- Judul Artikel -->
            <th class="px-3 py-3 font-semibold text-slate-800 min-w-[300px]">
              Judul Artikel
            </th>

            <!-- Kategori -->
            <th class="px-3 py-3 font-semibold text-slate-800 min-w-[130px]">
              Kategori
            </th>

            <!-- Penulis -->
            <th class="px-3 py-3 font-semibold text-slate-800 min-w-[110px]">
              Penulis
            </th>

            <!-- Views / Pembaca (Sortable) -->
            <th 
              @click="postStore.toggleSortByViews()"
              class="px-3 py-3 font-semibold text-slate-800 text-center min-w-[110px] cursor-pointer hover:bg-slate-200/60 transition-colors group/viewhdr select-none"
              title="Klik untuk mengurutkan artikel terpopuler berdasarkan jumlah pembaca"
            >
              <div class="inline-flex items-center justify-center gap-1.5">
                <span>Pembaca</span>
                <Eye class="w-3.5 h-3.5 text-blue-600 group-hover/viewhdr:scale-110 transition-transform" />
                <span v-if="postStore.filters.sortBy === 'views'" class="text-[11px] text-blue-600 font-bold">
                  {{ postStore.filters.sortOrder === 'desc' ? '▼' : '▲' }}
                </span>
                <ArrowUpDown v-else class="w-3 h-3 text-slate-400 opacity-60 group-hover/viewhdr:opacity-100" />
              </div>
            </th>

            <!-- Skor SEO -->
            <th class="px-3 py-3 font-semibold text-slate-800 text-center w-24">
              Skor SEO
            </th>

            <!-- Keterbacaan -->
            <th class="px-3 py-3 font-semibold text-slate-800 text-center w-24">
              Keterbacaan
            </th>

            <!-- Kolom Ekstra Mode Detail -->
            <template v-if="isDetailedView">
              <th class="px-3 py-3 font-semibold text-slate-800 min-w-[130px]">
                Kata Kunci (Focus)
              </th>
              <th class="px-3 py-3 font-semibold text-slate-800 min-w-[180px]">
                SEO Title
              </th>
              <th class="px-3 py-3 font-semibold text-slate-800 min-w-[220px]">
                Meta Description
              </th>
              <th class="px-3 py-3 font-semibold text-slate-800 min-w-[140px]">
                Tags
              </th>
            </template>

            <!-- Status Indeks -->
            <th class="px-3 py-3 font-semibold text-slate-800 text-center w-24">
              Status Indeks
            </th>

            <!-- Tanggal -->
            <th class="px-3 py-3 font-semibold text-slate-800 min-w-[120px]">
              Tanggal
            </th>
          </tr>
        </thead>

        <!-- Table Body -->
        <tbody class="divide-y divide-slate-100">
          <tr 
            v-for="post in postStore.paginatedPosts" 
            :key="post.id"
            class="hover:bg-slate-50/80 transition-colors group"
            :class="{ 'bg-blue-50/40': postStore.selectedPostIds.includes(post.id) }"
          >
            <!-- Checkbox -->
            <td class="px-3 py-3.5 text-center align-top">
              <input 
                type="checkbox" 
                :checked="postStore.selectedPostIds.includes(post.id)"
                @change="toggleSelectPost(post.id)"
                class="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer mt-1"
              />
            </td>

            <!-- Judul Artikel & Actions -->
            <td class="px-3 py-3.5 align-top">
              <div class="flex items-start gap-3">
                <!-- Thumbnail Artikel -->
                <div class="w-11 h-11 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0 shadow-2xs mt-0.5">
                  <img 
                    v-if="post.featuredImage" 
                    :src="post.featuredImage" 
                    :alt="post.title"
                    loading="lazy"
                    class="w-full h-full object-cover"
                    @error="($event.target as HTMLElement).style.display = 'none'"
                  />
                  <div v-else class="w-full h-full flex items-center justify-center text-slate-400">
                    <FileText class="w-5 h-5" />
                  </div>
                </div>

                <!-- Info Judul & Action links -->
                <div class="space-y-1.5 flex-1 min-w-0">
                  <div class="flex items-center gap-2 flex-wrap">
                    <a 
                      @click.prevent="handleEdit(post)"
                      href="#"
                      class="font-semibold text-sm text-slate-900 hover:text-[#2271b1] hover:underline leading-snug cursor-pointer line-clamp-2"
                      :title="post.title"
                    >
                      {{ post.title }}
                    </a>

                    <!-- Status Pill if not Published -->
                    <span 
                      v-if="post.status !== 'Published'" 
                      class="inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 shrink-0"
                    >
                      Draft
                    </span>
                  </div>

                  <!-- Focus Keyword pill if available -->
                  <div v-if="post.focusKeyword" class="flex items-center gap-1.5 text-[11px] text-slate-500">
                    <span class="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md border border-slate-200">
                      🎯 {{ post.focusKeyword }}
                    </span>
                  </div>

                  <!-- WordPress Quick Row Actions (Visible on hover) -->
                  <div class="flex items-center space-x-2 text-[11px] text-slate-400 pt-0.5 opacity-90 group-hover:opacity-100 transition-opacity">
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
                  </div>
                </div>
              </div>
            </td>

            <!-- Kategori -->
            <td class="px-3 py-3.5 align-top">
              <div v-if="post.categories && post.categories.length" class="flex flex-wrap gap-1">
                <span 
                  v-for="cat in post.categories" 
                  :key="cat"
                  class="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200/60"
                >
                  {{ cat }}
                </span>
              </div>
              <span v-else class="text-slate-400 italic">—</span>
            </td>

            <!-- Penulis -->
            <td class="px-3 py-3.5 align-top text-slate-600 whitespace-nowrap">
              <span class="font-medium text-slate-700">{{ post.author }}</span>
            </td>

            <!-- Views / Pembaca (CRITICAL FIXED TD) -->
            <td class="px-3 py-3.5 align-top text-center whitespace-nowrap">
              <div 
                class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-all"
                :class="post.views && post.views > 0
                  ? 'bg-blue-50 text-blue-700 border border-blue-200/80 shadow-2xs' 
                  : 'bg-slate-50 text-slate-400 border border-slate-200/60'"
                :title="`${post.views || 0} orang telah membaca artikel ini`"
              >
                <Eye class="w-3.5 h-3.5" :class="post.views && post.views > 0 ? 'text-blue-500' : 'text-slate-400'" />
                <span>{{ formatViews(post.views) }}</span>
              </div>
            </td>

            <!-- Skor SEO dengan Tooltip Cerdas -->
            <td class="px-3 py-3.5 align-top text-center">
              <div class="relative inline-block group/seo">
                <ScoreBadge :score="post.seoScore" type="seo" size="sm" class="cursor-pointer" />
                
                <!-- Floating SEO Tooltip Detail on Hover -->
                <div class="hidden group-hover/seo:block absolute z-30 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 bg-slate-900/95 text-white text-[11px] rounded-lg shadow-xl backdrop-blur-xs text-left pointer-events-none transition-all">
                  <div class="font-bold text-emerald-400 mb-1.5 flex items-center justify-between border-b border-slate-800 pb-1">
                    <span>Ringkasan SEO</span>
                    <span>{{ post.seoScore !== null && post.seoScore !== undefined ? post.seoScore : 'N/A' }}/100</span>
                  </div>
                  <div class="space-y-1 text-slate-300">
                    <div>
                      <span class="text-slate-400">Kata Kunci:</span> 
                      <span class="font-medium text-white ml-1">{{ post.focusKeyword || '—' }}</span>
                    </div>
                    <div class="line-clamp-2">
                      <span class="text-slate-400">SEO Title:</span> 
                      <span class="text-slate-200 ml-1">{{ post.seoTitle || post.title }}</span>
                    </div>
                    <div class="line-clamp-2">
                      <span class="text-slate-400">Meta Desc:</span> 
                      <span class="text-slate-200 ml-1">{{ post.metaDescription || '—' }}</span>
                    </div>
                  </div>
                  <!-- Arrow tip -->
                  <div class="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900/95"></div>
                </div>
              </div>
            </td>

            <!-- Skor Keterbacaan -->
            <td class="px-3 py-3.5 align-top text-center">
              <ScoreBadge :score="post.readabilityScore" type="readability" size="sm" />
            </td>

            <!-- Kolom Ekstra Mode Detail -->
            <template v-if="isDetailedView">
              <!-- Focus Keyword -->
              <td class="px-3 py-3.5 align-top text-slate-700 text-[11px]">
                <span v-if="post.focusKeyword" class="font-medium text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  {{ post.focusKeyword }}
                </span>
                <span v-else class="text-slate-400 italic">—</span>
              </td>

              <!-- SEO Title -->
              <td class="px-3 py-3.5 align-top text-slate-700 text-[11px] leading-relaxed max-w-xs">
                <span class="line-clamp-2 font-medium" :title="post.seoTitle">
                  {{ post.seoTitle || post.title }}
                </span>
              </td>

              <!-- Meta Description -->
              <td class="px-3 py-3.5 align-top text-slate-500 text-[11px] leading-relaxed max-w-xs">
                <span class="line-clamp-2" :title="post.metaDescription">
                  {{ post.metaDescription || '—' }}
                </span>
              </td>

              <!-- Tags -->
              <td class="px-3 py-3.5 align-top text-slate-600">
                <div v-if="post.tags && post.tags.length" class="flex flex-wrap gap-1">
                  <span 
                    v-for="t in post.tags" 
                    :key="t"
                    class="inline-block px-1.5 py-0.5 bg-slate-50 text-slate-600 rounded text-[10px] border border-slate-200"
                  >
                    #{{ t }}
                  </span>
                </div>
                <span v-else class="text-slate-400 italic">—</span>
              </td>
            </template>

            <!-- Status Indeks -->
            <td class="px-3 py-3.5 align-top text-center whitespace-nowrap">
              <span 
                class="px-2.5 py-1 rounded-full text-[10px] font-semibold inline-block"
                :class="post.indexStatus === 'Indexed' 
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                  : 'bg-slate-100 text-slate-600 border border-slate-200'"
              >
                {{ post.indexStatus }}
              </span>
            </td>

            <!-- Tanggal Publikasi -->
            <td class="px-3 py-3.5 align-top text-slate-600 text-[11px] whitespace-nowrap">
              <div class="font-medium text-slate-800">{{ formatDate(post.date) }}</div>
              <div class="text-[10px] text-slate-400">
                {{ post.status === 'Published' ? 'Terbit' : 'Draft / Edit' }}
              </div>
            </td>
          </tr>

          <!-- Empty State -->
          <tr v-if="postStore.paginatedPosts.length === 0">
            <td :colspan="isDetailedView ? 14 : 10" class="text-center py-12 text-slate-500 text-sm">
              <div class="flex flex-col items-center justify-center space-y-2">
                <FileText class="w-8 h-8 text-slate-300" />
                <p class="font-medium text-slate-600">Tidak ada artikel yang sesuai dengan filter.</p>
                <button 
                  @click="postStore.filters.search = ''; postStore.filters.category = ''; postStore.filters.seoScoreFilter = 'all'; postStore.filters.statusFilter = 'all'" 
                  class="text-xs text-blue-600 hover:underline"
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
    <div class="px-4 py-3 bg-slate-50/70 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600 select-none">
      <!-- Total items count -->
      <div>
        <span>Total <strong>{{ postStore.filteredPosts.length }}</strong> artikel ditemukan</span>
      </div>

      <!-- Pagination Buttons -->
      <div class="flex items-center space-x-1.5">
        <button 
          @click="postStore.filters.page = 1"
          :disabled="postStore.filters.page <= 1"
          class="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          title="Halaman Pertama"
        >
          <ChevronsLeft class="w-3.5 h-3.5" />
        </button>

        <button 
          @click="postStore.filters.page--"
          :disabled="postStore.filters.page <= 1"
          class="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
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
          class="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          title="Halaman Berikutnya"
        >
          <ChevronRight class="w-3.5 h-3.5" />
        </button>

        <button 
          @click="postStore.filters.page = postStore.totalPages"
          :disabled="postStore.filters.page >= postStore.totalPages"
          class="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          title="Halaman Terakhir"
        >
          <ChevronsRight class="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  </div>
</template>
