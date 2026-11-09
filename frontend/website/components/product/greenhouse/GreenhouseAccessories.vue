<script setup lang="ts">
import type { GreenhouseAccessoryItem } from '~/composables/useGreenhouseProduct'
import { useI18n } from '~/composables/useI18n'
import { formatSpecValue } from '~/utils/productTranslations'

const { t } = useI18n()

defineProps<{
  accessories: GreenhouseAccessoryItem[]
}>()
</script>

<template>
  <section
    id="aksesoris"
    class="w-full py-12 sm:py-16 scroll-mt-40 border-t border-slate-200/80 font-sans"
  >
    <div class="space-y-8 sm:space-y-10">
      <!-- Section Header -->
      <div data-reveal="fade-up" class="text-center max-w-xl mx-auto">
        <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {{ t('product_page.accessories_support') }}
        </h2>
      </div>

      <!-- Accessories Grid (2 Columns on Mobile) -->
      <div
        data-reveal-group="fade-up"
        data-reveal-stagger="70"
        class="grid gap-3 sm:gap-6 lg:gap-8 items-start"
        :class="accessories.length === 2
          ? 'grid-cols-2 max-w-4xl mx-auto'
          : accessories.length === 1
            ? 'grid-cols-1 max-w-md mx-auto'
            : 'grid-cols-2 md:grid-cols-3'"
      >
        <div
          v-for="item in accessories"
          :key="item.id"
          class="bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col group"
        >
          <!-- Product Photo -->
          <div class="w-full h-36 sm:h-48 md:h-52 bg-slate-50/70 flex items-center justify-center border-b border-slate-100 p-3 sm:p-5 relative overflow-hidden">
            <img
              :src="item.image"
              :alt="item.name"
              class="w-full h-full max-h-full max-w-full object-contain filter drop-shadow-xs transition-transform duration-300 group-hover:scale-105 origin-center select-none"
              loading="lazy"
            />
          </div>

          <!-- Content: nama + spesifikasi menempel (tanpa celah kosong di tengah) -->
          <div class="p-3 sm:p-6 flex flex-col gap-2 sm:gap-3">
            <h3 class="text-xs sm:text-lg font-bold text-slate-900 tracking-tight leading-snug">
              {{ item.name }}
            </h3>

            <div class="pt-2 sm:pt-3 border-t border-slate-100">
              <span class="text-[10px] sm:text-xs font-semibold text-slate-700 block mb-1 sm:mb-1.5">{{ t('product_page.specs') }}:</span>
              <p class="text-[11px] sm:text-[13px] font-medium text-slate-600 leading-relaxed bg-slate-50 px-2 py-1.5 sm:px-3 sm:py-2 rounded-lg border border-slate-200/60">
                {{ formatSpecValue(item.specs) }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>