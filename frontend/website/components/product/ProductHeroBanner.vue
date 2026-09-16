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
  bgImage: '/assets/pintu/pintuhero.png',
  showCta: false
})
</script>

<template>
  <header
    class="relative w-full overflow-hidden flex flex-col justify-between
           aspect-[4/5] sm:aspect-[16/11] md:aspect-[16/9] lg:aspect-[21/10]
           min-h-[380px] sm:min-h-[460px] md:min-h-[560px] lg:min-h-[680px]
           pt-24 sm:pt-32 lg:pt-40 pb-10 sm:pb-16 lg:pb-24"
    style="background-color: #9A9A9A"
  >
    <!-- Background image, full cover, ratio matches container so nothing is cropped/gapped -->
    <img
      :src="bgImage"
      alt=""
      class="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
    />

    <!-- Subtle gradient overlay for readability -->
    <div class="absolute inset-0 bg-black/25"></div>

    <div class="relative z-10 w-full max-w-[1300px] mx-auto px-4 sm:px-8 lg:px-12 flex flex-col h-full justify-between">
      <!-- Breadcrumb Pill Badge -->
      <div>
        <nav
          aria-label="Breadcrumb"
          class="inline-flex flex-wrap items-center px-4 py-2 sm:px-6 sm:py-2.5 rounded-full border border-white/80 bg-white/20 backdrop-blur-md text-white text-[11px] sm:text-sm font-medium shadow-sm transition-all hover:bg-white/25 max-w-full"
        >
          <NuxtLink to="/products" class="hover:text-white/80 transition-colors">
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

      <!-- Main Product Title (Centered in the hero) -->
      <div class="my-auto py-8 sm:py-14 lg:py-20 text-center px-2">
        <h1 class="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-normal text-white tracking-normal drop-shadow-md break-words">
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
  </header>
</template>