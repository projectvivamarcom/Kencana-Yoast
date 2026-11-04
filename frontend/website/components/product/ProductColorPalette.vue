<script setup lang="ts">
import { ref } from 'vue'
import type { ColorSwatchItem } from '~/types/product'
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'

const { locale } = useI18n()

const props = defineProps<{
  swatches: ColorSwatchItem[]
}>()

const activeSwatch = ref<ColorSwatchItem>(props.swatches[0] || null)

const setActive = (swatch: ColorSwatchItem) => {
  activeSwatch.value = swatch
}
</script>

<template>
  <section class="w-full py-8 sm:py-12 border-t border-slate-200/80">
    <div class="space-y-6">
      <!-- Section Title -->
      <div data-reveal="fade-up" class="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
        <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          {{ locale === 'en' ? 'Color' : 'Warna' }}
        </h2>
        <p class="text-xs sm:text-sm font-semibold text-red-600 italic">
          {{ swatches.length > 1 ? (locale === 'en' ? '*Colors available upon request' : '*Warna sesuai pemesanan') : (locale === 'en' ? '*Standard neutral color' : '*Warna standar netral') }}
        </p>
      </div>

      <!-- Color Swatches Grid (8 Variants) -->
      <div data-reveal-group="fade-up" data-reveal-stagger="50" class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
        <button
          v-for="swatch in swatches"
          :key="swatch.id"
          type="button"
          @click="setActive(swatch)"
          @mouseenter="setActive(swatch)"
          class="group relative flex flex-col items-center rounded-2xl p-2 bg-white border transition-all duration-300 cursor-pointer focus:outline-none text-center"
          :class="activeSwatch?.id === swatch.id
            ? 'border-2 border-red-600 shadow-md ring-2 ring-red-500/20 scale-105'
            : 'border-slate-200 hover:border-red-400 hover:shadow-xs hover:scale-102'"
          :aria-label="`${locale === 'en' ? 'Select color' : 'Pilih warna'} ${swatch.name}`"
        >
          <!-- Color Pattern Thumbnail Container -->
          <div
            class="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-cover bg-center flex items-center justify-center shadow-inner border border-slate-100"
            :style="{ backgroundImage: `url('${swatch.bgPattern}')` }"
          >
            <!-- Foreground Mask Overlay for 3D Slat Reflection -->
            <img
              :src="swatch.maskImage"
              :alt="swatch.name"
              class="w-full h-full object-contain p-1 group-hover:scale-110 transition-transform duration-300"
              loading="lazy"
            />

            <!-- Active Check Badge -->
            <div
              v-if="activeSwatch?.id === swatch.id"
              class="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-600 ring-2 ring-white shadow-xs animate-pulse"
            />
          </div>

          <!-- Color Label -->
          <span class="mt-2 text-[11px] sm:text-xs font-bold text-slate-800 line-clamp-1 group-hover:text-red-600 transition-colors">
            {{ translateProductText(swatch.name, locale) }}
          </span>
        </button>
      </div>

      <!-- Active Color Details Card -->
      <div v-if="activeSwatch" class="mt-4 bg-gradient-to-r from-red-50 via-white to-slate-50 border border-red-100 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <div
            class="w-14 h-14 rounded-xl border border-slate-200/80 bg-cover bg-center shrink-0 shadow-xs overflow-hidden flex items-center justify-center"
            :style="{ backgroundImage: `url('${activeSwatch.bgPattern}')` }"
          >
            <img :src="activeSwatch.maskImage" :alt="activeSwatch.name" class="w-full h-full object-contain p-1" />
          </div>
          <div>
            <div class="text-xs font-bold tracking-wider text-red-600">
              {{ locale === 'en' ? 'Selected Variant' : 'Varian Terpilih' }}
            </div>
            <h3 class="text-base sm:text-lg font-extrabold text-slate-900">
              {{ translateProductText(activeSwatch.name, locale) }}
            </h3>
            <p class="text-xs text-slate-600">
              {{ translateProductText(activeSwatch.description || 'Pilihan finishing dekoratif bernilai estetika tinggi', locale) }}
            </p>
          </div>
        </div>

        <div class="hidden sm:block text-right">
          <span class="inline-flex items-center text-xs font-extrabold text-slate-700 bg-white px-3 py-1.5 rounded-xl border border-slate-200/80 shadow-xs">
            {{ locale === 'en' ? 'KENCANA Precision Indicator' : 'Indikator Presisi KENCANA' }}
          </span>
        </div>
      </div>
    </div>
  </section>
</template>

