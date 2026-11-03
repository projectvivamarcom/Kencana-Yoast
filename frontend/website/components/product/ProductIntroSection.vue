<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'

const { t, locale } = useI18n()

export interface ShowcaseItem {
  id?: string
  badge?: string
  title: string
  description?: string
  image: string
  imageAlt?: string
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
        <div v-if="resolvedShowcase.length >= 3" class="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 lg:gap-6 items-stretch">
          <!-- Featured Card (Left: 7 cols) -->
          <div class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group overflow-hidden">
            <div
              class="relative w-full h-[200px] sm:h-[260px] lg:h-[320px] flex items-center justify-center overflow-hidden bg-slate-50/50"
              :class="resolvedShowcase[0].fit === 'cover' ? '' : 'p-3 sm:p-5'"
            >
              <img
                :src="resolvedShowcase[0].image"
                :alt="resolvedShowcase[0].imageAlt || resolvedShowcase[0].title"
                :class="resolvedShowcase[0].fit === 'cover' ? 'w-full h-full object-cover' : 'max-w-full max-h-full w-auto h-auto object-contain'"
                class="group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
            </div>
            <div class="p-4 sm:p-5 lg:p-6">
              <h4 class="text-sm sm:text-base lg:text-lg font-medium text-slate-800 leading-snug text-center sm:text-left">
                {{ translateProductText(resolvedShowcase[0].title, locale) }}
              </h4>
            </div>
          </div>

          <!-- Stacked Cards: Right 5 cols (2 Columns on Mobile, Stacked on Desktop) -->
          <div class="lg:col-span-5 grid grid-cols-2 lg:flex lg:flex-col gap-3 sm:gap-4 lg:gap-5 justify-between">
            <div
              v-for="(item, idx) in resolvedShowcase.slice(1, 3)"
              :key="idx"
              class="bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group flex-1 overflow-hidden"
            >
              <div
                class="relative w-full h-[110px] sm:h-[135px] lg:h-[155px] flex items-center justify-center overflow-hidden bg-slate-50/50"
                :class="item.fit === 'cover' ? '' : 'p-2 sm:p-3'"
              >
                <img
                  :src="item.image"
                  :alt="item.imageAlt || item.title"
                  :class="item.fit === 'cover' ? 'w-full h-full object-cover' : 'max-w-full max-h-full w-auto h-auto object-contain'"
                  class="group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
              </div>
              <div class="p-3 sm:p-4 lg:p-5">
                <h4 class="text-xs sm:text-sm lg:text-base font-normal text-slate-800 leading-snug text-center sm:text-left line-clamp-2">
                  {{ translateProductText(item.title, locale) }}
                </h4>
              </div>
            </div>
          </div>
        </div>

        <!-- 1 or 2 Items Layout -->
        <div v-else class="grid grid-cols-2 gap-3 sm:gap-6 lg:gap-8 items-stretch">
          <div
            v-for="(item, idx) in resolvedShowcase"
            :key="idx"
            class="bg-white rounded-xl sm:rounded-2xl lg:rounded-3xl border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group overflow-hidden"
          >
            <div
              class="relative w-full h-[160px] sm:h-[220px] lg:h-[280px] flex items-center justify-center overflow-hidden bg-slate-50/50"
              :class="item.fit === 'cover' ? '' : 'p-3 sm:p-5'"
            >
              <img
                :src="item.image"
                :alt="item.imageAlt || item.title"
                :class="item.fit === 'cover' ? 'w-full h-full object-cover' : 'max-w-full max-h-full w-auto h-auto object-contain'"
                class="group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
            </div>
            <div class="p-4 sm:p-5">
              <h4 class="text-xs sm:text-base lg:text-lg font-normal text-slate-800 leading-snug text-center line-clamp-2">
                {{ item.title }}
              </h4>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>