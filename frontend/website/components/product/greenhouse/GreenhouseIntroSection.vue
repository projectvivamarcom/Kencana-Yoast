<script setup lang="ts">
import type { GreenhouseShowcaseItem } from '~/composables/useGreenhouseProduct'
import { useI18n } from '~/composables/useI18n'

const { t } = useI18n()

withDefaults(
  defineProps<{
    standingImage?: string
    standingImageAlt?: string
    badgeText?: string
    tagline?: string
    description: string
    sectionTitle?: string
    cards: GreenhouseShowcaseItem[]
  }>(),
  {
    standingImageAlt: 'Sampel Profil Spring Clip KENCANA',
    badgeText: 'KENCANA Kerangka Green House Series',
    tagline: 'Spring Clip Penjepit Plastik UV & Paranet Greenhouse',
    sectionTitle: 'Keunggulan Struktur & Detail Spring Clip KENCANA',
    cards: () => []
  }
)
</script>

<template>
  <section class="w-full overflow-hidden bg-white">
    <!-- 1. Intro Section: Centered Product Visual & Professional Company Profile Typography -->
    <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 pt-10 sm:pt-14 pb-12 sm:pb-16 text-center">
      <!-- Centered Standing / Horizontal Product Visual -->
      <div v-if="standingImage" class="w-full flex justify-center items-center mb-8 sm:mb-10">
        <div class="w-full max-w-4xl h-[260px] sm:h-[320px] md:h-[360px] lg:h-[400px] flex items-center justify-center">
          <img
            :src="standingImage"
            :alt="standingImageAlt"
            class="max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-500 hover:scale-105 drop-shadow-md"
            loading="lazy"
          />
        </div>
      </div>

      <!-- Professional Company Profile Heading & Description -->
      <div class="max-w-3xl mx-auto space-y-3 px-2">
        <h2 class="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
          {{ tagline }}
        </h2>

        <p class="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
          {{ description }}
        </p>
      </div>
    </div>

    <!-- 2. Interactive Feature Showcase Section: 2-Column Grid matching Ceiling & Louvre -->
    <div
      v-if="cards && cards.length >= 2"
      class="w-full bg-[#F8F9FA] border-y border-slate-200/70 py-10 sm:py-12 lg:py-14"
    >
      <div class="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-12">
        <!-- Section Header -->
        <div class="text-center max-w-xl mx-auto mb-8 sm:mb-10">
          <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
            {{ locale === 'en' ? 'Product Anatomy & Technology' : 'Teknologi & Anatomi Produk' }}
          </span>
          <h3 class="text-lg sm:text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
            {{ sectionTitle || (locale === 'en' ? 'Structural Superiority & KENCANA Spring Clip Details' : 'Keunggulan Struktur & Detail Spring Clip KENCANA') }}
          </h3>
        </div>

        <!-- 2-Column Grid: Featured Large Card (Left: 7 cols) + 2 Stacked Cards (Right: 5 cols) -->
        <div v-if="cards.length >= 3" class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <!-- Featured Card: Left 7 cols -->
          <div class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group">
            <div class="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[300px] flex items-center justify-center overflow-hidden mb-5 bg-transparent rounded-xl p-2">
              <img
                :src="cards[0].image"
                :alt="cards[0].imageAlt || cards[0].title"
                class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>
            <div class="pt-2">
              <h4 class="text-base sm:text-lg lg:text-xl font-extrabold text-slate-900 leading-snug">
                {{ cards[0].title }}
              </h4>
            </div>
          </div>

          <!-- Stacked Cards: Right 5 cols -->
          <div class="lg:col-span-5 flex flex-col gap-5 lg:gap-6 justify-between">
            <!-- Card 2 -->
            <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group flex-1">
              <div class="relative w-full h-[120px] sm:h-[135px] flex items-center justify-center overflow-hidden mb-3 bg-transparent rounded-xl p-2">
                <img
                  :src="cards[1].image"
                  :alt="cards[1].imageAlt || cards[1].title"
                  class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div class="pt-1">
                <h4 class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                  {{ cards[1].title }}
                </h4>
              </div>
            </div>

            <!-- Card 3 -->
            <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group flex-1">
              <div class="relative w-full h-[120px] sm:h-[135px] flex items-center justify-center overflow-hidden mb-3 bg-transparent rounded-xl p-2">
                <img
                  :src="cards[2].image"
                  :alt="cards[2].imageAlt || cards[2].title"
                  class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div class="pt-1">
                <h4 class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                  {{ cards[2].title }}
                </h4>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
