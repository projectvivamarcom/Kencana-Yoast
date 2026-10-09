<script setup lang="ts">
import type { EcoclipShowcaseItem } from '~/composables/useEcoclipProduct'

withDefaults(
  defineProps<{
    badge?: string
    heading: string
    description: string
    sideImage: string
    showcaseImage?: string
    showcaseItems?: EcoclipShowcaseItem[]
    showcaseHeading?: string
  }>(),
  {
    badge: '',
    heading: '',
    description: '',
    sideImage: '',
    showcaseImage: '/assets/roofing-walling/atap/detil-produk-ecoclip.webp',
    showcaseItems: () => [],
    showcaseHeading: ''
  }
)
</script>

<template>
  <section class="w-full overflow-hidden bg-white">
    <!-- 1. Intro Section: Centered Product Visual & Professional Company Profile Typography -->
    <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 pt-10 sm:pt-14 pb-12 sm:pb-16 text-center">
      <!-- Centered Standing Product Visual (Clean, Seamless, No Box/Shadow) -->
      <div v-if="sideImage" class="flex justify-center items-center mb-8 sm:mb-10">
        <img
          :src="sideImage"
          :alt="`Produk ${heading || 'KENCANA'} KENCANA`"
          class="w-auto h-[260px] sm:h-[340px] md:h-[400px] lg:h-[440px] object-contain transition-transform duration-500 hover:scale-105"
          loading="lazy"
          @error="(e: any) => { if (e?.target) e.target.style.display = 'none' }"
        />
      </div>

      <!-- Professional Company Profile Heading & Description -->
      <div class="max-w-3xl mx-auto space-y-3 px-2">
        <h2 class="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
          {{ heading }}
        </h2>

        <p class="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
          {{ description }}
        </p>
      </div>
    </div>

    <!-- 2. Feature Showcase Section (Official KENCANA 3-Card Anatomy Graphic matching live site) -->
    <div class="w-full bg-[#F4F4F4] py-8 sm:py-12 lg:py-14 border-y border-slate-200/70">
      <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12">
        <!-- Section Header (Only shown if showcaseHeading is explicitly passed) -->
        <div v-if="showcaseHeading" class="text-center max-w-xl mx-auto mb-6 sm:mb-10">
          <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Teknologi &amp; Anatomi Produk
          </span>
          <h3 class="text-lg sm:text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
            {{ showcaseHeading }}
          </h3>
        </div>

        <!-- Desktop & Tablet (md+): Exact High-Resolution Master Graphic from Live Site (clean without text) -->
        <div class="hidden md:flex justify-center items-center">
          <img
            :src="showcaseImage || '/assets/roofing-walling/atap/detil-produk-ecoclip.webp'"
            alt="Detail Anatomi Produk Ecoclip KENCANA"
            class="w-full max-w-[1240px] h-auto object-contain transition-transform duration-500 hover:scale-[1.01]"
            loading="lazy"
          />
        </div>

        <!-- Mobile (< md): Responsive Stacked Cards (clean without text) -->
        <div class="md:hidden space-y-4 max-w-md mx-auto">
          <!-- Card 1: Profil Lembaran Atap -->
          <div class="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80 overflow-hidden">
            <img
              src="/assets/roofing-walling/atap/ecoclip-showcase-tampungan-luas.png"
              alt="Ecoclip Profil Lembaran Atap"
              class="w-full h-auto object-contain"
              loading="lazy"
            />
          </div>

          <!-- Card 2: Sambungan Overlapping -->
          <div class="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80 overflow-hidden">
            <img
              src="/assets/roofing-walling/atap/ecoclip-showcase-sambungan-rapat.png"
              alt="Ecoclip Sambungan Overlapping"
              class="w-full h-auto object-contain"
              loading="lazy"
            />
          </div>

          <!-- Card 3: Klip Pengikat Fixing Strap -->
          <div class="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/80 overflow-hidden">
            <img
              src="/assets/roofing-walling/atap/ecoclip-showcase-pengikat-kuat.png"
              alt="Ecoclip Klip Pengikat Fixing Strap"
              class="w-full h-auto object-contain"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
