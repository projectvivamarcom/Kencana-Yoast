<script setup lang="ts">
import { ref, computed } from 'vue'
import { ZoomIn } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'
import ShowcaseZoomModal from '~/components/product/ShowcaseZoomModal.vue'

const { t, locale } = useI18n()

export interface ShowcaseItem {
  id?: string
  badge?: string
  title: string
  description?: string
  image: string
  imageAlt?: string
  fit?: 'cover' | 'contain' | string
  scale?: string
  imageClass?: string
}

const defaultShowcaseItems = computed<ShowcaseItem[]>(() => {
  const isEn = locale.value === 'en'
  return [
    {
      id: 'pu-insulation',
      badge: isEn ? 'Thermal Insulation & Energy Efficiency' : 'Isolasi Termal & Efisiensi Energi',
      title: isEn ? 'Heat Dampening' : 'Meredam panas',
      description: isEn
        ? 'High-density solid Polyurethane (PU) foam layer to optimally dampen solar heat and noise, keeping the room cool and saving air conditioning electricity.'
        : 'Lapisan busa Polyurethane (PU) padat berdensitas tinggi untuk meredam suhu panas matahari dan kebisingan secara optimal, menjaga ruangan tetap sejuk dan hemat konsumsi listrik pendingin ruangan.',
      image: '/assets/img/ceiling-feature-pu-clean.png',
      imageAlt: isEn ? 'Heat Dampening' : 'Meredam panas'
    },
    {
      id: 'air-pocket',
      badge: isEn ? 'Natural Circulation' : 'Sirkulasi Alami',
      title: isEn ? 'Cooler Room' : 'Ruangan lebih sejuk',
      description: isEn
        ? 'Contoured wave geometry creates air cavity cushions that promote natural ventilation, reduce humidity, and stabilize room temperature.'
        : 'Geometri gelombang kontur menciptakan bantalan rongga udara yang melancarkan ventilasi alami, mereduksi kelembapan, dan menstabilkan suhu ruangan.',
      image: '/assets/img/ceiling-feature-air-clean.png',
      imageAlt: isEn ? 'Cooler Room' : 'Ruangan lebih sejuk'
    },
    {
      id: 'ceiling-3d',
      badge: isEn ? '100% Termite Proof' : 'Anti Rayap',
      title: isEn ? 'Termite Resistant' : 'Anti rayap',
      description: isEn
        ? 'High-grade coated steel material is rust-resistant, mold-resistant, and 100% termite proof for a lifetime.'
        : 'Material baja lapis berkualitas tinggi yang tahan karat, anti jamur, dan kebal dari serangan rayap seumur hidup.',
      image: '/assets/img/ceiling-feature-profile-clean.png',
      imageAlt: isEn ? 'Termite Resistant' : 'Anti rayap'
    }
  ]
})

const props = withDefaults(
  defineProps<{
    tagline?: string
    description?: string
    productImage?: string
    showcaseHeading?: string
    showcaseItems?: ShowcaseItem[]
    hideShowcase?: boolean
  }>(),
  {
    tagline: '',
    description: '',
    productImage: '/assets/img/ceiling-standing-trimmed.png',
    showcaseHeading: '',
    showcaseItems: () => [],
    hideShowcase: false
  }
)

const resolvedShowcase = computed(() => {
  if (props.showcaseItems && props.showcaseItems.length > 0) {
    return props.showcaseItems
  }
  return defaultShowcaseItems.value
})

// Modal Lightbox state for deep inspection of product details
const activeModalItem = ref<ShowcaseItem | null>(null)

const openModal = (item: ShowcaseItem) => {
  activeModalItem.value = item
}

const closeModal = () => {
  activeModalItem.value = null
}
</script>

<template>
  <section class="w-full overflow-hidden bg-white">
    <!-- 1. Intro Section: Centered Product Visual & Proportional Typography -->
    <div data-reveal="fade-up" class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-8 sm:pb-10 text-center">
      <!-- Centered Standing Product Visual -->
      <div v-if="productImage" class="w-full flex justify-center items-center mb-6 sm:mb-8">
        <div class="w-full max-w-xl h-[160px] sm:h-[200px] md:h-[230px] lg:h-[250px] flex items-center justify-center">
          <img
            :src="productImage"
            :alt="tagline || 'Visual Produk Kencana'"
            class="max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-500 hover:scale-105"
            loading="lazy"
          />
        </div>
      </div>

      <!-- Professional Company Profile Description -->
      <div v-if="description" class="max-w-2xl mx-auto px-2">
        <p class="text-center text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
          {{ translateProductText(description, locale) }}
        </p>
      </div>
    </div>

    <!-- 2. Interactive Feature Showcase Section: 2-Column Grid matching Ceiling & Louvre -->
    <div
      v-if="!hideShowcase && resolvedShowcase.length > 0"
      data-reveal="fade-up"
      data-reveal-delay="100"
      class="w-full bg-[#F8F9FA] border-y border-slate-200/70 py-6 sm:py-8 lg:py-10"
    >
      <div class="max-w-[1140px] w-full mx-auto px-4 sm:px-6 lg:px-8">

        <!-- 3-Item Layout: Featured Card (Left: 7 cols) + 2 Stacked Cards (Right: 5 cols / 2 cols on mobile) -->
        <div v-if="resolvedShowcase.length >= 3" class="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-4 lg:gap-5 items-stretch">
          <!-- Featured Card (Left: 7 cols) -->
          <div
            class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col h-[280px] sm:h-[340px] lg:h-[400px] group overflow-hidden cursor-pointer"
            @click="openModal(resolvedShowcase[0])"
          >
            <div
              class="relative w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden bg-slate-50/50"
              :class="resolvedShowcase[0].fit === 'cover' ? '' : 'p-4 sm:p-6 lg:p-7'"
            >
              <!-- Hover Zoom Indicator Badge -->
              <div class="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-xs text-slate-700 text-[11px] font-medium shadow-xs border border-slate-200/80">
                  <ZoomIn class="w-3 h-3 text-red-600" />
                  <span>{{ locale === 'en' ? 'Zoom Detail' : 'Perbesar Detail' }}</span>
                </span>
              </div>

              <!-- Product Image with Natural Proportions -->
              <img
                :src="resolvedShowcase[0].image"
                :alt="resolvedShowcase[0].imageAlt || resolvedShowcase[0].title"
                :class="[
                  resolvedShowcase[0].fit === 'cover'
                    ? 'w-full h-full object-cover group-hover:scale-105'
                    : 'max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-105',
                  resolvedShowcase[0].imageClass || ''
                ]"
                class="origin-center select-none"
                loading="lazy"
              />
            </div>
            <div class="shrink-0 p-4 sm:p-4.5 lg:p-5 flex items-center justify-between border-t border-slate-100 bg-white">
              <h4 class="text-xs sm:text-[13px] lg:text-sm font-medium text-slate-800 leading-snug truncate">
                {{ translateProductText(resolvedShowcase[0].title, locale) }}
              </h4>
              <span class="text-xs text-slate-400 group-hover:text-red-600 transition-colors inline-flex items-center gap-1 shrink-0 ml-2">
                <ZoomIn class="w-3.5 h-3.5" />
              </span>
            </div>
          </div>

          <!-- Stacked Cards: Right 5 cols (2 Columns on Mobile, Stacked on Desktop) -->
          <div class="lg:col-span-5 grid grid-cols-2 lg:flex lg:flex-col gap-3 sm:gap-4 lg:gap-4 lg:h-[400px] justify-between">
            <div
              v-for="(item, idx) in resolvedShowcase.slice(1, 3)"
              :key="idx"
              class="bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col flex-1 h-[180px] sm:h-[210px] lg:h-auto min-h-0 group overflow-hidden cursor-pointer"
              @click="openModal(item)"
            >
              <div
                class="relative w-full flex-1 min-h-0 flex items-center justify-center overflow-hidden bg-slate-50/50"
                :class="item.fit === 'cover' ? '' : 'p-3 sm:p-4'"
              >
                <!-- Hover Zoom Indicator Badge -->
                <div class="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                  <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 backdrop-blur-xs text-slate-700 text-[10px] font-medium shadow-xs border border-slate-200/80">
                    <ZoomIn class="w-2.5 h-2.5 text-red-600" />
                    <span>{{ locale === 'en' ? 'Zoom' : 'Perbesar' }}</span>
                  </span>
                </div>

                <img
                  :src="item.image"
                  :alt="item.imageAlt || item.title"
                  :class="[
                    item.fit === 'cover'
                      ? 'w-full h-full object-cover group-hover:scale-105'
                      : 'max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-105',
                    item.imageClass || ''
                  ]"
                  class="origin-center select-none"
                  loading="lazy"
                />
              </div>
              <div class="shrink-0 p-3 sm:p-3.5 lg:p-4 flex items-center justify-between border-t border-slate-100 bg-white">
                <h4 class="text-xs sm:text-[13px] lg:text-sm font-medium text-slate-800 leading-snug line-clamp-2 text-center sm:text-left">
                  {{ translateProductText(item.title, locale) }}
                </h4>
                <span class="text-xs text-slate-400 group-hover:text-red-600 transition-colors inline-flex items-center gap-1 shrink-0 ml-2">
                  <ZoomIn class="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- 1 or 2 Items Layout -->
        <div v-else class="grid grid-cols-2 gap-3 sm:gap-6 lg:gap-8 items-stretch">
          <div
            v-for="(item, idx) in resolvedShowcase"
            :key="idx"
            class="bg-white rounded-xl sm:rounded-2xl lg:rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group overflow-hidden cursor-pointer"
            @click="openModal(item)"
          >
            <div
              class="relative w-full h-[180px] sm:h-[240px] lg:h-[300px] flex items-center justify-center overflow-hidden bg-slate-50/50"
              :class="item.fit === 'cover' ? '' : 'p-3 sm:p-5'"
            >
              <!-- Hover Zoom Indicator Badge -->
              <div class="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/95 backdrop-blur-xs text-slate-700 text-[10px] font-medium shadow-xs border border-slate-200/80">
                  <ZoomIn class="w-2.5 h-2.5 text-red-600" />
                  <span>{{ locale === 'en' ? 'Zoom' : 'Perbesar' }}</span>
                </span>
              </div>

              <img
                :src="item.image"
                :alt="item.imageAlt || item.title"
                :class="[
                  item.fit === 'cover'
                    ? 'w-full h-full object-cover group-hover:scale-105'
                    : 'max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-300 group-hover:scale-105',
                  item.imageClass || ''
                ]"
                class="origin-center select-none"
                loading="lazy"
              />
            </div>
            <div class="p-4 sm:p-5 flex items-center justify-between">
              <h4 class="text-xs sm:text-base lg:text-lg font-normal text-slate-800 leading-snug text-center line-clamp-2">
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

    <!-- 3. Interactive Detail Product Zoom Lightbox Modal -->
    <ShowcaseZoomModal :item="activeModalItem" @close="closeModal" />
  </section>
</template>
