<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

export interface PintuShowcaseItem {
  id: string
  badge?: string
  title: string
  description?: string
  image: string
  imageAlt?: string
  fit?: string
  position?: string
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
    layout?: 'grid' | 'split'
  }>(),
  {
    standingImageAlt: 'Sampel Pintu KENCANA',
    badgeText: 'KENCANA Architectural Door Series',
    tagline: 'Inovasi Pintu Baja Ringan Kuat, Presisi & Bernuansa Alami',
    sectionTitle: 'Keunggulan Struktur & Detail Pintu KENCANA',
    cards: () => [],
    layout: 'grid'
  }
)

</script>

<template>
  <section class="w-full overflow-hidden bg-white">
    <!-- 1. Intro Section: Centered Standing Product Visual & Professional Typography (Matches Ceiling & Louvre) -->
    <div class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-12 sm:pb-16 text-center">
      <!-- Centered Standing Product Visual -->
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

      <!-- Company Profile Description -->
      <div v-if="description" data-reveal="fade-up" data-reveal-delay="90" class="max-w-3xl mx-auto px-2">
        <p class="text-center text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
          {{ description }}
        </p>
      </div>
    </div>

    <!-- 2. Detail Showcase Section: 2-Column Anatomical Cards with Pure Text Code (Matches Ceiling & Louvre) -->
    <div
      v-if="cards && cards.length >= 3"
      data-reveal="fade-up"
      data-reveal-delay="100"
      class="w-full bg-[#F8F9FA] border-y border-slate-200/70 py-6 sm:py-8 lg:py-10"
    >
      <div class="max-w-[1140px] w-full mx-auto px-4 sm:px-6 lg:px-8">

        <!-- 3-Column Square Grid: 3 Kotak Square Berjejer (Detail Kaca, Detail Siku 90°, Detail Handle) -->
        <div
          v-if="layout === 'grid'"
          class="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 lg:gap-6 items-stretch"
        >
          <div
            v-for="(card, index) in cards.slice(0, 3)"
            :key="card.id || index"
            data-reveal="fade-up"
            :data-reveal-delay="100 + index * 60"
            class="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col group overflow-hidden"
          >
            <!-- Square Aspect Ratio Visual Container -->
            <div
              class="relative w-full aspect-square flex items-center justify-center overflow-hidden bg-slate-50/50"
              :class="card.fit === 'cover' ? '' : 'p-4 sm:p-6 lg:p-7'"
            >
              <img
                :src="card.image"
                :alt="card.imageAlt || card.title"
                :class="[
                  card.fit === 'cover'
                    ? 'w-full h-full object-cover transition-transform duration-500 group-hover:scale-105'
                    : 'max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-105',
                  card.position || 'object-center'
                ]"
                class="origin-center select-none"
                loading="lazy"
              />
            </div>
            <!-- Card Bottom Bar / Title -->
            <div class="shrink-0 p-4 sm:p-4.5 lg:p-5 flex items-center justify-between border-t border-slate-100 bg-white">
              <h4 class="text-xs sm:text-[13px] lg:text-sm font-medium text-slate-800 leading-snug truncate">
                {{ card.title }}
              </h4>
            </div>
          </div>
        </div>

        <!-- 2-Column Grid: Featured Large Card (Left: 7 cols) + 2 Stacked Cards (Right: 5 cols / 2 cols on mobile) -->
        <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 lg:gap-5 items-stretch">
          <!-- Featured Card: Detail Pintu Utuh (Left: 7 cols) -->
          <div
            data-reveal="fade-up"
            class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col h-[280px] sm:h-[340px] lg:h-[400px] group overflow-hidden"
          >
            <div
              class="relative w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden bg-slate-50/50"
              :class="cards[0].fit === 'cover' ? '' : 'p-4 sm:p-6 lg:p-7'"
            >
              <img
                :src="cards[0].image"
                :alt="cards[0].imageAlt || cards[0].title"
                :class="[
                  cards[0].fit === 'cover' ? 'w-full h-full object-cover group-hover:scale-105' : 'max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-105',
                  cards[0].position || ''
                ]"
                class="origin-center select-none"
                loading="lazy"
              />
            </div>
            <div class="shrink-0 p-4 sm:p-4.5 lg:p-5 flex items-center justify-between border-t border-slate-100 bg-white">
              <h4 class="text-xs sm:text-[13px] lg:text-sm font-medium text-slate-800 leading-snug truncate">
                {{ cards[0].title }}
              </h4>
            </div>
          </div>

          <!-- Stacked Cards: Detail Sudut Kusen & Detail Handle/Jalusi (Right: 5 cols / 2 cols on mobile) -->
          <div data-reveal="fade-up" data-reveal-delay="120" class="lg:col-span-5 grid grid-cols-2 lg:flex lg:flex-col gap-3 sm:gap-4 lg:gap-4 lg:h-[400px] justify-between">
            <!-- Card 2: Detail Sudut & Kusen -->
            <div
              class="bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col flex-1 h-[180px] sm:h-[210px] lg:h-auto min-h-0 group overflow-hidden"
            >
              <div
                class="relative w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden bg-slate-50/50"
                :class="cards[1].fit === 'cover' ? '' : 'p-3 sm:p-4'"
              >
                <img
                  :src="cards[1].image"
                  :alt="cards[1].imageAlt || cards[1].title"
                  :class="[
                    cards[1].fit === 'cover' ? 'w-full h-full object-cover group-hover:scale-105' : 'max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-105',
                    cards[1].position || (cards[1].fit === 'cover' ? 'object-top' : '')
                  ]"
                  class="origin-center select-none"
                  loading="lazy"
                />
              </div>
              <div class="shrink-0 p-3 sm:p-3.5 lg:p-4 flex items-center justify-between border-t border-slate-100 bg-white">
                <h4 class="text-xs sm:text-[13px] lg:text-sm font-medium text-slate-800 leading-snug line-clamp-2 text-center sm:text-left">
                  {{ cards[1].title }}
                </h4>
              </div>
            </div>

            <!-- Card 3: Detail Handle & Jalusi Louver -->
            <div
              class="bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col flex-1 h-[180px] sm:h-[210px] lg:h-auto min-h-0 group overflow-hidden"
            >
              <div
                class="relative w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden bg-slate-50/50"
                :class="cards[2].fit === 'cover' ? '' : 'p-3 sm:p-4'"
              >
                <img
                  :src="cards[2].image"
                  :alt="cards[2].imageAlt || cards[2].title"
                  :class="[
                    cards[2].fit === 'cover' ? 'w-full h-full object-cover group-hover:scale-105' : 'max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-105',
                    cards[2].position || ''
                  ]"
                  class="origin-center select-none"
                  loading="lazy"
                />
              </div>
              <div class="shrink-0 p-3 sm:p-3.5 lg:p-4 flex items-center justify-between border-t border-slate-100 bg-white">
                <h4 class="text-xs sm:text-[13px] lg:text-sm font-medium text-slate-800 leading-snug line-clamp-2 text-center sm:text-left">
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
