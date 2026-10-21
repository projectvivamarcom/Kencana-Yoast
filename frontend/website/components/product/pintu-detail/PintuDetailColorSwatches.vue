<script setup lang="ts">
import { ref } from 'vue'
import type { PintuColorSwatchItem } from '~/types/pintu'

const props = defineProps<{
  swatches: PintuColorSwatchItem[]
  note?: string
}>()

const activeSwatch = ref<PintuColorSwatchItem | null>(props.swatches[0] || null)
const hoveredSwatch = ref<PintuColorSwatchItem | null>(null)

const selectSwatch = (item: PintuColorSwatchItem) => {
  activeSwatch.value = item
}
</script>

<template>
  <div class="mt-8 pt-6 border-t border-slate-200">
    <div data-reveal="fade-up" class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
      <div>
        <h3 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Warna
        </h3>
        <p class="text-xs sm:text-sm text-slate-500 mt-0.5">
          {{ note || '*Warna sesuai pemesanan' }}
        </p>
      </div>

      <!-- Currently Selected Swatch Indicator -->
      <div v-if="activeSwatch" class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
        <span class="w-2 h-2 rounded-full bg-[#E31E24]" />
        <span>Pilihan: {{ (hoveredSwatch || activeSwatch).name }}</span>
      </div>
    </div>

    <!-- Swatch Button Badges & Preview Popover -->
    <div data-reveal-group="fade-up" data-reveal-stagger="60" class="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 mt-4">
      <div
        v-for="swatch in swatches"
        :key="swatch.id"
        @click="selectSwatch(swatch)"
        @mouseenter="hoveredSwatch = swatch"
        @mouseleave="hoveredSwatch = null"
        class="group relative flex flex-col items-center p-3 rounded-2xl border transition-all duration-300 cursor-pointer text-center"
        :class="[
          activeSwatch?.id === swatch.id
            ? 'border-[#E31E24] bg-red-50/40 shadow-md ring-2 ring-[#E31E24]/30'
            : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
        ]"
      >
        <!-- Swatch Button Graphic (Matching live site Group-48096289...) -->
        <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden p-1 flex items-center justify-center bg-slate-50 mb-2 transition-transform duration-300 group-hover:scale-105">
          <img
            :src="swatch.icon"
            :alt="swatch.name"
            class="w-full h-full object-contain rounded-lg"
            loading="lazy"
          />
        </div>

        <span class="text-xs font-bold text-slate-800 tracking-tight group-hover:text-[#E31E24] transition-colors">
          {{ swatch.name }}
        </span>

        <!-- Texture Preview Card (Matching Mask-group-*) -->
        <div
          v-if="activeSwatch?.id === swatch.id"
          class="mt-2 w-full rounded-lg overflow-hidden border border-slate-200 shadow-inner bg-slate-100 p-1"
        >
          <img
            :src="swatch.previewImage"
            :alt="`Tekstur ${swatch.name}`"
            class="w-full h-14 sm:h-16 object-cover rounded"
            loading="lazy"
          />
          <span class="block text-[10px] text-slate-500 font-medium text-center mt-1">Tekstur Kayu</span>
        </div>
      </div>
    </div>
  </div>
</template>
