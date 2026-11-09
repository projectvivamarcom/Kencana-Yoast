<script setup lang="ts">
import { ref } from 'vue'
import { ZoomIn } from 'lucide-vue-next'
import type { EcoclipShowcaseItem } from '~/composables/useEcoclipProduct'
import { useI18n } from '~/composables/useI18n'
import ShowcaseZoomModal from '~/components/product/ShowcaseZoomModal.vue'

const { locale } = useI18n()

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

const activeModalItem = ref<EcoclipShowcaseItem | null>(null)
</script>

<template>
  <section class="w-full bg-[#F8F9FA] py-6 sm:py-8 lg:py-10 border-y border-slate-200/70">
    <div data-reveal="fade-up" class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8">

      <!-- 2-Column Grid: Featured Large Card (Left: 7 cols) + 2 Stacked Cards (Right: 5 cols / 2 cols on mobile) -->
      <div v-if="showcaseItems && showcaseItems.length >= 3" class="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 lg:gap-5 items-stretch">
        <!-- Featured Card: Large (Left: 7 cols) -->
        <div
          class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col h-[280px] sm:h-[340px] lg:h-[400px] group overflow-hidden cursor-pointer"
          @click="activeModalItem = showcaseItems[0]"
        >
          <div
            class="relative w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden bg-slate-50/50"
            :class="showcaseItems[0]?.fit === 'cover' ? '' : 'p-4 sm:p-6 lg:p-7'"
          >
            <!-- Hover Zoom Indicator Badge -->
            <div class="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-xs text-slate-700 text-[11px] font-medium shadow-xs border border-slate-200/80">
                <ZoomIn class="w-3 h-3 text-red-600" />
                <span>{{ locale === 'en' ? 'Zoom Detail' : 'Perbesar Detail' }}</span>
              </span>
            </div>

            <img
              v-if="showcaseItems[0]?.image"
              :src="showcaseItems[0].image"
              :alt="showcaseItems[0].imageAlt || showcaseItems[0].title || 'Showcase Produk'"
              :class="showcaseItems[0]?.fit === 'cover' ? 'w-full h-full object-cover group-hover:scale-105' : 'max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-105'"
              class="filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.05)] origin-center select-none"
              loading="lazy"
              @error="(e: any) => { if (e?.target) e.target.style.display = 'none' }"
            />
          </div>
          <div class="shrink-0 p-4 sm:p-4.5 lg:p-5 flex items-center justify-between border-t border-slate-100 bg-white">
            <h4 class="text-xs sm:text-[13px] lg:text-sm font-medium text-slate-800 leading-snug truncate">
              {{ showcaseItems[0]?.title }}
            </h4>
            <span class="text-xs text-slate-400 group-hover:text-red-600 transition-colors inline-flex items-center gap-1 shrink-0 ml-2">
              <ZoomIn class="w-3.5 h-3.5" />
            </span>
          </div>
        </div>

        <!-- Stacked Cards (Right: 5 cols / 2 Columns on Mobile, Stacked on Desktop) -->
        <div class="lg:col-span-5 grid grid-cols-2 lg:flex lg:flex-col gap-3 sm:gap-4 lg:gap-4 lg:h-[400px] justify-between">
          <!-- Card 2: Right Top -->
          <div
            class="bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col flex-1 h-[180px] sm:h-[210px] lg:h-auto min-h-0 group overflow-hidden cursor-pointer"
            @click="activeModalItem = showcaseItems[1]"
          >
            <div
              class="relative w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden bg-slate-50/50"
              :class="showcaseItems[1]?.fit === 'cover' ? '' : 'p-3 sm:p-4'"
            >
              <!-- Hover Zoom Indicator Badge -->
              <div class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 backdrop-blur-xs text-slate-700 text-[10px] font-medium shadow-xs border border-slate-200/80">
                  <ZoomIn class="w-2.5 h-2.5 text-red-600" />
                  <span>{{ locale === 'en' ? 'Zoom' : 'Perbesar' }}</span>
                </span>
              </div>

              <img
                v-if="showcaseItems[1]?.image"
                :src="showcaseItems[1].image"
                :alt="showcaseItems[1].imageAlt || showcaseItems[1].title || 'Showcase Produk'"
                :class="showcaseItems[1]?.fit === 'cover' ? 'w-full h-full object-cover group-hover:scale-105' : 'max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-105'"
                class="filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.05)] origin-center select-none"
                loading="lazy"
                @error="(e: any) => { if (e?.target) e.target.style.display = 'none' }"
              />
            </div>
            <div class="shrink-0 p-3 sm:p-3.5 lg:p-4 flex items-center justify-between border-t border-slate-100 bg-white">
              <h4 class="text-xs sm:text-[13px] lg:text-sm font-medium text-slate-800 leading-snug line-clamp-2 text-center sm:text-left">
                {{ showcaseItems[1]?.title }}
              </h4>
              <span class="text-xs text-slate-400 group-hover:text-red-600 transition-colors inline-flex items-center gap-1 shrink-0 ml-2">
                <ZoomIn class="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          <!-- Card 3: Right Bottom -->
          <div
            class="bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-300 flex flex-col flex-1 h-[180px] sm:h-[210px] lg:h-auto min-h-0 group overflow-hidden cursor-pointer"
            @click="activeModalItem = showcaseItems[2]"
          >
            <div
              class="relative w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden bg-slate-50/50"
              :class="showcaseItems[2]?.fit === 'cover' ? '' : 'p-3 sm:p-4'"
            >
              <!-- Hover Zoom Indicator Badge -->
              <div class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 backdrop-blur-xs text-slate-700 text-[10px] font-medium shadow-xs border border-slate-200/80">
                  <ZoomIn class="w-2.5 h-2.5 text-red-600" />
                  <span>{{ locale === 'en' ? 'Zoom' : 'Perbesar' }}</span>
                </span>
              </div>

              <img
                v-if="showcaseItems[2]?.image"
                :src="showcaseItems[2].image"
                :alt="showcaseItems[2].imageAlt || showcaseItems[2].title || 'Showcase Produk'"
                :class="showcaseItems[2]?.fit === 'cover' ? 'w-full h-full object-cover group-hover:scale-105' : 'max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-105'"
                class="filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.05)] origin-center select-none"
                loading="lazy"
                @error="(e: any) => { if (e?.target) e.target.style.display = 'none' }"
              />
            </div>
            <div class="shrink-0 p-3 sm:p-3.5 lg:p-4 flex items-center justify-between border-t border-slate-100 bg-white">
              <h4 class="text-xs sm:text-[13px] lg:text-sm font-medium text-slate-800 leading-snug line-clamp-2 text-center sm:text-left">
                {{ showcaseItems[2]?.title }}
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
