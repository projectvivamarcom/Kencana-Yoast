<script setup lang="ts">
import { ChevronRight } from 'lucide-vue-next'

const props = withDefaults(
  defineProps<{
    title: string
    category: string
    parentCategory: string
    bgImage?: string
  }>(),
  {
    bgImage: '/assets/img/Group-ceiling-1-scaled.png'
  }
)
</script>

<template>
  <header
    class="relative w-full min-h-[500px] sm:min-h-[640px] lg:min-h-[776px] bg-cover bg-center flex flex-col justify-between overflow-hidden pt-28 sm:pt-36 lg:pt-40 pb-16 sm:pb-24"
    :style="{ backgroundImage: `url('${bgImage}')`, backgroundColor: '#9A9A9A' }"
  >
    <!-- Subtle gradient overlay for readability -->
    <div class="absolute inset-0 bg-black/25"></div>

    <div class="relative z-10 w-full max-w-[1300px] mx-auto px-6 sm:px-12 flex flex-col h-full justify-between">
      <!-- Breadcrumb Pill Badge -->
      <div>
        <nav aria-label="Breadcrumb" class="inline-flex items-center px-5 py-2 sm:px-6 sm:py-2.5 rounded-full border border-white/80 bg-white/20 backdrop-blur-md text-white text-xs sm:text-sm font-medium shadow-sm transition-all hover:bg-white/25">
          <NuxtLink to="/products" class="hover:text-white/80 transition-colors">
            Produk
          </NuxtLink>
          <span class="mx-2 text-white/60">/</span>
          <NuxtLink to="/products?cat=dekoratif" class="hover:text-white/80 transition-colors">
            {{ parentCategory }}
          </NuxtLink>
          <span class="mx-2 text-white/60">/</span>
          <span class="text-white font-bold" aria-current="page">
            {{ title }}
          </span>
        </nav>
      </div>

      <!-- Main Product Title (Centered in the hero) -->
      <div class="my-auto py-14 sm:py-20 text-center">
        <h1 class="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-normal text-white tracking-normal drop-shadow-md font-['Plus_Jakarta_Sans',sans-serif]">
        <h1 class="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-normal text-white tracking-normal drop-shadow-md">
          {{ title }}
        </h1>
      </div>
    </div>
  </header>
</template>

