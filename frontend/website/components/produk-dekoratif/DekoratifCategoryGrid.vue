<script setup lang="ts">
import { computed } from 'vue'
import { ExternalLink, ArrowUpRight } from 'lucide-vue-next'
import { useDekoratifProducts } from '~/composables/useDekoratifProducts'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')
const { categoryCards } = useDekoratifProducts()
</script>

<template>
  <section class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-16">
    <!-- Breadcrumb -->
    <div class="mb-4">
      <nav class="text-sm sm:text-base text-slate-500 font-normal tracking-wide" :aria-label="isEn ? 'Breadcrumb' : 'Breadcrumb'">
        <NuxtLink to="/produk" class="hover:text-red-600 transition-colors font-medium">
          {{ isEn ? 'Products' : 'Produk' }}
        </NuxtLink>
        <span class="mx-2 text-slate-400">/</span>
        <strong class="text-slate-900 font-extrabold">{{ isEn ? 'Decorative' : 'Dekoratif' }}</strong>
      </nav>
    </div>

    <!-- Section Header (Company Profile feel) -->
    <div class="mb-10 sm:mb-12 max-w-2xl">
      <h1 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
      </h1>
      <p class="text-sm sm:text-base text-slate-500 leading-relaxed">
        
      </p>
    </div>

    <!-- 4 Category Cards Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
      <NuxtLink
        v-for="card in categoryCards"
        :key="card.id"
        :to="card.href"
        class="group relative block w-full h-[360px] sm:h-[380px] lg:h-[420px] rounded-[20px] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 bg-white border border-slate-100 hover:-translate-y-1.5"
      >
        <!-- Background Image -->
        <div
          class="absolute inset-0 w-full h-full bg-no-repeat bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
          :style="{ backgroundImage: `url(${card.image})` }"
        />

        <!-- Gradient overlay for text legibility -->
        <div class="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

        <!-- Top Right External Link Icon -->
        <div class="absolute top-4 right-4 z-10">
          <div class="w-9 h-9 rounded-full bg-white/85 backdrop-blur-xs flex items-center justify-center text-slate-600 shadow-sm transition-all duration-300 group-hover:bg-red-600 group-hover:text-white group-hover:scale-110">
            <ExternalLink class="w-4 h-4" />
          </div>
        </div>

        <!-- Content: Title + Description + CTA -->
        <div class="absolute inset-x-0 bottom-0 p-5 sm:p-6 z-10">
          <h3 class="text-white text-lg sm:text-xl font-bold tracking-tight mb-1.5 drop-shadow-sm">
            {{ card.title }}
          </h3>
          <p
            v-if="card.description"
            class="text-white/80 text-sm leading-relaxed line-clamp-2 mb-3"
          >
            {{ card.description }}
          </p>
          <span
            class="inline-flex items-center gap-1.5 text-sm font-semibold text-white/90 group-hover:text-white transition-colors"
          >
            {{ isEn ? 'View Collection' : 'Lihat Koleksi' }}
            <ArrowUpRight class="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </NuxtLink>
    </div>
  </section>
</template>