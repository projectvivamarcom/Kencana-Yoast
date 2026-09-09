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
    class="relative w-full min-h-[260px] sm:min-h-[320px] md:min-h-[380px] bg-cover bg-center flex items-center overflow-hidden"
    :style="{ backgroundImage: `url('${bgImage}')`, backgroundColor: '#9A9A9A' }"
  >
    <!-- Subtle gradient overlay for readability -->
    <div class="absolute inset-0 bg-black/40 backdrop-blur-[1px]"></div>

    <div class="relative z-10 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 py-12 flex flex-col justify-center">
      <!-- Breadcrumbs -->
      <nav aria-label="Breadcrumb" class="flex items-center space-x-2 text-xs sm:text-sm font-medium text-white/90 mb-3 tracking-wide">
        <NuxtLink to="/products" class="hover:text-white transition-colors duration-150">
          Produk
        </NuxtLink>
        <ChevronRight :size="14" class="text-white/60 shrink-0" />
        <NuxtLink to="/products?cat=dekoratif" class="hover:text-white transition-colors duration-150">
          {{ parentCategory }}
        </NuxtLink>
        <ChevronRight :size="14" class="text-white/60 shrink-0" />
        <span class="text-white font-bold" aria-current="page">
          {{ title }}
        </span>
      </nav>

      <!-- Main Product Title -->
      <h1 class="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight drop-shadow-md">
        {{ title }}
      </h1>
    </div>
  </header>
</template>

