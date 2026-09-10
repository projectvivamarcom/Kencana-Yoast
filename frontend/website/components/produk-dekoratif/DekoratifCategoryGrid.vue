<script setup lang="ts">
import { ExternalLink } from 'lucide-vue-next'
import { useDekoratifProducts } from '~/composables/useDekoratifProducts'

const { categoryCards } = useDekoratifProducts()
</script>

<template>
  <section class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-10">
    <!-- Breadcrumb Header -->
    <div class="mb-6 sm:mb-8">
      <h2 class="text-sm sm:text-base text-slate-500 font-normal tracking-wide">
        <NuxtLink to="/produk" class="hover:text-red-600 transition-colors font-medium">
          Produk
        </NuxtLink>
        <span class="mx-2 text-slate-400">/</span>
        <strong class="text-slate-900 font-extrabold">Dekoratif</strong>
      </h2>
    </div>

    <!-- 4 Category Cards Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
      <NuxtLink
        v-for="card in categoryCards"
        :key="card.id"
        :to="card.href"
        class="group relative block w-full h-[360px] sm:h-[380px] lg:h-[420px] rounded-[20px] overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 bg-white border border-slate-100 hover:-translate-y-1.5"
      >
        <!-- Background Graphic Image -->
        <div 
          class="absolute inset-0 w-full h-full bg-no-repeat bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
          :style="{ backgroundImage: `url(${card.image})` }"
        />

        <!-- Top Right External Link Icon Button -->
        <div class="absolute top-4 right-4 z-10">
          <div class="w-9 h-9 rounded-full bg-white/80 backdrop-blur-xs flex items-center justify-center text-slate-600 shadow-sm transition-all duration-300 group-hover:bg-red-600 group-hover:text-white group-hover:scale-110">
            <ExternalLink class="w-4 h-4" />
          </div>
        </div>

        <!-- Accessible Hidden Title -->
        <span class="sr-only">{{ card.title }}</span>
      </NuxtLink>
    </div>
  </section>
</template>

