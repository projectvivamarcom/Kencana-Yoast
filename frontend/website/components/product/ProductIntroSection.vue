<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'

const { t, locale } = useI18n()

export interface ShowcaseItem {
  id?: string
  badge: string
  title: string
  description: string
  image: string
  imageAlt?: string
}

const defaultShowcaseItems = computed<ShowcaseItem[]>(() => {
  const isEn = locale.value === 'en'
  return [
    {
      id: 'pu-insulation',
      badge: isEn ? 'Thermal Insulation & Energy Efficiency' : 'Isolasi Termal & Efisiensi Energi',
      title: isEn ? 'Heat Retention with Polyurethane (PU) Layer' : 'Menahan Panas dengan Lapisan Polyurethane (PU)',
      description: isEn
        ? 'High-density solid Polyurethane (PU) foam layer to optimally dampen solar heat and noise, keeping the room cool and saving air conditioning electricity.'
        : 'Lapisan busa Polyurethane (PU) padat berdensitas tinggi untuk meredam suhu panas matahari dan kebisingan secara optimal, menjaga ruangan tetap sejuk dan hemat konsumsi listrik pendingin ruangan.',
      image: '/assets/img/ceiling-feature-pu-clean.png',
      imageAlt: isEn ? 'Heat Retention with Polyurethane (PU) Layer' : 'Menahan Panas dengan Lapisan Polyurethane (PU)'
    },
    {
      id: 'air-pocket',
      badge: isEn ? 'Natural Circulation' : 'Sirkulasi Alami',
      title: isEn ? 'Air Pocket Reservoir' : 'Menyimpan Udara',
      description: isEn
        ? 'Contoured wave geometry creates air cavity cushions that promote natural ventilation, reduce humidity, and stabilize room temperature.'
        : 'Geometri gelombang kontur menciptakan bantalan rongga udara yang melancarkan ventilasi alami, mereduksi kelembapan, dan menstabilkan suhu ruangan.',
      image: '/assets/img/ceiling-feature-air-clean.png',
      imageAlt: isEn ? '3D Ceiling Air Pocket' : 'Rongga Udara Ceiling 3D'
    },
    {
      id: 'ceiling-3d',
      badge: isEn ? 'Interlock Joint Precision' : 'Presisi Sambungan Interlock',
      title: 'Ceiling 3D',
      description: isEn
        ? 'Precision locking profile system with no visible screw joints, creating a smooth, sturdy ceiling with modern aesthetics.'
        : 'Sistem profil kuncian presisi tanpa celah sambungan sekrup yang tampak, menghasilkan plafon rata, kokoh, dan berdimensi estetis modern.',
      image: '/assets/img/ceiling-feature-profile-clean.png',
      imageAlt: isEn ? 'KENCANA 3D Ceiling Interlocking Profile' : 'Profil Interlocking Ceiling 3D KENCANA'
    }
  ]
})

const props = withDefaults(
  defineProps<{
    tagline?: string
    description?: string
    categoryTag?: string
    productImage?: string
    showcaseHeading?: string
    showcaseItems?: ShowcaseItem[]
    hideShowcase?: boolean
  }>(),
  {
    tagline: '',
    description: '',
    categoryTag: 'KENCANA Architectural Series',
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
    <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-12 sm:pb-16 text-center">
      <!-- Centered Standing Product Visual -->
      <div v-if="productImage" class="flex justify-center items-center mb-8 sm:mb-10">
        <img
          :src="productImage"
          :alt="tagline || 'Visual Produk Kencana'"
          class="w-auto h-[260px] sm:h-[360px] md:h-[440px] object-contain transition-transform duration-500 hover:scale-105"
          loading="lazy"
        />
      </div>

      <!-- Professional Company Profile Heading & Description -->
      <div class="max-w-3xl mx-auto space-y-3 px-2">
        <div v-if="categoryTag" class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-100">
          <span class="w-1.5 h-1.5 rounded-full bg-red-600"></span>
          {{ categoryTag }}
        </div>

        <h2 v-if="tagline" class="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
          {{ tagline }}
        </h2>

        <p v-if="description" class="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
          {{ description }}
        </p>
      </div>
    </div>

    <!-- 2. Interactive Feature Showcase Section -->
    <div v-if="!hideShowcase && resolvedShowcase.length > 0" class="w-full bg-[#F8F9FA] py-10 sm:py-14 lg:py-16 border-y border-slate-200/70">
      <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8">
        <!-- Section Header -->
        <div class="text-center max-w-xl mx-auto mb-8 sm:mb-12">
          <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
            {{ t('product_page.tech_anatomy') }}
          </span>
          <h3 class="text-lg sm:text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
            {{ showcaseHeading || t('product_page.structure_design_heading') }}
          </h3>
        </div>

        <!-- 3-Item Layout: Featured Large Card (Left) + 2 Stacked Cards (Right) -->
        <div v-if="resolvedShowcase.length >= 3" class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <!-- Featured Card (Left: 7 cols) -->
          <div class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group">
            <div class="relative w-full aspect-[16/10] sm:aspect-[16/9] flex items-center justify-center overflow-hidden mb-6 bg-transparent rounded-xl p-2">
              <img
                :src="resolvedShowcase[0].image"
                :alt="resolvedShowcase[0].imageAlt || resolvedShowcase[0].title"
                class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>
            <div class="space-y-2">
              <span class="text-[11px] font-bold uppercase tracking-wider text-red-600 bg-red-50 px-2.5 py-1 rounded-md border border-red-100/80 inline-block">
                {{ resolvedShowcase[0].badge }}
              </span>
              <h4 class="text-base sm:text-lg lg:text-xl font-extrabold text-slate-900 leading-snug">
                {{ resolvedShowcase[0].title }}
              </h4>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                {{ resolvedShowcase[0].description }}
              </p>
            </div>
          </div>

          <!-- Stacked Cards (Right: 5 cols) -->
          <div class="lg:col-span-5 flex flex-col gap-6 lg:gap-8 justify-between">
            <div
              v-for="(item, idx) in resolvedShowcase.slice(1, 3)"
              :key="idx"
              class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group flex-1"
            >
              <div class="relative w-full h-[140px] sm:h-[160px] flex items-center justify-center overflow-hidden mb-4 bg-transparent rounded-xl p-2">
                <img
                  :src="item.image"
                  :alt="item.imageAlt || item.title"
                  class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div class="space-y-1.5">
                <span
                  class="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md border inline-block"
                  :class="idx === 0 ? 'text-emerald-700 bg-emerald-50 border-emerald-100' : 'text-blue-700 bg-blue-50 border-blue-100'"
                >
                  {{ item.badge }}
                </span>
                <h4 class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                  {{ item.title }}
                </h4>
                <p class="text-xs text-slate-600 leading-relaxed font-normal">
                  {{ item.description }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- 1 or 2 Items Layout -->
        <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          <div
            v-for="(item, idx) in resolvedShowcase"
            :key="idx"
            class="bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
          >
            <div class="relative w-full h-[200px] flex items-center justify-center overflow-hidden mb-4 bg-transparent rounded-xl p-2">
              <img
                :src="item.image"
                :alt="item.imageAlt || item.title"
                class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>
            <div class="space-y-2">
              <span class="text-[11px] font-bold uppercase tracking-wider text-red-600 bg-red-50 px-2.5 py-1 rounded-md border border-red-100/80 inline-block">
                {{ item.badge }}
              </span>
              <h4 class="text-base sm:text-lg font-extrabold text-slate-900 leading-snug">
                {{ item.title }}
              </h4>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                {{ item.description }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>