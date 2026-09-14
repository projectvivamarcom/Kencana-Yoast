<script setup lang="ts">
import type { GreenhouseAccessoryItem } from '~/composables/useGreenhouseProduct'

defineProps<{
  accessories: GreenhouseAccessoryItem[]
}>()
</script>

<template>
  <section id="aksesoris" class="w-full py-12 sm:py-16 scroll-mt-28 border-t border-slate-200/80">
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
          Kelengkapan pendukung untuk perakitan dan pemasangan Spring Clip kerangka greenhouse KENCANA® yang kokoh dan presisi.
        </p>
      </div>

      <!-- 3-Column Grid for Accessories -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
        <div
          v-for="item in accessories"
          :key="item.id"
          class="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col justify-between group"
        >
          <div>
            <!-- Product Photo -->
            <div class="w-full h-40 sm:h-44 bg-slate-50/60 flex items-center justify-center border-b border-slate-100 p-4">
              <img
                :src="item.image"
                :alt="item.name"
                class="max-h-[85%] max-w-[85%] object-contain group-hover:scale-105 transition-transform duration-300 drop-shadow-xs"
                loading="lazy"
              />
            </div>

            <!-- Content -->
            <div class="p-5 sm:p-6 space-y-2">
              <div class="inline-block">
                <span class="text-[11px] font-bold uppercase tracking-wider text-red-700 bg-red-50 px-2.5 py-0.5 rounded-md border border-red-100/80">
                  {{ item.badge }}
                </span>
              </div>
              <h3 class="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-snug">
                {{ item.name }}
              </h3>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                {{ item.description }}
              </p>
            </div>
          </div>

          <!-- Specs Footer -->
          <div class="p-5 sm:p-6 pt-0">
            <div class="pt-3 border-t border-slate-100">
              <span class="text-xs font-semibold text-slate-700 block mb-0.5">Spesifikasi:</span>
              <p class="text-xs text-slate-500 font-mono bg-slate-50 p-2 rounded-lg border border-slate-200/60">
                {{ item.specs }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
