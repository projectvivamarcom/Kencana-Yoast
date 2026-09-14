<script setup lang="ts">
import { ArrowRight } from 'lucide-vue-next'
import { useRoofingAksesorisProducts } from '~/composables/useRoofingAksesorisProducts'

const { projectBanner, preFooterBanner } = useRoofingAksesorisProducts()
</script>

<template>
  <div class="w-full">
    <!-- Project Portfolio Banner (Centered, Compact & Spaced Downwards) -->
    <section class="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 sm:mt-16 lg:mt-20 mb-16 sm:mb-20">
      <div class="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-slate-900 shadow-xl border border-slate-800/80">
        <!-- Background Image with Overlay -->
        <div class="absolute inset-0 z-0">
          <img
            :src="projectBanner.image"
            alt="Referensi Proyek Aksesoris KENCANA"
            class="w-full h-full object-cover object-center opacity-30 mix-blend-luminosity"
            loading="lazy"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/85 to-slate-950/80" />
        </div>

        <!-- Content (Centered & Compact) -->
        <div class="relative z-10 max-w-xl mx-auto py-8 sm:py-10 lg:py-12 px-6 sm:px-8 text-center flex flex-col items-center justify-center space-y-3 sm:space-y-4">
          <span class="inline-block px-3 py-1 rounded-full bg-red-600/25 border border-red-500/30 text-red-400 text-[11px] font-bold tracking-wider uppercase">
            {{ projectBanner.tagline }}
          </span>

          <h2 class="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight text-white leading-snug">
            {{ projectBanner.title }}
          </h2>

          <p class="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-md">
            {{ projectBanner.description }}
          </p>

          <div class="pt-1 sm:pt-2">
            <NuxtLink
              :to="projectBanner.href"
              class="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-kencana-red hover:bg-red-700 text-white text-xs font-bold shadow-lg shadow-red-950/50 transition-all duration-300 hover:scale-105 group"
            >
              <span>Lihat Semua Proyek</span>
              <ArrowRight class="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- Official Red Pre-Footer Banner -->
    <section class="w-full bg-kencana-red overflow-hidden">
      <div class="w-full max-w-[1920px] mx-auto">
        <img
          :src="preFooterBanner.image"
          :alt="preFooterBanner.alt"
          class="w-full h-auto object-cover max-h-[320px] mx-auto select-none"
          loading="lazy"
        />
      </div>
    <!-- Official Pre-Footer Banner (Full Bleed edge-to-edge, zero gaps) -->
    <section class="w-full overflow-hidden leading-none select-none">
      <img
        :src="preFooterBanner.image"
        :alt="preFooterBanner.alt"
        class="w-full h-auto block select-none"
        loading="lazy"
      />
    </section>
  </div>
</template>

