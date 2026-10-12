<script setup lang="ts">
import { useI18n } from '~/composables/useI18n'

const { t } = useI18n()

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
      <div class="text-center max-w-xl mx-auto space-y-2">
        <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
          {{ t('roofing_shared.compatible_components') }}
        </span>
        <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {{ title || t('roofing_shared.accessories_title') }}
        </h2>
        <p class="text-xs sm:text-sm text-slate-500 leading-relaxed">
          {{ subtitle || t('roofing_shared.accessories_subtitle') }}
        </p>
      </div>

      <!-- Cards Grid: Pure HTML Code with Clean Cropped Product Photos -->
      <div
        class="grid gap-6 lg:gap-8 mx-auto items-stretch"
        :class="accessories.length === 4
          ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 max-w-7xl'
          : accessories.length === 2
            ? 'grid-cols-1 sm:grid-cols-2 max-w-4xl'
            : accessories.length === 1
              ? 'grid-cols-1 max-w-sm sm:max-w-md'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl'"
      >
        <div
          v-for="item in accessories"
          :key="item.name"
          class="bg-white rounded-2xl border border-slate-200 overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-red-200 flex flex-col justify-between group"
        >
          <!-- Product Photo (Clean, transparent, proportional) -->
          <div class="w-full h-44 sm:h-48 bg-slate-50/70 flex items-center justify-center border-b border-slate-100 p-4 relative overflow-hidden">
            <img
              :src="item.image"
              :alt="item.name"
              class="max-h-[90%] max-w-[90%] object-contain group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          </div>

          <!-- Content: Clean Product Name, Description, and Specs -->
          <div class="p-5 sm:p-6 flex-1 flex flex-col justify-between">
            <div class="mb-4">
              <h3
                class="text-base sm:text-lg font-bold tracking-tight mb-2.5 transition-colors"
                :class="item.titleColor || 'text-slate-900 group-hover:text-red-600'"
              >
                {{ item.name }}
              </h3>

              <p v-if="item.description" class="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {{ item.description }}
              </p>
            </div>

            <!-- Specs Table in Pure HTML Code -->
            <div class="pt-4 border-t border-slate-100 space-y-2 bg-slate-50/50 -mx-5 -mb-5 sm:-mx-6 sm:-mb-6 p-4 rounded-b-2xl">
              <div
                v-for="spec in item.specs"
                :key="spec.label"
                class="flex text-xs gap-3"
              >
                <span class="w-20 sm:w-24 shrink-0 font-bold text-slate-500">
                  {{ spec.label }}:
                </span>
                <span class="font-semibold text-slate-800 whitespace-pre-line leading-relaxed">
                  {{ spec.value }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
