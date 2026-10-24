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
  }>(),
  {
    sideImage: '',
    showcaseImage: '',
    showcaseItems: () => [],
    showcaseHeading: '',
    showcaseBgClass: ''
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

      <!-- Professional Company Profile Heading & Description -->
      <div data-reveal="fade-up" data-reveal-delay="90" class="max-w-2xl mx-auto space-y-2.5 px-2">
        <h2 class="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
          {{ translateProductText(heading, locale) }}
        </h2>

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

        <!-- 2-Column Grid: Featured Card (Left: 7 cols) + 2 Stacked Cards (Right: 5 cols / 2 cols on mobile) -->
        <div v-if="showcaseItems.length >= 3" class="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 lg:gap-6 items-stretch">
          <!-- Featured Card: Left 7 cols -->
          <div data-reveal="fade-up" class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col justify-between group">
            <div class="relative w-full flex-1 min-h-[140px] sm:min-h-[190px] lg:min-h-[230px] flex items-center justify-center overflow-hidden mb-2 sm:mb-3 bg-slate-50/50 rounded-xl sm:rounded-2xl p-2 sm:p-4">
              <img
                :src="showcaseItems[0].image"
                :alt="translateProductText(showcaseItems[0].imageAlt || showcaseItems[0].title, locale)"
                class="max-w-full max-h-[170px] sm:max-h-[210px] lg:max-h-[250px] w-auto h-auto object-contain filter drop-shadow-[0_6px_16px_rgba(0,0,0,0.06)] group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
                @error="(e: any) => { if (e?.target) e.target.style.display = 'none' }"
              />
            </div>
            <div
              class="pt-1.5 sm:pt-2"
              :class="showcaseItems[0].align === 'left' ? 'text-left' : showcaseItems[0].align === 'right' ? 'text-right' : 'text-center sm:text-left'"
            >
              <h4 class="text-sm sm:text-base lg:text-lg font-medium text-slate-800 leading-snug">
                {{ translateProductText(showcaseItems[0].title, locale) }}
              </h4>
            </div>
          </div>

          <!-- Stacked Cards: Right 5 cols (2 Columns on Mobile, Stacked on Desktop) -->
          <div data-reveal="fade-up" data-reveal-delay="120" class="lg:col-span-5 grid grid-cols-2 lg:flex lg:flex-col gap-3 sm:gap-4 lg:gap-5 justify-between">
            <!-- Card 2: Image Left, Title Right (when layout === 'image-left') -->
            <div
              v-if="showcaseItems[1].layout === 'image-left'"
              class="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 lg:p-5 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col sm:flex-row items-center justify-between group flex-1 gap-2 sm:gap-4"
            >
              <div class="relative w-full sm:w-[50%] h-[75px] sm:h-[100px] lg:h-[115px] flex items-center justify-center sm:justify-start overflow-hidden bg-slate-50/50 rounded-lg sm:rounded-xl p-1.5">
                <img
                  :src="showcaseItems[1].image"
                  :alt="translateProductText(showcaseItems[1].imageAlt || showcaseItems[1].title, locale)"
                  class="max-w-full max-h-full w-auto h-auto object-contain sm:object-left filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.05)] group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                  @error="(e: any) => { if (e?.target) e.target.style.display = 'none' }"
                />
              </div>
              <div class="w-full sm:w-[50%] pt-1 sm:pt-0 text-center sm:text-left">
                <h4 class="text-xs sm:text-[13px] lg:text-sm font-medium text-slate-800 leading-snug line-clamp-2">
                  {{ translateProductText(showcaseItems[1].title, locale) }}
                </h4>
              </div>
            </div>

            <!-- Card 2: Title Top, Image Center/Bottom (default) -->
            <div
              v-else
              class="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 lg:p-5 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col items-center justify-between group flex-1 gap-1.5 sm:gap-2"
            >
              <div class="w-full text-center pt-0.5 sm:pt-1">
                <h4 class="text-xs sm:text-[13px] lg:text-sm font-medium text-slate-800 leading-snug line-clamp-2">
                  {{ translateProductText(showcaseItems[1].title, locale) }}
                </h4>
              </div>
              <div class="relative w-full h-[75px] sm:h-[100px] lg:h-[115px] flex items-center justify-center overflow-hidden bg-slate-50/50 rounded-lg sm:rounded-xl p-1.5">
                <img
                  :src="showcaseItems[1].image"
                  :alt="translateProductText(showcaseItems[1].imageAlt || showcaseItems[1].title, locale)"
                  class="max-w-full max-h-full w-auto h-auto object-contain filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.05)] group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                  @error="(e: any) => { if (e?.target) e.target.style.display = 'none' }"
                />
              </div>
            </div>

            <!-- Card 3: Title Left, Image Right (matching Figma Image 4) -->
            <div class="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 lg:p-5 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col sm:flex-row items-center justify-between group flex-1 gap-2 sm:gap-4">
              <div class="w-full sm:w-[48%] pt-1 sm:pt-0 text-center sm:text-left order-2 sm:order-1">
                <h4 class="text-xs sm:text-[13px] lg:text-sm font-medium text-slate-800 leading-snug line-clamp-2">
                  {{ translateProductText(showcaseItems[2].title, locale) }}
                </h4>
              </div>
              <div class="relative w-full sm:w-[52%] h-[75px] sm:h-[100px] lg:h-[115px] flex items-center justify-center sm:justify-end overflow-hidden bg-slate-50/50 rounded-lg sm:rounded-xl order-1 sm:order-2 p-1.5">
                <img
                  :src="showcaseItems[2].image"
                  :alt="translateProductText(showcaseItems[2].imageAlt || showcaseItems[2].title, locale)"
                  class="max-w-full max-h-full w-auto h-auto object-contain sm:object-right filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.05)] group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                  @error="(e: any) => { if (e?.target) e.target.style.display = 'none' }"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- 2 Equal Cards Grid for 2 items -->
        <div v-else-if="showcaseItems.length === 2" data-reveal-group="fade-up" data-reveal-stagger="90" class="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 lg:gap-6 items-stretch">
          <div
            v-for="item in showcaseItems"
            :key="item.id || item.title"
            class="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col justify-between group"
          >
            <div class="relative w-full h-[110px] sm:h-[150px] lg:h-[190px] flex items-center justify-center overflow-hidden mb-2 sm:mb-3 bg-slate-50/50 rounded-xl p-2 sm:p-4">
              <img
                :src="item.image"
                :alt="translateProductText(item.imageAlt || item.title, locale)"
                class="max-w-full max-h-full w-auto h-auto object-contain filter drop-shadow-[0_6px_16px_rgba(0,0,0,0.06)] group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
                @error="(e: any) => { if (e?.target) e.target.style.display = 'none' }"
              />
            </div>
            <div class="pt-1.5 sm:pt-2">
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
