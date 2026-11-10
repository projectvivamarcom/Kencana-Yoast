<script setup lang="ts">
import { computed } from 'vue'
import type { LouvreShowcaseItem } from '~/composables/useLouvreProduct'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

defineProps<{
  heading: string
  description: string
  sideImage: string
  showcaseItems?: LouvreShowcaseItem[]
}>()
</script>

<template>
  <section class="w-full overflow-hidden bg-white">
    <!-- 1. Intro Section: Centered Product Visual & Professional Typography -->
    <div class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-10 sm:pb-14 text-center">
      <!-- Centered Standing Product Visual -->
      <div v-if="sideImage" data-reveal="fade-up" class="flex justify-center items-center mb-6 sm:mb-8">
        <img
          :src="sideImage"
          :alt="isEn ? `KENCANA ${heading} Product` : `Produk ${heading} KENCANA`"
          class="w-auto h-[220px] sm:h-[280px] md:h-[340px] max-w-full object-contain transition-transform duration-500 hover:scale-105"
          loading="lazy"
        />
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
      v-if="showcaseItems && showcaseItems.length >= 3"
      data-reveal="fade-up"
      data-reveal-delay="100"
      class="w-full bg-[#F8F9FA] py-6 sm:py-8 lg:py-10 border-y border-slate-200/70"
    >
      <div class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8">

        <!-- 2-Column Grid: Featured Large Card (Left: 7 cols) + 2 Stacked Cards (Right: 5 cols / 2 cols on mobile) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 lg:gap-5 items-stretch">
          <!-- Featured Card: Sirkulasi Udara Optimal (Left: 7 cols) -->
          <div
            data-reveal="fade-up"
            class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col h-[280px] sm:h-[340px] lg:h-[400px] group overflow-hidden"
          >
            <div
              class="relative w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden bg-slate-50/50"
              :class="showcaseItems[0].fit === 'cover' ? '' : 'p-4 sm:p-6 lg:p-7'"
            >
              <img
                :src="showcaseItems[0].image"
                :alt="showcaseItems[0].imageAlt || showcaseItems[0].title"
                :class="showcaseItems[0].fit === 'cover' ? 'w-full h-full object-cover group-hover:scale-105' : 'max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-105'"
                class="origin-center select-none"
                loading="lazy"
              />
            </div>
            <div class="shrink-0 p-4 sm:p-4.5 lg:p-5 flex items-center justify-between border-t border-slate-100 bg-white">
              <h4 class="text-xs sm:text-[13px] lg:text-sm font-medium text-slate-800 leading-snug truncate">
                {{ showcaseItems[0].title }}
              </h4>
            </div>
          </div>

          <!-- Stacked Cards: Right 5 cols (2 Columns on Mobile, Stacked on Desktop) -->
          <div data-reveal="fade-up" data-reveal-delay="120" class="lg:col-span-5 grid grid-cols-2 lg:flex lg:flex-col gap-3 sm:gap-4 lg:gap-4 lg:h-[400px] justify-between">
            <!-- Card 2 -->
            <div
              class="bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col flex-1 h-[180px] sm:h-[210px] lg:h-auto min-h-0 group overflow-hidden"
            >
              <div
                class="relative w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden bg-slate-50/50"
                :class="showcaseItems[1].fit === 'cover' ? '' : 'p-3 sm:p-4'"
              >
                <img
                  :src="showcaseItems[1].image"
                  :alt="showcaseItems[1].imageAlt || showcaseItems[1].title"
                  :class="showcaseItems[1].fit === 'cover' ? 'w-full h-full object-cover group-hover:scale-105' : 'max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-105'"
                  class="origin-center select-none"
                  loading="lazy"
                />
              </div>
              <div class="shrink-0 p-3 sm:p-3.5 lg:p-4 flex items-center justify-between border-t border-slate-100 bg-white">
                <h4 class="text-xs sm:text-[13px] lg:text-sm font-medium text-slate-800 leading-snug line-clamp-2 text-center sm:text-left">
                  {{ showcaseItems[1].title }}
                </h4>
              </div>
            </div>

            <!-- Card 3 -->
            <div
              class="bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col flex-1 h-[180px] sm:h-[210px] lg:h-auto min-h-0 group overflow-hidden"
            >
              <div
                class="relative w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden bg-slate-50/50"
                :class="showcaseItems[2].fit === 'cover' ? '' : 'p-3 sm:p-4'"
              >
                <img
                  :src="showcaseItems[2].image"
                  :alt="showcaseItems[2].imageAlt || showcaseItems[2].title"
                  :class="showcaseItems[2].fit === 'cover' ? 'w-full h-full object-cover group-hover:scale-105' : 'max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-105'"
                  class="origin-center select-none"
                  loading="lazy"
                />
              </div>
              <div class="shrink-0 p-3 sm:p-3.5 lg:p-4 flex items-center justify-between border-t border-slate-100 bg-white">
                <h4 class="text-xs sm:text-[13px] lg:text-sm font-medium text-slate-800 leading-snug line-clamp-2 text-center sm:text-left">
                  {{ showcaseItems[2].title }}
                </h4>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
