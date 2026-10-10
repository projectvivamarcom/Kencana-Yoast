<script setup lang="ts">
import type { EcoclipShowcaseItem } from '~/composables/useEcoclipProduct'

withDefaults(
  defineProps<{
    showcaseItems: EcoclipShowcaseItem[]
    showcaseHeading?: string
    heading?: string
  }>(),
  {
    showcaseItems: () => [],
    showcaseHeading: '',
    heading: ''
  }
)
</script>

<template>
  <section class="w-full bg-[#F8F9FA] py-10 sm:py-14 lg:py-16 border-y border-slate-200/70">
    <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12">

      <!-- 2-Column Grid: Featured Large Card (Left) + 2 Stacked Cards (Right) -->
      <div v-if="showcaseItems && showcaseItems.length >= 3" class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        <!-- Featured Card: Large (Left: 7 cols) -->
        <div class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col justify-between group">
          <div class="relative w-full h-[220px] sm:h-[260px] lg:h-[280px] flex items-center justify-center overflow-hidden mb-4 bg-transparent rounded-2xl p-4">
            <img
              v-if="showcaseItems[0]?.image"
              :src="showcaseItems[0].image"
              :alt="showcaseItems[0].imageAlt || showcaseItems[0].title || 'Showcase Produk'"
              class="max-w-full max-h-full w-auto h-auto object-contain filter drop-shadow-[0_6px_16px_rgba(0,0,0,0.06)] group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
              @error="(e: any) => { if (e?.target) e.target.style.display = 'none' }"
            />
          </div>
          <div class="pt-2">
            <h4 class="text-base sm:text-lg lg:text-xl font-extrabold text-slate-900 leading-snug group-hover:text-red-600 transition-colors">
              {{ showcaseItems[0]?.title }}
            </h4>
            <p v-if="showcaseItems[0]?.description" class="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed font-normal">
              {{ showcaseItems[0].description }}
            </p>
          </div>
        </div>

        <!-- Stacked Cards (Right: 5 cols) -->
        <div class="lg:col-span-5 flex flex-col gap-6 justify-between">
          <!-- Card 2: Right Top -->
          <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col justify-between group flex-1">
            <div class="relative w-full h-[120px] sm:h-[135px] lg:h-[140px] flex items-center justify-center overflow-hidden mb-3 bg-transparent rounded-xl p-3">
              <img
                v-if="showcaseItems[1]?.image"
                :src="showcaseItems[1].image"
                :alt="showcaseItems[1].imageAlt || showcaseItems[1].title || 'Showcase Produk'"
                class="max-w-full max-h-full w-auto h-auto object-contain filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.06)] group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
                @error="(e: any) => { if (e?.target) e.target.style.display = 'none' }"
              />
            </div>
            <div class="pt-1">
              <h4 class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug group-hover:text-red-600 transition-colors">
                {{ showcaseItems[1]?.title }}
              </h4>
              <p v-if="showcaseItems[1]?.description" class="text-xs text-slate-500 mt-1 leading-relaxed font-normal">
                {{ showcaseItems[1].description }}
              </p>
            </div>
          </div>

          <!-- Card 3: Right Bottom -->
          <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col justify-between group flex-1">
            <div class="relative w-full h-[120px] sm:h-[135px] lg:h-[140px] flex items-center justify-center overflow-hidden mb-3 bg-transparent rounded-xl p-3">
              <img
                v-if="showcaseItems[2]?.image"
                :src="showcaseItems[2].image"
                :alt="showcaseItems[2].imageAlt || showcaseItems[2].title || 'Showcase Produk'"
                class="max-w-full max-h-full w-auto h-auto object-contain filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.06)] group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
                @error="(e: any) => { if (e?.target) e.target.style.display = 'none' }"
              />
            </div>
            <div class="pt-1">
              <h4 class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug group-hover:text-red-600 transition-colors">
                {{ showcaseItems[2]?.title }}
              </h4>
              <p v-if="showcaseItems[2]?.description" class="text-xs text-slate-500 mt-1 leading-relaxed font-normal">
                {{ showcaseItems[2].description }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
