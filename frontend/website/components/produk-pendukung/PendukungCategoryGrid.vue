<script setup lang="ts">
import { computed } from 'vue'
import { ArrowUpRight, ChevronRight } from 'lucide-vue-next'
import { usePendukungProducts } from '~/composables/usePendukungProducts'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')
const { categoryCards } = usePendukungProducts()
</script>

<template>
  <section class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-16">
    <!-- Breadcrumb -->
    <div class="mb-8 sm:mb-10">
      <nav class="flex items-center gap-2 text-xs sm:text-sm text-slate-500 font-medium" :aria-label="isEn ? 'Breadcrumb' : 'Breadcrumb'">
        <NuxtLink to="/products" class="hover:text-[#E31E24] transition-colors">
          {{ isEn ? 'Products' : 'Produk' }}
        </NuxtLink>
        <ChevronRight class="w-3.5 h-3.5 text-slate-400" />
        <span class="text-[#E31E24] font-bold" aria-current="page">
          {{ isEn ? 'Supporting' : 'Pendukung' }}
        </span>
      </nav>
    </div>

    <!-- 3 Category Cards Grid (3 Columns on Desktop, 2 on Tablet, 1 on Mobile) -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
      <NuxtLink
        v-for="card in categoryCards"
        :key="card.id"
        :to="card.href"
        class="group relative flex flex-col rounded-[24px] overflow-hidden bg-white border border-slate-200/90 shadow-xs hover:shadow-2xl transition-all duration-500 hover:-translate-y-1.5"
      >
        <!-- Product Graphic Visual Header -->
        <div class="relative w-full aspect-[4/3] bg-[#F7F8FA] overflow-hidden flex items-center justify-center p-6 sm:p-8">
          <img
            :src="card.image"
            :alt="card.alt"
            class="w-full h-full object-contain transition-transform duration-700 ease-out group-hover:scale-105 drop-shadow-xs"
            loading="lazy"
          />
          <!-- Top Right External Link Arrow Badge -->
          <div class="absolute top-4 right-4 z-10">
            <div class="w-10 h-10 rounded-full bg-white/95 backdrop-blur-xs flex items-center justify-center text-slate-700 shadow-sm transition-all duration-300 group-hover:bg-[#E31E24] group-hover:text-white group-hover:scale-110">
              <ArrowUpRight class="w-5 h-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </div>
        </div>

        <!-- Card Content: Title Only -->
        <div class="p-5 sm:p-6 bg-white">
          <h2 class="text-lg sm:text-xl font-bold text-slate-900 tracking-tight group-hover:text-[#E31E24] transition-colors">
            {{ card.title }}
          </h2>
        </div>
      </NuxtLink>
    </div>
  </section>
</template>
