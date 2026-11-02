<script setup lang="ts">
import { computed } from 'vue'
import type { ParaParaAccessoryItem } from '~/composables/useParaParaProduct'
import { useI18n } from '~/composables/useI18n'
import { formatSpecValue } from '~/utils/productTranslations'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

defineProps<{
  accessories: ParaParaAccessoryItem[]
}>()
</script>

<template>
  <section id="Aksesoris&Penunjang" class="w-full py-10 sm:py-14 scroll-mt-28 border-t border-slate-200/80">
    <div class="space-y-8 sm:space-y-10">

      <!-- Section Header matching Brochure Image 2 -->
      <div data-reveal="fade-up" class="text-center max-w-xl mx-auto">
        <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {{ isEn ? 'Supporting Products' : 'Produk Pendukung' }}
        </h2>
        <p class="text-xs sm:text-sm text-slate-500 mt-1">
          {{ isEn
            ? 'Official supporting accessories and mounting hardware for KENCANA Para-Para installation'
            : 'Aksesori pendukung resmi dan komponen pemasangan presisi untuk sistem Para-Para KENCANA'
          }}
        </p>
      </div>

      <!-- Cards Grid: 2 Columns on Mobile, 4 Columns on Desktop matching Image 2 -->
      <div
        data-reveal-group="fade-up"
        data-reveal-stagger="70"
        class="grid gap-4 sm:gap-6 max-w-6xl mx-auto items-stretch"
        :class="accessories.length === 4
          ? 'grid-cols-2 lg:grid-cols-4'
          : accessories.length === 2
            ? 'grid-cols-2 max-w-4xl'
            : 'grid-cols-2 md:grid-cols-3'"
      >
        <div
          v-for="item in accessories"
          :key="item.name"
          class="bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs hover:shadow-md transition-all duration-300 group flex flex-col justify-between"
        >
          <!-- Product Photo with subtle border -->
          <div class="w-full h-32 sm:h-44 bg-white flex items-center justify-center border-b border-slate-100 p-3 sm:p-5 relative overflow-hidden">
            <img
              :src="item.image"
              :alt="item.name"
              class="w-auto h-auto max-h-[85%] max-w-[85%] object-contain filter drop-shadow-sm group-hover:scale-105 transition-transform duration-300 rounded-lg"
              loading="lazy"
            />
          </div>

          <!-- Content -->
          <div class="p-3.5 sm:p-5 flex-1 flex flex-col justify-between">
            <div class="mb-2 sm:mb-3">
              <h3 class="text-xs sm:text-base font-bold text-slate-900 tracking-tight mb-1 leading-snug group-hover:text-red-600 transition-colors">
                {{ item.name }}
              </h3>

              <p class="text-[11px] sm:text-xs text-slate-500 leading-relaxed font-normal line-clamp-3">
                {{ item.description }}
              </p>
            </div>

            <!-- Specs Table -->
            <div class="pt-2.5 sm:pt-3 border-t border-slate-100 space-y-1 sm:space-y-1.5">
              <div
                v-for="spec in item.specs"
                :key="spec.label"
                class="flex flex-col sm:flex-row text-[10px] sm:text-xs gap-0.5 sm:gap-2 leading-tight"
              >
                <span class="sm:w-24 shrink-0 font-semibold text-slate-500 text-[10px] sm:text-[11px]">
                  {{ spec.label }}
                </span>
                <span class="text-slate-800 font-medium text-[10px] sm:text-xs">
                  {{ formatSpecValue(spec.value, spec.label) }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  </section>
</template>
