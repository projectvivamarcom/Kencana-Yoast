<script setup lang="ts">
import { computed } from 'vue'
import type { ParaParaAccessoryItem } from '~/composables/useParaParaProduct'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

defineProps<{
  accessories: ParaParaAccessoryItem[]
}>()
</script>

<template>
  <section id="Aksesoris&Penunjang" class="w-full py-12 sm:py-16 scroll-mt-28 border-t border-slate-200/80">
    <div class="space-y-8 sm:space-y-10">

      <!-- Section Header matching Ceiling & Louvre -->
      <div data-reveal="fade-up" class="text-center max-w-xl mx-auto">
        <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {{ isEn ? 'Accessories & Support' : 'Aksesori & Penunjang' }}
        </h2>
      </div>

      <!-- Cards Grid (2 Columns on Mobile) -->
      <div
        data-reveal-group="fade-up"
        data-reveal-stagger="70"
        class="grid gap-3 sm:gap-6 lg:gap-8 max-w-5xl mx-auto items-stretch"
        :class="accessories.length === 2
          ? 'grid-cols-2 max-w-4xl mx-auto'
          : accessories.length === 1
            ? 'grid-cols-1 max-w-md mx-auto'
            : 'grid-cols-2 md:grid-cols-3'"
      >
        <div
          v-for="item in accessories"
          :key="item.name"
          class="bg-white rounded-xl sm:rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 group flex flex-col justify-between"
        >
          <!-- Product Photo -->
          <div class="w-full h-24 sm:h-44 bg-white flex items-center justify-center border-b border-slate-100 p-2 sm:p-4">
            <img
              :src="item.image"
              :alt="item.name"
              class="max-h-[80%] max-w-[80%] object-contain group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          </div>

          <!-- Content -->
          <div class="p-3 sm:p-6 flex-1 flex flex-col justify-between">
            <div class="mb-2 sm:mb-4">
              <div class="mb-1 sm:mb-2">
                <span class="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-red-600 bg-red-50 px-1.5 sm:px-2.5 py-0.5 rounded border border-red-100/80 inline-block">
                  {{ item.subtitle }}
                </span>
              </div>
              <h3 class="text-xs sm:text-lg font-bold text-slate-900 tracking-tight mb-1 sm:mb-1.5 leading-snug">
                {{ item.name }}
              </h3>

              <p class="text-[11px] sm:text-sm text-slate-500 leading-relaxed font-normal">
                {{ item.description }}
              </p>
            </div>

            <!-- Specs Table -->
            <div class="pt-2 sm:pt-4 border-t border-slate-100 space-y-1 sm:space-y-2">
              <div
                v-for="spec in item.specs"
                :key="spec.label"
                class="flex flex-col sm:flex-row text-[10px] sm:text-sm gap-0.5 sm:gap-3 leading-tight"
              >
                <span class="sm:w-28 shrink-0 font-semibold text-slate-500 text-[10px] sm:text-xs">
                  {{ spec.label }}
                </span>
                <span class="text-slate-700 font-medium text-[10px] sm:text-sm">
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
