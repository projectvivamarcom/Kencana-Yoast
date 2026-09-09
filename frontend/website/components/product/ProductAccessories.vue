<script setup lang="ts">
import type { AccessoryItem } from '~/composables/useCeilingProduct'
import { Package } from 'lucide-vue-next'

defineProps<{
  accessories: AccessoryItem[]
}>()
</script>

<template>
  <div id="Tipe" class="scroll-mt-28"></div>
  <section id="Aksesoris&Penunjang" class="w-full py-10 sm:py-16 scroll-mt-28 border-t border-slate-200/80">
    <div class="space-y-8 sm:space-y-10">
      <!-- Section Header -->
      <div class="border-b-2 border-red-600 pb-3 flex items-center justify-between">
        <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          Aksesoris &amp; Penunjang
        </h2>
        <span class="text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 px-3 py-1 rounded-full border border-red-100 flex items-center gap-1.5">
          <Package :size="14" />
          Komponen Kompatibel
        </span>
      </div>

      <!-- 2 Cards Layout matching the original site's vertical cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10 max-w-5xl mx-auto">
        <div
          v-for="item in accessories"
          :key="item.name"
          class="bg-[#F8F9FA] rounded-3xl sm:rounded-[36px] p-6 sm:p-10 border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between"
        >
          <div>
            <!-- Top Product Photo (Clean, without text) -->
            <div class="w-full h-44 sm:h-52 flex items-center justify-center mb-6">
              <img
                :src="item.image"
                :alt="item.name"
                class="max-h-full max-w-full object-contain hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>

            <!-- Product Title (Red bold) -->
            <h3 class="text-xl sm:text-2xl font-bold text-[#D0021B] tracking-tight mb-3">
              {{ item.name }}
            </h3>

            <!-- Product Description Paragraph -->
            <p class="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6 font-normal">
              {{ item.description }}
            </p>
          </div>

          <!-- Specifications Key-Value Table -->
          <div class="border-t border-slate-200/90 pt-5 space-y-3 text-xs sm:text-sm">
            <div
              v-for="spec in item.specs"
              :key="spec.label"
              class="grid grid-cols-3 gap-2"
            >
              <span class="font-bold text-slate-700 col-span-1">
                {{ spec.label }}
              </span>
              <span class="text-slate-800 col-span-2 font-medium">
                {{ spec.value }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
