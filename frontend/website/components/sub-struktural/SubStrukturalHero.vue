<script setup lang="ts">
import { ChevronRight } from 'lucide-vue-next'
import type { SubStrukturalCategoryData } from '~/composables/useSubStrukturalProducts'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()

defineProps<{
  category: SubStrukturalCategoryData
}>()
</script>

<template>
  <header class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-4">
    <!-- Breadcrumb Nav -->
    <nav class="flex items-center flex-wrap gap-2 text-xs sm:text-sm text-slate-500 font-medium" aria-label="Breadcrumb">
      <NuxtLink to="/" class="hover:text-[#E31E24] transition-colors">
        Home
      </NuxtLink>
      <ChevronRight class="w-3.5 h-3.5 text-slate-400 shrink-0" />
      <NuxtLink to="/produk" class="hover:text-[#E31E24] transition-colors">
        {{ locale === 'en' ? 'Products' : 'Produk' }}
      </NuxtLink>
      <ChevronRight class="w-3.5 h-3.5 text-slate-400 shrink-0" />
      <NuxtLink to="/produk-struktural-2" class="hover:text-[#E31E24] transition-colors">
        {{ locale === 'en' ? 'Structural' : 'Struktural' }}
      </NuxtLink>
      <ChevronRight class="w-3.5 h-3.5 text-slate-400 shrink-0" />
      <span class="text-[#E31E24] font-bold" aria-current="page">
        {{ category.title }}
      </span>
    </nav>
  </header>
</template>
