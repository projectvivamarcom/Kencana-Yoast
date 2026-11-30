<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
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
  Sparkles,
  Columns,
  Clock,
  CalendarX,
  Send,
  ClipboardList
} from 'lucide-vue-next'
import { usePostStore } from '../../../stores/postStore'
import type { Post } from '../types/post.types'
import ScoreBadge from '../../../components/common/ScoreBadge.vue'
import RescheduleModal from './RescheduleModal.vue'
import ArticleSurveyModal from './ArticleSurveyModal.vue'

const router = useRouter()
const postStore = usePostStore()

// Real-time automatic promotion of scheduled posts when time arrives
let autoPromoteTimer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  postStore.checkAndPromoteScheduledPosts()
  autoPromoteTimer = setInterval(() => {
    postStore.checkAndPromoteScheduledPosts()
  }, 10000)
})

onUnmounted(() => {
  if (autoPromoteTimer) {
    clearInterval(autoPromoteTimer)
    autoPromoteTimer = null
  }
})

// 3 View Modes:
// - 'compact': Pas 1 layar tanpa scroll samping (Default)
// - 'card': Detail SEO lengkap vertikal (Google search snippet card, pas 1 layar)
// - 'columns': View sebelumnya dengan semua kolom tabel lengkap horizontal
const viewMode = ref<'compact' | 'card' | 'columns'>('compact')

// Track individual row expansions in compact mode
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
  return viewMode.value === 'card' || expandedRowIds.value.includes(id)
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

const getPostViewUrl = (post: Post) => {
  const base = typeof window !== 'undefined'
    ? (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' ? 'http://localhost:3000' : window.location.origin)
    : 'https://kencanaindonesia.co.id'
  return `${base}/berita/${post.slug}`
}

// Helpers
const formatViews = (views?: number) => {
  const n = views || 0
  return new Intl.NumberFormat('id-ID').format(n)
}

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '—'
  try {
    // 1. Indonesian format with time: "24 November 2026 pukul 14:00 WIB"
    const indoMatch = dateStr.match(/(\d{1,2})\s+([a-zA-Z]+)\s+(\d{4})(?:.*?(\d{1,2})[:.](\d{2}))?/)
    if (indoMatch) {
      const day = indoMatch[1]
      const monthShort = indoMatch[2].substring(0, 3)
      const year = indoMatch[3]
      const timePart = (indoMatch[4] && indoMatch[5]) ? `, ${indoMatch[4].padStart(2, '0')}:${indoMatch[5]}` : ''
      return `${day} ${monthShort} ${year}${timePart}`
    }

    // 2. Format with "at": "2026/02/28 at 10:15 am"
    const raw = dateStr.includes(' at ') ? dateStr.split(' at ')[0] : dateStr
    const timeMatch = dateStr.match(/at\s+(\d{1,2}):(\d{2})\s*(am|pm)?/i)
    const d = new Date(raw.replace(/\//g, '-'))
    if (!isNaN(d.getTime())) {
      const formattedDate = d.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })
      if (timeMatch) {
        let h = parseInt(timeMatch[1], 10)
        const m = timeMatch[2]
        const ampm = timeMatch[3]?.toLowerCase()
        if (ampm === 'pm' && h < 12) h += 12
        if (ampm === 'am' && h === 12) h = 0
        return `${formattedDate}, ${String(h).padStart(2, '0')}:${m}`
      }
      return formattedDate
    }
    return dateStr
  } catch {
    return dateStr
  }
}
// Reschedule Modal state & handlers
const selectedReschedulePost = ref<Post | null>(null)
const isRescheduleModalOpen = ref(false)

const openRescheduleModal = (post: Post) => {
  selectedReschedulePost.value = post
  isRescheduleModalOpen.value = true
}

const handleCancelScheduleDirect = async (post: Post) => {
  if (confirm(`Batalkan jadwal untuk "${post.title}" dan kembalikan ke Draf?`)) {
    await postStore.cancelSchedule(post.id)
  }
}

const handlePublishNowDirect = async (post: Post) => {
  if (confirm(`Tayangkan "${post.title}" SEKARANG juga ke website publik?`)) {
    await postStore.publishNow(post.id)
  }
}

// Article Survey Modal state
const selectedSurveyPost = ref<Post | null>(null)
const isSurveyModalOpen = ref(false)

const openSurveyModal = (post: Post) => {
  selectedSurveyPost.value = post
  isSurveyModalOpen.value = true
}
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xs overflow-hidden w-full">
    <!-- Top Table Control Bar -->
    <div class="px-4 py-3 bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs select-none">
      <!-- Left: View Mode Toggle (3 Pilihan Tampilan) -->
      <div class="flex items-center gap-2 flex-wrap">
        <span class="font-medium text-slate-600 dark:text-slate-300">Pilihan Tampilan:</span>
        <div class="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-0.5 shadow-2xs">
          <!-- Mode 1: Ringkas (Pas 1 Layar) -->
          <button 
            type="button"
            @click="viewMode = 'compact'" 
            :class="viewMode === 'compact' 
              ? 'bg-[#2271b1] text-white font-medium shadow-xs' 
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-700/60'"
            class="px-2.5 py-1.5 rounded-md text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Tampilan ringkas, rapi, dan pas 1 layar tanpa scroll ke samping"
          >
            <LayoutList class="w-3.5 h-3.5" />
            <span>Ringkas (Pas 1 Layar)</span>
          </button>

          <!-- Mode 2: Detail Vertikal (Kartu SEO) -->
          <button 
            type="button"
            @click="viewMode = 'card'" 
            :class="viewMode === 'card' 
              ? 'bg-[#2271b1] text-white font-medium shadow-xs' 
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-700/60'"
            class="px-2.5 py-1.5 rounded-md text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Tampilkan kartu Google Snippet lengkap ke bawah tanpa scroll samping"
          >
            <Sparkles class="w-3.5 h-3.5" />
            <span>Kartu SEO (Vertikal)</span>
          </button>

          <!-- Mode 3: View Sebelumnya (Tabel Kolom Lengkap Horizontal) -->
          <button 
            type="button"
            @click="viewMode = 'columns'" 
            :class="viewMode === 'columns' 
              ? 'bg-[#2271b1] text-white font-medium shadow-xs' 
              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-700/60'"
            class="px-2.5 py-1.5 rounded-md text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Tampilkan view kolom tabel lengkap sebelumnya (Kata Kunci, SEO Title, Meta Desc, Tags)"
          >
            <Columns class="w-3.5 h-3.5" />
            <span>Kolom Lengkap (View Sebelumnya)</span>
          </button>
        </div>
      </div>

      <!-- Right: Per Page & Selection Counter -->
      <div class="flex items-center gap-4 text-slate-500 dark:text-slate-400">
        <span v-if="postStore.selectedPostIds.length" class="text-blue-600 font-semibold bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200 dark:bg-blue-950/40 dark:border-blue-900/60">
          ✓ {{ postStore.selectedPostIds.length }} artikel dipilih
        </span>

        <div class="flex items-center gap-2">
          <span>Baris:</span>
          <select 
            v-model="postStore.filters.perPage" 
            @change="postStore.filters.page = 1"
            class="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded px-2 py-1 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-[#2271b1]"
          >
            <option :value="10">10</option>
            <option :value="20">20</option>
            <option :value="50">50</option>
          </select>
        </div>
      </div>
    </div>

    <!-- Table Container -->
    <div :class="viewMode === 'columns' ? 'overflow-x-auto min-h-[360px]' : 'w-full overflow-hidden'">
      <table class="w-full text-left border-collapse text-xs">
        <!-- Table Header (Sticky) -->
        <thead class="sticky top-0 bg-slate-100/95 dark:bg-slate-900/95 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 select-none z-10">
          <tr>
            <!-- Checkbox -->
            <th class="w-10 px-3 py-3 text-center">
              <input 
                type="checkbox" 
                :checked="isAllSelected"
                @change="toggleSelectAll"
                class="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
              />
            </th>

            <!-- Judul Artikel -->
            <th class="px-3 py-3 font-semibold text-slate-800 dark:text-slate-200" :class="viewMode === 'columns' ? 'min-w-[280px]' : ''">
              Judul Artikel
            </th>

            <!-- Kategori -->
            <th class="px-3 py-3 font-semibold text-slate-800 dark:text-slate-200" :class="viewMode === 'columns' ? 'min-w-[120px]' : 'w-28'">
              Kategori
            </th>

            <!-- Penulis -->
            <th class="px-3 py-3 font-semibold text-slate-800 dark:text-slate-200" :class="viewMode === 'columns' ? 'min-w-[110px]' : 'w-28'">
              Penulis
            </th>

            <!-- Views / Pembaca (Sortable) -->
            <th 
              @click="postStore.toggleSortByViews()"
              class="px-3 py-3 font-semibold text-slate-800 dark:text-slate-200 text-center cursor-pointer hover:bg-slate-200/60 transition-colors group/viewhdr select-none dark:hover:bg-slate-700"
              :class="viewMode === 'columns' ? 'min-w-[105px]' : 'w-24'"
              title="Klik untuk mengurutkan berdasarkan Views / pembaca terbanyak"
            >
              <div class="inline-flex items-center justify-center gap-1">
                <span>Views</span>
                <Eye class="w-3.5 h-3.5 text-blue-600 group-hover/viewhdr:scale-110 transition-transform" />
                <span v-if="postStore.filters.sortBy === 'views'" class="text-[11px] text-blue-600 font-semibold">
                  {{ postStore.filters.sortOrder === 'desc' ? '▼' : '▲' }}
                </span>
                <ArrowUpDown v-else class="w-3 h-3 text-slate-400 opacity-60 group-hover/viewhdr:opacity-100" />
              </div>
            </th>

            <!-- Kuisioner Pembaca -->
            <th class="px-3 py-3 font-semibold text-slate-800 dark:text-slate-200 text-center" :class="viewMode === 'columns' ? 'min-w-[95px]' : 'w-24'" title="Jumlah jawaban kuisioner pembaca">
              <div class="inline-flex items-center justify-center gap-1">
                <ClipboardList class="w-3.5 h-3.5 text-[#E3000F]" />
                <span>Kuisioner</span>
              </div>
            </th>

            <!-- Skor SEO -->
            <th class="px-3 py-3 font-semibold text-slate-800 dark:text-slate-200 text-center" :class="viewMode === 'columns' ? 'w-24' : 'w-28'" title="Skor SEO & Keterbacaan Yoast">
              {{ viewMode === 'columns' ? 'Skor SEO' : 'SEO / Baca' }}
            </th>

            <!-- Skor Keterbacaan (Mode Kolom Sebelumnya) -->
            <th v-if="viewMode === 'columns'" class="px-3 py-3 font-semibold text-slate-800 dark:text-slate-200 text-center w-24">
              Keterbacaan
            </th>

            <!-- Kolom Ekstra Khusus View Sebelumnya (Mode Kolom Lengkap) -->
            <template v-if="viewMode === 'columns'">
              <th class="px-3 py-3 font-semibold text-slate-800 min-w-[130px] dark:text-slate-100">
                Kata Kunci (Focus)
              </th>
              <th class="px-3 py-3 font-semibold text-slate-800 min-w-[180px] dark:text-slate-100">
                SEO Title
              </th>
              <th class="px-3 py-3 font-semibold text-slate-800 min-w-[220px] dark:text-slate-100">
                Meta Description
              </th>
              <th class="px-3 py-3 font-semibold text-slate-800 min-w-[140px] dark:text-slate-100">
                Tags
              </th>
            </template>

            <!-- Status Indeks -->
            <th class="px-3 py-3 font-semibold text-slate-800 dark:text-slate-200 text-center" :class="viewMode === 'columns' ? 'w-24' : 'w-24'">
              Status Indeks
            </th>

            <!-- Tanggal -->
            <th class="px-3 py-3 font-semibold text-slate-800 dark:text-slate-200" :class="viewMode === 'columns' ? 'min-w-[120px]' : 'w-24'">
              Tanggal
            </th>
          </tr>
        </thead>

        <!-- Table Body -->
        <tbody class="divide-y divide-slate-100 dark:divide-slate-800/80">
          <template v-for="post in postStore.paginatedPosts" :key="post.id">
            <!-- Main Article Row -->
            <tr 
              class="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group"
              :class="{ 'bg-blue-50/40 dark:bg-blue-950/30': postStore.selectedPostIds.includes(post.id) }"
            >
              <!-- Checkbox -->
              <td class="px-3 py-3 text-center align-top">
                <input 
                  type="checkbox" 
                  :checked="postStore.selectedPostIds.includes(post.id)"
                  @change="toggleSelectPost(post.id)"
                  class="rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer mt-1 bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
                />
              </td>

              <!-- Judul Artikel & Actions -->
              <td class="px-3 py-3 align-top min-w-0">
                <div class="flex items-start gap-3">
                  <!-- Thumbnail Cover Artikel -->
                  <div class="w-10 h-10 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 shrink-0 shadow-2xs mt-0.5">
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
                        class="font-semibold text-xs sm:text-sm text-slate-900 dark:text-slate-100 hover:text-[#2271b1] dark:hover:text-blue-400 hover:underline leading-snug cursor-pointer line-clamp-2"
                        :title="post.title"
                      >
                        {{ post.title }}
                      </a>

                      <!-- Status Pill if not Published -->
                      <span 
                        v-if="post.status !== 'Published'" 
                        class="inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0"
                        :class="post.status === 'Scheduled' 
                          ? 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/60' 
                          : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60'"
                      >
                        {{ post.status === 'Scheduled' ? 'Terjadwal' : (post.status === 'Draft' ? 'Draf' : post.status) }}
                      </span>
                    </div>

                    <!-- Quick Focus Keyword Pill (jika ada) -->
                    <div v-if="post.focusKeyword && viewMode !== 'columns'" class="flex items-center gap-1.5 text-[11px]">
                      <span class="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 rounded-md border border-blue-200/80 dark:border-blue-800/60">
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
                        :href="getPostViewUrl(post)" 
                        target="_blank" 
                        rel="noopener"
                        class="text-slate-500 hover:text-slate-800 hover:underline flex items-center gap-0.5 dark:text-slate-400 dark:hover:text-white"
                      >
                        <span>Lihat</span>
                        <ExternalLink class="w-2.5 h-2.5" />
                      </a>

                      <!-- Khusus Status Terjadwal: Atur Ulang & Batalkan Jadwal -->
                      <template v-if="post.status === 'Scheduled'">
                        <span>|</span>
                        <button 
                          @click="openRescheduleModal(post)"
                          class="text-purple-600 dark:text-purple-400 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                          title="Atur ulang tanggal dan jam tayang"
                        >
                          <Clock class="w-3 h-3" />
                          <span>Atur Ulang Jadwal</span>
                        </button>
                        <span>|</span>
                        <button 
                          @click="handleCancelScheduleDirect(post)"
                          class="text-amber-600 dark:text-amber-400 hover:underline font-medium flex items-center gap-1 cursor-pointer"
                          title="Batalkan jadwal dan kembalikan ke draf"
                        >
                          <CalendarX class="w-3 h-3" />
                          <span>Batalkan Jadwal</span>
                        </button>
                        <span>|</span>
                        <button 
                          @click="handlePublishNowDirect(post)"
                          class="text-emerald-600 dark:text-emerald-400 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                          title="Terbitkan sekarang ke website tanpa menunggu"
                        >
                          <Send class="w-3 h-3" />
                          <span>Tayang Sekarang</span>
                        </button>
                      </template>

                      <!-- Khusus Status Draf: Terbitkan Sekarang & Jadwalkan -->
                      <template v-if="post.status === 'Draft'">
                        <span>|</span>
                        <button 
                          @click="handlePublishNowDirect(post)"
                          class="text-emerald-600 dark:text-emerald-400 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                          title="Terbitkan draf ini sekarang juga ke website"
                        >
                          <Send class="w-3 h-3" />
                          <span>Terbitkan Sekarang</span>
                        </button>
                        <span>|</span>
                        <button 
                          @click="openRescheduleModal(post)"
                          class="text-purple-600 dark:text-purple-400 hover:underline font-medium flex items-center gap-1 cursor-pointer"
                          title="Atur jadwal penerbitan untuk draf ini"
                        >
                          <Clock class="w-3 h-3" />
                          <span>Jadwalkan</span>
                        </button>
                      </template>
                      <template v-if="viewMode === 'compact'">
                        <span>|</span>
                        <!-- Toggle Detail SEO Button -->
                        <button 
                          @click="toggleExpandRow(post.id)"
                          class="text-slate-500 hover:text-blue-700 font-medium flex items-center gap-0.5 cursor-pointer dark:text-slate-400"
                          :class="{ 'text-blue-600 font-semibold': isRowExpanded(post.id) }"
                        >
                          <span>{{ isRowExpanded(post.id) ? 'Tutup SEO' : 'Detail SEO' }}</span>
                          <ChevronUp v-if="isRowExpanded(post.id)" class="w-3 h-3" />
                          <ChevronDown v-else class="w-3 h-3" />
                        </button>
                      </template>
                    </div>
                  </div>
                </div>
              </td>

              <!-- Kategori -->
              <td class="px-3 py-3 align-top" :class="viewMode === 'columns' ? '' : 'w-28'">
                <div v-if="post.categories && post.categories.length" class="flex flex-wrap gap-1">
                  <span 
                    v-for="cat in post.categories" 
                    :key="cat"
                    class="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700"
                  >
                    {{ cat }}
                  </span>
                </div>
                <span v-else class="text-slate-400 italic text-[11px]">—</span>
              </td>

              <!-- Penulis -->
              <td class="px-3 py-3 align-top text-slate-600 text-[11px] dark:text-slate-300" :class="viewMode === 'columns' ? 'whitespace-nowrap' : 'w-28'">
                <span class="font-medium text-slate-700 dark:text-slate-300 block truncate" :title="post.author">
                  {{ post.author }}
                </span>
              </td>

              <!-- Views / Pembaca (Views Count Column) -->
              <td class="px-3 py-3 align-top text-center whitespace-nowrap" :class="viewMode === 'columns' ? '' : 'w-24'">
                <div 
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-all"
                  :class="post.views && post.views > 0
                    ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60 shadow-2xs' 
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-200/60 dark:border-slate-700'"
                  :title="`${post.views || 0} views tercatat`"
                >
                  <Eye class="w-3 h-3" :class="post.views && post.views > 0 ? 'text-blue-500' : 'text-slate-400'" />
                  <span>{{ formatViews(post.views) }}</span>
                </div>
              </td>

              <!-- Kuisioner Pembaca -->
              <td class="px-3 py-3 align-top text-center whitespace-nowrap" :class="viewMode === 'columns' ? '' : 'w-24'">
                <button
                  type="button"
                  @click="openSurveyModal(post)"
                  class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer"
                  :class="post.surveyResponsesCount && post.surveyResponsesCount > 0
                    ? 'bg-rose-50 dark:bg-rose-950/40 text-[#E3000F] border border-rose-200 dark:border-rose-800/60 hover:bg-rose-100 shadow-2xs'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500 border border-slate-200/60 dark:border-slate-700 hover:text-slate-600'"
                  :title="`Lihat ${post.surveyResponsesCount || 0} respon kuisioner artikel ini`"
                >
                  <ClipboardList class="w-3 h-3" :class="post.surveyResponsesCount && post.surveyResponsesCount > 0 ? 'text-[#E3000F]' : 'text-slate-400'" />
                  <span>{{ post.surveyResponsesCount || 0 }}</span>
                </button>
              </td>

              <!-- Skor SEO (Ringkas vs Kolom Penuh) -->
              <td class="px-3 py-3 align-top text-center" :class="viewMode === 'columns' ? 'w-24' : 'w-28'">
                <!-- Mode Kolom Lengkap: Tampilkan ScoreBadge SEO saja (Keterbacaan punya kolom sendiri) -->
                <div v-if="viewMode === 'columns'" class="relative group/seo inline-block">
                  <ScoreBadge :score="post.seoScore" type="seo" size="sm" class="cursor-pointer" />
                </div>

                <!-- Mode Ringkas / Card: Tampilkan SEO & Keterbacaan berdampingan -->
                <div v-else class="inline-flex items-center gap-1.5 justify-center">
                  <!-- SEO Badge with hover tooltip -->
                  <div class="relative group/seo inline-block">
                    <ScoreBadge :score="post.seoScore" type="seo" size="sm" class="cursor-pointer" />
                    <!-- Floating SEO Tooltip -->
                    <div class="hidden group-hover/seo:block absolute z-30 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-2.5 bg-slate-900/95 text-white text-[11px] rounded-lg shadow-xl backdrop-blur-xs text-left pointer-events-none transition-all">
                      <div class="font-semibold text-emerald-400 mb-1 flex items-center justify-between border-b border-slate-800 pb-1">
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
                      <span class="font-semibold text-white">{{ post.readabilityScore || 0 }}/100</span>
                      <div class="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900/95"></div>
                    </div>
                  </div>
                </div>
              </td>

              <!-- Skor Keterbacaan (Khusus Mode Kolom Sebelumnya) -->
              <td v-if="viewMode === 'columns'" class="px-3 py-3 align-top text-center w-24">
                <ScoreBadge :score="post.readabilityScore" type="readability" size="sm" />
              </td>

              <!-- Kolom Tambahan Khusus Mode Kolom Lengkap Sebelumnya -->
              <template v-if="viewMode === 'columns'">
                <!-- Kata Kunci (Focus) -->
                <td class="px-3 py-3 align-top text-slate-700 text-[11px] dark:text-slate-300">
                  <span v-if="post.focusKeyword" class="font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800/60">
                    {{ post.focusKeyword }}
                  </span>
                  <span v-else class="text-slate-400 italic">—</span>
                </td>

                <!-- SEO Title -->
                <td class="px-3 py-3 align-top text-slate-700 dark:text-slate-200 text-[11px] leading-relaxed max-w-xs">
                  <span class="line-clamp-2 font-medium" :title="post.seoTitle">
                    {{ post.seoTitle || post.title }}
                  </span>
                </td>

                <!-- Meta Description -->
                <td class="px-3 py-3 align-top text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed max-w-xs">
                  <span class="line-clamp-2" :title="post.metaDescription">
                    {{ post.metaDescription || '—' }}
                  </span>
                </td>

                <!-- Tags -->
                <td class="px-3 py-3 align-top text-slate-600 dark:text-slate-300">
                  <div v-if="post.tags && post.tags.length" class="flex flex-wrap gap-1">
                    <span 
                      v-for="t in post.tags" 
                      :key="t"
                      class="inline-block px-1.5 py-0.5 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded text-[10px] border border-slate-200 dark:border-slate-700"
                    >
                      #{{ t }}
                    </span>
                  </div>
                  <span v-else class="text-slate-400 italic">—</span>
                </td>
              </template>

              <!-- Status Indeks -->
              <td class="px-3 py-3 align-top text-center whitespace-nowrap" :class="viewMode === 'columns' ? 'w-24' : 'w-24'">
                <span 
                  class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold inline-block"
                  :class="post.indexStatus === 'Indexed' 
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60' 
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700'"
                >
                  {{ post.indexStatus }}
                </span>
              </td>

              <!-- Tanggal Publikasi -->
              <td class="px-3 py-3 align-top text-slate-600 text-[11px] whitespace-nowrap dark:text-slate-300" :class="viewMode === 'columns' ? 'min-w-[120px]' : 'w-24'">
                <div class="font-medium text-slate-800 dark:text-slate-200">{{ formatDate(post.date) }}</div>
                <div class="text-[10px]">
                  <span v-if="post.status === 'Scheduled'" class="text-purple-600 dark:text-purple-400 font-semibold">Terjadwal</span>
                  <span v-else-if="post.status === 'Published'" class="text-slate-400">Terbit</span>
                  <span v-else-if="post.status === 'Draft'" class="text-amber-600 dark:text-amber-400 font-medium">Draf</span>
                  <span v-else class="text-slate-400">{{ post.status }}</span>
                </div>
                <!-- Tombol Cepat Jadwal di Kolom Tanggal -->
                <div v-if="post.status === 'Scheduled'" class="mt-1 flex items-center gap-1">
                  <button
                    @click="openRescheduleModal(post)"
                    class="px-1.5 py-0.5 text-[10px] bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 rounded hover:bg-purple-100 dark:hover:bg-purple-900/40 flex items-center gap-1 cursor-pointer transition-colors"
                    title="Ubah jam atau tanggal publikasi"
                  >
                    <Clock class="w-2.5 h-2.5" />
                    <span>Ubah Jadwal</span>
                  </button>
                </div>
                <!-- Tombol Cepat Terbitkan di Kolom Tanggal untuk Draf -->
                <div v-if="post.status === 'Draft'" class="mt-1 flex items-center gap-1">
                  <button
                    @click="handlePublishNowDirect(post)"
                    class="px-1.5 py-0.5 text-[10px] bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded hover:bg-emerald-100 dark:hover:bg-emerald-900/40 flex items-center gap-1 cursor-pointer transition-colors font-medium"
                    title="Terbitkan artikel ini sekarang ke website"
                  >
                    <Send class="w-2.5 h-2.5" />
                    <span>Terbitkan</span>
                  </button>
                </div>
              </td>
            </tr>

            <!-- Expandable SEO Detail Panel (Khusus Mode Card / saat klik tombol 'Detail SEO') -->
            <tr v-if="viewMode !== 'columns' && isRowExpanded(post.id)" class="bg-slate-50/70 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800">
              <td colspan="9" class="px-4 py-3">
                <div class="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-3 shadow-2xs grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
                  <!-- Left: Google Search Snippet Preview (7 cols) -->
                  <div class="md:col-span-7 space-y-1">
                    <div class="text-[10px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Sparkles class="w-3 h-3 text-blue-500" />
                      <span>Pratinjau Google Search</span>
                    </div>
                    <div class="text-[11px] text-emerald-700 dark:text-emerald-400 font-mono truncate">
                      kencanaindonesia.co.id &rsaquo; berita &rsaquo; {{ post.slug }}
                    </div>
                    <div class="text-xs font-semibold text-blue-700 dark:text-blue-400 leading-snug line-clamp-1">
                      {{ post.seoTitle || post.title }}
                    </div>
                    <div class="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                      {{ post.metaDescription || 'Belum ada meta description. Mesin pencari akan otomatis mengambil kutipan awal dari isi konten artikel.' }}
                    </div>
                  </div>

                  <!-- Right: Parameters & Tags (5 cols) -->
                  <div class="md:col-span-5 md:border-l md:border-slate-100 dark:md:border-slate-700 md:pl-3 space-y-1.5 text-[11px]">
                    <div class="flex items-center justify-between">
                      <span class="text-slate-500 dark:text-slate-400">Kata Kunci Utama:</span>
                      <span v-if="post.focusKeyword" class="font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 dark:bg-blue-950/40 dark:border-blue-900/60 dark:text-blue-300">
                        🎯 {{ post.focusKeyword }}
                      </span>
                      <span v-else class="text-slate-400 italic">Belum diisi</span>
                    </div>

                    <div class="flex items-center justify-between">
                      <span class="text-slate-500 dark:text-slate-400">Robots Meta:</span>
                      <span class="font-mono text-slate-700 dark:text-slate-200 font-medium">{{ post.robotsMeta || 'index, follow' }}</span>
                    </div>

                    <div class="flex items-start justify-between gap-2">
                      <span class="text-slate-500 shrink-0 dark:text-slate-400">Tags:</span>
                      <div v-if="post.tags && post.tags.length" class="flex flex-wrap gap-1 justify-end">
                        <span v-for="t in post.tags" :key="t" class="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded text-[10px]">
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
            <td :colspan="viewMode === 'columns' ? 13 : 9" class="text-center py-12 text-slate-500 text-sm dark:text-slate-400">
              <div class="flex flex-col items-center justify-center space-y-2">
                <FileText class="w-8 h-8 text-slate-300" />
                <p class="font-medium text-slate-600 dark:text-slate-300">Tidak ada artikel yang sesuai dengan filter.</p>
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
    <div class="px-4 py-3 bg-slate-50/80 dark:bg-slate-800/60 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-300 select-none">
      <!-- Total items count -->
      <div>
        <span>Total <strong>{{ postStore.filteredPosts.length }}</strong> artikel ditemukan</span>
      </div>

      <!-- Pagination Buttons -->
      <div class="flex items-center space-x-1.5">
        <button 
          @click="postStore.filters.page = 1"
          :disabled="postStore.filters.page <= 1"
          class="p-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer text-slate-700 dark:text-slate-200"
          title="Halaman Pertama"
        >
          <ChevronsLeft class="w-3.5 h-3.5" />
        </button>

        <button 
          @click="postStore.filters.page--"
          :disabled="postStore.filters.page <= 1"
          class="p-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer text-slate-700 dark:text-slate-200"
          title="Halaman Sebelumnya"
        >
          <ChevronLeft class="w-3.5 h-3.5" />
        </button>

        <div class="flex items-center space-x-1 px-2 font-medium">
          <span class="text-slate-500 dark:text-slate-400">Hal</span>
          <span class="font-semibold text-slate-800 dark:text-slate-100">{{ postStore.filters.page }}</span>
          <span class="text-slate-400">/</span>
          <span class="font-semibold text-slate-800 dark:text-slate-100">{{ postStore.totalPages }}</span>
        </div>

        <button 
          @click="postStore.filters.page++"
          :disabled="postStore.filters.page >= postStore.totalPages"
          class="p-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer text-slate-700 dark:text-slate-200"
          title="Halaman Berikutnya"
        >
          <ChevronRight class="w-3.5 h-3.5" />
        </button>

        <button 
          @click="postStore.filters.page = postStore.totalPages"
          :disabled="postStore.filters.page >= postStore.totalPages"
          class="p-1.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer text-slate-700 dark:text-slate-200"
          title="Halaman Terakhir"
        >
          <ChevronsRight class="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
    <!-- Reschedule / Cancel Schedule Modal -->
    <RescheduleModal 
      :post="selectedReschedulePost"
      :is-open="isRescheduleModalOpen"
      @close="isRescheduleModalOpen = false; selectedReschedulePost = null"
    />

    <!-- Article Survey Detail Modal -->
    <ArticleSurveyModal
      :is-open="isSurveyModalOpen"
      :article-id="selectedSurveyPost?.id ?? null"
      :article-title="selectedSurveyPost?.title"
      @close="isSurveyModalOpen = false; selectedSurveyPost = null"
    />
  </div>
</template>
