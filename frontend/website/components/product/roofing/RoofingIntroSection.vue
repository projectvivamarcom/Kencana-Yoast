<script setup lang="ts">
import { ref, computed } from 'vue'
import { ZoomIn } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'
import ShowcaseZoomModal from '~/components/product/ShowcaseZoomModal.vue'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

import type { RoofingShowcaseItem } from '~/types/roofing'
export type { RoofingShowcaseItem }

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

const activeModalItem = ref<RoofingShowcaseItem | null>(null)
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

        <!-- 2-Column Grid: Featured Card (Left: 7 cols) + 2 Stacked Cards (Right: 5 cols / 2 cols on mobile) -->
        <div v-if="showcaseItems.length >= 3" class="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 lg:gap-5 items-stretch">
          <!-- Featured Card: Left 7 cols -->
          <div
            data-reveal="fade-up"
            class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col h-[280px] sm:h-[340px] lg:h-[400px] group overflow-hidden cursor-pointer"
            @click="activeModalItem = showcaseItems[0]"
          >
            <div
              class="relative w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden bg-slate-50/50"
              :class="(showcaseItems[0].fit || imageFit) === 'cover' ? '' : 'p-4 sm:p-6 lg:p-7'"
            >
              <!-- Hover Zoom Indicator Badge -->
              <div class="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-xs text-slate-700 text-[11px] font-medium shadow-xs border border-slate-200/80">
                  <ZoomIn class="w-3 h-3 text-red-600" />
                  <span>{{ locale === 'en' ? 'Zoom Detail' : 'Perbesar Detail' }}</span>
                </span>
              </div>

              <img
                :src="showcaseItems[0].image"
                :alt="translateProductText(showcaseItems[0].imageAlt || showcaseItems[0].title, locale)"
                :class="(showcaseItems[0].fit || imageFit) === 'cover' ? 'w-full h-full object-cover group-hover:scale-105' : 'max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-105'"
                class="filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.05)] origin-center select-none"
                loading="lazy"
                @error="(e: any) => { if (e?.target) e.target.style.display = 'none' }"
              />
            </div>
            <div
              class="shrink-0 p-4 sm:p-4.5 lg:p-5 flex items-center justify-between border-t border-slate-100 bg-white"
              :class="showcaseItems[0].align === 'left' ? 'text-left' : showcaseItems[0].align === 'right' ? 'text-right' : 'text-center sm:text-left'"
            >
              <h4 class="text-xs sm:text-[13px] lg:text-sm font-medium text-slate-800 leading-snug truncate">
                {{ translateProductText(showcaseItems[0].title, locale) }}
              </h4>
              <span class="text-xs text-slate-400 group-hover:text-red-600 transition-colors inline-flex items-center gap-1 shrink-0 ml-2">
                <ZoomIn class="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          <!-- Stacked Cards: Right 5 cols (2 Columns on Mobile, Stacked on Desktop) -->
          <div data-reveal="fade-up" data-reveal-delay="120" class="lg:col-span-5 grid grid-cols-2 lg:flex lg:flex-col gap-3 sm:gap-4 lg:gap-4 lg:h-[400px] justify-between">
            <!-- Card 2 -->
            <div
              class="bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col flex-1 h-[180px] sm:h-[210px] lg:h-auto min-h-0 group overflow-hidden cursor-pointer"
              @click="activeModalItem = showcaseItems[1]"
            >
              <div
                class="relative w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden bg-slate-50/50"
                :class="(showcaseItems[1].fit || imageFit) === 'cover' ? '' : 'p-3 sm:p-4'"
              >
                <!-- Hover Zoom Indicator Badge -->
                <div class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                  <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 backdrop-blur-xs text-slate-700 text-[10px] font-medium shadow-xs border border-slate-200/80">
                    <ZoomIn class="w-2.5 h-2.5 text-red-600" />
                    <span>{{ locale === 'en' ? 'Zoom' : 'Perbesar' }}</span>
                  </span>
                </div>

                <img
                  :src="showcaseItems[1].image"
                  :alt="translateProductText(showcaseItems[1].imageAlt || showcaseItems[1].title, locale)"
                  :class="(showcaseItems[1].fit || imageFit) === 'cover' ? 'w-full h-full object-cover group-hover:scale-105' : 'max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-105'"
                  class="filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.05)] origin-center select-none"
                  loading="lazy"
                  @error="(e: any) => { if (e?.target) e.target.style.display = 'none' }"
                />
              </div>
              <div class="shrink-0 p-3 sm:p-3.5 lg:p-4 flex items-center justify-between border-t border-slate-100 bg-white">
                <h4 class="text-xs sm:text-[13px] lg:text-sm font-medium text-slate-800 leading-snug line-clamp-2 text-center sm:text-left">
                  {{ translateProductText(showcaseItems[1].title, locale) }}
                </h4>
                <span class="text-xs text-slate-400 group-hover:text-red-600 transition-colors inline-flex items-center gap-1 shrink-0 ml-2">
                  <ZoomIn class="w-3.5 h-3.5" />
                </span>
              </div>
            </div>

            <!-- Card 3 -->
            <div
              class="bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col flex-1 h-[180px] sm:h-[210px] lg:h-auto min-h-0 group overflow-hidden cursor-pointer"
              @click="activeModalItem = showcaseItems[2]"
            >
              <div
                class="relative w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden bg-slate-50/50"
                :class="(showcaseItems[2].fit || imageFit) === 'cover' ? '' : 'p-3 sm:p-4'"
              >
                <!-- Hover Zoom Indicator Badge -->
                <div class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                  <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 backdrop-blur-xs text-slate-700 text-[10px] font-medium shadow-xs border border-slate-200/80">
                    <ZoomIn class="w-2.5 h-2.5 text-red-600" />
                    <span>{{ locale === 'en' ? 'Zoom' : 'Perbesar' }}</span>
                  </span>
                </div>

                <img
                  :src="showcaseItems[2].image"
                  :alt="translateProductText(showcaseItems[2].imageAlt || showcaseItems[2].title, locale)"
                  :class="(showcaseItems[2].fit || imageFit) === 'cover' ? 'w-full h-full object-cover group-hover:scale-105' : 'max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-105'"
                  class="filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.05)] origin-center select-none"
                  loading="lazy"
                  @error="(e: any) => { if (e?.target) e.target.style.display = 'none' }"
                />
              </div>
              <div class="shrink-0 p-3 sm:p-3.5 lg:p-4 flex items-center justify-between border-t border-slate-100 bg-white">
                <h4 class="text-xs sm:text-[13px] lg:text-sm font-medium text-slate-800 leading-snug line-clamp-2 text-center sm:text-left">
                  {{ translateProductText(showcaseItems[2].title, locale) }}
                </h4>
                <span class="text-xs text-slate-400 group-hover:text-red-600 transition-colors inline-flex items-center gap-1 shrink-0 ml-2">
                  <ZoomIn class="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- 2 Equal Cards Grid for 2 items -->
        <div v-else-if="showcaseItems.length === 2" data-reveal-group="fade-up" data-reveal-stagger="90" class="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 lg:gap-6 items-stretch">
          <div
            v-for="item in showcaseItems"
            :key="item.id || item.title"
            class="bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col justify-between group overflow-hidden cursor-pointer"
            @click="activeModalItem = item"
          >
            <div
              class="relative w-full h-[180px] sm:h-[220px] lg:h-[260px] flex items-center justify-center overflow-hidden bg-slate-50/50"
              :class="(item.fit || imageFit) === 'cover' ? '' : 'p-2 sm:p-3'"
            >
              <!-- Hover Zoom Indicator Badge -->
              <div class="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-xs text-slate-700 text-[11px] font-medium shadow-xs border border-slate-200/80">
                  <ZoomIn class="w-3 h-3 text-red-600" />
                  <span>{{ locale === 'en' ? 'Zoom Detail' : 'Perbesar Detail' }}</span>
                </span>
              </div>

              <img
                :src="item.image"
                :alt="translateProductText(item.imageAlt || item.title, locale)"
                :class="(item.fit || imageFit) === 'cover' ? 'w-full h-full object-cover group-hover:scale-105' : 'max-w-full max-h-full w-auto h-auto object-contain scale-[1.2] sm:scale-[1.28] lg:scale-[1.34] group-hover:scale-[1.42]'"
                class="filter drop-shadow-[0_6px_16px_rgba(0,0,0,0.06)] transition-transform duration-500 origin-center select-none"
                loading="lazy"
                @error="(e: any) => { if (e?.target) e.target.style.display = 'none' }"
              />
            </div>
            <div class="p-4 sm:p-5 flex items-center justify-between">
              <h4 class="text-xs sm:text-sm lg:text-base font-medium text-slate-800 leading-snug text-center line-clamp-2">
                {{ translateProductText(item.title, locale) }}
              </h4>
              <span class="text-xs text-slate-400 group-hover:text-red-600 transition-colors inline-flex items-center gap-1 shrink-0 ml-2">
                <ZoomIn class="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Fallback Graphic if showcaseImage provided (matching live site raster banner like Ecoclip) -->
    <div
      v-else-if="showcaseImage"
      data-reveal="fade-up"
      class="w-full bg-[#F8F9FA] border-y border-slate-200/70 py-8 sm:py-10 lg:py-12 cursor-pointer"
      @click="activeModalItem = { title: heading, image: showcaseImage }"
    >
      <div class="max-w-[1140px] w-full mx-auto px-4 sm:px-6 lg:px-8 flex justify-center items-center relative group">
        <div class="absolute top-3 right-6 sm:right-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
          <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/95 backdrop-blur-xs text-slate-700 text-xs font-medium shadow-xs border border-slate-200/80">
            <ZoomIn class="w-3.5 h-3.5 text-red-600" />
            <span>{{ locale === 'en' ? 'Zoom Detail' : 'Perbesar Detail' }}</span>
          </span>
        </div>
        <img
          :src="showcaseImage"
          :alt="locale === 'en' ? `KENCANA ${translateProductText(heading, 'en')} Product Detail` : `Detail Produk ${heading} KENCANA`"
          class="w-full max-w-[1080px] h-auto object-contain transition-transform duration-500 group-hover:scale-[1.02]"
          loading="lazy"
        />
      </div>
    </div>

    <!-- Detail Product Zoom Lightbox Modal -->
    <ShowcaseZoomModal :item="activeModalItem" @close="activeModalItem = null" />
  </section>
</template>
