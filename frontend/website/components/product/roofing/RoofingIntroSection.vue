<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

export interface RoofingShowcaseItem {
  id?: string
  badge?: string
  title: string
  description?: string
  image: string
  imageAlt?: string
  align?: 'left' | 'center' | 'right'
}

withDefaults(
  defineProps<{
    badge?: string
    heading: string
    description: string
    sideImage?: string
    showcaseItems?: RoofingShowcaseItem[]
    showcaseHeading?: string
  }>(),
  {
    sideImage: '',
    showcaseItems: () => [],
    showcaseHeading: ''
  }
)
</script>

<template>
  <section class="w-full overflow-hidden bg-white">
    <!-- 1. Intro Section: Centered Product Visual & Proportional Typography -->
    <div class="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-8 sm:pb-10 text-center">
      <!-- Centered Standing Product Visual (Proportional & Compact) -->
      <div v-if="sideImage" class="w-full flex justify-center items-center mb-6 sm:mb-8">
        <div class="w-full max-w-2xl h-[180px] sm:h-[220px] md:h-[250px] lg:h-[280px] flex items-center justify-center">
          <img
            :src="sideImage"
            :alt="`Produk ${heading} KENCANA`"
            class="max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-500 hover:scale-105"
            loading="lazy"
          />
        </div>
      </div>

      <!-- Professional Company Profile Heading & Description -->
      <div class="max-w-3xl mx-auto space-y-2.5 px-2">
        <h2 class="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
          {{ heading }}
        </h2>

        <p class="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
          {{ description }}
        </p>
      </div>
    </div>

    <!-- 2. Interactive Feature Showcase Section: 2-Column Grid matching Ceiling & Louvre -->
    <div
      v-if="showcaseItems && showcaseItems.length >= 2"
      class="w-full bg-[#F8F9FA] border-y border-slate-200/70 py-10 sm:py-12 lg:py-14"
    >
      <div class="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-12">
        <!-- Section Header -->
        <div class="text-center max-w-xl mx-auto mb-8 sm:mb-10">
          <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
            {{ isEn ? 'Product Anatomy & Technology' : 'Teknologi & Anatomi Produk' }}
          </span>
          <h3 class="text-lg sm:text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
            {{ showcaseHeading || (isEn ? `${heading} Structural & Design Advantages` : `Keunggulan Struktur & Desain ${heading}`) }}
          </h3>
        </div>

        <!-- 2-Column Grid: Featured Large Card (Left: 7 cols) + 2 Stacked Cards (Right: 5 cols) -->
        <div v-if="showcaseItems.length >= 3" class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <!-- Featured Card: Left 7 cols -->
          <div class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group">
            <div class="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[300px] flex items-center justify-center overflow-hidden mb-5 bg-transparent rounded-xl p-2">
              <img
                :src="showcaseItems[0].image"
                :alt="showcaseItems[0].imageAlt || showcaseItems[0].title"
                class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>
            <div class="pt-2">
              <h4 class="text-base sm:text-lg lg:text-xl font-extrabold text-slate-900 leading-snug">
                {{ showcaseItems[0].title }}
              </h4>
            </div>
          </div>

          <!-- Stacked Cards: Right 5 cols -->
          <div class="lg:col-span-5 flex flex-col gap-5 lg:gap-6 justify-between">
            <!-- Card 2 -->
            <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group flex-1">
              <div class="relative w-full h-[120px] sm:h-[135px] flex items-center justify-center overflow-hidden mb-3 bg-transparent rounded-xl p-2">
                <img
                  :src="showcaseItems[1].image"
                  :alt="showcaseItems[1].imageAlt || showcaseItems[1].title"
                  class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div class="pt-1">
                <h4 class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                  {{ showcaseItems[1].title }}
                </h4>
              </div>
            </div>

            <!-- Card 3 -->
            <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group flex-1">
              <div class="relative w-full h-[120px] sm:h-[135px] flex items-center justify-center overflow-hidden mb-3 bg-transparent rounded-xl p-2">
                <img
                  :src="showcaseItems[2].image"
                  :alt="showcaseItems[2].imageAlt || showcaseItems[2].title"
                  class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div class="pt-1">
                <h4 class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                  {{ showcaseItems[2].title }}
                </h4>
              </div>
            </div>
          </div>
        </div>

        <!-- 2 Equal Cards Grid for 2 items -->
        <div v-else-if="showcaseItems.length === 2" class="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          <div
            v-for="item in showcaseItems"
            :key="item.id || item.title"
            class="bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div class="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[300px] flex items-center justify-center overflow-hidden mb-5 bg-transparent rounded-xl p-2">
              <img
                :src="item.image"
                :alt="item.imageAlt || item.title"
                class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>
            <div class="pt-2">
              <h4 class="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                {{ item.title }}
              </h4>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
