<script setup lang="ts">
import { ref } from 'vue'
import {
  Sparkles,
  ZoomIn,
  Image as ImageIcon
} from 'lucide-vue-next'
import type { RoofingAtapFeature } from '~/composables/useRoofingAtapDetailProducts'
import { useI18n } from '~/composables/useI18n'
import { getFeatureIconUrl } from '~/composables/useProductFeatureIcon'
import { translateProductText } from '~/utils/productTranslations'

const { t, locale } = useI18n()

defineProps<{
  features: RoofingAtapFeature[]
  productTitle: string
  infographicImage?: string
}>()

const isModalOpen = ref(false)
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
        <p class="text-center text-sm sm:text-base text-slate-600">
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
            <!-- Feature Icon: Clean line art from assets/img/icon, proportional & undistorted -->
            <div class="w-12 h-12 flex items-center justify-start mb-4 shrink-0">
              <img
                :src="getFeatureIconUrl(feature, idx)"
                :alt="feature.title"
                class="w-10 h-10 max-w-10 max-h-10 object-contain group-hover:scale-105 transition-transform duration-200"
                loading="lazy"
              />
            </div>

            <!-- Subtitle Badge -->
            <span v-if="feature.subtitle" class="text-[11px] font-bold text-red-600 uppercase tracking-wider block mb-1.5">
              {{ translateProductText(feature.subtitle, locale) }}
            </span>

            <!-- Title -->
            <h3 class="text-base sm:text-lg font-semibold text-slate-900 group-hover:text-[#E31E24] transition-colors mb-2.5 leading-snug">
              {{ translateProductText(feature.title, locale) }}
            </h3>

            <!-- Description -->
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
              {{ translateProductText(feature.description, locale) }}
            </p>
          </div>

          <!-- Bottom check marker -->
          <div class="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs font-bold text-emerald-600">
            <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>
            <span>{{ locale === 'en' ? 'KENCANA Proven Quality' : 'Kualitas Teruji KENCANA' }}</span>
          </div>
        </div>
      </div>

      <!-- Quality Standard Banner -->
      <div class="mt-10 bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
            <img src="/assets/img/icon/certificate 1.png" alt="Garansi SNI" class="w-6 h-6 object-contain" />
          </div>
          <div>
            <h4 class="text-base sm:text-lg font-bold text-white">{{ locale === 'en' ? 'Zinium Steel Material Warranty SNI' : 'Garansi Material Baja Zinium SNI' }}</h4>
            <p class="text-xs sm:text-sm text-slate-300">
              {{ locale === 'en' ? 'Manufactured under strict quality control standards, conforming to SNI 4096:2007 for multi-decade corrosion resistance.' : 'Diproduksi dengan standar kontrol kualitas ketat, memenuhi SNI 4096:2007 untuk ketahanan korosi hingga puluhan tahun.' }}
            </p>
          </div>
        </div>
        <a
          href="https://wa.me/6281131158000"
          target="_blank"
          rel="noopener noreferrer"
          class="shrink-0 px-6 py-3 rounded-xl bg-[#E31E24] hover:bg-red-700 text-white font-bold text-xs sm:text-sm transition-colors shadow-xs"
        >
          {{ locale === 'en' ? 'Consult Project Needs' : 'Konsultasi Kebutuhan Proyek' }}
        </a>
      </div>
    </div>

    <!-- Fullscreen Modal for Infographic -->
    <div
      v-if="isModalOpen && infographicImage"
      class="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
      @click.self="isModalOpen = false"
    >
      <div class="bg-white rounded-2xl p-4 sm:p-5 max-w-xl sm:max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col shadow-2xl relative">
        <div class="flex items-center justify-between pb-2.5 border-b border-slate-200 mb-3">
          <h4 class="font-bold text-slate-900 text-xs sm:text-sm truncate pr-2">{{ locale === 'en' ? 'Infographic ' + productTitle : 'Infografis ' + productTitle }}</h4>
          <button
            @click="isModalOpen = false"
            class="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>
        <div class="flex items-center justify-center bg-slate-50/70 rounded-xl p-3 sm:p-4 overflow-auto flex-1 select-none" @contextmenu.prevent>
          <img
            :src="infographicImage"
            :alt="productTitle"
            class="max-h-[44vh] sm:max-h-[50vh] w-auto object-contain select-none"
            draggable="false"
            @contextmenu.prevent
          />
        </div>
      </div>
    </div>
  </section>
</template>
