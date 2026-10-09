<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

export interface ParaParaShowcaseItem {
  id: string
  badge?: string
  title: string
  description?: string
  image: string
  imageAlt?: string
}

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

defineProps<{
  badge?: string
  heading?: string
  description: string
  sideImage: string
  showcaseItems?: ParaParaShowcaseItem[]
}>()
</script>

<template>
  <section class="w-full overflow-hidden bg-white">
    <!-- 1. Intro Section: Centered Product Visual & Professional Company Profile Typography -->
    <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 pt-10 sm:pt-14 pb-12 sm:pb-16 text-center">
      <!-- Centered Product Visual (Clean, Seamless, No Box/Shadow) -->
      <div v-if="sideImage" class="w-full flex justify-center items-center mb-8 sm:mb-10">
        <div class="w-full max-w-4xl h-[260px] sm:h-[320px] md:h-[360px] lg:h-[400px] flex items-center justify-center">
          <img
            :src="sideImage"
            alt="Para-Para KENCANA"
            class="max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-500 hover:scale-105"
            loading="lazy"
          />
        </div>
      </div>

      <!-- Professional Company Profile Heading & Description -->
      <div class="max-w-3xl mx-auto space-y-3 px-2">
        <h2 class="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
          {{ heading || (isEn ? 'Lightweight Steel Louver Ceiling Innovation for Modern Architecture Aesthetics' : 'Inovasi Plafon Kisi-Kisi Baja Ringan untuk Estetika Arsitektur Modern') }}
        </h2>

        <p class="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
          {{ description }}
        </p>
      </div>
    </div>
  </section>
</template>