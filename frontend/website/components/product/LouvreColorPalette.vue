<script setup lang="ts">
import { ref } from 'vue'
import type { LouvreColorSwatch } from '~/composables/useLouvreProduct'

const props = defineProps<{
  swatches: LouvreColorSwatch[]
}>()

const activeSwatch = ref<LouvreColorSwatch>(props.swatches[0])
const hoveredSwatch = ref<LouvreColorSwatch | null>(null)

const handleMouseEnter = (swatch: LouvreColorSwatch) => {
  hoveredSwatch.value = swatch
}

const handleMouseLeave = () => {
  hoveredSwatch.value = null
}

const selectSwatch = (swatch: LouvreColorSwatch) => {
  activeSwatch.value = swatch
}
</script>

<template>
  <section id="Warna" class="w-full py-6 sm:py-8">
    <div class="max-w-[1246px] mx-auto px-4 sm:px-6">
      
      <div class="flex flex-col md:flex-row items-center justify-between gap-6 py-4">
        
        <!-- Left: Heading & Disclaimer -->
        <div class="text-center md:text-left space-y-1">
          <div class="flex items-center justify-center md:justify-start gap-3">
            <h3 class="text-xl sm:text-2xl font-bold text-[#4E4E4E] font-['Plus_Jakarta_Sans',sans-serif]">
            <h3 class="text-xl sm:text-2xl font-bold text-[#4E4E4E]">
              Warna
            </h3>
            <span class="text-xs sm:text-sm text-slate-500 font-normal italic">
              *Warna sesuai pemesanan
            </span>
          </div>
          <p class="text-xs text-slate-400">
            Arahkan kursor atau klik swatch untuk melihat visualisasi warna bilah Louvre
          </p>
        </div>

        <!-- Right: 5 Swatch Circles Pill Container -->
        <div class="relative bg-[#F4F4F4] rounded-full px-5 py-2.5 flex items-center gap-3 shadow-inner">
          <div
            v-for="swatch in swatches"
            :key="swatch.id"
            class="relative group"
            @mouseenter="handleMouseEnter(swatch)"
            @mouseleave="handleMouseLeave"
            @click="selectSwatch(swatch)"
          >
            <!-- Circular Swatch Button -->
            <button
              type="button"
              class="w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden border-2 transition-all duration-200 transform group-hover:scale-110 focus:outline-none cursor-pointer"
              :class="activeSwatch.id === swatch.id ? 'border-red-600 scale-105 shadow-md ring-2 ring-red-400/30' : 'border-white hover:border-slate-300 shadow-xs'"
              :aria-label="`Pilih warna ${swatch.name}`"
            >
              <img
                :src="swatch.bgPattern"
                :alt="swatch.name"
                class="w-full h-full object-cover"
                loading="lazy"
              />
            </button>

            <!-- Floating Hover / Active Preview Tooltip Popup -->
            <div
              v-show="hoveredSwatch?.id === swatch.id || (activeSwatch.id === swatch.id && !hoveredSwatch)"
              class="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-48 sm:w-56 p-2 bg-white rounded-2xl shadow-xl border border-slate-200 z-30 transition-all duration-200 pointer-events-none"
            >
              <div class="w-full h-28 sm:h-32 rounded-xl overflow-hidden bg-slate-50 flex items-center justify-center mb-2">
                <img
                  :src="swatch.maskImage"
                  :alt="swatch.name"
                  class="w-full h-full object-contain p-1"
                  loading="lazy"
                />
              </div>
              <div class="text-center px-1 pb-1">
                <span class="block text-xs font-bold text-slate-800">{{ swatch.name }}</span>
                <span class="block text-[10px] text-slate-500 truncate">{{ swatch.description }}</span>
              </div>
              <!-- Tooltip Arrow -->
              <div class="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white rotate-45 border-b border-r border-slate-200"></div>
            </div>
          </div>
        </div>

      </div>

    </div>
  </section>
</template>
