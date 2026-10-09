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
    <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 pt-10 sm:pt-14 pb-12 sm:pb-16 text-center">
      <!-- Centered Standing Product Visual -->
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

      <!-- Company Profile Heading & Description -->
      <div class="max-w-3xl mx-auto space-y-3 px-2">
        <h2 class="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
          {{ tagline }}
        </h2>

        <p class="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
          {{ description }}
        </p>
      </div>
    </div>
  </section>
</template>
