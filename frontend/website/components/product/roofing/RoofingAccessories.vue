<script setup lang="ts">
import { useI18n } from '~/composables/useI18n'
import { translateProductText, formatSpecValue } from '~/utils/productTranslations'

const { t, locale } = useI18n()

export interface RoofingAccessoryItem {
  name: string
  subtitle?: string
  image: string
  description?: string
  badge?: string
  titleColor?: string
  specs: { label: string; value: string }[]
}

defineProps<{
  title?: string
  subtitle?: string
  accessories: RoofingAccessoryItem[]
}>()
</script>

<template>
  <section id="Aksesoris&Penunjang" class="w-full py-12 sm:py-16 scroll-mt-28 border-t border-slate-200/80">
    <div class="space-y-8 sm:space-y-10">
      <!-- Section Header -->
      <div data-reveal="fade-up" class="text-center max-w-xl mx-auto">
        <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {{ title || t('roofing_shared.accessories_title') }}
        </h2>
      </div>

      <!-- Cards Grid (2 Columns on Mobile) -->
      <div
        data-reveal-group="fade-up"
        data-reveal-stagger="70"
        class="grid gap-3 sm:gap-6 lg:gap-8 mx-auto items-stretch"
        :class="accessories.length === 4
          ? 'grid-cols-2 lg:grid-cols-4 max-w-7xl'
          : accessories.length === 2
            ? 'grid-cols-2 max-w-4xl'
            : accessories.length === 1
              ? 'grid-cols-1 max-w-sm sm:max-w-md'
              : 'grid-cols-2 lg:grid-cols-3 max-w-6xl'"
      >
        <div
          v-for="item in accessories"
          :key="item.name"
          class="bg-white rounded-xl sm:rounded-2xl border border-slate-200 overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-red-200 flex flex-col justify-between group"
        >
          <!-- Product Photo (Clean, transparent, proportional) -->
          <div class="w-full h-36 sm:h-48 md:h-52 bg-slate-50/70 flex items-center justify-center border-b border-slate-100 p-3 sm:p-5 relative overflow-hidden">
            <img
              :src="item.image"
              :alt="translateProductText(item.name, locale)"
              class="w-full h-full max-h-full max-w-full object-contain filter drop-shadow-xs transition-transform duration-300 group-hover:scale-105 origin-center select-none"
              loading="lazy"
            />
          </div>

          <!-- Content: Clean Product Name, Description, and Specs -->
          <div class="p-3 sm:p-6 flex-1 flex flex-col justify-between">
            <div class="mb-2 sm:mb-4">
              <h3
                class="text-xs sm:text-lg font-bold tracking-tight mb-1 sm:mb-2.5 transition-colors leading-snug"
                :class="item.titleColor || 'text-slate-900 group-hover:text-red-600'"
              >
                {{ translateProductText(item.name, locale) }}
              </h3>

              <p v-if="item.description" class="text-[11px] sm:text-sm text-slate-600 leading-relaxed font-normal">
                {{ translateProductText(item.description, locale) }}
              </p>
            </div>

            <!-- Specs Table in Pure HTML Code -->
            <div class="pt-2 sm:pt-4 border-t border-slate-100 space-y-1 sm:space-y-2 bg-slate-50/50 -mx-3 -mb-3 sm:-mx-6 sm:-mb-6 p-2.5 sm:p-4 rounded-b-xl sm:rounded-b-2xl">
              <div
                v-for="spec in item.specs"
                :key="spec.label"
                class="flex flex-col sm:flex-row text-[10px] sm:text-xs gap-0.5 sm:gap-3 leading-tight"
              >
                <span class="sm:w-24 shrink-0 font-bold text-slate-500 text-[10px] sm:text-xs">
                  {{ translateProductText(spec.label, locale) }}:
                </span>
                <span class="font-semibold text-slate-800 whitespace-pre-line leading-relaxed text-[10px] sm:text-xs">
                  {{ formatSpecValue(translateProductText(spec.value, locale), spec.label) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
