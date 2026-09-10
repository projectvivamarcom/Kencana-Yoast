<script setup lang="ts">
import { ref } from 'vue'
import { Maximize2, RotateCcw } from 'lucide-vue-next'
import type { ParaParaMetric, ParaParaMaterialSpec, ParaParaColorSwatch } from '~/composables/useParaParaProduct'

const props = defineProps<{
  metrics: ParaParaMetric[]
  materialSpecs: ParaParaMaterialSpec[]
  swatches: ParaParaColorSwatch[]
  activeColor: ParaParaColorSwatch
  technicalProfileImage: string
  technicalHangerImage: string
}>()

const emit = defineEmits<{
  (e: 'select-color', swatch: ParaParaColorSwatch): void
  (e: 'open-technical-drawing'): void
}>()

const hoveredSwatch = ref<ParaParaColorSwatch | null>(null)
const isZoomed = ref(false)

const onSelectSwatch = (swatch: ParaParaColorSwatch) => {
  emit('select-color', swatch)
}

const toggleFullscreen = () => {
  isZoomed.value = !isZoomed.value
}
</script>

<template>
  <section id="Spesifikasi" class="w-full py-4 sm:py-8 scroll-mt-28">
    <!-- Main 2-Column Section: Interactive Color Product Visual (Left) + Specifications & Swatches (Right) -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 items-center">
      <!-- LEFT COLUMN: Interactive Color Swatch Product Visual -->
      <div class="relative w-full aspect-square sm:aspect-[4/3] lg:aspect-auto lg:h-[360px] rounded-2xl bg-gradient-to-b from-slate-50/60 to-white flex items-center justify-center overflow-hidden border border-slate-100 shadow-xs group">
        <!-- Dynamic Product Render with Smooth Fade Transition -->
        <Transition name="fade" mode="out-in">
          <img
            :key="activeColor.id"
            :src="activeColor.renderImage"
            :alt="`KENCANA Para-Para warna ${activeColor.name}`"
            class="w-auto max-h-[85%] max-w-[85%] object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
          />
        </Transition>

        <!-- Current Color Badge Overlay (Bottom Left) -->
        <div class="absolute bottom-3 left-3 bg-white/90 backdrop-blur-xs border border-slate-200/80 rounded-lg px-2.5 py-1 flex items-center gap-1.5 shadow-2xs">
          <span class="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0" :style="{ backgroundImage: `url(${activeColor.bgPattern})`, backgroundSize: 'cover' }"></span>
          <span class="text-[11px] font-semibold text-slate-700">
            {{ activeColor.name }}
          </span>
        </div>

        <!-- Fullscreen / Zoom Button (Bottom Right) -->
        <div class="absolute bottom-3 right-3 flex items-center gap-1.5">
          <button
            type="button"
            @click="toggleFullscreen"
            class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-sm hover:shadow border border-slate-200/90 flex items-center justify-center transition-all cursor-pointer focus:outline-none"
            title="Perbesar Tampilan"
            aria-label="Toggle Fullscreen"
          >
            <Maximize2 :size="16" />
          </button>
        </div>
      </div>

      <!-- RIGHT COLUMN: Real Typography Specifications & Color Selector -->
      <div class="flex flex-col justify-center space-y-4 sm:space-y-5">
        <!-- 1. Material -->
        <div>
          <span class="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
            Material
          </span>
          <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Zinium® G550
          </h2>
        </div>

        <!-- 2. SNI Bahan -->
        <div>
          <span class="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
            SNI Material
          </span>
          <div class="text-xl sm:text-2xl font-bold font-geist text-slate-900 tracking-tight">
            4096:2007
          </div>
        </div>

        <!-- 3. Lapisan Pelindung & Karakteristik -->
        <div>
          <span class="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
            Lapisan Pelindung &amp; Fungsi
          </span>
          <p class="text-sm font-bold text-slate-800 tracking-tight mb-1">
            Baja Paduan Seng – Aluminium (BjLAS)
          </p>
          <p class="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md">
            Kisi-kisi dekoratif untuk pengaturan sirkulasi udara alami dan estetika langit-langit modern tanpa membebani struktur.
          </p>
        </div>

        <!-- 4. Interactive Color Swatches Row -->
        <div class="pt-1">
          <div class="flex items-center gap-2.5 sm:gap-3 flex-wrap">
            <span class="text-xs font-bold text-slate-700 shrink-0">
              Warna
            </span>

            <!-- Rounded Pill Capsule holding the circular swatches -->
            <div class="inline-flex items-center gap-2 bg-slate-100/90 border border-slate-200/80 rounded-full px-3 py-1.5 shadow-inner">
              <div
                v-for="swatch in swatches"
                :key="swatch.id"
                class="relative group"
                @mouseenter="hoveredSwatch = swatch"
                @mouseleave="hoveredSwatch = null"
                @click="onSelectSwatch(swatch)"
              >
                <button
                  type="button"
                  class="w-5 h-5 sm:w-6 sm:h-6 rounded-full overflow-hidden transition-all duration-200 cursor-pointer relative shrink-0 focus:outline-none"
                  :class="[
                    activeColor.id === swatch.id
                      ? 'ring-2 ring-red-600 ring-offset-1 scale-110 shadow-sm border border-transparent'
                      : 'hover:scale-110 hover:shadow-xs border border-black/10'
                  ]"
                  :aria-label="`Pilih warna ${swatch.name}`"
                >
                  <img
                    :src="swatch.bgPattern"
                    :alt="swatch.name"
                    class="w-full h-full object-cover"
                  />
                </button>

                <!-- Floating Hover / Active Preview Tooltip Popup -->
                <div
                  v-show="hoveredSwatch?.id === swatch.id"
                  class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 w-32 p-1.5 bg-white rounded-xl shadow-xl border border-slate-200/90 z-30 transition-all duration-150 pointer-events-none"
                >
                  <div class="w-full rounded-lg overflow-hidden bg-slate-50/80 flex items-center justify-center p-0.5">
                    <img
                      :src="swatch.maskImage"
                      :alt="swatch.name"
                      class="w-full h-auto object-contain drop-shadow-2xs"
                    />
                  </div>
                  <p class="text-[9.5px] text-slate-500 text-center font-medium leading-snug mt-1 px-0.5 line-clamp-2">
                    {{ swatch.name }}
                  </p>
                  <!-- Tooltip Arrow -->
                  <div class="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white rotate-45 border-b border-r border-slate-200"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Color Footnote -->
          <div class="flex items-center justify-between mt-2 max-w-sm">
            <span class="text-[11px] text-slate-400 italic font-medium">
              *Warna sesuai pemesanan
            </span>
            <span class="text-[11px] font-semibold text-slate-600 truncate max-w-[180px]">
              {{ activeColor.name }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Key Metrics 4-Column Bar: Compact & Proportional -->
    <div class="mt-6 sm:mt-8 bg-slate-50/70 rounded-xl border border-slate-200/80 p-3.5 sm:p-4">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-0 divide-y md:divide-y-0 md:divide-x divide-slate-200/80">
        <div
          v-for="(metric, idx) in metrics"
          :key="metric.label"
          class="flex flex-col justify-center text-center px-3"
          :class="idx > 0 ? 'pt-2 md:pt-0' : ''"
        >
          <span class="text-[11px] sm:text-xs font-medium text-slate-500 mb-0.5">
            {{ metric.label }}
          </span>
          <span class="text-sm sm:text-base lg:text-lg font-bold font-geist text-[#B3000B] tracking-tight">
            {{ metric.value }}
          </span>
        </div>
      </div>
    </div>

    <!-- Technical Drawing Showcase (2 Cards: Profile & Hanger) -->
    <div class="mt-8 sm:mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- Profile Drawing Card -->
      <div class="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-2xs flex flex-col justify-between group">
        <div>
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-500">
              Dimensi Profil Kisi-Kisi
            </span>
            <span class="text-[11px] font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded">
              4 Pilihan Ukuran
            </span>
          </div>
          <div class="relative w-full h-[180px] sm:h-[200px] flex items-center justify-center bg-slate-50/50 rounded-xl overflow-hidden p-2">
            <img
              :src="technicalProfileImage"
              alt="Dimensi Profil Kisi-Kisi Para-Para"
              class="w-full h-full object-contain group-hover:scale-102 transition-transform duration-300"
              loading="lazy"
            />
          </div>
        </div>
        <p class="text-xs text-slate-500 mt-3 text-center">
          Pilihan dimensi: 30×54 mm, 30×79 mm, 72×24 mm, dan 114×24 mm
        </p>
      </div>

      <!-- Hanger Drawing Card -->
      <div class="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-2xs flex flex-col justify-between group">
        <div>
          <div class="flex items-center justify-between mb-3">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-500">
              Rangka Hanger Plafon
            </span>
            <span class="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
              Tebal 0.75 mm
            </span>
          </div>
          <div class="relative w-full h-[180px] sm:h-[200px] flex items-center justify-center bg-slate-50/50 rounded-xl overflow-hidden p-2">
            <img
              :src="technicalHangerImage"
              alt="Spesifikasi Hanger Para-Para"
              class="w-full h-full object-contain group-hover:scale-102 transition-transform duration-300"
              loading="lazy"
            />
          </div>
        </div>
        <p class="text-xs text-slate-500 mt-3 text-center">
          Profil hanger 31×35 mm dengan jarak modul kuncian presisi
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

