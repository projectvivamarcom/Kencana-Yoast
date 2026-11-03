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
  <section class="w-full bg-[#F8F9FA] py-6 sm:py-10 lg:py-16 border-y border-slate-200/70">
    <div data-reveal="fade-up" class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8">

      <!-- 2-Column Grid: Featured Large Card (Left: 7 cols) + 2 Stacked Cards (Right: 5 cols / 2 cols on mobile) -->
      <div v-if="showcaseItems && showcaseItems.length >= 3" class="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-6 lg:gap-8 items-stretch">
        <!-- Featured Card: Large (Left: 7 cols) -->
        <div class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col justify-between group overflow-hidden">
          <div
            class="relative w-full h-[200px] sm:h-[260px] lg:h-[320px] flex items-center justify-center overflow-hidden bg-slate-50/50"
            :class="showcaseItems[0]?.fit === 'cover' ? '' : 'p-3 sm:p-5'"
          >
            <img
              v-if="showcaseItems[0]?.image"
              :src="showcaseItems[0].image"
              :alt="showcaseItems[0].imageAlt || showcaseItems[0].title || 'Showcase Produk'"
              :class="showcaseItems[0]?.fit === 'cover' ? 'w-full h-full object-cover' : 'max-w-full max-h-full w-auto h-auto object-contain'"
              class="filter drop-shadow-[0_6px_16px_rgba(0,0,0,0.06)] group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
              @error="(e: any) => { if (e?.target) e.target.style.display = 'none' }"
            />
          </div>
          <div class="p-4 sm:p-5 lg:p-6">
            <h4 class="text-xs sm:text-sm lg:text-base font-normal text-slate-800 leading-snug text-center sm:text-left">
              {{ showcaseItems[0]?.title }}
            </h4>
            <p v-if="showcaseItems[0]?.description" class="text-xs sm:text-sm text-slate-500 mt-1 sm:mt-1.5 leading-relaxed font-normal text-center sm:text-left line-clamp-2">
              {{ showcaseItems[0].description }}
            </p>
          </div>
        </div>

        <!-- Stacked Cards (Right: 5 cols / 2 Columns on Mobile, Stacked on Desktop) -->
        <div class="lg:col-span-5 grid grid-cols-2 lg:flex lg:flex-col gap-3 sm:gap-4 lg:gap-6 justify-between">
          <!-- Card 2: Right Top -->
          <div class="bg-white rounded-xl sm:rounded-2xl lg:rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col justify-between group flex-1 overflow-hidden">
            <div
              class="relative w-full h-[110px] sm:h-[135px] lg:h-[155px] flex items-center justify-center overflow-hidden bg-slate-50/50"
              :class="showcaseItems[1]?.fit === 'cover' ? '' : 'p-2 sm:p-3'"
            >
              <img
                v-if="showcaseItems[1]?.image"
                :src="showcaseItems[1].image"
                :alt="showcaseItems[1].imageAlt || showcaseItems[1].title || 'Showcase Produk'"
                :class="showcaseItems[1]?.fit === 'cover' ? 'w-full h-full object-cover' : 'max-w-full max-h-full w-auto h-auto object-contain'"
                class="filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.06)] group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
                @error="(e: any) => { if (e?.target) e.target.style.display = 'none' }"
              />
            </div>
            <div class="p-3 sm:p-4 lg:p-5">
              <h4 class="text-xs sm:text-sm lg:text-base font-normal text-slate-800 leading-snug text-center sm:text-left line-clamp-2">
                {{ showcaseItems[1]?.title }}
              </h4>
              <p v-if="showcaseItems[1]?.description" class="hidden sm:block text-xs text-slate-500 mt-1 leading-relaxed font-normal line-clamp-2">
                {{ showcaseItems[1].description }}
              </p>
            </div>
          </div>

          <!-- Card 3: Right Bottom -->
          <div class="bg-white rounded-xl sm:rounded-2xl lg:rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col justify-between group flex-1 overflow-hidden">
            <div
              class="relative w-full h-[110px] sm:h-[135px] lg:h-[155px] flex items-center justify-center overflow-hidden bg-slate-50/50"
              :class="showcaseItems[2]?.fit === 'cover' ? '' : 'p-2 sm:p-3'"
            >
              <img
                v-if="showcaseItems[2]?.image"
                :src="showcaseItems[2].image"
                :alt="showcaseItems[2].imageAlt || showcaseItems[2].title || 'Showcase Produk'"
                :class="showcaseItems[2]?.fit === 'cover' ? 'w-full h-full object-cover' : 'max-w-full max-h-full w-auto h-auto object-contain'"
                class="filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.06)] group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
                @error="(e: any) => { if (e?.target) e.target.style.display = 'none' }"
              />
            </div>
            <div class="p-3 sm:p-4 lg:p-5">
              <h4 class="text-xs sm:text-sm lg:text-base font-normal text-slate-800 leading-snug text-center sm:text-left line-clamp-2">
                {{ showcaseItems[2]?.title }}
              </h4>
              <p v-if="showcaseItems[2]?.description" class="hidden sm:block text-xs text-slate-500 mt-1 leading-relaxed font-normal line-clamp-2">
                {{ showcaseItems[2].description }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
