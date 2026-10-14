<script setup lang="ts">
import { computed, onMounted, watch, nextTick, unref } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from '~/composables/useI18n'
import { useHeroScroll } from '~/composables/useHeroScroll'

const { t, locale } = useI18n()
useHeroScroll('#article-detail-content')

definePageMeta({
  alias: ['/articles/:slug']
})

const route = useRoute()
const { getArticleBySlug, articles } = await useArticles()

// Default fallback data jika artikel tertentu tidak ditemukan di data statis
const defaultArchifest = {
  id: 0,
  slug: 'archifest-2023',
  title: 'Archifest 2023 - Ciputra World Surabaya, Indonesia',
  category: 'Event & Arsitektur',
  date: '15 Mei 2023',
  author: 'Tim Rekayasa Desain PT Kencana Maju Bersama',
  excerpt: 'Ciputra World Surabaya, Indonesia — Eksplorasi material baja ringan KENCANA dalam karya inovasi arsitektur masa depan.',
  image: 'https://lh3.googleusercontent.com/aida/AEtjO1Vq72oAZwhvAuwk7KHVx_UaeOBDSIz_659zsGOWURtZaO6hJhmu2sUQcVkuXcXQmC8v5t2c55pMVSzRyz_StVUFx4Ixnj7DZKjBB9LR3Zn9Mf9v1JdmPZ3DrxrXseMCHE_5tgk9OJ2m_xKKjQhO2Ey9lxz2CBReJcaWSUhyhlg5QA4U4eHkqzXIn7BpzQ0uAh_45jpEWDt79ykn-Fbua7yf-lOvqKribKIwKHe3_S4SoN1jEUteNQ2wlZxl',
  content: `Partisipasi PT Kencana Maju Bersama dalam ajang bergengsi Archifest 2023 yang diselenggarakan di Ciputra World Surabaya menjadi momentum penting dalam memperlihatkan fleksibilitas serta kekuatan profil baja ringan untuk aplikasi arsitektural kontemporer. Melalui pameran karya instalasi ini, KENCANA menghadirkan pembuktian bahwa baja ringan tidak hanya berfungsi sebagai elemen struktural atap tersembunyi, melainkan mampu diolah menjadi fasad, partisi modular, serta elemen estetika arsitektur berdaya saing tinggi.

Dalam gelaran Archifest tahun ini, para arsitek ternama, akademisi, dan praktisi konstruksi berkumpul untuk mendiskusikan paradigma material masa depan yang ramah lingkungan, efisien dalam pemasangan, dan memiliki durabilitas prima. Profil baja lapis aluminium seng (AZ) berstandar SNI produksi Kencana berhasil menarik antusiasme ratusan pengunjung yang tertarik pada konsep modularitas bangunan cepat bangun serta presisi sambungan mekanisnya.

Keterangan tentang proyek yang ditampilkan mencakup eksplorasi kisi-kisi louvre baja ringan, plafon akustik struktural, serta purlin berkekuatan tarik tinggi yang dirancang adaptif terhadap bentang lebar. Pameran ini sekaligus mengedukasi publik mengenai pentingnya memilih baja ringan bergaransi resmi yang tahan terhadap iklim tropis Indonesia, kelembaban tinggi, dan risiko korosi.

Keberhasilan penyelenggaraan Archifest di Surabaya ini menegaskan komitmen berkelanjutan KENCANA untuk terus berkolaborasi bersama asosiasi arsitek (IAI), perguruan tinggi teknik terkemuka, dan para pengembang properti guna menciptakan standar hunian yang lebih aman, kokoh, dan berestetika modern.`
}

// Mengambil data artikel berdasarkan slug dari URL, fallback ke defaultArchifest
const currentArticle = computed(() => {
  const found = getArticleBySlug(route.params.slug as string)
  return found || defaultArchifest
})

// Artikel terkait (mengambil 6 artikel dari composable atau data mockup)
const relatedArticles = computed(() => {
  const list = (unref(articles) || []).filter(a => a.slug !== route.params.slug)
  if (list.length >= 6) return list.slice(0, 6)
  return list
})

// Artikel terbaru untuk sidebar
const recentArticles = computed(() => {
  return (unref(articles) || []).slice(0, 7)
})

// Kategori populer
const categories = [
  'Architecture', 'Branding', 'Company', 'Events', 'Industry', 
  'News', 'Other', 'Product', 'Testimoni', 'Tips', 'Tips & Tricks', 'Uncategorized'
]

// Produk best seller
const bestSellers = computed(() => [
  { code: 'GT', name: 'Genteng Tora-Tora', desc: locale.value === 'en' ? 'Leak-Proof & Elegant Metal Tile' : 'Genteng Metal Anti Bocor & Elegan', isRed: true, link: '/sub-produk-roofing-wailling-genteng' },
  { code: 'KC', name: 'Kanal C Truss SNI', desc: locale.value === 'en' ? 'Kencana Roof Truss Profile' : 'Profil Rangka Atap Kencana', isRed: false, link: '/produk-struktural-rangkaatap' },
  { code: 'RG', name: 'Reng Asimetris Presisi', desc: locale.value === 'en' ? 'Precision Asymmetric Batten Lock' : 'Kuncian Reng Kokoh Anti Melintir', isRed: false, link: '/detail-produk-struktural-rangka-atap-reng' },
  { code: 'KR', name: 'Atap KR 5 - 750 Spandek', desc: locale.value === 'en' ? '5-Rib Industrial & Warehouse Profile' : 'Profil 5 Gelombang Industri & Gudang', isRed: false, link: '/detail-produk-roofingwailing-atap-kr5-750' },
  { code: 'ED', name: 'Ecodeck Decking', desc: locale.value === 'en' ? 'Permanent Concrete Formwork Deck' : 'Bondek Pengganti Bekisting Cor', isRed: false, link: '/produk-sub-struktural-struktural-decking' }
])

// Mengubah konten artikel agar tag HTML dari WordPress dirender sempurna
const formattedContent = computed(() => {
  let raw = currentArticle.value?.content || ''
  if (!raw) return ''

  // Bersihkan tag script inline bawaan WordPress yang tidak dieksekusi agar tidak menyisakan ruang kosong
  raw = raw.replace(/<p>\s*<script[^>]*instagram\.com\/embed\.js[^>]*><\/script>\s*<\/p>/gi, '')
  raw = raw.replace(/<script[^>]*instagram\.com\/embed\.js[^>]*><\/script>/gi, '')

  // Standarisasi penulisan KENCANA: tanpa simbol ® dan dibuat bold
  raw = raw.replace(/KENCANA®|Kencana®/gi, '<strong>KENCANA</strong>')

  // Sesuaikan link internal artikel lama ke slug resmi
  raw = raw.replace(/\/articles\//g, '/berita/')
  raw = raw.replace(/\/branches\b/g, '/distributor-kencana')
  raw = raw.replace(/\/about\b/g, '/perusahaan')
  raw = raw.replace(/\/proyek\b/g, '/proyek-kencana')
  raw = raw.replace(/\/kalkulator-kencana\b/g, '/kalkulator-baja-ringan-kencana')
  raw = raw.replace(/\/products\b/g, '/produk')

  // Jika sudah berformat HTML dari WordPress (mengandung <p>, <div>, <h2>, dll)
  if (/<[a-z][\s\S]*>/i.test(raw)) {
    return raw
  }
  // Jika teks polos biasa dengan newline ganda, bungkus menjadi <p>
  return raw
    .split(/\n\n+/)
    .map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`)
    .join('')
})

// Inisialisasi dan render otomatis untuk Instagram Reel / Embed
const processInstagramEmbeds = () => {
  if (typeof window === 'undefined') return

  const run = () => {
    if ((window as any).instgrm?.Embeds?.process) {
      (window as any).instgrm.Embeds.process()
    }
  }

  // Jika script Instagram sudah aktif di window
  if ((window as any).instgrm?.Embeds) {
    run()
    setTimeout(run, 300)
    setTimeout(run, 1000)
    return
  }

  // Jika script belum ada di DOM, tambahkan secara dinamis
  let script = document.getElementById('instagram-embed-script') as HTMLScriptElement | null
  if (!script) {
    script = document.createElement('script')
    script.id = 'instagram-embed-script'
    script.src = 'https://www.instagram.com/embed.js'
    script.async = true
    script.onload = () => {
      run()
      setTimeout(run, 300)
      setTimeout(run, 1000)
    }
    document.body.appendChild(script)
  } else {
    // Polling jika script sedang dalam proses unduh
    let count = 0
    const interval = setInterval(() => {
      count++
      if ((window as any).instgrm?.Embeds?.process) {
        clearInterval(interval)
        run()
        setTimeout(run, 300)
      } else if (count > 25) {
        clearInterval(interval)
      }
    }, 150)
  }
}

onMounted(() => {
  nextTick(() => {
    processInstagramEmbeds()
  })
})

watch(() => route.params.slug, () => {
  nextTick(() => {
    processInstagramEmbeds()
  })
})

useHead({
  title: computed(() => (currentArticle.value as any)?.seo?.title || `${currentArticle.value.title} | KENCANA Indonesia`),
  meta: [
    { name: 'description', content: computed(() => (currentArticle.value as any)?.seo?.description || currentArticle.value.excerpt) },
    { property: 'og:title', content: computed(() => (currentArticle.value as any)?.seo?.og_title || currentArticle.value.title) },
    { property: 'og:description', content: computed(() => (currentArticle.value as any)?.seo?.og_description || currentArticle.value.excerpt) },
    { property: 'og:image', content: computed(() => (currentArticle.value as any)?.seo?.og_image || currentArticle.value.image) },
    { property: 'og:type', content: 'article' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: computed(() => (currentArticle.value as any)?.seo?.twitter_title || (currentArticle.value as any)?.seo?.title || currentArticle.value.title) },
    { name: 'twitter:description', content: computed(() => (currentArticle.value as any)?.seo?.twitter_description || (currentArticle.value as any)?.seo?.description || currentArticle.value.excerpt) },
    { name: 'twitter:image', content: computed(() => (currentArticle.value as any)?.seo?.twitter_image || (currentArticle.value as any)?.seo?.og_image || currentArticle.value.image) },
    {
      name: 'robots',
      content: computed(() => {
        const art = currentArticle.value as any
        const status = (art?.status || '').toLowerCase()
        const isDraftOrArchived = status === 'draft' || status === 'archived'
        const isNoindex = art?.seo?.robots_index === 'noindex' || art?.robotsIndex === 'noindex'
        if (isDraftOrArchived || isNoindex) {
          return 'noindex, nofollow'
        }
        // max-image-preview:large mewajibkan Google menampilkan thumbnail gambar resolusi tinggi di SERP
        return 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
      })
    }
  ],
  link: computed(() => []),
  script: [
    {
      type: 'application/ld+json',
      innerHTML: computed(() => {
        const art = currentArticle.value as any
        const schemaType = art?.seo?.schema_article_type || 'Article'
        let rawCanonical = art?.seo?.canonical || art?.canonicalUrl || ''
        if (rawCanonical.startsWith('http://') || rawCanonical.startsWith('https://')) {
          rawCanonical = rawCanonical.replace(/^https?:\/\/[^/]+/i, '')
          if (!rawCanonical.startsWith('/articles/') && rawCanonical) {
            rawCanonical = `/articles${rawCanonical.startsWith('/') ? '' : '/'}${rawCanonical}`
          }
        }
        const canonicalUrl = rawCanonical || `/articles/${art?.slug || route.params.slug}`
        const imageUrl = art?.seo?.og_image || art?.image || ''

        const schema = {
          '@context': 'https://schema.org',
          '@type': schemaType,
          'mainEntityOfPage': {
            '@type': 'WebPage',
            '@id': canonicalUrl
          },
          'headline': art?.seo?.title || art?.title,
          'description': art?.seo?.description || art?.excerpt,
          'image': imageUrl ? [imageUrl] : [],
          'datePublished': art?.published_at || art?.date || '2026-08-18',
          'dateModified': art?.updated_at || art?.published_at || art?.date || '2026-08-18',
          'author': {
            '@type': 'Organization',
            'name': art?.author || 'Redaksi Kencana',
            'url': '/'
          },
          'publisher': {
            '@type': 'Organization',
            'name': 'PT Kencana Maju Bersama',
            'url': '/',
            'logo': {
              '@type': 'ImageObject',
              'url': '/assets/img/Logo-Kencana-Ahlinya-Baja-Ringan.webp'
            }
          }
        }
        return JSON.stringify(schema)
      })
    }
  ]
})
</script>

<template>
  <div class="bg-[#FBFBFB] antialiased text-gray-800">
    <!-- HERO SECTION -->
    <section class="relative w-full h-[100dvh] min-h-[580px] bg-neutral-900 overflow-hidden group/hero animate-hero-down flex flex-col justify-center">
      <img 
        v-if="currentArticle.image"
        :src="currentArticle.image" 
        :alt="currentArticle.title" 
        class="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none transition-transform duration-700 ease-out"
      />
      <!-- Figma Standard Overlay #00000066 -->
      <div v-if="currentArticle.image" class="absolute inset-0 bg-[#00000066]" aria-hidden="true"></div>
      <div v-else class="absolute inset-0 bg-gradient-to-b from-neutral-950 via-neutral-900 to-neutral-950"></div>

      <div class="relative z-10 flex flex-col items-center justify-center text-center max-w-5xl mx-auto my-auto px-4 pt-16 sm:pt-20 pb-8 sm:pb-10 animate-hero-content-down">
        <!-- Badge Kategori Rapi -->
        <div class="mb-3 inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E3000F] text-white text-[11px] sm:text-xs font-bold tracking-wider uppercase shadow-md">
          <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
          {{ currentArticle.category }}
        </div>

        <!-- Judul di tengah (Rapi & Seimbang) -->
        <h1 class="text-2xl xs:text-3xl sm:text-4xl lg:text-[42px] font-normal text-white tracking-normal drop-shadow-sm text-center px-4 leading-[1.25]">
          {{ currentArticle.title }}
        </h1>

        <!-- Meta Info Pill Rapi (Hanya Tanggal Publikasi) -->
        <div class="mt-4 inline-flex items-center gap-2 text-xs sm:text-sm text-white/90 bg-black/40 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/15 shadow-sm">
          <span>{{ locale === 'en' ? 'Published:' : 'Dipublikasikan:' }} <strong class="text-white">{{ currentArticle.date }}</strong></span>
        </div>
      </div>
    </section>

    <!-- MAIN EDITORIAL CONTENT CONTAINER (2 COLUMNS) -->
    <main id="article-detail-content" class="max-w-[1440px] mx-auto px-6 lg:px-12 py-12">
      <!-- Breadcrumb -->
      <nav class="flex items-center gap-2 text-xs sm:text-sm text-gray-500 mb-8 pb-4 border-b border-gray-200">
        <NuxtLink to="/" class="hover:text-[#E3000F] transition">{{ t('breadcrumb.home') }}</NuxtLink>
        <span class="text-gray-400">/</span>
        <NuxtLink to="/berita" class="hover:text-[#E3000F] transition">{{ t('breadcrumb.news') }}</NuxtLink>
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
              <span class="text-gray-300 font-mono text-[11px]">{{ locale === 'en' ? 'Kencana Documentation' : 'Dokumentasi Kencana' }}</span>
            </div>
          </div>

          <!-- Section Label -->
          <div class="flex items-center gap-2 text-xs font-bold text-[#E3000F] tracking-wider uppercase mb-2">
            <span class="w-2 h-2 rounded-full bg-[#E3000F]"></span>
            {{ currentArticle.category }}
          </div>

          <!-- Article Headline (H2) -->
          <h2 class="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 leading-tight mb-8">
            {{ currentArticle.title }}
          </h2>

          <!-- Article Body Content (WordPress Rich HTML) -->
          <div 
            class="article-content text-base sm:text-lg text-gray-700 leading-relaxed font-normal" 
            v-html="formattedContent"
          />

          <!-- DIVIDER -->
          <hr class="my-10 border-gray-200">

          <!-- KATEGORI POPULER -->
          <div class="mb-4">
            <h3 class="text-2xl font-bold text-gray-900 mb-4 font-sans">{{ locale === 'en' ? 'Popular Categories' : 'Kategori Populer' }}</h3>
            <div class="flex flex-wrap gap-3">
              <NuxtLink 
                v-for="cat in categories" 
                :key="cat" 
                to="/berita" 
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
                {{ locale === 'en' ? 'Our Latest Articles' : 'Artikel Terbaru Kami' }}
              </h3>
              <NuxtLink to="/berita" class="text-xs text-[#E3000F] font-semibold hover:underline">{{ t('common.view_all') }}</NuxtLink>
            </div>

            <!-- List Items -->
            <div class="divide-y divide-gray-100 text-sm">
              <NuxtLink 
                v-for="recent in recentArticles" 
                :key="recent.id" 
                :to="`/berita/${recent.slug}`" 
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
                {{ locale === 'en' ? 'Best Seller Products' : 'Produk Best Seller' }}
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

          <!-- WIDGET 3: 60+ CABANG DEPO INFO -->
          <div class="bg-gradient-to-br from-red-600 to-red-800 text-white p-6 rounded-2xl shadow-md">
            <span class="inline-block px-2.5 py-1 bg-white/20 text-white rounded text-[11px] font-bold uppercase tracking-wider mb-3">{{ locale === 'en' ? 'National Distribution' : 'Distribusi Nasional' }}</span>
            <h4 class="text-lg font-bold mb-2">{{ locale === 'en' ? 'Available in 60+ Branches' : 'Hadir dengan 60+ Cabang' }}</h4>
            <p class="text-xs text-red-100 leading-relaxed mb-4">{{ locale === 'en' ? 'Find the nearest KENCANA lightweight steel depot store across Java, Bali, Sumatra, Kalimantan, and Sulawesi.' : 'Temukan depo toko baja ringan KENCANA terdekat di Jawa, Bali, Sumatera, Kalimantan, hingga Sulawesi.' }}</p>
            <NuxtLink to="/distributor-kencana" class="inline-flex items-center justify-center w-full py-2.5 px-4 bg-white text-[#E3000F] rounded-lg font-bold text-xs uppercase tracking-wider hover:bg-gray-100 transition shadow">
              {{ locale === 'en' ? 'Find Nearest Depot' : 'Cari Depo Terdekat' }}
            </NuxtLink>
          </div>

        </aside>

      </div>

      <!-- SEKSI ARTIKEL TERKAIT -->
      <section class="mt-20 pt-12 border-t border-gray-200">
        <div class="flex items-center justify-between mb-8">
          <div>
            <span class="text-xs font-bold text-[#E3000F] uppercase tracking-wider block mb-1">{{ locale === 'en' ? 'Education & Publications' : 'Edukasi & Publikasi' }}</span>
            <h3 class="text-3xl font-bold text-gray-900 font-sans">{{ locale === 'en' ? 'Related Articles' : 'Artikel Terkait' }}</h3>
          </div>
          <NuxtLink to="/berita" class="text-sm font-semibold text-[#E3000F] hover:underline flex items-center gap-1">
            {{ locale === 'en' ? 'View All News' : 'Lihat Semua Berita' }} <span aria-hidden="true">→</span>
          </NuxtLink>
        </div>

        <!-- Grid Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <NuxtLink 
            v-for="rel in relatedArticles" 
            :key="rel.id" 
            :to="`/berita/${rel.slug}`" 
            class="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200/90 flex flex-col group hover:shadow-lg transition"
          >
            <div class="relative h-48 bg-slate-100 overflow-hidden flex items-center justify-center">
              <img 
                v-if="rel.image"
                :src="rel.image" 
                :alt="rel.title" 
                class="w-full h-full object-cover group-hover:scale-105 transition duration-500"
              >
              <div v-else class="w-full h-full flex flex-col items-center justify-center p-4 bg-slate-50 text-slate-300 select-none">
                <svg class="w-8 h-8 stroke-[1.2] text-slate-300 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Zm10.5-11.25h.008v.008h-.008V8.25Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
                </svg>
                <span class="text-[10px] tracking-wider uppercase font-medium text-slate-400">{{ t('articles.no_image') }}</span>
              </div>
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
                <span class="text-[#E3000F] font-semibold">{{ t('articles.read_more') }} →</span>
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

/* Styling Khusus Konten Artikel WordPress (v-html) */
.article-content :deep(p) {
  margin-bottom: 1.5rem;
  line-height: 1.85;
  color: #374151;
}

.article-content :deep(h2) {
  font-size: 1.65rem;
  line-height: 1.35;
  font-weight: 700;
  color: #111827;
  margin-top: 2.25rem;
  margin-bottom: 1rem;
}

.article-content :deep(h3) {
  font-size: 1.35rem;
  line-height: 1.4;
  font-weight: 700;
  color: #1f2937;
  margin-top: 1.75rem;
  margin-bottom: 0.75rem;
}

.article-content :deep(h4) {
  font-size: 1.15rem;
  font-weight: 600;
  color: #1f2937;
  margin-top: 1.5rem;
  margin-bottom: 0.5rem;
}

.article-content :deep(a) {
  color: #E3000F;
  text-decoration: underline;
  text-underline-offset: 3px;
  font-weight: 600;
  transition: color 0.15s ease-in-out;
}

.article-content :deep(a:hover) {
  color: #a5000a;
}

.article-content :deep(ul) {
  list-style-type: disc;
  padding-left: 1.75rem;
  margin-top: 1rem;
  margin-bottom: 1.5rem;
}

.article-content :deep(ol) {
  list-style-type: decimal;
  padding-left: 1.75rem;
  margin-top: 1rem;
  margin-bottom: 1.5rem;
}

.article-content :deep(li) {
  margin-bottom: 0.625rem;
  line-height: 1.75;
  color: #374151;
}

.article-content :deep(strong),
.article-content :deep(b) {
  color: #111827;
  font-weight: 700;
}

.article-content :deep(img) {
  max-width: 100% !important;
  height: auto !important;
  border-radius: 0.75rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
  margin: 1.75rem auto;
  display: block;
}

.article-content :deep(.wp-caption) {
  max-width: 100% !important;
  width: auto !important;
  margin: 2rem auto !important;
  text-align: center;
}

.article-content :deep(.wp-caption-text) {
  font-size: 0.875rem;
  color: #6b7280;
  margin-top: 0.625rem;
  font-style: italic;
  text-align: center;
}

.article-content :deep(blockquote:not(.instagram-media)) {
  border-left: 4px solid #E3000F;
  background-color: #FEF2F2;
  padding: 1.25rem 1.5rem;
  border-radius: 0 0.75rem 0.75rem 0;
  margin: 2rem 0;
  font-style: italic;
  color: #1f2937;
}

/* Instagram Reel & Post Embed (Presisi di Tengah, Rapi & Elegan) */
.article-content :deep(blockquote.instagram-media) {
  margin: 2.25rem auto !important;
  display: block !important;
  max-width: 540px !important;
  min-width: 280px !important;
  width: 100% !important;
  border-radius: 16px !important;
  border: 1px solid #e5e7eb !important;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.07), 0 8px 10px -6px rgba(0, 0, 0, 0.03) !important;
  background: #ffffff !important;
}

.article-content :deep(iframe.instagram-media),
.article-content :deep(.instagram-media-rendered) {
  margin-left: auto !important;
  margin-right: auto !important;
  margin-top: 2.25rem !important;
  margin-bottom: 2.25rem !important;
  display: block !important;
  border-radius: 16px !important;
  border: 1px solid #e5e7eb !important;
  box-shadow: 0 12px 28px -5px rgba(0, 0, 0, 0.09), 0 8px 10px -6px rgba(0, 0, 0, 0.04) !important;
  max-width: 540px !important;
}

.article-content :deep(figure) {
  max-width: 100% !important;
  margin: 2rem 0;
}

.article-content :deep(figcaption) {
  font-size: 0.875rem;
  color: #6b7280;
  margin-top: 0.5rem;
  text-align: center;
  font-style: italic;
}

.article-content :deep(table) {
  width: 100%;
  border-collapse: collapse;
  margin: 1.75rem 0;
}

.article-content :deep(th),
.article-content :deep(td) {
  border: 1px solid #e5e7eb;
  padding: 0.75rem 1rem;
  text-align: left;
}

.article-content :deep(th) {
  background-color: #f9fafb;
  font-weight: 600;
}
</style>
