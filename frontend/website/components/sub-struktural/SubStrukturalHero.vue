<script setup lang="ts">
import { ChevronRight } from 'lucide-vue-next'
import type { SubStrukturalCategoryData } from '~/composables/useSubStrukturalProducts'

defineProps<{
  category: SubStrukturalCategoryData
}>()
</script>

<template>
  <div class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-8">
    <!-- Breadcrumb Nav -->
    <nav class="flex items-center gap-2 text-xs sm:text-sm text-slate-500 font-medium mb-6" aria-label="Breadcrumb">
      <NuxtLink to="/products" class="hover:text-[#E31E24] transition-colors">
        Produk
      </NuxtLink>
      <ChevronRight class="w-3.5 h-3.5 text-slate-400" />
      <NuxtLink to="/produk-struktural-2" class="hover:text-[#E31E24] transition-colors">
        Struktural
      </NuxtLink>
      <ChevronRight class="w-3.5 h-3.5 text-slate-400" />
      <span class="text-[#E31E24] font-bold" aria-current="page">
        {{ category.title }}
      </span>
    </nav>

    <!-- Header Section Info -->
    <div class="max-w-3xl">
      <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-[#E31E24] text-xs font-bold tracking-wider uppercase mb-3.5 border border-red-100/80">
        <span class="w-1.5 h-1.5 rounded-full bg-[#E31E24]"></span>
        {{ category.badge }}
      </div>
      <h1 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
        {{ category.heading }}
      </h1>
      <p class="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
        {{ category.description }}
      </p>
    </div>
  </div>
</template>

