<script setup lang="ts">
import { ref } from 'vue'
import { ZoomIn } from 'lucide-vue-next'
import type { GreenhouseShowcaseItem } from '~/composables/useGreenhouseProduct'
import { useI18n } from '~/composables/useI18n'
import ShowcaseZoomModal from '~/components/product/ShowcaseZoomModal.vue'

const { t, locale } = useI18n()

withDefaults(
  defineProps<{
    standingImage?: string
    standingImageAlt?: string
    badgeText?: string
    tagline?: string
    description: string
    sectionTitle?: string
    cards: GreenhouseShowcaseItem[]
  }>(),
  {
    standingImageAlt: 'Sampel Profil Spring Clip KENCANA',
    badgeText: 'KENCANA Kerangka Green House Series',
    tagline: 'Spring Clip Penjepit Plastik UV & Paranet Greenhouse',
    sectionTitle: 'Keunggulan Struktur & Detail Spring Clip KENCANA',
    cards: () => []
  }
)

const activeModalItem = ref<GreenhouseShowcaseItem | null>(null)
</script>

<template>
  <section class="w-full overflow-hidden bg-white">
    <!-- 1. Intro Section: Centered Product Visual & Professional Company Profile Typography -->
    <div class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-12 sm:pb-16 text-center">
      <!-- Centered Standing / Horizontal Product Visual -->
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

      <!-- Professional Company Profile Description -->
      <div v-if="description" data-reveal="fade-up" data-reveal-delay="90" class="max-w-3xl mx-auto px-2">
        <p class="text-center text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
          {{ description }}
        </p>
      </div>
    </div>

    <!-- 2. Interactive Feature Showcase Section: 2-Column Grid matching Ceiling & Louvre -->
    <div
      v-if="cards && cards.length >= 2"
      data-reveal="fade-up"
      data-reveal-delay="100"
      class="w-full bg-[#F8F9FA] border-y border-slate-200/70 py-6 sm:py-10 lg:py-14"
    >
      <div class="max-w-[1140px] w-full mx-auto px-4 sm:px-6 lg:px-8">

        <!-- 2-Column Grid: Featured Large Card (Left: 7 cols) + 2 Stacked Cards (Right: 5 cols / 2 cols on mobile) -->
        <div v-if="cards.length >= 3" class="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 lg:gap-5 items-stretch">
          <!-- Featured Card: Left 7 cols -->
          <div
            class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col h-[280px] sm:h-[340px] lg:h-[400px] group overflow-hidden cursor-pointer"
            @click="activeModalItem = cards[0]"
          >
            <div
              class="relative w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden bg-slate-50/50"
              :class="cards[0].fit === 'cover' ? '' : 'p-4 sm:p-6 lg:p-7'"
            >
              <!-- Hover Zoom Indicator Badge -->
              <div class="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-xs text-slate-700 text-[11px] font-medium shadow-xs border border-slate-200/80">
                  <ZoomIn class="w-3 h-3 text-red-600" />
                  <span>{{ locale === 'en' ? 'Zoom Detail' : 'Perbesar Detail' }}</span>
                </span>
              </div>

              <img
                :src="cards[0].image"
                :alt="cards[0].imageAlt || cards[0].title"
                :class="cards[0].fit === 'cover' ? 'w-full h-full object-cover group-hover:scale-105' : 'max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-105'"
                class="origin-center select-none"
                loading="lazy"
              />
            </div>
            <div class="shrink-0 p-4 sm:p-4.5 lg:p-5 flex items-center justify-between border-t border-slate-100 bg-white">
              <h4 class="text-xs sm:text-[13px] lg:text-sm font-medium text-slate-800 leading-snug truncate">
                {{ cards[0].title }}
              </h4>
              <span class="text-xs text-slate-400 group-hover:text-red-600 transition-colors inline-flex items-center gap-1 shrink-0 ml-2">
                <ZoomIn class="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          <!-- Stacked Cards: Right 5 cols (2 Columns on Mobile, Stacked on Desktop) -->
          <div class="lg:col-span-5 grid grid-cols-2 lg:flex lg:flex-col gap-3 sm:gap-4 lg:gap-4 lg:h-[400px] justify-between">
            <!-- Card 2 -->
            <div
              class="bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col flex-1 h-[180px] sm:h-[210px] lg:h-auto min-h-0 group overflow-hidden cursor-pointer"
              @click="activeModalItem = cards[1]"
            >
              <div
                class="relative w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden bg-slate-50/50"
                :class="cards[1].fit === 'cover' ? '' : 'p-3 sm:p-4'"
              >
                <!-- Hover Zoom Indicator Badge -->
                <div class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                  <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 backdrop-blur-xs text-slate-700 text-[10px] font-medium shadow-xs border border-slate-200/80">
                    <ZoomIn class="w-2.5 h-2.5 text-red-600" />
                    <span>{{ locale === 'en' ? 'Zoom' : 'Perbesar' }}</span>
                  </span>
                </div>

                <img
                  :src="cards[1].image"
                  :alt="cards[1].imageAlt || cards[1].title"
                  :class="cards[1].fit === 'cover' ? 'w-full h-full object-cover group-hover:scale-105' : 'max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-105'"
                  class="origin-center select-none"
                  loading="lazy"
                />
              </div>
              <div class="shrink-0 p-3 sm:p-3.5 lg:p-4 flex items-center justify-between border-t border-slate-100 bg-white">
                <h4 class="text-xs sm:text-[13px] lg:text-sm font-medium text-slate-800 leading-snug line-clamp-2 text-center sm:text-left">
                  {{ cards[1].title }}
                </h4>
                <span class="text-xs text-slate-400 group-hover:text-red-600 transition-colors inline-flex items-center gap-1 shrink-0 ml-2">
                  <ZoomIn class="w-3.5 h-3.5" />
                </span>
              </div>
            </div>

            <!-- Card 3 -->
            <div
              class="bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col flex-1 h-[180px] sm:h-[210px] lg:h-auto min-h-0 group overflow-hidden cursor-pointer"
              @click="activeModalItem = cards[2]"
            >
              <div
                class="relative w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden bg-slate-50/50"
                :class="cards[2].fit === 'cover' ? '' : 'p-3 sm:p-4'"
              >
                <!-- Hover Zoom Indicator Badge -->
                <div class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                  <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 backdrop-blur-xs text-slate-700 text-[10px] font-medium shadow-xs border border-slate-200/80">
                    <ZoomIn class="w-2.5 h-2.5 text-red-600" />
                    <span>{{ locale === 'en' ? 'Zoom' : 'Perbesar' }}</span>
                  </span>
                </div>

                <img
                  :src="cards[2].image"
                  :alt="cards[2].imageAlt || cards[2].title"
                  :class="cards[2].fit === 'cover' ? 'w-full h-full object-cover group-hover:scale-105' : 'max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-105'"
                  class="origin-center select-none"
                  loading="lazy"
                />
              </div>
              <div class="shrink-0 p-3 sm:p-3.5 lg:p-4 flex items-center justify-between border-t border-slate-100 bg-white">
                <h4 class="text-xs sm:text-[13px] lg:text-sm font-medium text-slate-800 leading-snug line-clamp-2 text-center sm:text-left">
                  {{ cards[2].title }}
                </h4>
                <span class="text-xs text-slate-400 group-hover:text-red-600 transition-colors inline-flex items-center gap-1 shrink-0 ml-2">
                  <ZoomIn class="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- 2 Items Layout -->
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 items-stretch">
          <div
            v-for="(card, idx) in cards"
            :key="idx"
            class="bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group overflow-hidden cursor-pointer"
            @click="activeModalItem = card"
          >
            <div
              class="relative w-full h-[180px] sm:h-[220px] lg:h-[260px] flex items-center justify-center overflow-hidden bg-slate-50/50"
              :class="card.fit === 'cover' ? '' : 'p-2 sm:p-3'"
            >
              <!-- Hover Zoom Indicator Badge -->
              <div class="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-xs text-slate-700 text-[11px] font-medium shadow-xs border border-slate-200/80">
                  <ZoomIn class="w-3 h-3 text-red-600" />
                  <span>{{ locale === 'en' ? 'Zoom Detail' : 'Perbesar Detail' }}</span>
                </span>
              </div>

              <img
                :src="card.image"
                :alt="card.imageAlt || card.title"
                :class="card.fit === 'cover' ? 'w-full h-full object-cover group-hover:scale-105' : 'max-w-full max-h-full w-auto h-auto object-contain scale-[1.2] sm:scale-[1.28] lg:scale-[1.34] group-hover:scale-[1.42]'"
                class="transition-transform duration-500 origin-center select-none"
                loading="lazy"
              />
            </div>
            <div class="p-4 sm:p-5 flex items-center justify-between">
              <h4 class="text-xs sm:text-sm lg:text-base font-normal text-slate-800 leading-snug text-center sm:text-left">
                {{ card.title }}
              </h4>
              <span class="text-xs text-slate-400 group-hover:text-red-600 transition-colors inline-flex items-center gap-1 shrink-0 ml-2">
                <ZoomIn class="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Detail Product Zoom Lightbox Modal -->
    <ShowcaseZoomModal :item="activeModalItem" @close="activeModalItem = null" />
  </section>
</template>
