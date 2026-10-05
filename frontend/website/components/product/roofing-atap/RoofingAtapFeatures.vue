<script setup lang="ts">
import { ref } from 'vue'
import {
  Sparkles,
  Droplets,
  ShieldCheck,
  Minimize2,
  Maximize2,
  Zap,
  Wind,
  Layers,
  Anchor,
  Sun,
  Hammer,
  CheckCircle2,
  Award,
  Check,
  ZoomIn,
  Image as ImageIcon
} from 'lucide-vue-next'
import type { RoofingAtapFeature } from '~/composables/useRoofingAtapDetailProducts'
import { useI18n } from '~/composables/useI18n'

const { t, locale } = useI18n()

defineProps<{
  features: RoofingAtapFeature[]
  productTitle: string
  infographicImage?: string
}>()

const isModalOpen = ref(false)

const getIconComponent = (iconName: string) => {
  switch (iconName) {
    case 'Droplets': return Droplets
    case 'ShieldCheck': return ShieldCheck
    case 'Minimize2': return Minimize2
    case 'Maximize2': return Maximize2
    case 'Zap': return Zap
    case 'Wind': return Wind
    case 'Layers': return Layers
    case 'Anchor': return Anchor
    case 'Sun': return Sun
    case 'Hammer': return Hammer
    case 'Award': return Award
    default: return CheckCircle2
  }
}
</script>

<template>
  <section id="fitur-keunggulan" class="py-16 lg:py-20 bg-slate-50 border-b border-slate-200 scroll-mt-28">
    <div class="max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Header -->
      <div class="text-center max-w-3xl mx-auto mb-12">
        <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-100 text-[#E31E24] text-xs font-extrabold uppercase tracking-wider mb-3">
          <Sparkles class="w-3.5 h-3.5" />
          <span>{{ t('product_page.core_advantages') }}</span>
        </div>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          {{ t('product_page.features_advantages') }} {{ productTitle }}
        </h2>
        <p class="text-sm sm:text-base text-slate-600">
          {{ locale === 'en' ? 'KENCANA lightweight steel roofing profile innovations designed for maximum drainage performance, long-term corrosion resistance, and easy installation.' : 'Inovasi profil atap baja ringan KENCANA yang dirancang untuk performa drainase maksimal, ketahanan karat jangka panjang, dan kemudahan pemasangan.' }}
        </p>
      </div>

      <!-- Optional Official Infographic Visual from Live Site -->
      <div
        v-if="infographicImage"
        class="mb-12 bg-white rounded-3xl p-4 sm:p-6 border border-slate-200 shadow-sm relative group overflow-hidden"
      >
        <div class="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
          <span class="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <ImageIcon class="w-3.5 h-3.5 text-[#E31E24]" />
            <span>{{ locale === 'en' ? 'Anatomy & Advantages Infographic ' + productTitle : 'Infografis Anatomi & Keunggulan ' + productTitle }}</span>
          </span>
          <button
            @click="isModalOpen = true"
            type="button"
            class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
          >
            <ZoomIn class="w-3.5 h-3.5" />
            <span>{{ t('product_page.zoom_in') }}</span>
          </button>
        </div>

        <div class="flex items-center justify-center bg-slate-50 rounded-2xl p-2 sm:p-4 overflow-hidden">
          <img
            :src="infographicImage"
            :alt="`Infografis Keunggulan ${productTitle}`"
            class="max-h-[380px] w-auto object-contain transition-transform duration-300 group-hover:scale-102"
            loading="lazy"
          />
        </div>
      </div>

      <!-- Feature Cards Grid (4 Features) -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div
          v-for="(feature, idx) in features"
          :key="idx"
          class="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200 shadow-2xs hover:shadow-md hover:border-red-200 transition-all duration-300 flex flex-col justify-between group"
        >
          <div>
            <!-- Icon Box -->
            <div class="w-12 h-12 rounded-2xl bg-red-50 text-[#E31E24] group-hover:bg-[#E31E24] group-hover:text-white transition-colors duration-300 flex items-center justify-center mb-5 shadow-2xs">
              <component :is="getIconComponent(feature.icon)" class="w-6 h-6" />
            </div>

            <!-- Subtitle Badge -->
            <span v-if="feature.subtitle" class="text-[11px] font-bold text-red-600 uppercase tracking-wider block mb-1.5">
              {{ feature.subtitle }}
            </span>

            <!-- Title -->
            <h3 class="text-base sm:text-lg font-extrabold text-slate-900 group-hover:text-[#E31E24] transition-colors mb-2.5 leading-snug">
              {{ feature.title }}
            </h3>

            <!-- Description -->
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
              {{ feature.description }}
            </p>
          </div>

          <!-- Bottom check marker -->
          <div class="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs font-bold text-emerald-600">
            <Check class="w-3.5 h-3.5" />
            <span>{{ locale === 'en' ? 'KENCANA Proven Quality' : 'Kualitas Teruji KENCANA' }}</span>
          </div>
        </div>
      </div>

      <!-- Quality Standard Banner -->
      <div class="mt-10 bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
            <Award class="w-6 h-6" />
          </div>
          <div>
            <h4 class="text-base sm:text-lg font-bold text-white">{{ locale === 'en' ? 'Zinium Steel Material Warranty SNI' : 'Garansi Material Baja Zinium SNI' }}</h4>
            <p class="text-xs sm:text-sm text-slate-300">
              {{ locale === 'en' ? 'Manufactured under strict quality control standards, conforming to SNI 4096:2007 for multi-decade corrosion resistance.' : 'Diproduksi dengan standar kontrol kualitas ketat, memenuhi SNI 4096:2007 untuk ketahanan korosi hingga puluhan tahun.' }}
            </p>
          </div>
        </div>
        <NuxtLink
          to="/contact"
          class="shrink-0 px-6 py-3 rounded-xl bg-[#E31E24] hover:bg-red-700 text-white font-bold text-xs sm:text-sm transition-colors shadow-xs"
        >
          {{ locale === 'en' ? 'Consult Project Needs' : 'Konsultasi Kebutuhan Proyek' }}
        </NuxtLink>
      </div>
    </div>

    <!-- Fullscreen Modal for Infographic -->
    <div
      v-if="isModalOpen && infographicImage"
      class="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
      @click.self="isModalOpen = false"
    >
      <div class="bg-white rounded-2xl p-4 sm:p-6 max-w-5xl w-full max-h-[90vh] overflow-auto relative">
        <div class="flex items-center justify-between pb-3 border-b border-slate-200 mb-4">
          <h4 class="font-bold text-slate-900 text-sm sm:text-base">{{ locale === 'en' ? 'Infographic ' + productTitle : 'Infografis ' + productTitle }}</h4>
          <button
            @click="isModalOpen = false"
            class="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-sm cursor-pointer"
          >
            ✕
          </button>
        </div>
        <div class="flex items-center justify-center bg-slate-50 rounded-xl p-4">
          <img
            :src="infographicImage"
            :alt="productTitle"
            class="max-h-[75vh] w-auto object-contain"
          />
        </div>
      </div>
    </div>
  </section>
</template>
