<script setup lang="ts">
import { ArrowDown } from 'lucide-vue-next'

interface Props {
  title?: string
  category?: string
  parentCategory?: string
  parentCategoryUrl?: string
  subCategory?: string
  subCategoryUrl?: string
  bgImage?: string
  showCta?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Produk',
  category: 'DEKORATIF',
  parentCategory: 'Dekoratif',
  parentCategoryUrl: '/produk-dekoratif',
  subCategory: '',
  subCategoryUrl: '',
  bgImage: '/assets/img/ceil.png',
  showCta: false
})
</script>

<template>
  <header
    class="relative w-full overflow-hidden flex flex-col justify-between
           aspect-[4/5] sm:aspect-[16/11] md:aspect-[16/9] lg:aspect-[21/10]
           min-h-[380px] sm:min-h-[460px] md:min-h-[560px] lg:min-h-[680px]
           pt-24 sm:pt-32 lg:pt-40 pb-16 sm:pb-24 lg:pb-32 bg-slate-900 animate-hero-down"
  >
    <!-- Background image, full cover, ratio matches container so nothing is cropped/gapped -->
    <img
      :src="bgImage"
      alt=""
      class="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none transition-transform duration-1000 ease-out group-hover:scale-105"
    />

    <!-- Subtle gradient overlay for readability -->
    <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-black/25 to-black/35"></div>

    <div class="relative z-10 w-full max-w-[1300px] mx-auto px-4 sm:px-8 lg:px-12 flex flex-col h-full justify-between animate-hero-content-down">
      <!-- Breadcrumb Pill Badge -->
      <div>
        <nav
          aria-label="Breadcrumb"
          class="inline-flex flex-wrap items-center px-4 py-2 sm:px-6 sm:py-2.5 rounded-full border border-white/80 bg-white/20 backdrop-blur-md text-white text-[11px] sm:text-sm font-medium shadow-sm transition-all hover:bg-white/25 max-w-full"
        >
          <NuxtLink to="/produk" class="hover:text-white/80 transition-colors">
            Produk
          </NuxtLink>
          <span class="mx-1.5 sm:mx-2 text-white/60">/</span>
          <NuxtLink :to="parentCategoryUrl || '/produk-dekoratif'" class="hover:text-white/80 transition-colors">
            {{ parentCategory }}
          </NuxtLink>
          <template v-if="subCategory">
            <span class="mx-1.5 sm:mx-2 text-white/60">/</span>
            <NuxtLink :to="subCategoryUrl || '#'" class="hover:text-white/80 transition-colors">
              {{ subCategory }}
            </NuxtLink>
          </template>
          <span class="mx-1.5 sm:mx-2 text-white/60">/</span>
          <span class="text-white font-bold truncate" aria-current="page">
            {{ title }}
          </span>
        </nav>
      </div>

      <!-- Main Product Title (Centered in the hero, harmonized typography) -->
      <div class="my-auto py-8 sm:py-14 lg:py-20 text-center px-2">
        <h1 class="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-white tracking-normal leading-tight drop-shadow-lg break-words">
          {{ title }}
        </h1>

        <button
          v-if="showCta"
          type="button"
          class="mt-6 px-6 py-3 rounded-full bg-[#D9B77A] text-[#1B1812] text-sm font-semibold hover:bg-[#E5C68F] transition-colors duration-300 inline-flex items-center gap-2"
        >
          <span>Lihat Varian</span>
          <ArrowDown :size="14" />
        </button>
      </div>
    </div>

    <!-- Fan-opening curved divider (bagaikan kipas yang kebuka) -->
    <HeroFanDivider fill-color="#FFFFFF" />
  </header>
</template>