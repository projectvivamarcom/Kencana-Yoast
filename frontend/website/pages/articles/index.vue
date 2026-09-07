<script setup lang="ts">
import { ref, computed } from 'vue'
import { ArrowRight, Calendar, ArrowUpDown } from 'lucide-vue-next'

const { articles } = useArticles()

useHead({
  title: 'Berita - Kencana Ahlinya Baja Ringan',
  meta: [
    { name: 'description', content: 'Temukan berita terbaru dari kami. Artikel edukatif, tips konstruksi, dan kabar terkini dari PT Kencana Maju Bersama.' }
  ],
  link: [
    { rel: 'canonical', href: 'https://kencanaindonesia.co.id/berita/' }
  ]
})

const categories = computed(() => {
  const cats = new Set(articles.map((a: any) => a.category))
  return ['View all', ...Array.from(cats).sort()]
})

const activeCategory = ref('View all')
const sortField = ref<'date' | 'name'>('date')
const sortOrder = ref<'desc' | 'asc'>('desc')
const currentPage = ref(1)
const perPage = 8

const filteredArticles = computed(() => {
  let list = [...articles] as any[]

  if (activeCategory.value !== 'View all') {
    list = list.filter((a: any) => a.category === activeCategory.value)
  }

  list.sort((a: any, b: any) => {
    if (sortField.value === 'name') {
      const diff = a.title.localeCompare(b.title, 'id')
      return sortOrder.value === 'asc' ? diff : -diff
    } else {
      const diff = new Date(a.date).getTime() - new Date(b.date).getTime()
      return sortOrder.value === 'desc' ? -diff : diff
    }
  })

  return list
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredArticles.value.length / perPage)))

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
</script>

<template>
  <div class="font-sans bg-white min-h-screen">

    <!-- ========== HERO SECTION ========== -->
    <section class="relative bg-neutral-900 overflow-hidden group/hero">
      <div class="relative w-full min-h-[300px] xs:min-h-[340px] sm:min-h-[400px] md:min-h-[450px] lg:min-h-[500px] flex flex-col items-center justify-center px-4">
        <img
          src="/assets/img/berita.jpg"
          alt="Berita PT Kencana Maju Bersama"
          class="absolute inset-0 w-full h-full object-cover object-center group-hover/hero:scale-105 transition-transform duration-700 ease-out"
        />
        <div class="absolute inset-0 bg-black/45"></div>

        <!-- Judul "Berita" — di tengah -->
        <h1 class="relative z-10 text-3xl xs:text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight drop-shadow-md text-center">
          Berita
        </h1>

        <!-- Subjudul: statis & terpusat di HP kecil, absolute di sm ke atas -->
        <p class="relative z-10 mt-3 text-xs xs:text-sm text-white/90 leading-snug text-center
                  sm:absolute sm:mt-0 sm:right-6 md:right-10 lg:right-16 sm:bottom-8 md:bottom-10 sm:text-sm md:text-base sm:text-right drop-shadow-sm">
          Temukan berita<br />terbaru dari kami
        </p>

        <!-- Wedge divider -->
        <div class="absolute -bottom-1 left-0 right-0 w-full pointer-events-none z-20 overflow-hidden h-8 xs:h-10 sm:h-14 md:h-16 lg:h-20">
          <svg viewBox="0 0 1440 120" fill="none" preserveAspectRatio="none" class="w-full h-full block">
            <path d="M0,120 L0,20 L720,95 L1440,20 L1440,120 Z" fill="rgba(255,255,255,0.45)" />
            <path d="M0,120 L0,55 L720,120 L1440,55 L1440,120 Z" fill="#FFFFFF" />
          </svg>
        </div>
      </div>
    </section>

    <!-- ========== BREADCRUMB ========== -->
    <div class="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 pt-6 sm:pt-8 pb-2">
      <div class="flex items-center gap-1.5 text-xs sm:text-sm text-gray-500 flex-wrap">
        <NuxtLink to="/" class="hover:text-[#E3000F] transition-colors font-medium">Home Page</NuxtLink>
        <span class="text-gray-400">/</span>
        <span class="text-gray-900 font-semibold">Berita</span>
      </div>
    </div>

    <!-- ========== FILTER & SORT BAR ========== -->
    <div class="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 pt-6 sm:pt-8 pb-5 sm:pb-6">
      <div class="flex flex-col items-center gap-3">

        <!-- Category text tabs: scrollable horizontal on mobile, wraps on wider screens -->
        <div class="w-full flex items-center gap-x-4 sm:gap-x-5 gap-y-2 overflow-x-auto sm:overflow-visible sm:flex-wrap sm:justify-center no-scrollbar px-1 sm:px-0">
          <button
            v-for="cat in categories"
            :key="cat"
            type="button"
            @click="setCategory(cat)"
            class="shrink-0 text-xs sm:text-[13px] font-medium py-2 sm:py-0 sm:pb-0.5 border-b-2 transition-colors whitespace-nowrap"
            :class="activeCategory === cat
              ? 'text-slate-900 border-[#E3000F]'
              : 'text-slate-500 border-transparent hover:text-slate-800'"
          >
            {{ cat }}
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
            title="Urutkan berdasarkan tanggal"
          >
            <Calendar class="w-4 h-4" />
          </button>

          <button
            type="button"
            @click="toggleSortOrder"
            :title="sortOrder === 'desc' ? 'Terbaru ke terlama' : 'Terlama ke terbaru'"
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
            title="Urutkan berdasarkan nama"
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
          <!-- Thumbnail (opsional, tampil kalau ada image) -->
          <div v-if="article.image" class="aspect-[4/3] overflow-hidden bg-slate-100">
            <img
              :src="article.image"
              :alt="article.title"
              loading="lazy"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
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
              :to="`/articles/${article.slug}`"
              class="text-[11px] sm:text-xs font-semibold text-[#E3000F] hover:underline mt-1 inline-block py-1"
            >
              Selengkapnya
            </NuxtLink>
          </div>
        </article>
      </div>

      <div v-else class="text-center py-16 sm:py-24 text-slate-400 text-sm px-4">
        Belum ada artikel untuk kategori ini.
      </div>
    </section>

    <!-- ========== PAGINATION ========== -->
    <section v-if="totalPages > 1" class="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-16 pt-8 sm:pt-10 pb-10 sm:pb-16">
      <div class="flex items-center justify-center flex-wrap gap-x-5 sm:gap-x-6 md:gap-x-7 gap-y-2">
        <button
          v-for="page in totalPages"
          :key="page"
          type="button"
          @click="goToPage(page)"
          class="text-sm sm:text-base leading-none transition-colors px-1 py-1"
          :class="currentPage === page
            ? 'text-slate-900 font-bold'
            : 'text-slate-400 hover:text-slate-600 font-medium'"
        >
          {{ page }}
        </button>

        <button
          v-if="currentPage < totalPages"
          type="button"
          @click="goToPage(currentPage + 1)"
          class="text-slate-400 hover:text-slate-600 transition-colors px-1 py-1 ml-1"
          aria-label="Halaman berikutnya"
        >
          <ArrowRight class="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      </div>
    </section>
  <!-- ========== PRE-FOOTER BANNER: MEMBANGUN NEGERI BERSAMA KENCANA ========== -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/images/general/banner-membangun-negeri.png"
        alt="Membangun Negeri Bersama KENCANA"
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