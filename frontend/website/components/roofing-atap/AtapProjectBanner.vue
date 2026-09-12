<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'
import { useRoofingAtapProducts } from '~/composables/useRoofingAtapProducts'

const { projectBanner, preFooterBanner } = useRoofingAtapProducts()
</script>

<template>
  <div class="w-full">
    <!-- Project Showcase Banner -->
    <section class="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8 mb-16 sm:mb-20">
      <div class="relative w-full rounded-[24px] overflow-hidden shadow-lg min-h-[360px] sm:min-h-[420px] flex items-center">
        <!-- Background Image -->
        <div
          class="absolute inset-0 w-full h-full bg-cover bg-center transition-transform duration-700 hover:scale-105"
          :style="{ backgroundImage: `url(${projectBanner.image})` }"
        />

        <!-- Dark Gradient Overlay for optimal readability -->
        <div class="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/30" />

        <!-- Content Overlay -->
        <div class="relative z-10 max-w-2xl p-6 sm:p-10 lg:p-14 text-white">
          <span class="inline-block text-[#E31E24] text-xs font-extrabold tracking-[0.2em] uppercase mb-2">
            {{ projectBanner.tagline }}
          </span>
          <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight mb-4 text-white">
            {{ projectBanner.title }}
          </h2>
          <p class="text-sm sm:text-base text-white/80 leading-relaxed mb-6">
            {{ projectBanner.description }}
          </p>
          <div>
            <NuxtLink
              :to="projectBanner.href"
              class="inline-flex items-center gap-2.5 bg-white text-slate-900 hover:bg-[#E31E24] hover:text-white font-bold text-xs sm:text-sm px-6 py-3.5 rounded-full transition-all duration-300 shadow-md group cursor-pointer"
            >
              <span>Lihat Semua Proyek</span>
              <ArrowRight class="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- Official Red Pre-Footer Banner -->
    <section class="w-full">
      <div class="w-full h-28 sm:h-36 md:h-44 overflow-hidden relative">
        <img
          :src="preFooterBanner.image"
          :alt="preFooterBanner.alt"
          class="w-full h-full object-cover object-center"
          loading="lazy"
        />
      </div>
    </section>
  </div>
</template>

