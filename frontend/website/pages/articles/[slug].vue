<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const { getArticleBySlug, articles } = useArticles()

// Default fallback data jika artikel tertentu tidak ditemukan di data statis
const defaultArchifest = {
  id: 0,
  slug: 'archifest-2023',
  title: 'Archifest 2023 - Ciputra World Surabaya, Indonesia',
  category: 'Event & Arsitektur',
  date: '15 Mei 2023',
  author: 'Tim Rekayasa Desain PT Kencana Maju Bersama',
  excerpt: 'Ciputra World Surabaya, Indonesia — Eksplorasi material baja ringan KENCANA® dalam karya inovasi arsitektur masa depan.',
  image: 'https://lh3.googleusercontent.com/aida/AEtjO1Vq72oAZwhvAuwk7KHVx_UaeOBDSIz_659zsGOWURtZaO6hJhmu2sUQcVkuXcXQmC8v5t2c55pMVSzRyz_StVUFx4Ixnj7DZKjBB9LR3Zn9Mf9v1JdmPZ3DrxrXseMCHE_5tgk9OJ2m_xKKjQhO2Ey9lxz2CBReJcaWSUhyhlg5QA4U4eHkqzXIn7BpzQ0uAh_45jpEWDt79ykn-Fbua7yf-lOvqKribKIwKHe3_S4SoN1jEUteNQ2wlZxl',
  content: `Partisipasi PT Kencana Maju Bersama dalam ajang bergengsi Archifest 2023 yang diselenggarakan di Ciputra World Surabaya menjadi momentum penting dalam memperlihatkan fleksibilitas serta kekuatan profil baja ringan untuk aplikasi arsitektural kontemporer. Melalui pameran karya instalasi ini, KENCANA® menghadirkan pembuktian bahwa baja ringan tidak hanya berfungsi sebagai elemen struktural atap tersembunyi, melainkan mampu diolah menjadi fasad, partisi modular, serta elemen estetika arsitektur berdaya saing tinggi.

Dalam gelaran Archifest tahun ini, para arsitek ternama, akademisi, dan praktisi konstruksi berkumpul untuk mendiskusikan paradigma material masa depan yang ramah lingkungan, efisien dalam pemasangan, dan memiliki durabilitas prima. Profil baja lapis aluminium seng (AZ) berstandar SNI produksi Kencana berhasil menarik antusiasme ratusan pengunjung yang tertarik pada konsep modularitas bangunan cepat bangun serta presisi sambungan mekanisnya.

Keterangan tentang proyek yang ditampilkan mencakup eksplorasi kisi-kisi louvre baja ringan, plafon akustik struktural, serta purlin berkekuatan tarik tinggi yang dirancang adaptif terhadap bentang lebar. Pameran ini sekaligus mengedukasi publik mengenai pentingnya memilih baja ringan bergaransi resmi yang tahan terhadap iklim tropis Indonesia, kelembaban tinggi, dan risiko korosi.

Keberhasilan penyelenggaraan Archifest di Surabaya ini menegaskan komitmen berkelanjutan KENCANA® untuk terus berkolaborasi bersama asosiasi arsitek (IAI), perguruan tinggi teknik terkemuka, dan para pengembang properti guna menciptakan standar hunian yang lebih aman, kokoh, dan berestetika modern.`
}

// Mengambil data artikel berdasarkan slug dari URL, fallback ke defaultArchifest
const currentArticle = computed(() => {
  const found = getArticleBySlug(route.params.slug as string)
  return found || defaultArchifest
})

// Artikel terkait (mengambil 6 artikel dari composable atau data mockup)
const relatedArticles = computed(() => {
  const list = articles.filter(a => a.slug !== route.params.slug)
  if (list.length >= 6) return list.slice(0, 6)
  return list
})

// Artikel terbaru untuk sidebar
const recentArticles = computed(() => {
  return articles.slice(0, 7)
})

// Kategori populer
const categories = [
  'Architecture', 'Branding', 'Company', 'Events', 'Industry', 
  'News', 'Other', 'Product', 'Testimoni', 'Tips', 'Tips & Tricks', 'Uncategorized'
]

// Produk best seller
const bestSellers = [
  { code: 'GT', name: 'Genteng Tora-Tora', desc: 'Genteng Metal Anti Bocor & Elegan', isRed: true, link: '/products' },
  { code: 'KC', name: 'Kanal C Truss SNI', desc: 'Profil Rangka Atap Kencana', isRed: false, link: '/products' },
  { code: 'RG', name: 'Reng Asimetris Presisi', desc: 'Kuncian Reng Kokoh Anti Melintir', isRed: false, link: '/products' },
  { code: 'KR', name: 'Atap KR 5 - 750 Spandek', desc: 'Profil 5 Gelombang Industri & Gudang', isRed: false, link: '/products' },
  { code: 'ED', name: 'Ecodeck Decking', desc: 'Bondek Pengganti Bekisting Cor', isRed: false, link: '/products' }
]

useHead({
  title: computed(() => `${currentArticle.value.title} | KENCANA® Indonesia`),
  meta: [
    { name: 'description', content: computed(() => currentArticle.value.excerpt) }
  ]
})
</script>

<template>
  <div class="bg-[#FBFBFB] antialiased text-gray-800">
    <!-- HERO SECTION (Ukuran sama persis dengan Halaman Artikel) -->
    <section class="relative bg-neutral-900 overflow-hidden group/hero">
      <div class="relative w-full h-screen h-[100dvh] min-h-[600px] flex flex-col items-center justify-center px-4 pt-20 sm:pt-24">
        <img 
          :src="currentArticle.image" 
          :alt="currentArticle.title" 
          class="absolute inset-0 w-full h-full object-cover object-center group-hover/hero:scale-105 transition-transform duration-700 ease-out"
        >
        <div class="absolute inset-0 bg-black/55 backdrop-blur-[1px]"></div>

        <!-- Badge Kategori Rapi -->
        <div class="relative z-10 mb-4 inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#E3000F] text-white text-xs font-bold tracking-wider uppercase shadow-md">
          <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
          {{ currentArticle.category }}
        </div>

        <!-- Judul di tengah (Rapi & Seimbang) -->
        <h1 class="relative z-10 text-3xl xs:text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight drop-shadow-xl text-center max-w-5xl px-4 leading-[1.2]">
          {{ currentArticle.title }}
        </h1>

        <!-- Meta Info Pill Rapi (Hanya Tanggal Publikasi) -->
        <div class="relative z-10 mt-6 inline-flex items-center gap-2 text-xs sm:text-sm text-white/90 bg-black/40 backdrop-blur-md px-5 py-2 rounded-full border border-white/15 shadow-sm">
          <span>Dipublikasikan: <strong class="text-white">{{ currentArticle.date }}</strong></span>
        </div>

        <!-- Wedge divider (Ukuran sama dengan Halaman Berita) -->
        <div class="absolute -bottom-1 left-0 right-0 w-full pointer-events-none z-20 overflow-hidden h-8 xs:h-10 sm:h-14 md:h-16 lg:h-20">
          <svg viewBox="0 0 1440 120" fill="none" preserveAspectRatio="none" class="w-full h-full block">
            <path d="M0,120 L0,20 L720,95 L1440,20 L1440,120 Z" fill="rgba(255,255,255,0.45)"></path>
            <path d="M0,120 L0,55 L720,120 L1440,55 L1440,120 Z" fill="#FBFBFB"></path>
          </svg>
        </div>
      </div>
    </section>

    <!-- MAIN EDITORIAL CONTENT CONTAINER (2 COLUMNS) -->
    <main class="max-w-[1440px] mx-auto px-6 lg:px-12 py-12">
      <!-- Breadcrumb -->
      <nav class="flex items-center gap-2 text-xs sm:text-sm text-gray-500 mb-8 pb-4 border-b border-gray-200">
        <NuxtLink to="/" class="hover:text-[#E3000F] transition">Home Page</NuxtLink>
        <span class="text-gray-400">/</span>
        <NuxtLink to="/articles" class="hover:text-[#E3000F] transition">Berita</NuxtLink>
        <span class="text-gray-400">/</span>
        <span class="text-gray-900 font-semibold line-clamp-1">{{ currentArticle.title }}</span>
      </nav>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        <!-- LEFT COLUMN: MAIN ARTICLE -->
        <article class="lg:col-span-8 bg-white p-8 sm:p-10 rounded-2xl shadow-sm border border-gray-200/80">
          
          <!-- Featured Image -->
          <div class="rounded-xl overflow-hidden shadow-md mb-8 border border-gray-100 relative group">
            <img 
              :src="currentArticle.image" 
              :alt="currentArticle.title" 
              class="w-full h-[420px] object-cover group-hover:scale-105 transition duration-500"
            >
            <div class="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 text-xs text-gray-200 flex justify-between items-center">
              <span>{{ currentArticle.title }}</span>
              <span class="text-gray-300 font-mono text-[11px]">Dokumentasi Kencana</span>
            </div>
          </div>

          <!-- Section Label -->
          <div class="flex items-center gap-2 text-xs font-bold text-[#E3000F] tracking-wider uppercase mb-2">
            <span class="w-2 h-2 rounded-full bg-[#E3000F]"></span>
            {{ currentArticle.category }}
          </div>

          <!-- Article Headline (H2) -->
          <h2 class="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 leading-tight mb-6">
            {{ currentArticle.title }}
          </h2>

          <!-- Lead Excerpt (Ringkasan Pembuka Artikel) -->
          <div v-if="currentArticle.excerpt" class="mb-8 p-5 sm:p-6 bg-red-50/70 border-l-4 border-[#E3000F] rounded-r-2xl text-base sm:text-lg font-medium text-gray-800 leading-relaxed italic">
            {{ currentArticle.excerpt }}
          </div>

          <!-- Article Body Paragraphs -->
          <div class="space-y-6 text-base sm:text-lg text-gray-700 leading-relaxed font-normal text-justify">
            <p>
              {{ currentArticle.content.split('\n\n')[0] }}
            </p>

            <template v-for="(paragraph, idx) in currentArticle.content.split('\n\n').slice(1)" :key="idx">
              <!-- Quote Highlight setelah paragraf ke-1 jika tersedia -->
              <blockquote v-if="idx === 1" class="my-8 pl-6 border-l-4 border-[#E3000F] py-3 bg-red-50/60 rounded-r-xl pr-6">
                <p class="text-lg font-semibold text-gray-900 italic mb-2">
                  "Kekuatan sebuah karya arsitektur berakar pada kepastian mutu material. Melalui inovasi berkelanjutan, KENCANA® membuktikan bahwa baja ringan bersertifikasi SNI dan TKDN adalah kanvas inovasi tanpa batas bagi arsitek Indonesia."
                </p>
                <cite class="text-xs font-bold text-[#E3000F] uppercase tracking-wider block">— {{ currentArticle.author || 'Tim Rekayasa Desain PT Kencana Maju Bersama' }}</cite>
              </blockquote>

              <p>{{ paragraph }}</p>
            </template>
          </div>

          <!-- DIVIDER -->
          <hr class="my-10 border-gray-200">

          <!-- KATEGORI POPULER -->
          <div class="mb-4">
            <h3 class="text-2xl font-bold text-gray-900 mb-4 font-sans">Kategori Populer</h3>
            <div class="flex flex-wrap gap-3">
              <NuxtLink 
                v-for="cat in categories" 
                :key="cat" 
                to="/articles" 
                class="px-4 py-2 rounded border border-gray-300 bg-white hover:border-[#E3000F] hover:text-[#E3000F] transition font-medium text-sm text-gray-700 shadow-sm"
              >
                {{ cat }}
              </NuxtLink>
            </div>
          </div>

        </article>

        <!-- RIGHT COLUMN: SIDEBAR WIDGETS -->
        <aside class="lg:col-span-4 space-y-8">
          
          <!-- WIDGET 1: ARTIKEL TERBARU KAMI -->
          <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
            <div class="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 class="text-lg font-bold text-gray-900 font-sans flex items-center gap-2">
                <span class="w-2.5 h-2.5 rounded-full bg-[#E3000F]"></span>
                Artikel Terbaru Kami
              </h3>
              <NuxtLink to="/articles" class="text-xs text-[#E3000F] font-semibold hover:underline">Lihat Semua</NuxtLink>
            </div>

            <!-- List Items -->
            <div class="divide-y divide-gray-100 text-sm">
              <NuxtLink 
                v-for="recent in recentArticles" 
                :key="recent.id" 
                :to="`/articles/${recent.slug}`" 
                class="py-3 block hover:text-[#E3000F] transition group"
              >
                <span class="text-[11px] font-bold text-[#E3000F] uppercase tracking-wider block mb-0.5">
                  {{ recent.category }}
                </span>
                <p class="font-semibold text-gray-800 group-hover:text-[#E3000F] line-clamp-2 leading-snug">
                  {{ recent.title }}
                </p>
              </NuxtLink>
            </div>
          </div>

          <!-- WIDGET 2: PRODUK BEST SELLER -->
          <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
            <div class="flex items-center justify-between pb-3 border-b border-gray-100 mb-5">
              <h3 class="text-lg font-bold text-gray-900 font-sans flex items-center gap-2">
                <span class="w-2.5 h-2.5 rounded-full bg-[#E3000F]"></span>
                Produk Best Seller
              </h3>
              <span class="text-xs bg-red-50 text-[#E3000F] px-2 py-1 rounded font-bold">SNI &amp; TKDN</span>
            </div>

            <div class="space-y-3">
              <NuxtLink 
                v-for="prod in bestSellers" 
                :key="prod.code" 
                :to="prod.link"
                class="flex items-center justify-between p-3.5 rounded-xl bg-gray-50 border border-gray-200/80 hover:border-[#E3000F]/50 hover:bg-red-50/20 transition group"
              >
                <div class="flex items-center gap-3">
                  <div 
                    class="w-10 h-10 rounded-lg flex items-center justify-center font-black text-sm"
                    :class="prod.isRed ? 'bg-red-100 text-[#E3000F]' : 'bg-gray-200 text-gray-700'"
                  >
                    {{ prod.code }}
                  </div>
                  <div>
                    <h4 class="text-sm font-bold text-gray-900 group-hover:text-[#E3000F]">{{ prod.name }}</h4>
                    <p class="text-xs text-gray-500">{{ prod.desc }}</p>
                  </div>
                </div>
                <span class="text-gray-400 group-hover:text-[#E3000F] text-sm font-bold">→</span>
              </NuxtLink>
            </div>
          </div>

          <!-- WIDGET 3: 65+ CABANG DEPO INFO -->
          <div class="bg-gradient-to-br from-red-600 to-red-800 text-white p-6 rounded-2xl shadow-md">
            <span class="inline-block px-2.5 py-1 bg-white/20 text-white rounded text-[11px] font-bold uppercase tracking-wider mb-3">Distribusi Nasional</span>
            <h4 class="text-lg font-bold mb-2">Hadir dengan 65+ Cabang</h4>
            <p class="text-xs text-red-100 leading-relaxed mb-4">Temukan depo toko baja ringan KENCANA® terdekat di Jawa, Bali, Sumatera, Kalimantan, hingga Sulawesi.</p>
            <NuxtLink to="/branches" class="inline-flex items-center justify-center w-full py-2.5 px-4 bg-white text-[#E3000F] rounded-lg font-bold text-xs uppercase tracking-wider hover:bg-gray-100 transition shadow">
              Cari Depo Terdekat
            </NuxtLink>
          </div>

        </aside>

      </div>

      <!-- SEKSI ARTIKEL TERKAIT -->
      <section class="mt-20 pt-12 border-t border-gray-200">
        <div class="flex items-center justify-between mb-8">
          <div>
            <span class="text-xs font-bold text-[#E3000F] uppercase tracking-wider block mb-1">Edukasi &amp; Publikasi</span>
            <h3 class="text-3xl font-bold text-gray-900 font-sans">Artikel Terkait</h3>
          </div>
          <NuxtLink to="/articles" class="text-sm font-semibold text-[#E3000F] hover:underline flex items-center gap-1">
            Lihat Semua Berita <span aria-hidden="true">→</span>
          </NuxtLink>
        </div>

        <!-- Grid Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <NuxtLink 
            v-for="rel in relatedArticles" 
            :key="rel.id" 
            :to="`/articles/${rel.slug}`" 
            class="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200/90 flex flex-col group hover:shadow-lg transition"
          >
            <div class="relative h-48 bg-slate-100 overflow-hidden">
              <img 
                :src="rel.image" 
                :alt="rel.title" 
                class="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              >
              <span class="absolute top-3 left-3 bg-[#494949] text-white text-xs font-semibold px-3 py-1 rounded">
                {{ rel.category }}
              </span>
            </div>
            <div class="p-6 flex flex-col flex-1">
              <h4 class="text-lg font-bold text-gray-900 group-hover:text-[#E3000F] transition mb-2 line-clamp-2">
                {{ rel.title }}
              </h4>
              <p class="text-sm text-gray-500 line-clamp-2 mb-4">
                {{ rel.excerpt }}
              </p>
              <div class="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
                <span>{{ rel.date }}</span>
                <span class="text-[#E3000F] font-semibold">Baca Selengkapnya →</span>
              </div>
            </div>
          </NuxtLink>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.hero-mask {
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.82) 0%, rgba(15, 23, 42, 0.95) 100%),
              radial-gradient(circle at 80% 20%, rgba(227, 0, 15, 0.25) 0%, transparent 60%);
}
.footer-gradient {
  background: linear-gradient(180deg, #E3000F 0%, #7C0000 100%);
}
</style>
