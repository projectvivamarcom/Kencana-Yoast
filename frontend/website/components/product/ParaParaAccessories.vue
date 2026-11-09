<script setup lang="ts">
import type { ParaParaAccessoryItem } from '~/composables/useParaParaProduct'
import { formatSpecValue } from '~/utils/productTranslations'

defineProps<{
  accessories: ParaParaAccessoryItem[]
}>()
</script>

<template>
  <section id="Aksesoris&Penunjang" class="w-full py-12 sm:py-16 scroll-mt-28 border-t border-slate-200/80">
    <div class="space-y-8 sm:space-y-10">
      <!-- Section Header -->
      <div data-reveal="fade-up" class="text-center max-w-xl mx-auto">
        <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Aksesori &amp; Penunjang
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
          :key="item.name"
          class="bg-white rounded-xl sm:rounded-2xl border border-slate-200 overflow-hidden transition-all duration-300 hover:shadow-md flex flex-col h-full group"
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

          <!-- Content -->
          <div class="p-3 sm:p-5 flex-1 flex flex-col justify-between">
            <div class="mb-2 sm:mb-4">
              <h3 class="text-xs sm:text-base font-bold text-slate-900 tracking-tight mb-1 sm:mb-1.5 leading-snug">
                {{ item.name }}
              </h3>
              <p class="text-[11px] sm:text-xs text-slate-500 leading-relaxed font-normal">
                {{ item.description }}
              </p>
            </div>

            <!-- Specs -->
            <div class="pt-2 sm:pt-3 border-t border-slate-100 space-y-1 sm:space-y-1.5">
              <div
                v-for="spec in item.specs"
                :key="spec.label"
                class="flex flex-col sm:flex-row text-[10px] sm:text-xs gap-0.5 sm:gap-2 leading-tight"
              >
                <span class="sm:w-20 shrink-0 font-semibold text-slate-400 text-[10px] sm:text-xs">
                  {{ spec.label }}
                </span>
                <span class="text-slate-700 font-medium text-[10px] sm:text-xs">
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

