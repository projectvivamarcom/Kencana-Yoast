<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'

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
  layout?: 'image-left' | 'image-right' | 'image-top' | 'default'
  fit?: 'cover' | 'contain'
}

withDefaults(
  defineProps<{
    badge?: string
    heading: string
    description: string
    sideImage?: string
    showcaseImage?: string
    showcaseItems?: RoofingShowcaseItem[]
    showcaseHeading?: string
    showcaseBgClass?: string
    imageFit?: 'cover' | 'contain'
  }>(),
  {
    sideImage: '',
    showcaseImage: '',
    showcaseItems: () => [],
    showcaseHeading: '',
    showcaseBgClass: '',
    imageFit: 'contain'
  }
)
</script>

<template>
  <section class="w-full overflow-hidden bg-white">
    <!-- 1. Intro Section: Centered Product Visual & Proportional Typography -->
    <div class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-8 sm:pb-10 text-center">
      <!-- Centered Standing Product Visual (Proportional & Compact) -->
      <div v-if="sideImage" data-reveal="fade-up" class="w-full flex justify-center items-center mb-6 sm:mb-8">
        <div class="w-full max-w-xl h-[160px] sm:h-[200px] md:h-[230px] lg:h-[250px] flex items-center justify-center">
          <img
            :src="sideImage"
            :alt="locale === 'en' ? `KENCANA ${translateProductText(heading, 'en')} Product` : `Produk ${heading} KENCANA`"
            class="max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-500 hover:scale-105"
            loading="lazy"
          />
        </div>
      </div>

      <!-- Professional Company Profile Description -->
      <div v-if="description" data-reveal="fade-up" data-reveal-delay="90" class="max-w-2xl mx-auto px-2">
        <p class="text-center text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
          {{ translateProductText(description, locale) }}
        </p>
      </div>
    </div>

    <!-- 2. Interactive Feature Showcase Section: 2-Column Grid matching Ceiling & Louvre -->
    <div
      v-if="showcaseItems && showcaseItems.length >= 2"
      data-reveal="fade-up"
      data-reveal-delay="100"
      class="w-full border-y py-6 sm:py-8 lg:py-10 transition-colors duration-300"
      :class="showcaseBgClass || 'bg-[#F8F9FA] border-slate-200/70'"
    >
      <div class="max-w-[1140px] w-full mx-auto px-4 sm:px-6 lg:px-8">

        <!-- Equal Cards Grid: All cards have identical size, padding, image height, and styling -->
        <div
          data-reveal-group="fade-up"
          data-reveal-stagger="90"
          class="grid gap-4 sm:gap-5 lg:gap-6 items-stretch"
          :class="[
            showcaseItems.length === 2 ? 'grid-cols-1 sm:grid-cols-2' :
            showcaseItems.length === 3 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' :
            'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
          ]"
        >
          <div
            v-for="(item, idx) in showcaseItems"
            :key="item.id || item.title || idx"
            class="bg-white rounded-xl sm:rounded-2xl lg:rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col justify-between group overflow-hidden"
          >
            <div
              class="relative w-full h-[160px] sm:h-[200px] lg:h-[240px] flex items-center justify-center overflow-hidden bg-slate-50/50"
              :class="(item.fit || imageFit) === 'cover' ? '' : 'p-3 sm:p-5'"
            >
              <img
                :src="item.image"
                :alt="translateProductText(item.imageAlt || item.title, locale)"
                :class="(item.fit || imageFit) === 'cover' ? 'w-full h-full object-cover' : 'max-w-full max-h-full w-auto h-auto object-contain'"
                class="filter drop-shadow-[0_6px_16px_rgba(0,0,0,0.06)] group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
                @error="(e: any) => { if (e?.target) e.target.style.display = 'none' }"
              />
            </div>
            <div class="p-4 sm:p-5">
              <h4 class="text-xs sm:text-sm lg:text-base font-medium text-slate-800 leading-snug text-center line-clamp-2">
                {{ translateProductText(item.title, locale) }}
              </h4>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Fallback Graphic if showcaseImage provided (matching live site raster banner like Ecoclip) -->
    <div
      v-else-if="showcaseImage"
      data-reveal="fade-up"
      class="w-full bg-[#F8F9FA] border-y border-slate-200/70 py-8 sm:py-10 lg:py-12"
    >
      <div class="max-w-[1140px] w-full mx-auto px-4 sm:px-6 lg:px-8 flex justify-center items-center">
        <img
          :src="showcaseImage"
          :alt="locale === 'en' ? `KENCANA ${translateProductText(heading, 'en')} Product Detail` : `Detail Produk ${heading} KENCANA`"
          class="w-full max-w-[1080px] h-auto object-contain transition-transform duration-500 hover:scale-[1.01]"
          loading="lazy"
        />
      </div>
    </div>
  </section>
</template>
