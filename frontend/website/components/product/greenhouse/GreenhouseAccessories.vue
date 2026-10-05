<script setup lang="ts">
import type { GreenhouseAccessoryItem } from '~/composables/useGreenhouseProduct'
import { useI18n } from '~/composables/useI18n'

const { t } = useI18n()

defineProps<{
  accessories: GreenhouseAccessoryItem[]
}>()
</script>

<template>
  <section
    id="aksesoris"
    class="w-full py-12 sm:py-16 scroll-mt-40 border-t border-slate-200/80"
    style="font-family: 'Raleway', ui-sans-serif, system-ui, sans-serif;"
  >
    <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
      <!-- Section Header -->
      <div class="text-center max-w-xl mx-auto space-y-2">
        <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
          {{ t('product_page.compatible_components') }}
        </span>
        <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {{ t('product_page.accessories_support') }}
        </h2>
        <p class="text-xs sm:text-sm text-slate-500 leading-relaxed">
          {{ t('product_page.greenhouse_accessories_desc') }}
        </p>
      </div>

      <!-- 3-Column Grid for Accessories -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-start">
        <div
          v-for="item in accessories"
          :key="item.id"
          class="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col group"
        >
          <!-- Product Photo -->
          <div class="w-full h-40 sm:h-44 bg-slate-50/60 flex items-center justify-center border-b border-slate-100 p-4">
            <img
              :src="item.image"
              :alt="item.name"
              class="max-h-[85%] max-w-[85%] object-contain group-hover:scale-105 transition-transform duration-300 drop-shadow-xs"
              loading="lazy"
            />
          </div>

          <!-- Content: nama + spesifikasi menempel (tanpa celah kosong di tengah) -->
          <div class="p-5 sm:p-6 flex flex-col gap-3">
            <h3 class="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-snug">
              {{ item.name }}
            </h3>

            <div class="pt-3 border-t border-slate-100">
              <span class="text-xs font-semibold text-slate-700 block mb-1.5">{{ t('product_page.specs') }}:</span>
              <p class="text-xs sm:text-[13px] font-medium text-slate-600 leading-relaxed bg-slate-50 px-3 py-2 rounded-lg border border-slate-200/60">
                {{ item.specs }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>