<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import type { EcoclipShowcaseItem } from '~/composables/useEcoclipProduct'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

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
    <!-- 1. Intro Section: Centered Product Visual & Proportional Typography -->
    <div class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-8 sm:pb-10 text-center">
      <!-- Centered Standing Product Visual (Proportional & Compact) -->
      <div v-if="sideImage" data-reveal="fade-up" class="w-full flex justify-center items-center mb-6 sm:mb-8">
        <div class="w-full max-w-2xl h-[180px] sm:h-[220px] md:h-[250px] lg:h-[280px] flex items-center justify-center">
          <img
            :src="sideImage"
            :alt="`Produk ${heading || 'KENCANA'} KENCANA`"
            class="max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-500 hover:scale-105"
            loading="lazy"
            @error="(e: any) => { if (e?.target) e.target.style.display = 'none' }"
          />
        </div>
      </div>

      <!-- Professional Company Profile Description -->
      <div v-if="description" data-reveal="fade-up" data-reveal-delay="90" class="max-w-3xl mx-auto px-2">
        <p class="text-center text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
          {{ description }}
        </p>
      </div>
    </div>

    <!-- 2. Feature Showcase Section: 2-Column Grid matching Ceiling & Louvre -->
    <div
      v-if="showcaseItems && showcaseItems.length >= 3"
      data-reveal="fade-up"
      data-reveal-delay="100"
      class="w-full bg-[#F8F9FA] border-y border-slate-200/70 py-6 sm:py-10 lg:py-14"
    >
      <div class="max-w-[1140px] w-full mx-auto px-4 sm:px-6 lg:px-8">

        <!-- Equal Cards Grid: All cards have identical size, padding, image height, and styling -->
        <div
          class="grid gap-4 sm:gap-5 lg:gap-6 items-stretch"
          :class="[
            showcaseItems.length === 2 ? 'grid-cols-1 sm:grid-cols-2' :
            showcaseItems.length === 3 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' :
            'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
          ]"
        >
          <div
            v-for="(item, idx) in showcaseItems"
            :key="item.id || item.title || idx"
            class="bg-white rounded-xl sm:rounded-2xl lg:rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col justify-between group overflow-hidden"
          >
            <div
              class="relative w-full h-[160px] sm:h-[200px] lg:h-[240px] flex items-center justify-center overflow-hidden bg-slate-50/50"
              :class="item.fit === 'cover' ? '' : 'p-3 sm:p-5'"
            >
              <img
                :src="item.image"
                :alt="item.imageAlt || item.title"
                :class="item.fit === 'cover' ? 'w-full h-full object-cover' : 'max-w-full max-h-full w-auto h-auto object-contain'"
                class="filter drop-shadow-[0_8px_20px_rgba(0,0,0,0.07)] group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
                @error="(e: any) => { if (e?.target) e.target.style.display = 'none' }"
              />
            </div>
            <div class="p-4 sm:p-5">
              <h4 class="text-xs sm:text-sm lg:text-base font-medium text-slate-800 leading-snug text-center line-clamp-2">
                {{ item.title }}
              </h4>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Fallback Graphic if no showcase items -->
    <div v-else-if="showcaseImage" data-reveal="fade-up" class="w-full bg-[#F8F9FA] border-y border-slate-200/70 py-10 sm:py-12 lg:py-14">
      <div class="max-w-[1140px] w-full mx-auto px-4 sm:px-6 lg:px-8 flex justify-center items-center">
        <img
          :src="showcaseImage"
          alt="Detail Anatomi Produk Ecoclip KENCANA"
          class="w-full max-w-[1000px] max-h-[500px] object-contain transition-transform duration-500 hover:scale-[1.01]"
          loading="lazy"
        />
      </div>
    </div>
  </section>
</template>
