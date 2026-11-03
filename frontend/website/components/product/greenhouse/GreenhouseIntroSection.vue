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
    <div class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-12 sm:pb-16 text-center">
      <!-- Centered Standing / Horizontal Product Visual -->
      <div v-if="standingImage" data-reveal="fade-up" class="w-full flex justify-center items-center mb-8 sm:mb-10">
        <div class="w-full max-w-4xl h-[260px] sm:h-[320px] md:h-[360px] lg:h-[400px] flex items-center justify-center">
          <img
            :src="standingImage"
            :alt="standingImageAlt"
            class="max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-500 hover:scale-105 drop-shadow-md"
            loading="lazy"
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

    <!-- 2. Interactive Feature Showcase Section: 2-Column Grid matching Ceiling & Louvre -->
    <div
      v-if="cards && cards.length >= 2"
      data-reveal="fade-up"
      data-reveal-delay="100"
      class="w-full bg-[#F8F9FA] border-y border-slate-200/70 py-6 sm:py-10 lg:py-14"
    >
      <div class="max-w-[1140px] w-full mx-auto px-4 sm:px-6 lg:px-8">

        <!-- 2-Column Grid: Featured Large Card (Left: 7 cols) + 2 Stacked Cards (Right: 5 cols / 2 cols on mobile) -->
        <div v-if="cards.length >= 3" class="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-6 lg:gap-8 items-stretch">
          <!-- Featured Card: Left 7 cols -->
          <div class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group overflow-hidden">
            <div
              class="relative w-full h-[200px] sm:h-[260px] lg:h-[320px] flex items-center justify-center overflow-hidden bg-slate-50/50"
              :class="cards[0].fit === 'cover' ? '' : 'p-3 sm:p-5'"
            >
              <img
                :src="cards[0].image"
                :alt="cards[0].imageAlt || cards[0].title"
                :class="cards[0].fit === 'cover' ? 'w-full h-full object-cover' : 'max-w-full max-h-full w-auto h-auto object-contain'"
                class="group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
            </div>
            <div class="p-4 sm:p-5 lg:p-6">
              <h4 class="text-xs sm:text-sm lg:text-base font-normal text-slate-800 leading-snug text-center sm:text-left">
                {{ cards[0].title }}
              </h4>
            </div>
          </div>

          <!-- Stacked Cards: Right 5 cols (2 Columns on Mobile, Stacked on Desktop) -->
          <div class="lg:col-span-5 grid grid-cols-2 lg:flex lg:flex-col gap-3 sm:gap-4 lg:gap-6 justify-between">
            <!-- Card 2 -->
            <div class="bg-white rounded-xl sm:rounded-2xl lg:rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group flex-1 overflow-hidden">
              <div
                class="relative w-full h-[110px] sm:h-[135px] lg:h-[155px] flex items-center justify-center overflow-hidden bg-slate-50/50"
                :class="cards[1].fit === 'cover' ? '' : 'p-2 sm:p-3'"
              >
                <img
                  :src="cards[1].image"
                  :alt="cards[1].imageAlt || cards[1].title"
                  :class="cards[1].fit === 'cover' ? 'w-full h-full object-cover' : 'max-w-full max-h-full w-auto h-auto object-contain'"
                  class="group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
              </div>
              <div class="p-3 sm:p-4 lg:p-5">
                <h4 class="text-xs sm:text-sm lg:text-base font-normal text-slate-800 leading-snug text-center sm:text-left line-clamp-2">
                  {{ cards[1].title }}
                </h4>
              </div>
            </div>

            <!-- Card 3 -->
            <div class="bg-white rounded-xl sm:rounded-2xl lg:rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group flex-1 overflow-hidden">
              <div
                class="relative w-full h-[110px] sm:h-[135px] lg:h-[155px] flex items-center justify-center overflow-hidden bg-slate-50/50"
                :class="cards[2].fit === 'cover' ? '' : 'p-2 sm:p-3'"
              >
                <img
                  :src="cards[2].image"
                  :alt="cards[2].imageAlt || cards[2].title"
                  :class="cards[2].fit === 'cover' ? 'w-full h-full object-cover' : 'max-w-full max-h-full w-auto h-auto object-contain'"
                  class="group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
              </div>
              <div class="p-3 sm:p-4 lg:p-5">
                <h4 class="text-xs sm:text-sm lg:text-base font-normal text-slate-800 leading-snug text-center sm:text-left line-clamp-2">
                  {{ cards[2].title }}
                </h4>
              </div>
            </div>
          </div>
        </div>

        <!-- 2 Items Layout -->
        <div v-else class="grid grid-cols-2 gap-3 sm:gap-6 lg:gap-8 items-stretch">
          <div
            v-for="(item, idx) in cards"
            :key="idx"
            class="bg-white rounded-xl sm:rounded-2xl lg:rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group overflow-hidden"
          >
            <div class="relative w-full h-[160px] sm:h-[220px] lg:h-[280px] flex items-center justify-center overflow-hidden bg-slate-50/50">
              <img
                :src="item.image"
                :alt="item.imageAlt || item.title"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
            </div>
            <div class="p-4 sm:p-5">
              <h4 class="text-xs sm:text-base lg:text-lg font-normal text-slate-800 leading-snug text-center line-clamp-2">
                {{ item.title }}
              </h4>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
