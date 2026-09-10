<script setup lang="ts">
import type { ParaParaAccessoryItem } from '~/composables/useParaParaProduct'

defineProps<{
  accessories: ParaParaAccessoryItem[]
}>()
</script>

<template>
  <section id="Aksesoris&Penunjang" class="w-full py-12 sm:py-16 scroll-mt-28 border-t border-slate-200/80">
    <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
      <!-- Section Header -->
      <div class="text-center max-w-xl mx-auto space-y-2">
        <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
          Komponen Kompatibel
        </span>
        <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Aksesori &amp; Penunjang
        </h2>
        <p class="text-xs sm:text-sm text-slate-500 leading-relaxed">
          Kelengkapan pendukung untuk instalasi kisi-kisi Para-Para KENCANA yang kokoh, rapi, dan presisi.
        </p>
      </div>

      <!-- Accessories Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
        <div
          v-for="item in accessories"
          :key="item.name"
          class="bg-white rounded-xl border border-slate-200 overflow-hidden transition-shadow duration-300 hover:shadow-md flex flex-col h-full"
        >
          <!-- Product Photo -->
          <div class="w-full h-36 bg-[#F8F9FA] flex items-center justify-center border-b border-slate-200 p-4">
            <img
              :src="item.image"
              :alt="item.name"
              class="max-h-[85%] max-w-[85%] object-contain"
              loading="lazy"
            />
          </div>

          <!-- Content -->
          <div class="p-5 flex-1 flex flex-col justify-between">
            <div>
              <span class="text-[10.5px] font-semibold uppercase tracking-wider text-red-600 block mb-0.5">
                {{ item.subtitle }}
              </span>
              <h3 class="text-base font-bold text-slate-900 tracking-tight mb-1.5">
                {{ item.name }}
              </h3>
              <p class="text-xs text-slate-500 leading-relaxed mb-4">
                {{ item.description }}
              </p>
            </div>

            <!-- Specs -->
            <div class="pt-3 border-t border-slate-100 space-y-1.5">
              <div
                v-for="spec in item.specs"
                :key="spec.label"
                class="flex text-xs gap-2"
              >
                <span class="w-20 shrink-0 font-semibold text-slate-400">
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

