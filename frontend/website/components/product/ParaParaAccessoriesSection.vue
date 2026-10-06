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
    <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">

      <!-- Section Header matching Ceiling & Louvre -->
      <div class="text-center max-w-xl mx-auto space-y-2">
        <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
          {{ isEn ? 'Compatible Components' : 'Komponen Kompatibel' }}
        </span>
        <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          {{ isEn ? 'Accessories & Support' : 'Aksesori & Penunjang' }}
        </h2>
        <p class="text-xs sm:text-sm text-slate-500 leading-relaxed">
          {{ isEn
            ? 'Supporting components for precise, sturdy, and durable KENCANA Para-Para installation.'
            : 'Kelengkapan pendukung untuk pemasangan Para-Para KENCANA yang presisi, kokoh, dan tahan lama.' }}
        </p>
      </div>

      <!-- Cards Grid: items-start so height follows content, company profile styling -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 max-w-5xl mx-auto items-stretch">
        <div
          v-for="item in accessories"
          :key="item.name"
          class="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 group flex flex-col justify-between"
        >
          <!-- Product Photo -->
          <div class="w-full h-40 sm:h-44 bg-white flex items-center justify-center border-b border-slate-100 p-4">
            <img
              :src="item.image"
              :alt="item.name"
              class="max-h-[80%] max-w-[80%] object-contain group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          </div>

          <!-- Content -->
          <div class="p-5 sm:p-6 flex-1 flex flex-col justify-between">
            <div>
              <div class="mb-2">
                <span class="text-[10px] font-bold uppercase tracking-wider text-red-600 bg-red-50 px-2.5 py-0.5 rounded border border-red-100/80 inline-block">
                  {{ item.subtitle }}
                </span>
              </div>
              <h3 class="text-base sm:text-lg font-bold text-slate-900 tracking-tight mb-1.5">
                {{ item.name }}
              </h3>

              <p class="text-xs sm:text-sm text-slate-500 leading-relaxed mb-4 font-normal">
                {{ item.description }}
              </p>
            </div>

            <!-- Specs Table -->
            <div class="pt-4 border-t border-slate-100 space-y-2">
              <div
                v-for="spec in item.specs"
                :key="spec.label"
                class="flex text-xs sm:text-sm gap-3"
              >
                <span class="w-24 sm:w-28 shrink-0 font-semibold text-slate-500">
                  {{ spec.label }}
                </span>
                <span class="text-slate-700 font-medium">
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
