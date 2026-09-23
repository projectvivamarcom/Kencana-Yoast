<script setup lang="ts">
import { ref, computed } from 'vue'
import { ArrowRight, Layers, Sparkles } from 'lucide-vue-next'

export interface FeaturedProduct {
  id: string
  title: string
  subtitle: string
  image: string
  link: string
  category: 'dekoratif' | 'roofing-walling' | 'struktural' | 'pendukung'
  categoryName: string
}

const categories = [
  { id: 'all', label: 'Semua Produk' },
  { id: 'dekoratif', label: 'Dekoratif' },
  { id: 'roofing-walling', label: 'Roofing & Walling' },
  { id: 'struktural', label: 'Struktural' },
  { id: 'pendukung', label: 'Pendukung' }
]

const selectedCategory = ref('all')

const products: FeaturedProduct[] = [
  {
    id: '1',
    title: 'Pintu',
    subtitle: 'Ruangan',
    image: '/assets/img/pintu-ruangan-hd.png',
    link: '/detail-produk-dekoratif-pintu-ruangan/',
    category: 'dekoratif',
    categoryName: 'Dekoratif'
  },
  {
    id: '2',
    title: 'Pintu',
    subtitle: 'Kamar Mandi',
    image: '/assets/img/pintu-kamar-mandi-hd.png',
    link: '/produk-sub-page-dekoratif-pintu-km/',
    category: 'dekoratif',
    categoryName: 'Dekoratif'
  },
  {
    id: '3',
    title: 'Ceiling',
    subtitle: 'Dekoratif 3D',
    image: '/assets/img/ceiling-transparent.png',
    link: '/produk-sub-page-dekoratif-ceilling',
    category: 'dekoratif',
    categoryName: 'Dekoratif'
  },
  {
    id: '4',
    title: 'Atap',
    subtitle: 'uPVC Kencana',
    image: '/assets/img/atap-upvc-transparent.png',
    link: '/detail-produk-roofingwailing-atap-upvc',
    category: 'roofing-walling',
    categoryName: 'Roofing & Walling'
  },
  {
    id: '5',
    title: 'Atap',
    subtitle: 'Baja Ringan Spandek',
    image: '/assets/img/atap-transparent.png',
    link: '/produk-roofing-wailling-atap',
    category: 'roofing-walling',
    categoryName: 'Roofing & Walling'
  },
  {
    id: '6',
    title: 'Genteng',
    subtitle: 'Metal Pasir & Polos',
    image: '/assets/img/genteng-transparent.png',
    link: '/products?cat=genteng',
    category: 'roofing-walling',
    categoryName: 'Roofing & Walling'
  },
  {
    id: '7',
    title: 'Rangka Atap',
    subtitle: 'Truss Baja Ringan SNI',
    image: '/assets/img/rangka-atap-transparent.png',
    link: '/produk-struktural-2',
    category: 'struktural',
    categoryName: 'Struktural'
  },
  {
    id: '8',
    title: 'Rangka',
    subtitle: 'Plafon & Partisi',
    image: '/assets/img/rangka-transparent.png',
    link: '/products?cat=rangka-plafon',
    category: 'struktural',
    categoryName: 'Struktural'
  },
  {
    id: '9',
    title: 'Struktural',
    subtitle: 'Decking / Floordeck',
    image: '/assets/img/decking-transparent.png',
    link: '/products?cat=struktural-decking',
    category: 'struktural',
    categoryName: 'Struktural'
  },
  {
    id: '10',
    title: 'Baja Berat',
    subtitle: 'Kanalum High-Tensile',
    image: '/assets/struktural/card-clean-kanalum.png',
    link: '/detail-produk-struktural-baja-berat-kanalum',
    category: 'struktural',
    categoryName: 'Struktural'
  },
  {
    id: '11',
    title: 'Produk',
    subtitle: 'Pendukung & Insulasi',
    image: '/assets/img/produk-pendukung-transparent.png',
    link: '/products?cat=insulasi',
    category: 'pendukung',
    categoryName: 'Pendukung'
  }
]

const filteredProducts = computed(() => {
  if (selectedCategory.value === 'all') return products
  return products.filter(p => p.category === selectedCategory.value)
})

const getCategoryCount = (catId: string) => {
  if (catId === 'all') return products.length
  return products.filter(p => p.category === catId).length
}
</script>

<template>
  <section class="py-16 sm:py-24 bg-gradient-to-b from-white via-slate-50/40 to-white" id="produk">
    <div class="max-w-[1300px] mx-auto px-4 sm:px-8 lg:px-12">
      <!-- Centered Section Title with Badge -->
      <div class="text-center mb-10 sm:mb-12">
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-100 mb-3">
          <Sparkles class="w-3.5 h-3.5" />
          Kualitas #TidakTipuTipu
        </span>
        <h2 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
          Produk Unggulan Kami
        </h2>
        <p class="text-sm sm:text-base text-slate-500 max-w-2xl mx-auto mt-3">
          Ragam pilihan produk baja ringan berstandar SNI dan bergaransi resmi untuk kebutuhan konstruksi residensial, komersial, maupun industri.
        </p>
      </div>

      <!-- Interactive Category Filter Tabs -->
      <div class="flex items-center justify-center flex-wrap gap-2 sm:gap-3 mb-10 sm:mb-12">
        <button
          v-for="cat in categories"
          :key="cat.id"
          type="button"
          @click="selectedCategory = cat.id"
          class="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer shadow-2xs"
          :class="[
            selectedCategory === cat.id
              ? 'bg-red-600 text-white shadow-md shadow-red-600/25 ring-2 ring-red-600 scale-102 font-bold'
              : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200/80 hover:border-slate-300'
          ]"
        >
          <span>{{ cat.label }}</span>
          <span
            class="px-1.5 py-0.2 rounded-full text-[11px] font-bold"
            :class="selectedCategory === cat.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'"
          >
            {{ getCategoryCount(cat.id) }}
          </span>
        </button>
      </div>

      <!-- 4 Columns Corporate Product Grid -->
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 xl:gap-8 items-stretch">
        <NuxtLink 
          v-for="p in filteredProducts" 
          :key="p.id"
          :to="p.link"
          class="group flex flex-col bg-white border border-slate-200/90 hover:border-red-600 hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 rounded-2xl overflow-hidden relative"
        >
          <!-- Product Image Box: Non-cutting container with ample breathing room -->
          <div class="w-full h-64 sm:h-72 flex items-center justify-center p-6 bg-gradient-to-b from-slate-50/70 to-white relative overflow-hidden group-hover:from-red-50/30 group-hover:to-white transition-colors">
            <!-- Category Badge at Top Left -->
            <span class="absolute top-3.5 left-3.5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-lg bg-white/95 backdrop-blur-xs text-slate-600 border border-slate-200/80 shadow-2xs group-hover:border-red-200 group-hover:text-red-600 transition-colors z-10">
              {{ p.categoryName }}
            </span>

            <!-- Image: max-h-[82%] and max-w-[82%] guarantee it NEVER touches the edges even when scaled -->
            <img 
              :src="p.image" 
              :alt="`${p.title} ${p.subtitle}`"
              loading="lazy"
              class="max-h-[82%] max-w-[82%] object-contain drop-shadow-md transform group-hover:scale-106 transition-transform duration-300 pointer-events-none select-none"
            />
          </div>

          <!-- Product Text Container with Interactive Arrow -->
          <div class="p-5 border-t border-slate-100 flex items-center justify-between text-left mt-auto bg-white group-hover:bg-slate-50/40 transition-colors">
            <div>
              <h3 class="text-base sm:text-lg font-bold text-slate-900 group-hover:text-red-600 transition-colors leading-tight">
                {{ p.title }}
              </h3>
              <p v-if="p.subtitle" class="text-xs sm:text-sm text-slate-500 font-medium mt-1 line-clamp-1">
                {{ p.subtitle }}
              </p>
            </div>
            <div class="w-9 h-9 rounded-full bg-slate-100 text-slate-500 group-hover:bg-red-600 group-hover:text-white flex items-center justify-center transition-all duration-300 group-hover:translate-x-0.5 shrink-0 ml-3 shadow-2xs">
              <ArrowRight class="w-4 h-4" />
            </div>
          </div>
        </NuxtLink>
      </div>

      <!-- Bottom View All CTA -->
      <div class="mt-14 sm:mt-16 text-center">
        <NuxtLink
          to="/produk"
          class="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-white hover:bg-red-600 text-slate-800 hover:text-white font-bold text-sm border-2 border-slate-200 hover:border-red-600 shadow-sm hover:shadow-lg hover:shadow-red-600/20 transition-all duration-300 group"
        >
          <Layers class="w-4 h-4 text-red-600 group-hover:text-white transition-colors" />
          <span>Lihat Seluruh Katalog Produk Kencana</span>
          <ArrowRight class="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
