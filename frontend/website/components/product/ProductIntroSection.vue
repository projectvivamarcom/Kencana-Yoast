<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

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
    <div class="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-8 sm:pb-10 text-center">
      <!-- Centered Standing Product Visual -->
      <div v-if="productImage" class="w-full flex justify-center items-center mb-6 sm:mb-8">
        <div class="w-full max-w-2xl h-[180px] sm:h-[220px] md:h-[250px] lg:h-[280px] flex items-center justify-center">
          <img
            :src="productImage"
            :alt="tagline || 'Visual Produk Kencana'"
            class="max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-500 hover:scale-105"
            loading="lazy"
          />
        </div>
      </div>

      <!-- Professional Company Profile Heading & Description -->
      <div class="max-w-3xl mx-auto space-y-2.5 px-2">
        <h2 v-if="tagline" class="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
          {{ tagline }}
        </h2>

        <p v-if="description" class="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
          {{ description }}
        </p>
      </div>
    </div>

    <!-- 2. Interactive Feature Showcase Section: 2-Column Grid matching Ceiling & Louvre -->
    <div
      v-if="!hideShowcase && resolvedShowcase.length > 0"
      class="w-full bg-[#F8F9FA] border-y border-slate-200/70 py-10 sm:py-12 lg:py-14"
    >
      <div class="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-12">
        <!-- Section Header -->
        <div class="text-center max-w-xl mx-auto mb-8 sm:mb-10">
          <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
            {{ t('product_page.tech_anatomy') || (locale === 'en' ? 'Product Anatomy & Technology' : 'Teknologi & Anatomi Produk') }}
          </span>
          <h3 class="text-lg sm:text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
            {{ showcaseHeading || (locale === 'en' ? 'Structural & Design Advantages' : 'Keunggulan Struktur & Desain') }}
          </h3>
        </div>

        <!-- 3-Item Layout: Featured Large Card (Left: 7 cols) + 2 Stacked Cards (Right: 5 cols) -->
        <div v-if="resolvedShowcase.length >= 3" class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <!-- Featured Card (Left: 7 cols) -->
          <div class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group">
            <div class="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[300px] flex items-center justify-center overflow-hidden mb-5 bg-transparent rounded-xl p-2">
              <img
                :src="resolvedShowcase[0].image"
                :alt="resolvedShowcase[0].imageAlt || resolvedShowcase[0].title"
                class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>
            <div class="pt-2">
              <h4 class="text-base sm:text-lg lg:text-xl font-extrabold text-slate-900 leading-snug">
                {{ resolvedShowcase[0].title }}
              </h4>
            </div>
          </div>

          <!-- Stacked Cards (Right: 5 cols) -->
          <div class="lg:col-span-5 flex flex-col gap-5 lg:gap-6 justify-between">
            <div
              v-for="(item, idx) in resolvedShowcase.slice(1, 3)"
              :key="idx"
              class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group flex-1"
            >
              <div class="relative w-full h-[120px] sm:h-[135px] flex items-center justify-center overflow-hidden mb-3 bg-transparent rounded-xl p-2">
                <img
                  :src="item.image"
                  :alt="item.imageAlt || item.title"
                  class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div class="pt-1">
                <h4 class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                  {{ item.title }}
                </h4>
              </div>
            </div>
          </div>
        </div>

        <!-- 1 or 2 Items Layout -->
        <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          <div
            v-for="(item, idx) in resolvedShowcase"
            :key="idx"
            class="bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div class="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[300px] flex items-center justify-center overflow-hidden mb-5 bg-transparent rounded-xl p-2">
              <img
                :src="item.image"
                :alt="item.imageAlt || item.title"
                class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>
            <div class="pt-2">
              <h4 class="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                {{ item.title }}
              </h4>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>