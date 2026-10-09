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
    <!-- 1. Intro Section: Centered Product Visual & Professional Company Profile Typography -->
    <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 pt-10 sm:pt-14 pb-12 sm:pb-16 text-center">
      <!-- Centered Standing Product Visual -->
      <div v-if="productImage" class="w-full flex justify-center items-center mb-8 sm:mb-10">
        <div class="w-full max-w-4xl h-[260px] sm:h-[320px] md:h-[360px] lg:h-[400px] flex items-center justify-center">
          <img
            :src="productImage"
            :alt="tagline || 'Visual Produk Kencana'"
            class="max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-500 hover:scale-105"
            loading="lazy"
          />
        </div>
      </div>

      <!-- Professional Company Profile Heading & Description -->
      <div class="max-w-3xl mx-auto space-y-3 px-2">
        <h2 v-if="tagline" class="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
          {{ tagline }}
        </h2>

        <p v-if="description" class="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
          {{ description }}
        </p>
      </div>
    </div>
  </section>
</template>