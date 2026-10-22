<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, unref, watch } from 'vue'
import { ArrowLeft, ArrowRight, Calendar, ArrowUpDown, Search, X } from 'lucide-vue-next'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from '~/composables/useI18n'
import { useHeroScroll } from '~/composables/useHeroScroll'

const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()
const isEn = computed(() => locale.value === 'en')
useHeroScroll('#articles-content')

definePageMeta({
  alias: ['/articles']
})
const { articles } = await useArticles()

useHead({
  title: computed(() => `${t('articles.title', {}, 'Berita')} - ${isEn.value ? 'Kencana Lightweight Steel Expert' : 'Kencana Ahlinya Baja Ringan'}`),
  meta: [
    { name: 'description', content: computed(() => t('articles.subtitle', {}, 'Temukan berita terbaru dari kami. Artikel edukatif, tips konstruksi, dan kabar terkini dari PT Kencana Maju Bersama.')) },
    { property: 'og:image', content: '/assets/img/hero-berita.jpg' }
  ],
})

const categories = computed(() => {
  const list = unref(articles) || []
  const cats = new Set(list.map((a: any) => a.category).filter(Boolean))
  return [
    { id: 'all', label: t('articles.view_all', {}, 'Semua Berita') },
    ...Array.from(cats).sort().map(cat => ({ id: cat, label: cat }))
  ]
})

const activeCategory = ref('all')
const searchQuery = ref((route.query.q as string) || (route.query.search as string) || '')
const sortField = ref<'date' | 'name'>('date')
const sortOrder = ref<'desc' | 'asc'>('desc')
const currentPage = ref(1)
const perPage = 12 // 3 baris x 4 kolom = 12 artikel per halaman

// Reset category, search & page when locale changes
watch(locale, () => {
  activeCategory.value = 'all'
  searchQuery.value = ''
  currentPage.value = 1
})

// Sync search query with URL query params (debounced to avoid router thrashing while typing)
let searchDebounceTimer: ReturnType<typeof setTimeout> | null = null
watch(searchQuery, (newVal) => {
  currentPage.value = 1
  if (import.meta.client) {
    if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
    searchDebounceTimer = setTimeout(() => {
      const query = { ...route.query }
      const trimmed = (newVal || '').trim()
      if (trimmed) {
        query.q = trimmed
      } else {
        delete query.q
        delete query.search
      }
      router.replace({ query }).catch(() => {})
    }, 250)
  }
})

watch(() => route.query.q, (newQ) => {
  const val = typeof newQ === 'string' ? newQ : ''
  if (val !== searchQuery.value) {
    searchQuery.value = val
  }
})

const clearSearch = () => {
  searchQuery.value = ''
  currentPage.value = 1
}

// Memoized timestamp map agar proses sorting puluhan/ratusan artikel instan tanpa membebani thread
const articleTimestamps = computed(() => {
  const map = new Map<number | string, number>()
  const list = unref(articles) || []
  for (const a of list) {
    const raw = a.rawDate || a.published_at || a.date || a.created_at
    map.set(a.id, raw ? new Date(raw).getTime() : 0)
  }
  return map
})

const filteredArticles = computed(() => {
  let list = [...(unref(articles) || [])] as any[]

  if (activeCategory.value !== 'all') {
    list = list.filter((a: any) => a.category === activeCategory.value)
  }

  const q = searchQuery.value.trim().toLowerCase()
  if (q) {
    const terms = q.split(/\s+/).filter(Boolean)
    list = list.filter((a: any) => {
      const title = (a.title || '').toLowerCase()
      const excerpt = (a.excerpt || '').toLowerCase()
      const category = (a.category || '').toLowerCase()
      const combined = `${title} ${excerpt} ${category}`
      return terms.every(term => combined.includes(term))
    })
  }

  const tsMap = articleTimestamps.value
  list.sort((a: any, b: any) => {
    if (sortField.value === 'name') {
      const diff = (a.title || '').localeCompare(b.title || '', 'id')
      return sortOrder.value === 'asc' ? diff : -diff
    } else {
      const timeA = tsMap.get(a.id) || 0
      const timeB = tsMap.get(b.id) || 0
      const diff = timeA - timeB
      return sortOrder.value === 'desc' ? -diff : diff
    }
  })

  return list
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredArticles.value.length / perPage)))

// Format pagination ringkas standar (misal: 1 2 3 4 5 ... 24)
type PageItem = number | string
const visiblePages = computed<PageItem[]>(() => {
  const total = totalPages.value
  const current = currentPage.value

  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  if (current <= 4) {
    return [1, 2, 3, 4, 5, '...', total]
  }

  if (current >= total - 3) {
    return [1, '...', total - 4, total - 3, total - 2, total - 1, total]
  }

  return [1, '...', current - 1, current, current + 1, '...', total]
})

const paginatedArticles = computed(() => {
  const start = (currentPage.value - 1) * perPage
  return filteredArticles.value.slice(start, start + perPage)
})

const scrollToArticles = () => {
  if (!import.meta.client) return
  const el = document.getElementById('articles-content')
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

const setCategory = (cat: string) => {
  activeCategory.value = cat
  currentPage.value = 1
  scrollToArticles()
}

const goToPage = (page: number) => {
  if (page < 1 || page > totalPages.value) return
  currentPage.value = page
  scrollToArticles()
}

const setSortByDate = () => {
  if (sortField.value === 'date') {
    sortOrder.value = sortOrder.value === 'desc' ? 'asc' : 'desc'
  } else {
    sortField.value = 'date'
    sortOrder.value = 'desc'
  }
  currentPage.value = 1
}

const setSortByName = () => {
  if (sortField.value === 'name') {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = 'name'
    sortOrder.value = 'asc'
  }
  currentPage.value = 1
}

const toggleSortOrder = () => {
  sortOrder.value = sortOrder.value === 'desc' ? 'asc' : 'desc'
  currentPage.value = 1
}

const sortLabel = computed(() => {
  if (sortField.value === 'date') {
    return sortOrder.value === 'desc'
      ? t('articles.sort_newest', {}, 'Terbaru ke terlama')
      : t('articles.sort_oldest', {}, 'Terlama ke terbaru')
  }
  return sortOrder.value === 'asc' ? 'A \u2192 Z' : 'Z \u2192 A'
})
const heroFan = ref<HTMLElement | null>(null)
let fanTimer: ReturnType<typeof setTimeout> | null = null
let fanRaf = 0
let resizeCleanup: (() => void) | null = null

onMounted(() => {
  const el = heroFan.value
  if (!el) return

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce) {
    el.style.clipPath = 'none'
    return
  }

  const DELAY = 60        // ms jeda singkat agar DOM stabil sebelum sweep
  const DURATION = 1350   // ms (durasi pas: anggun, natural, dan tidak lambat)
  const MAX_ANGLE = 92    // derajat ke kiri & kanan
  const STEPS = 28        // resolusi lengkungan halus dan sangat efisien di GPU

  // Kurva ease-out cubic yang sangat halus dan organik
  const ease = (t: number) => 1 - Math.pow(1 - t, 3)

  // Cache dimensi SEKALI saja di luar loop frame untuk 100% mencegah Forced Reflow / Layout Thrashing
  let w = el.offsetWidth || window.innerWidth
  let h = el.offsetHeight || 500
  let R = Math.hypot(w, h) * 1.25
  let cx = w / 2

  const updateDimensions = () => {
    if (!el) return
    w = el.offsetWidth || window.innerWidth
    h = el.offsetHeight || 500
    R = Math.hypot(w, h) * 1.25
    cx = w / 2
  }

  window.addEventListener('resize', updateDimensions, { passive: true })
  resizeCleanup = () => window.removeEventListener('resize', updateDimensions)

  const draw = (deg: number) => {
    const pts = [`${cx}px ${h}px`] // titik putar: bawah tengah
    for (let i = 0; i <= STEPS; i++) {
      const a = ((-deg + (2 * deg * i) / STEPS) * Math.PI) / 180
      pts.push(`${(cx + R * Math.sin(a)).toFixed(1)}px ${(h - R * Math.cos(a)).toFixed(1)}px`)
    }
    el.style.clipPath = `polygon(${pts.join(',')})`
  }

  draw(0)
  fanTimer = setTimeout(() => {
    const start = performance.now()
    const tick = (now: number) => {
      const p = Math.min((now - start) / DURATION, 1)
      if (p < 1) {
        draw(MAX_ANGLE * ease(p))
        fanRaf = requestAnimationFrame(tick)
      } else {
        el.style.clipPath = 'none'
        if (resizeCleanup) {
          resizeCleanup()
          resizeCleanup = null
        }
      }
    }
    fanRaf = requestAnimationFrame(tick)
  }, DELAY)
})

onUnmounted(() => {
  if (fanTimer) clearTimeout(fanTimer)
  if (fanRaf) cancelAnimationFrame(fanRaf)
  if (resizeCleanup) {
    resizeCleanup()
    resizeCleanup = null
  }
})
</script>

<style scoped>
/* ===== GELOMBANG BAWAH (tetap bergerak terus dengan gerakan halus alami) ===== */
.fan-blade {
  transform-box: fill-box;
  transform-origin: 50% 100%;
  animation: fan-wave 5s ease-in-out infinite;
  will-change: transform;
}
.fan-blade-2 { animation-delay: .35s; }

@keyframes fan-wave {
  0%, 100% { transform: scaleY(1) skewX(0deg); }
  50%      { transform: scaleY(1.05) skewX(-0.8deg); }
}

/* ===== KIPAS TERBUKA: kondisi awal tertutup (titik bawah tengah), dianimasikan lewat JS ===== */
.hero-fan {
  clip-path: polygon(50% 100%, 50% 100%, 50% 100%);
  will-change: clip-path;
  transform: translateZ(0);
}

/* ===== FADE GELAP -> TERANG ===== */
.hero-dim {
  background: #000;
  animation: dim-out 2.4s ease-in-out 0.1s both;
}

@keyframes dim-out {
  0%   { opacity: 1; }
  100% { opacity: 0; }
}

/* ===== TEKS MUNCUL SETELAH KIPAS HAMPIR TERBUKA ===== */
.hero-text {
  opacity: 0;
  transform: translateY(20px);
  animation: hero-text-in 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.65s forwards;
}
.hero-text-2 { animation-delay: 0.85s; }

@keyframes hero-text-in {
  to { opacity: 1; transform: translateY(0); }
}

/* ===== GELOMBANG PUTIH NAIK SETELAH KIPAS TERBUKA ===== */
.hero-wave {
  animation: wave-in 0.8s cubic-bezier(0.22, 1, 0.36, 1) 0.75s both;
}

@keyframes wave-in {
  from { transform: translateY(100%); opacity: 0; }
  to   { transform: translateY(0); opacity: 1; }
}

/* ===== REDUCED MOTION ===== */
@media (prefers-reduced-motion: reduce) {
  .fan-blade { animation: none; }
  .hero-fan { clip-path: none; }
  .hero-dim { animation: none; opacity: 0; }
  .hero-text { animation: none; opacity: 1; transform: none; }
  .hero-wave { animation: none; }
}
</style>


<template>
  <div class="font-sans bg-white min-h-screen">

<!-- ========== HERO SECTION ========== -->
<section class="relative w-full h-[70dvh] min-h-[440px] sm:h-[75dvh] sm:min-h-[500px] md:h-[100dvh] md:min-h-[580px] bg-white overflow-hidden group/hero">

  <!-- Wrapper kipas -->
  <div ref="heroFan" class="hero-fan absolute inset-0 bg-neutral-900">
    <img
      src="/assets/img/hero-berita.webp"
      :alt="isEn ? 'PT Kencana Maju Bersama News' : 'Berita PT Kencana Maju Bersama'"
      class="absolute inset-0 w-full h-full object-cover object-[center_15%] sm:object-[center_20%] md:object-center pointer-events-none select-none"
      loading="eager"
    />
    <!-- Figma Standard Overlay #00000066 -->
    <div class="absolute inset-0 bg-[#00000066]" aria-hidden="true"></div>

<!-- Efek cahaya: gelap ke terang -->
<div class="hero-glow absolute inset-0 pointer-events-none" aria-hidden="true"></div>

    <!-- Hero Content Overlay -->
    <div class="absolute inset-0 z-10 flex flex-col items-center justify-center text-center">
      <div class="max-w-xl mx-auto px-4 pt-20 sm:pt-24 pb-4 sm:pb-10">
        <h1 class="hero-text text-2xl xs:text-3xl sm:text-5xl lg:text-5xl font-normal text-white tracking-normal leading-[1.2] drop-shadow-sm text-center">
          {{ t('articles.title', {}, 'Berita') }}
        </h1>
      </div>
    </div>
  </div>

  <!-- Gelombang bawah -->
  <svg
    class="hero-wave absolute bottom-[-1px] left-0 w-full h-[28px] xs:h-[36px] sm:h-[80px] lg:h-[110px] z-20 pointer-events-none overflow-visible"
    viewBox="0 0 1440 150"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <path class="fan-blade fan-blade-1"
      d="M-120,-15 Q480,95 720,150 Q960,95 1560,-15 V160 H-120 Z"
      fill="#ffffff" fill-opacity="0.35" />
    <path class="fan-blade fan-blade-2"
      d="M-120,20 Q480,110 720,150 Q960,110 1560,20 V160 H-120 Z"
      fill="#e9e9e9" fill-opacity="0.9" />
    <path
      d="M-120,55 Q480,125 720,150 Q960,125 1560,55 V160 H-120 Z"
      fill="#ffffff" />
  </svg>
</section>

    <!-- ========== BREADCRUMB ========== -->
    <div id="articles-content" class="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-2">
      <div class="flex items-center gap-1.5 text-xs sm:text-sm text-gray-500 flex-wrap">
        <NuxtLink to="/" class="hover:text-[#E3000F] transition-colors font-medium">{{ t('breadcrumb.home', {}, 'Home') }}</NuxtLink>
        <span class="text-gray-400">/</span>
        <span class="text-gray-900 font-semibold">{{ t('articles.title', {}, 'Berita') }}</span>
      </div>
    </div>

    <!-- ========== FILTER & SORT BAR ========== -->
    <div class="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-5 sm:pb-6">
      <div class="flex flex-col items-center gap-4">

        <!-- Category text tabs: scrollable horizontal on mobile, wraps on wider screens -->
        <div class="w-full flex items-center gap-x-4 sm:gap-x-5 gap-y-2 overflow-x-auto sm:overflow-visible sm:flex-wrap sm:justify-center no-scrollbar px-1 sm:px-0">
          <button
            v-for="cat in categories"
            :key="cat.id"
            type="button"
            @click="setCategory(cat.id)"
            class="shrink-0 text-xs sm:text-[13px] font-medium py-2 sm:py-0 sm:pb-0.5 border-b-2 transition-colors whitespace-nowrap cursor-pointer"
            :class="activeCategory === cat.id
              ? 'text-slate-900 border-[#E3000F]'
              : 'text-slate-500 border-transparent hover:text-slate-800'"
          >
            {{ cat.label }}
          </button>
        </div>

        <!-- Search Bar & Sort Controls Bar -->
        <div data-reveal="fade-up" class="w-full flex flex-col sm:flex-row items-center justify-between gap-3 pt-1 max-w-4xl mx-auto">
          <!-- Search Input -->
          <div class="relative w-full sm:w-80 md:w-96">
            <input
              v-model="searchQuery"
              type="text"
              :placeholder="t('articles.search_placeholder', {}, 'Cari artikel...')"
              class="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-full focus:outline-none focus:ring-2 focus:ring-[#E3000F] focus:border-transparent focus:bg-white transition-all placeholder:text-slate-400 shadow-xs"
              :aria-label="t('articles.search_placeholder', {}, 'Cari artikel...')"
            />
            <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <button
              v-if="searchQuery"
              type="button"
              @click="clearSearch"
              class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-0.5 cursor-pointer"
              :title="t('articles.clear_search', {}, 'Hapus pencarian')"
            >
              <X class="w-3.5 h-3.5" />
            </button>
          </div>

          <!-- Sort controls -->
          <div class="flex items-center gap-2 self-end sm:self-auto shrink-0">
            <!-- Sort by Date button -->
            <button
              type="button"
              @click="setSortByDate"
              :aria-pressed="sortField === 'date'"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer"
              :class="sortField === 'date'
                ? 'bg-[#E3000F] text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
              :title="t('articles.sort_date', {}, 'Urutkan berdasarkan tanggal')"
            >
              <Calendar class="w-3.5 h-3.5" />
              <span class="hidden xs:inline">{{ isEn ? 'Date' : 'Tanggal' }}</span>
              <svg v-if="sortField === 'date'" class="w-3 h-3 transition-transform" :class="sortOrder === 'asc' ? 'rotate-180' : ''" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2v8m0 0L3 7m3 3l3-3"/></svg>
            </button>

            <!-- Sort by Name button -->
            <button
              type="button"
              @click="setSortByName"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer"
              :class="sortField === 'name'
                ? 'bg-[#E3000F] text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
              :title="t('articles.sort_name', {}, 'Urutkan berdasarkan nama')"
            >
              <span>Az</span>
              <svg v-if="sortField === 'name'" class="w-3 h-3 transition-transform" :class="sortOrder === 'desc' ? 'rotate-180' : ''" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2v8m0 0L3 7m3 3l3-3"/></svg>
            </button>

            <!-- Current sort label -->
            <span class="text-[11px] text-slate-400 hidden sm:inline ml-1">{{ sortLabel }}</span>
          </div>
        </div>

        <!-- Search Status / Results Count if search active -->
        <div v-if="searchQuery.trim()" class="w-full max-w-4xl flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
          <span>
            {{ isEn 
              ? `Showing ${filteredArticles.length} result${filteredArticles.length === 1 ? '' : 's'} for "${searchQuery}"`
              : `Menampilkan ${filteredArticles.length} hasil untuk "${searchQuery}"`
            }}
            <span v-if="activeCategory !== 'all'" class="text-slate-400">
              ({{ isEn ? `category: ${activeCategory}` : `kategori: ${activeCategory}` }})
            </span>
          </span>
          <button
            type="button"
            @click="clearSearch"
            class="text-[#E3000F] hover:underline font-medium cursor-pointer"
          >
            {{ t('articles.clear_search', {}, 'Hapus pencarian') }}
          </button>
        </div>
      </div>
    </div>

    <!-- ========== ARTICLES GRID (flat card style, responsif penuh) ========== -->
    <section class="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6">
      <div
        v-if="paginatedArticles.length"
        class="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6"
      >
        <article
          v-for="article in paginatedArticles"
          :key="article.id"
          class="bg-white rounded-lg overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col group border border-slate-100"
        >
          <!-- Thumbnail (tampil gambar jika ada, atau placeholder default jika kosong) -->
          <div class="aspect-[4/3] overflow-hidden bg-slate-100 flex items-center justify-center relative">
            <template v-if="article.image && !article.image.toLowerCase().includes('logo') && !article.image.toLowerCase().includes('default')">
              <img
                :src="article.image"
                :alt="article.title"
                loading="lazy"
                decoding="async"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out transform-gpu"
                @error="(e) => { if (e && e.target) { e.target.style.display = 'none'; e.target.nextElementSibling && (e.target.nextElementSibling.style.display = 'flex'); } }"
              />
              <div class="hidden absolute inset-0 flex flex-col items-center justify-center p-6 bg-gradient-to-br from-slate-50 to-slate-200">
                <img src="/assets/img/logokmb.png" alt="KENCANA" class="h-12 w-auto object-contain" />
                <span class="mt-2 text-[10px] tracking-widest uppercase font-semibold text-slate-500">Kencana Indonesia</span>
              </div>
            </template>
            <div v-else class="w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-slate-50 to-slate-200 group-hover:scale-105 transition-transform duration-300 ease-out transform-gpu">
              <img src="/assets/img/logokmb.png" alt="KENCANA" class="h-12 w-auto object-contain drop-shadow-sm" />
              <span class="mt-2 text-[10px] tracking-widest uppercase font-semibold text-slate-500">Kencana Indonesia</span>
            </div>
          </div>

          <!-- Content -->
          <div class="p-3 sm:p-4 flex-1 flex flex-col gap-1.5 sm:gap-2">
            <div class="flex items-center justify-between text-[10px] sm:text-[11px] text-slate-400">
              <span class="font-medium text-[#E3000F] truncate max-w-[65%]">{{ article.category }}</span>
              <span class="shrink-0">{{ article.date }}</span>
            </div>
            <h2 class="text-xs sm:text-sm font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-[#E3000F] transition-colors">
              {{ article.title }}
            </h2>
            <p class="text-[11px] sm:text-xs text-slate-500 leading-relaxed line-clamp-2">
              {{ article.excerpt }}
            </p>
            <NuxtLink
              :to="`/berita/${article.slug}`"
              class="text-[11px] sm:text-xs font-semibold text-[#E3000F] hover:underline mt-auto pt-2 inline-flex items-center gap-1"
            >
              <span>{{ t('articles.read_more', {}, 'Selengkapnya') }}</span>
              <span aria-hidden="true">&rarr;</span>
            </NuxtLink>
          </div>
        </article>
      </div>

      <div v-else class="text-center py-16 sm:py-24 text-slate-400 text-sm px-4">
        <template v-if="searchQuery.trim()">
          <div class="max-w-md mx-auto space-y-3">
            <div class="w-12 h-12 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-2">
              <Search class="w-6 h-6 stroke-[1.5]" />
            </div>
            <p class="text-base font-semibold text-slate-700">
              {{ t('articles.search_no_results', {}, isEn ? 'No articles found' : 'Tidak ada artikel yang cocok') }}
            </p>
            <p class="text-xs sm:text-sm text-slate-500">
              {{ isEn
                ? `We couldn't find any articles matching "${searchQuery}".`
                : `Tidak ditemukan artikel yang cocok dengan kata kunci "${searchQuery}".`
              }}
            </p>
            <div class="pt-2 flex items-center justify-center gap-2 flex-wrap">
              <button
                v-if="activeCategory !== 'all'"
                type="button"
                @click="setCategory('all')"
                class="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-100 text-slate-700 text-xs sm:text-sm font-medium rounded-full hover:bg-slate-200 transition-colors cursor-pointer"
              >
                {{ t('articles.search_in_all', {}, isEn ? 'Search in All News' : 'Cari di Semua Berita') }}
              </button>
              <button
                type="button"
                @click="clearSearch"
                class="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#E3000F] text-white text-xs sm:text-sm font-medium rounded-full hover:bg-[#c90000] transition-colors shadow-xs cursor-pointer"
              >
                <X class="w-3.5 h-3.5" />
                {{ t('articles.clear_search', {}, isEn ? 'Clear Search' : 'Hapus Pencarian') }}
              </button>
            </div>
          </div>
        </template>
        <template v-else>
          {{ t('articles.empty', {}, 'Belum ada artikel untuk kategori ini.') }}
        </template>
      </div>
    </section>

    <!-- ========== PAGINATION ========== -->
    <section v-if="totalPages > 1" class="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-10 sm:pb-16">
      <div class="flex items-center justify-center gap-x-3 sm:gap-x-4">
        <!-- Tombol Halaman Sebelumnya -->
        <button
          v-if="currentPage > 1"
          type="button"
          @click="goToPage(currentPage - 1)"
          class="text-slate-400 hover:text-slate-700 transition-colors p-1.5 -m-1"
          :aria-label="isEn ? 'Previous page' : 'Halaman sebelumnya'"
          :title="isEn ? 'Previous page' : 'Halaman sebelumnya'"
        >
          <ArrowLeft class="w-4 h-4 sm:w-5 sm:h-5" />
        </button>

        <!-- Angka Halaman Ringkas & Titik-titik (...) -->
        <template v-for="(item, idx) in visiblePages" :key="idx">
          <span
            v-if="item === '...'"
            class="text-slate-400 select-none text-xs sm:text-sm px-1 font-medium"
          >
            ...
          </span>
          <button
            v-else
            type="button"
            @click="goToPage(Number(item))"
            class="text-sm sm:text-base leading-none transition-colors px-1.5 py-1"
            :class="currentPage === item
              ? 'text-slate-900 font-bold border-b-2 border-slate-900'
              : 'text-slate-400 hover:text-slate-600 font-medium'"
          >
            {{ item }}
          </button>
        </template>

        <!-- Tombol Halaman Berikutnya -->
        <button
          v-if="currentPage < totalPages"
          type="button"
          @click="goToPage(currentPage + 1)"
          class="text-slate-400 hover:text-slate-700 transition-colors p-1.5 -m-1 ml-1"
          :aria-label="isEn ? 'Next page' : 'Halaman berikutnya'"
          :title="isEn ? 'Next page' : 'Halaman berikutnya'"
        >
          <ArrowRight class="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      </div>
    </section>
  <!-- ========== PRE-FOOTER BANNER: MEMBANGUN NEGERI BERSAMA KENCANA ========== -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.png"
        :alt="isEn ? 'Building the Nation with KENCANA' : 'Membangun Negeri Bersama KENCANA'"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>
  </div>
</template>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
