<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { ArrowRight, Layers } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'

const { t, locale } = useI18n()

// ─── Scroll Reveal ───────────────────────────────────────────────────────────
const titleRef = ref<HTMLElement | null>(null)
const filterRef = ref<HTMLElement | null>(null)
const gridRef = ref<HTMLElement | null>(null)
const ctaRef = ref<HTMLElement | null>(null)
let revealObserver: IntersectionObserver | null = null

onMounted(() => {
  if (typeof window === 'undefined') return
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReducedMotion) return

  const observerOptions: IntersectionObserverInit = {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px',
  }

  const singleTargets: { el: HTMLElement; delay: number; direction: string }[] = []

  if (titleRef.value) singleTargets.push({ el: titleRef.value, delay: 0, direction: 'fade-up' })
  if (filterRef.value) singleTargets.push({ el: filterRef.value, delay: 100, direction: 'fade-up' })
  if (ctaRef.value) singleTargets.push({ el: ctaRef.value, delay: 0, direction: 'fade-up' })

  singleTargets.forEach(({ el, delay, direction }) => {
    el.dataset.reveal = direction
    el.dataset.revealDelay = String(delay)
    el.classList.add('js-reveal-ready')
  })

  // Stagger product cards in grid (initial page load only)
  if (gridRef.value) {
    const children = Array.from(gridRef.value.children) as HTMLElement[]
    children.forEach((child, idx) => {
      child.dataset.reveal = 'fade-up'
      child.dataset.revealDelay = String(idx * 80)
      child.classList.add('js-reveal-ready')
    })
  }

  revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target as HTMLElement
        const delay = parseInt(el.dataset.revealDelay || '0')
        setTimeout(() => el.classList.add('is-revealed'), delay)
        revealObserver?.unobserve(el)
      }
    })
  }, observerOptions)

  // Observe single elements
  singleTargets.forEach(({ el }) => revealObserver?.observe(el))

  // Observe grid cards
  if (gridRef.value) {
    Array.from(gridRef.value.children).forEach((child) => {
      revealObserver?.observe(child)
    })
  }
})

onUnmounted(() => {
  revealObserver?.disconnect()
})

export interface FeaturedProduct {
  id: string
  title: string
  subtitle: string
  image: string
  link: string
  category: 'dekoratif' | 'roofing-walling' | 'struktural' | 'pendukung'
  imageClass?: string
}

const categories = computed(() => [
  { id: 'all', label: locale.value === 'en' ? 'All Products' : 'Semua Produk' },
  { id: 'dekoratif', label: locale.value === 'en' ? 'Decorative' : 'Dekoratif' },
  { id: 'roofing-walling', label: 'Roofing & Walling' },
  { id: 'struktural', label: locale.value === 'en' ? 'Structural' : 'Struktural' },
  { id: 'pendukung', label: locale.value === 'en' ? 'Supporting' : 'Pendukung' }
])

const selectedCategory = ref('all')

const products = computed<FeaturedProduct[]>(() => {
  const isEn = locale.value === 'en'
  return [
    {
      id: '1',
      title: isEn ? 'Door' : 'Pintu',
      subtitle: isEn ? 'Room Interior' : 'Ruangan',
      image: '/assets/img/pintu-ruangan-hd.png',
      link: '/detail-produk-dekoratif-pintu-ruangan/',
      category: 'dekoratif',
      imageClass: 'max-h-[82%] max-w-[65%]'
    },
    {
      id: '2',
      title: isEn ? 'Door' : 'Pintu',
      subtitle: isEn ? 'Bathroom' : 'Kamar Mandi',
      image: '/assets/img/pintu-kamar-mandi-hd.png',
      link: '/produk-sub-page-dekoratif-pintu-km/',
      category: 'dekoratif',
      imageClass: 'max-h-[82%] max-w-[65%]'
    },
    {
      id: '3',
      title: 'Ceiling',
      subtitle: isEn ? 'Decorative 3D' : 'Dekoratif 3D',
      image: '/assets/img/home/ceiling.png',
      link: '/produk-sub-page-dekoratif-ceilling',
      category: 'dekoratif',
      imageClass: 'max-h-[80%] max-w-[70%]'
    },
    {
      id: '4',
      title: isEn ? 'Roofing' : 'Atap',
      subtitle: isEn ? 'uPVC Kencana' : 'uPVC Kencana',
      image: '/assets/img/home/upvc-clean.png',
      link: '/detail-produk-roofingwailing-atap-upvc',
      category: 'roofing-walling',
      imageClass: 'w-[90%] sm:w-[94%] max-h-[75%]'
    },
    {
      id: '5',
      title: isEn ? 'Roofing' : 'Atap',
      subtitle: isEn ? 'Spandek Steel' : 'Baja Ringan Spandek',
      image: '/assets/img/home/atap.png',
      link: '/produk-roofing-wailling-atap',
      category: 'roofing-walling',
      imageClass: 'max-h-[84%] max-w-[80%]'
    },
    {
      id: '6',
      title: isEn ? 'Metal Tile' : 'Genteng',
      subtitle: isEn ? 'Granule & Color' : 'Metal Pasir & Polos',
      image: '/assets/img/home/genteng-clean.png',
      link: '/products?cat=genteng',
      category: 'roofing-walling',
      imageClass: 'w-[88%] sm:w-[92%] max-h-[75%]'
    },
    {
      id: '7',
      title: isEn ? 'Roof Truss' : 'Rangka Atap',
      subtitle: isEn ? 'SNI Lightweight Steel' : 'Truss Baja Ringan SNI',
      image: '/assets/img/home/rangkaatap-clean.png',
      link: '/produk-struktural-2',
      category: 'struktural',
      imageClass: 'max-h-[80%] max-w-[82%]'
    },
    {
      id: '8',
      title: isEn ? 'Frame' : 'Rangka',
      subtitle: isEn ? 'Ceiling & Partition' : 'Plafon & Partisi',
      image: '/assets/img/home/rangka-clean.png',
      link: '/products?cat=rangka-plafon',
      category: 'struktural',
      imageClass: 'w-[88%] sm:w-[92%] max-h-[75%]'
    },
    {
      id: '9',
      title: isEn ? 'Structural' : 'Struktural',
      subtitle: isEn ? 'Decking / Floordeck' : 'Decking / Floordeck',
      image: '/assets/img/home/decking-clean.png',
      link: '/products?cat=struktural-decking',
      category: 'struktural',
      imageClass: 'w-[88%] sm:w-[92%] max-h-[75%]'
    },
    {
      id: '10',
      title: isEn ? 'Heavy Steel' : 'Baja Berat',
      subtitle: isEn ? 'Kanalum High-Tensile' : 'Kanalum High-Tensile',
      image: '/assets/img/home/bajaberat-clean.png',
      link: '/detail-produk-struktural-baja-berat-kanalum',
      category: 'struktural',
      imageClass: 'w-[88%] sm:w-[92%] max-h-[75%]'
    },
    {
      id: '11',
      title: isEn ? 'Supporting' : 'Produk',
      subtitle: isEn ? 'Accessories & Insulation' : 'Pendukung & Insulasi',
      image: '/assets/img/home/pendukung-clean.png',
      link: '/products?cat=insulasi',
      category: 'pendukung',
      imageClass: 'max-h-[82%] max-w-[80%]'
    }
  ]
})

const filteredProducts = computed(() => {
  if (selectedCategory.value === 'all') return products.value
  return products.value.filter(p => p.category === selectedCategory.value)
})
</script>

<template>
  <section class="py-12 sm:py-20 bg-gradient-to-b from-white via-slate-50/40 to-white" id="produk">
    <div class="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Centered Section Title -->
      <div ref="titleRef" class="text-center mb-10 sm:mb-12">
        <h2 class="text-3xl sm:text-4xl lg:text-5xl font-normal text-slate-900 tracking-tight">
          {{ t('home.featured_products') }}
        </h2>
      </div>

      <!-- Interactive Category Filter Tabs -->
      <div ref="filterRef" class="flex items-center justify-center flex-wrap gap-2 sm:gap-3 mb-10 sm:mb-12">
        <button
          v-for="cat in categories"
          :key="cat.id"
          type="button"
          @click="selectedCategory = cat.id"
          class="inline-flex items-center px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer shadow-2xs"
          :class="[
            selectedCategory === cat.id
              ? 'bg-red-600 text-white shadow-md shadow-red-600/25 ring-2 ring-red-600 scale-102 font-bold'
              : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200/80 hover:border-slate-300'
          ]"
        >
          <span>{{ cat.label }}</span>
        </button>
      </div>

      <!-- 4 Columns Corporate Product Grid (2 cols mobile, 2 sm, 3 md, 4 lg) -->
      <div ref="gridRef" class="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 xl:gap-8 items-stretch">
        <NuxtLink 
          v-for="p in filteredProducts" 
          :key="p.id"
          :to="p.link"
          class="group flex flex-col bg-white border border-slate-200/90 hover:border-red-600 hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 rounded-xl sm:rounded-2xl overflow-hidden relative"
        >
          <!-- Product Image Box: Non-cutting container with ample breathing room -->
          <div class="w-full h-36 sm:h-64 md:h-72 flex items-center justify-center p-3 sm:p-5 md:p-6 bg-gradient-to-b from-slate-50/70 to-white relative overflow-hidden group-hover:from-red-50/30 group-hover:to-white transition-colors">
            <!-- Image: Proportional sizing per product shape -->
            <img 
              :src="p.image" 
              :alt="`${p.title} ${p.subtitle}`"
              loading="lazy"
              :class="[
                p.imageClass || 'max-h-[82%] max-w-[82%]',
                'object-contain drop-shadow-md transform group-hover:scale-106 transition-transform duration-300 pointer-events-none select-none'
              ]"
            />
          </div>

          <!-- Product Text Container with Interactive Arrow -->
          <div class="p-3 sm:p-5 border-t border-slate-100 flex items-center justify-between text-left mt-auto bg-white group-hover:bg-slate-50/40 transition-colors">
            <div class="min-w-0 pr-1">
              <h3 class="text-xs sm:text-base lg:text-lg font-bold text-slate-900 group-hover:text-red-600 transition-colors leading-tight line-clamp-1">
                {{ p.title }}
              </h3>
              <p v-if="p.subtitle" class="text-[10px] sm:text-xs md:text-sm text-slate-500 font-medium mt-0.5 sm:mt-1 line-clamp-1">
                {{ p.subtitle }}
              </p>
            </div>
            <div class="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-slate-100 text-slate-500 group-hover:bg-red-600 group-hover:text-white flex items-center justify-center transition-all duration-300 group-hover:translate-x-0.5 shrink-0 ml-1 sm:ml-3 shadow-2xs">
              <ArrowRight class="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
        </NuxtLink>
      </div>

      <!-- Bottom View All CTA -->
      <div ref="ctaRef" class="mt-10 sm:mt-16 text-center px-4 sm:px-0 flex justify-center">
        <NuxtLink
          to="/produk"
          class="btn-figma btn-figma-white group !text-xs sm:!text-[0.9375rem] !py-2.5 sm:!py-3 !px-4 sm:!px-[1.875rem] !gap-1.5 sm:!gap-2 max-w-full inline-flex items-center justify-center shadow-md hover:shadow-lg transition-all"
        >
          <Layers class="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#E60000] shrink-0 transition-colors" />
          <span class="whitespace-nowrap">{{ locale === 'en' ? 'View Entire Kencana Product Catalog' : 'Lihat Seluruh Katalog Produk KENCANA' }}</span>
          <ArrowRight class="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 transition-transform group-hover:translate-x-1" />
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
