<script setup lang="ts">
import type { AccessoryItem } from '~/composables/useCeilingProduct'
import { useI18n } from '~/composables/useI18n'

const { t } = useI18n()

defineProps<{
  accessories: AccessoryItem[]
}>()
</script>

<template>
  <div id="Tipe" class="scroll-mt-28"></div>
  <section id="Aksesoris&Penunjang" class="w-full py-12 sm:py-16 scroll-mt-28 border-t border-slate-200/80">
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
          {{ t('product_page.accessories_desc') }}
        </p>
      </div>

      <!-- Cards: items-start so height follows content, no forced stretch -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-4xl mx-auto items-start">
        <div
          v-for="item in accessories"
          :key="item.name"
          class="bg-white rounded-xl border border-slate-200 overflow-hidden transition-shadow duration-300 hover:shadow-md"
        >
          <!-- Product Photo -->
          <div class="w-full h-32 sm:h-36 bg-white flex items-center justify-center border-b border-slate-100 p-2">
            <img
              :src="item.image"
              :alt="item.name"
              class="max-h-[75%] max-w-[75%] object-contain hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          </div>

          <!-- Content -->
          <div class="p-5 sm:p-6">
            <h3 class="text-base sm:text-lg font-bold text-slate-900 tracking-tight mb-1.5"> </h3>
            <h3 class="text-base sm:text-lg font-bold text-slate-900 tracking-tight mb-4">
              {{ item.name }}
            </h3>

            <p class="text-xs sm:text-sm text-slate-500 leading-relaxed mb-4">
              {{ item.description }}
            </p>

            <!-- Specs -->
            <div class="pt-4 border-t border-slate-100 space-y-2">
              <div
                v-for="spec in item.specs"
                :key="spec.label"
                class="flex text-xs sm:text-sm gap-3"
              >
                <span class="w-20 sm:w-24 shrink-0 font-semibold text-slate-500">
                  {{ spec.label }}
                </span>
                <span class="text-slate-700">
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