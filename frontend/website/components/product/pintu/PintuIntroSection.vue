<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

export interface PintuShowcaseItem {
  id: string
  badge: string
  title: string
  description: string
  image: string
  imageAlt?: string
}

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

withDefaults(
  defineProps<{
    standingImage?: string
    standingImageAlt?: string
    badgeText?: string
    tagline?: string
    description: string
    sectionTitle?: string
    cards: PintuShowcaseItem[]
  }>(),
  {
    standingImageAlt: 'Sampel Pintu KENCANA',
    badgeText: 'KENCANA Architectural Door Series',
    tagline: 'Inovasi Pintu Baja Ringan Kuat, Presisi & Bernuansa Alami',
    sectionTitle: 'Keunggulan Struktur & Detail Pintu KENCANA',
    cards: () => []
  }
)
</script>

<template>
  <section class="w-full overflow-hidden bg-white">
    <!-- 1. Intro Section: Centered Standing Product Visual & Professional Typography (Matches Ceiling & Louvre) -->
    <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-12 sm:pb-16 text-center">
      <!-- Centered Standing Product Visual -->
      <div v-if="standingImage" class="flex justify-center items-center mb-8 sm:mb-10">
        <img
          :src="standingImage"
          :alt="standingImageAlt"
          class="w-auto h-[260px] sm:h-[360px] md:h-[420px] object-contain transition-transform duration-500 hover:scale-105 drop-shadow-md"
          loading="lazy"
        />
      </div>

      <!-- Company Profile Heading & Description -->
      <div class="max-w-3xl mx-auto space-y-3 px-2">
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-100">
          <span class="w-1.5 h-1.5 rounded-full bg-red-600"></span>
          {{ badgeText }}
        </div>

        <h2 class="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
          {{ tagline }}
        </h2>

        <p class="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
          {{ description }}
        </p>
      </div>
    </div>

    <!-- 2. Detail Showcase Section: 2-Column Anatomical Cards with Pure Text Code (Matches Ceiling & Louvre) -->
    <div v-if="cards && cards.length >= 3" class="w-full bg-[#F8F9FA] py-10 sm:py-14 lg:py-16 border-y border-slate-200/70">
      <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8">
        <!-- Section Header -->
        <div class="text-center max-w-xl mx-auto mb-8 sm:mb-12">
          <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
            {{ isEn ? 'Technology & Material Details' : 'Teknologi & Detail Material' }}
          </span>
          <h3 class="text-lg sm:text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
            {{ sectionTitle }}
          </h3>
        </div>

        <!-- 2-Column Grid: Featured Large Card (Left: 7 cols) + 2 Stacked Cards (Right: 5 cols) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <!-- Featured Card: Detail Pintu Utuh (Left: 7 cols) -->
          <div class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group">
            <div class="relative w-full aspect-[16/10] sm:aspect-[16/9] flex items-center justify-center overflow-hidden mb-6 bg-slate-50/50 rounded-xl p-3 border border-slate-100">
              <img
                :src="cards[0].image"
                :alt="cards[0].imageAlt || cards[0].title"
                class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>
            <div class="space-y-2">
              <span class="text-[11px] font-bold uppercase tracking-wider text-red-600 bg-red-50 px-2.5 py-1 rounded-md border border-red-100/80 inline-block">
                {{ cards[0].badge }}
              </span>
              <h4 class="text-base sm:text-lg lg:text-xl font-extrabold text-slate-900 leading-snug">
                {{ cards[0].title }}
              </h4>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                {{ cards[0].description }}
              </p>
            </div>
          </div>

          <!-- Stacked Cards: Detail Sudut Kusen & Detail Handle/Jalusi (Right: 5 cols) -->
          <div class="lg:col-span-5 flex flex-col gap-6 lg:gap-8 justify-between">
            <!-- Card 2: Detail Sudut & Kusen -->
            <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group flex-1">
              <div class="relative w-full h-[140px] sm:h-[160px] flex items-center justify-center overflow-hidden mb-4 bg-slate-50/50 rounded-xl p-2 border border-slate-100">
                <img
                  :src="cards[1].image"
                  :alt="cards[1].imageAlt || cards[1].title"
                  class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div class="space-y-1.5">
                <span class="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-100 inline-block">
                  {{ cards[1].badge }}
                </span>
                <h4 class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                  {{ cards[1].title }}
                </h4>
                <p class="text-xs text-slate-600 leading-relaxed font-normal">
                  {{ cards[1].description }}
                </p>
              </div>
            </div>

            <!-- Card 3: Detail Handle & Jalusi Louver -->
            <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group flex-1">
              <div class="relative w-full h-[140px] sm:h-[160px] flex items-center justify-center overflow-hidden mb-4 bg-slate-50/50 rounded-xl p-2 border border-slate-100">
                <img
                  :src="cards[2].image"
                  :alt="cards[2].imageAlt || cards[2].title"
                  class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div class="space-y-1.5">
                <span class="text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-md border border-blue-100 inline-block">
                  {{ cards[2].badge }}
                </span>
                <h4 class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                  {{ cards[2].title }}
                </h4>
                <p class="text-xs text-slate-600 leading-relaxed font-normal">
                  {{ cards[2].description }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
