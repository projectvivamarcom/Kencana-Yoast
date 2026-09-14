<script setup lang="ts">
import { ref } from 'vue'
import { Maximize2, RotateCcw } from 'lucide-vue-next'
import type { GreenhouseMetric, GreenhouseMaterialSpec, GreenhouseColorSwatch } from '~/composables/useGreenhouseProduct'

const props = defineProps<{
  metrics: GreenhouseMetric[]
  materialSpecs: GreenhouseMaterialSpec[]
  model3dUrl: string
  swatches: GreenhouseColorSwatch[]
}>()

const modelViewerRef = ref<any>(null)
const isModelLoaded = ref(false)
const activeSwatch = ref<GreenhouseColorSwatch>(props.swatches[0])

const toggleFullscreen = () => {
  const mv = modelViewerRef.value
  if (!mv) return

  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {})
  } else if (mv.requestFullscreen) {
    mv.requestFullscreen().catch(() => {})
  }
}

const resetCamera = () => {
  const mv = modelViewerRef.value
  if (mv) {
    mv.cameraOrbit = '45deg 65deg auto'
    mv.jumpCameraToGoal?.()
  }
}
</script>

<template>
  <section id="spesifikasi" class="w-full py-4 sm:py-8 scroll-mt-28">
    <!-- Main 2-Column Section: 3D Model Viewer (Left) + Specifications & Swatches (Right) -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 items-center">
      <!-- LEFT COLUMN: Interactive 3D Model Viewer -->
      <div class="relative w-full aspect-square sm:aspect-[4/3] lg:aspect-auto lg:h-[360px] rounded-2xl bg-gradient-to-b from-slate-50/70 to-white flex items-center justify-center overflow-hidden border border-slate-200/80 shadow-xs">
        <model-viewer
          ref="modelViewerRef"
          :src="model3dUrl"
          loading="eager"
          alt="3D Model Spring Clip Greenhouse KENCANA"
          camera-controls
          auto-rotate
          auto-rotate-delay="1500"
          rotation-per-second="18deg"
          shadow-intensity="1"
          shadow-softness="0.75"
          exposure="1.08"
          camera-orbit="45deg 65deg auto"
          min-camera-orbit="auto auto auto"
          max-camera-orbit="auto auto auto"
          touch-action="pan-y"
          ar
          interaction-prompt="none"
          class="w-full h-full bg-transparent focus:outline-none cursor-grab active:cursor-grabbing"
          style="--poster-color: transparent;"
          @load="isModelLoaded = true"
        >
          <!-- Bottom-Right Controls: Reset Camera & Fullscreen Button -->
          <div class="absolute bottom-2.5 right-2.5 sm:bottom-3 sm:right-3 z-10 flex items-center gap-1.5">
            <button
              type="button"
              @click="resetCamera"
              class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-sm hover:shadow border border-slate-200/90 flex items-center justify-center transition-all cursor-pointer focus:outline-none"
              title="Reset Tampilan 3D"
              aria-label="Reset Camera Position"
            >
              <RotateCcw :size="15" />
            </button>
            <button
              type="button"
              @click="toggleFullscreen"
              class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-sm hover:shadow border border-slate-200/90 flex items-center justify-center transition-all cursor-pointer focus:outline-none"
              title="Layar Penuh"
              aria-label="Toggle Fullscreen"
            >
              <Maximize2 :size="16" />
            </button>
          </div>
        </model-viewer>
      </div>

      <!-- RIGHT COLUMN: Real Typography Specifications & Finishing -->
      <div class="flex flex-col justify-center space-y-4 sm:space-y-5">
        <!-- 1. Material -->
        <div>
          <span class="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
            Material
          </span>
          <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Zinium® G300 / G550
          </h2>
          <p class="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
            Tegangan leleh minimum 5500 kg/cm²
          </p>
        </div>

        <!-- 2. SNI Bahan -->
        <div>
          <span class="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
            SNI Material
          </span>
          <div class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight font-mono">
            4096:2007
          </div>
          <p class="text-xs text-slate-500 mt-0.5">
            Standar Nasional Indonesia baja lapis aluminium-seng
          </p>
        </div>

        <!-- 3. Panjang Max -->
        <div>
          <span class="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
            Panjang Maksimal
          </span>
          <p class="text-base sm:text-lg font-bold text-slate-800 tracking-tight">
            Custom
          </p>
          <p class="text-xs text-slate-500 mt-0.5">
            Disesuaikan dengan bentang busur &amp; tiang greenhouse
          </p>
        </div>

        <!-- 4. Lapisan Pelindung & Karakteristik -->
        <div>
          <span class="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
            Lapisan Pelindung
          </span>
          <p class="text-base sm:text-lg font-bold text-slate-800 tracking-tight mb-1">
            Zinc – Aluminium
          </p>
          <p class="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md">
            Ketahanan prima terhadap kelembapan tinggi, kabut embun mikroklimat tanaman, dan paparan pupuk pertanian.
          </p>
        </div>

        <!-- 5. Interactive Finishing Swatch -->
        <div v-if="swatches && swatches.length" class="pt-1">
          <div class="flex items-center gap-3">
            <span class="text-xs font-bold text-slate-700 shrink-0">
              Finishing
            </span>
            <div class="inline-flex items-center gap-2 bg-slate-100/90 border border-slate-200/80 rounded-full px-3 py-1.5">
              <div
                v-for="swatch in swatches"
                :key="swatch.id"
                class="flex items-center gap-2"
              >
                <div class="w-6 h-6 rounded-full overflow-hidden border border-slate-300 shadow-2xs">
                  <img
                    :src="swatch.image"
                    :alt="swatch.name"
                    class="w-full h-full object-cover"
                  />
                </div>
                <span class="text-xs font-semibold text-slate-800">{{ swatch.name }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- BOTTOM KEY METRICS BAR: 4 Columns (HTML Cards matching standard template) -->
    <div class="mt-8 sm:mt-12 w-full">
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
        <div
          v-for="(metric, idx) in metrics"
          :key="idx"
          class="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-5 border border-slate-200/90 shadow-2xs text-center flex flex-col justify-center items-center hover:border-red-300 hover:shadow-xs transition-all"
        >
          <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
            {{ metric.label }}
          </span>
          <div class="flex items-baseline justify-center gap-1">
            <span class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-red-600 font-sans tracking-tight">
              {{ metric.value }}
            </span>
            <span v-if="metric.unit" class="text-xs sm:text-sm font-bold text-slate-600">
              {{ metric.unit }}
            </span>
          </div>
          <span v-if="metric.sublabel" class="text-[10px] sm:text-xs text-slate-400 mt-1 font-normal">
            {{ metric.sublabel }}
          </span>
        </div>
      </div>
    </div>
  </section>
</template>
