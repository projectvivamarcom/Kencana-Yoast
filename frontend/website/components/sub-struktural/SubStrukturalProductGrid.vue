<script setup lang="ts">
import { ArrowUpRight } from 'lucide-vue-next'
import type { SubStrukturalProduct } from '~/composables/useSubStrukturalProducts'

defineProps<{
  products: SubStrukturalProduct[]
}>()
</script>

<template>
  <div class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 pb-16">
    <div
      class="grid gap-3 sm:gap-6 lg:gap-8"
      :class="[
        products.length === 2
          ? 'grid-cols-2 md:grid-cols-2 max-w-4xl mx-auto'
          : products.length === 3
            ? 'grid-cols-2 md:grid-cols-2 lg:grid-cols-3'
            : products.length === 4
              ? 'grid-cols-2 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4'
              : 'grid-cols-2 md:grid-cols-2 lg:grid-cols-3'
      ]"
    >
      <NuxtLink
        v-for="product in products"
        :key="product.id"
        :to="product.href"
        class="group relative flex flex-col justify-between rounded-xl sm:rounded-2xl overflow-hidden bg-[#F7F8FA] border border-slate-200/90 shadow-xs hover:shadow-xl hover:border-red-200 transition-all duration-300 hover:-translate-y-1"
      >
        <!-- Product Graphic Header -->
        <div class="relative w-full aspect-[16/10] bg-gradient-to-b from-white to-slate-50/70 p-2.5 sm:p-4 flex items-center justify-center overflow-hidden border-b border-slate-100">
          <img
            :src="product.image"
            :alt="product.alt || product.title"
            class="w-full h-full object-contain drop-shadow-md transition-all duration-500 group-hover:scale-108 group-hover:-translate-y-1"
            loading="lazy"
          />

          <!-- Top Right Arrow Indicator -->
          <div class="absolute top-2 right-2 sm:top-3 sm:right-3 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white/90 backdrop-blur-sm shadow-sm flex items-center justify-center text-slate-600 group-hover:bg-[#E31E24] group-hover:text-white transition-all duration-300">
            <ArrowUpRight class="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
        </div>

        <!-- Card Content Body -->
        <div class="p-3 sm:p-5">
          <h3 class="text-xs sm:text-lg font-extrabold text-slate-900 group-hover:text-[#E31E24] transition-colors leading-snug line-clamp-1">
            {{ product.title }}
          </h3>
        </div>
      </NuxtLink>
    </div>
  </div>
</template>
