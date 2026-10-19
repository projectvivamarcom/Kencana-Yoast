<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, unref, watch } from 'vue'
import { ArrowLeft, ArrowRight, Calendar, ArrowUpDown } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { useHeroScroll } from '~/composables/useHeroScroll'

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
const sortField = ref<'date' | 'name'>('date')
const sortOrder = ref<'desc' | 'asc'>('desc')
const currentPage = ref(1)
const perPage = 12 // 3 baris x 4 kolom = 12 artikel per halaman

// Reset category & page when locale changes
watch(locale, () => {
  activeCategory.value = 'all'
  currentPage.value = 1
})

const filteredArticles = computed(() => {
  let list = [...(unref(articles) || [])] as any[]

  if (activeCategory.value !== 'all') {
    list = list.filter((a: any) => a.category === activeCategory.value)
  }

  list.sort((a: any, b: any) => {
    if (sortField.value === 'name') {
      const diff = a.title.localeCompare(b.title, 'id')
      return sortOrder.value === 'asc' ? diff : -diff
    } else {
      const timeA = new Date(a.rawDate || a.date).getTime() || 0
      const timeB = new Date(b.rawDate || b.date).getTime() || 0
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

const setCategory = (cat: string) => {
  activeCategory.value = cat
  currentPage.value = 1
}

const goToPage = (page: number) => {
  if (page < 1 || page > totalPages.value) return
  currentPage.value = page
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

const setSortByDate = () => {
  sortField.value = 'date'
  currentPage.value = 1
}

const setSortByName = () => {
  sortField.value = 'name'
  currentPage.value = 1
}

const toggleSortOrder = () => {
  sortOrder.value = sortOrder.value === 'desc' ? 'asc' : 'desc'
  currentPage.value = 1
}
const heroFan = ref<HTMLElement | null>(null)
let fanTimer: ReturnType<typeof setTimeout> | null = null
let fanRaf = 0

onMounted(() => {
  const el = heroFan.value
  if (!el) return

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (reduce) {
    el.style.clipPath = 'none'
    return
  }

  const DELAY = 200       // ms sebelum mulai
  const DURATION = 1800   // ms lama kipas terbuka
  const MAX_ANGLE = 92    // derajat ke kiri & kanan dari arah lurus ke atas
  const STEPS = 40        // makin banyak makin halus lengkungannya

  const ease = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

  const draw = (deg: number) => {
    const w = el.offsetWidth
    const h = el.offsetHeight
    const R = Math.hypot(w, h) * 1.2
    const cx = w / 2
    const pts = [`${cx}px ${h}px`] // titik putar: bawah tengah
    for (let i = 0; i <= STEPS; i++) {
      const a = ((-deg + (2 * deg * i) / STEPS) * Math.PI) / 180
      pts.push(`${cx + R * Math.sin(a)}px ${h - R * Math.cos(a)}px`)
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
      }
    }
    fanRaf = requestAnimationFrame(tick)
  }, DELAY)
})

onUnmounted(() => {
  if (fanTimer) clearTimeout(fanTimer)
  if (fanRaf) cancelAnimationFrame(fanRaf)
})
</script>

<style scoped>
/* ===== GELOMBANG BAWAH (tetap bergerak terus) ===== */
.fan-blade {
  transform-box: fill-box;
  transform-origin: 50% 100%;
  animation: fan-wave 4s ease-in-out infinite;
  will-change: transform;
}
.fan-blade-2 { animation-delay: .25s; }

@keyframes fan-wave {
  0%, 100% { transform: scaleY(1) skewX(0deg); }
  50%      { transform: scaleY(1.12) skewX(-1.5deg); }
}

/* ===== KIPAS TERBUKA: kondisi awal tertutup (titik bawah tengah), dianimasikan lewat JS ===== */
.hero-fan {
  clip-path: polygon(50% 100%, 50% 100%, 50% 100%);
}

/* garis-garis lipatan kipas, memudar setelah terbuka */
.hero-fan-ribs {
  background: repeating-conic-gradient(
    from -90deg at 50% 100%,
    rgba(0, 0, 0, 0.28) 0deg 1deg,
    rgba(255, 255, 255, 0.08) 1deg 8deg
  );
  animation: ribs-fade 1.8s ease-out 0.2s both;
}

@keyframes ribs-fade {
  0%   { opacity: 1; }
  70%  { opacity: 0.6; }
  100% { opacity: 0; }
}

/* teks muncul setelah kipas hampir terbuka */
.hero-text {
  opacity: 0;
  transform: translateY(24px);
  animation: hero-text-in 0.9s cubic-bezier(0.22, 1, 0.36, 1) 1.1s forwards;
}

@keyframes hero-text-in {
  to { opacity: 1; transform: translateY(0); }
}

/* gelombang putih naik setelah kipas terbuka */
.hero-wave {
  animation: wave-in 0.9s cubic-bezier(0.22, 1, 0.36, 1) 1.5s both;
}

@keyframes wave-in {
  from { transform: translateY(100%); opacity: 0; }
  to   { transform: translateY(0); opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .fan-blade { animation: none; }
  .hero-fan { clip-path: none; }
  .hero-fan-ribs { animation: none; opacity: 0; }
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
      class="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
      loading="eager"
    />
    <!-- Figma Standard Overlay #00000066 -->
    <div class="absolute inset-0 bg-[#00000066]" aria-hidden="true"></div>

    <!-- Garis lipatan kipas -->
    <div class="hero-fan-ribs absolute inset-0 pointer-events-none" aria-hidden="true"></div>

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
    <path class="fan-blade fan-blade-1" d="M-120,-15 Q480,95 720,150 Q960,95 1560,-15 V160 H-120 Z" fill="#ffffff" fill-opacity="0.35" />
    <path class="fan-blade fan-blade-2" d="M-120,20 Q480,110 720,150 Q960,110 1560,20 V160 H-120 Z" fill="#e9e9e9" fill-opacity="0.9" />
    <path d="M-120,55 Q480,125 720,150 Q960,125 1560,55 V160 H-120 Z" fill="#ffffff" />
  </svg>
</section>

    <!-- ========== BREADCRUMB ========== -->
    <div id="articles-content" class="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 pt-6 sm:pt-8 pb-2">
      <div class="flex items-center gap-1.5 text-xs sm:text-sm text-gray-500 flex-wrap">
        <NuxtLink to="/" class="hover:text-[#E3000F] transition-colors font-medium">{{ t('breadcrumb.home', {}, 'Home') }}</NuxtLink>
        <span class="text-gray-400">/</span>
        <span class="text-gray-900 font-semibold">{{ t('articles.title', {}, 'Berita') }}</span>
      </div>
    </div>

    <!-- ========== FILTER & SORT BAR ========== -->
    <div class="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 pt-6 sm:pt-8 pb-5 sm:pb-6">
      <div class="flex flex-col items-center gap-3">

        <!-- Category text tabs: scrollable horizontal on mobile, wraps on wider screens -->
        <div class="w-full flex items-center gap-x-4 sm:gap-x-5 gap-y-2 overflow-x-auto sm:overflow-visible sm:flex-wrap sm:justify-center no-scrollbar px-1 sm:px-0">
          <button
            v-for="cat in categories"
            :key="cat.id"
            type="button"
            @click="setCategory(cat.id)"
            class="shrink-0 text-xs sm:text-[13px] font-medium py-2 sm:py-0 sm:pb-0.5 border-b-2 transition-colors whitespace-nowrap"
            :class="activeCategory === cat.id
              ? 'text-slate-900 border-[#E3000F]'
              : 'text-slate-500 border-transparent hover:text-slate-800'"
          >
            {{ cat.label }}
          </button>
        </div>

        <!-- Icon-only sort controls -->
        <div class="flex items-center gap-4 sm:gap-3 pt-1">
          <button
            type="button"
            @click="setSortByDate"
            :aria-pressed="sortField === 'date'"
            :class="sortField === 'date' ? 'text-[#E3000F]' : 'text-slate-400 hover:text-slate-600'"
            class="p-1.5 -m-1.5"
            :title="t('articles.sort_date', {}, 'Urutkan berdasarkan tanggal')"
          >
            <Calendar class="w-4 h-4" />
          </button>

          <button
            type="button"
            @click="toggleSortOrder"
            :title="sortOrder === 'desc' ? t('articles.sort_newest', {}, 'Terbaru ke terlama') : t('articles.sort_oldest', {}, 'Terlama ke terbaru')"
            class="flex items-center gap-0.5 text-slate-400 hover:text-slate-600 transition-colors p-1.5 -m-1.5"
          >
            <span class="w-2 h-2 rounded-full" :class="sortOrder === 'desc' ? 'bg-[#E3000F]' : 'bg-slate-300'"></span>
            <ArrowUpDown class="w-3.5 h-3.5" />
            <span class="w-2 h-2 rounded-full" :class="sortOrder === 'asc' ? 'bg-[#E3000F]' : 'bg-slate-300'"></span>
          </button>

          <button
            type="button"
            @click="setSortByName"
            :class="sortField === 'name' ? 'text-[#E3000F] font-bold' : 'text-slate-400 hover:text-slate-600 font-semibold'"
            class="text-xs transition-colors p-1.5 -m-1.5"
            :title="t('articles.sort_name', {}, 'Urutkan berdasarkan nama')"
          >
            Az
          </button>
        </div>
      </div>
    </div>

    <!-- ========== ARTICLES GRID (flat card style, responsif penuh) ========== -->
    <section class="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 pt-4 sm:pt-6">
      <div
        v-if="paginatedArticles.length"
        class="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6"
      >
        <article
          v-for="article in paginatedArticles"
          :key="article.id"
          class="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300 flex flex-col group"
        >
          <!-- Thumbnail (tampil gambar jika ada, atau placeholder default jika kosong) -->
          <div class="aspect-[4/3] overflow-hidden bg-slate-100 flex items-center justify-center">
            <img
              v-if="article.image"
              :src="article.image"
              :alt="article.title"
              loading="lazy"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div v-else class="w-full h-full flex flex-col items-center justify-center p-4 bg-slate-50 text-slate-300 select-none">
              <svg class="w-10 h-10 stroke-[1.2] text-slate-300 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
              </svg>
              <span class="text-[10px] tracking-wider uppercase font-medium text-slate-400">{{ t('articles.no_image', {}, 'Tidak ada gambar') }}</span>
            </div>
          </div>

          <!-- Content -->
          <div class="p-3 sm:p-4 flex-1 flex flex-col gap-1.5 sm:gap-2">
            <h2 class="text-xs sm:text-sm font-bold text-slate-900 leading-snug line-clamp-2">
              {{ article.title }}
            </h2>
            <p class="text-[11px] sm:text-xs text-[#8a6d5b] leading-relaxed line-clamp-2">
              {{ article.excerpt }}
            </p>
            <NuxtLink
              :to="`/berita/${article.slug}`"
              class="text-[11px] sm:text-xs font-semibold text-[#E3000F] hover:underline mt-1 inline-block py-1"
            >
              {{ t('articles.read_more', {}, 'Selengkapnya') }}
            </NuxtLink>
          </div>
        </article>
      </div>

      <div v-else class="text-center py-16 sm:py-24 text-slate-400 text-sm px-4">
        {{ t('articles.empty', {}, 'Belum ada artikel untuk kategori ini.') }}
      </div>
    </section>

    <!-- ========== PAGINATION ========== -->
    <section v-if="totalPages > 1" class="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 pt-8 sm:pt-10 pb-10 sm:pb-16">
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