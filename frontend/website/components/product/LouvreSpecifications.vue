<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { Maximize2, RotateCcw, Box } from 'lucide-vue-next'
import type { LouvreMetric, LouvreMaterialSpec, LouvreColorSwatch } from '~/composables/useLouvreProduct'

const props = defineProps<{
  metrics: LouvreMetric[]
  materialSpecs: LouvreMaterialSpec[]
  model3dUrl: string
  swatches: LouvreColorSwatch[]
}>()

const modelViewerRef = ref<any>(null)
const isModelLoaded = ref(false)
const activeSwatch = ref<LouvreColorSwatch>(props.swatches[1] || props.swatches[0])
const hoveredSwatch = ref<LouvreColorSwatch | null>(null)

interface ColorVariantData {
  factor: [number, number, number, number]
  roughness: number
  metallic: number
}

const colorConfig: Record<string, ColorVariantData> = {
  'swatch-1': {
    factor: [0.32, 0.32, 0.34, 1.0], // Titanium (Dark Brushed Steel)
    roughness: 0.45,
    metallic: 0.6
  },
  'swatch-2': {
    factor: [0.82, 0.82, 0.84, 1.0], // Netral (Silver Zinium Galvalum)
    roughness: 0.4,
    metallic: 0.5
  },
  'swatch-3': {
    factor: [1.0, 1.0, 1.0, 1.0], // White (Pure Architectural White)
    roughness: 0.2,
    metallic: 0.0
  },
  'swatch-4': {
    factor: [0.10, 0.88, 0.52, 1.0], // Mintsea Green (Vibrant Mint/Emerald Green)
    roughness: 0.35,
    metallic: 0.05
  },
  'swatch-5': {
    factor: [0.06, 0.50, 0.95, 1.0], // Coral Blue (Vibrant Oceanic Coral Blue)
    roughness: 0.35,
    metallic: 0.05
  }
}

const applyColorToModel = (swatch: LouvreColorSwatch) => {
  activeSwatch.value = swatch
  const mv = modelViewerRef.value
  if (!mv || !mv.model) return

  const cfg = colorConfig[swatch.id] || { factor: [1, 1, 1, 1], roughness: 0.5, metallic: 0.5 }

  try {
    const materials = mv.model.materials || []
    for (const m of materials) {
      if (m.name === 'Steel_Blurry') continue // preserve screws/bolts
      if (m.pbrMetallicRoughness) {
        if (typeof m.pbrMetallicRoughness.setBaseColorFactor === 'function') {
          m.pbrMetallicRoughness.setBaseColorFactor(cfg.factor)
        }
        if (typeof m.pbrMetallicRoughness.setRoughnessFactor === 'function') {
          m.pbrMetallicRoughness.setRoughnessFactor(cfg.roughness)
        }
        if (typeof m.pbrMetallicRoughness.setMetallicFactor === 'function') {
          m.pbrMetallicRoughness.setMetallicFactor(cfg.metallic)
        }
      }
    }
  } catch (e) {
    console.error('Error applying 3D model color to Louvre:', e)
  }
}

const selectSwatch = (swatch: LouvreColorSwatch) => {
  applyColorToModel(swatch)
}

onMounted(() => {
  nextTick(() => {
    const mv = modelViewerRef.value
    if (mv) {
      mv.addEventListener('load', () => {
        isModelLoaded.value = true
        if (activeSwatch.value) {
          applyColorToModel(activeSwatch.value)
        }
      })
    }
  })
})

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
    mv.cameraOrbit = '40deg 60deg auto'
    mv.jumpCameraToGoal?.()
  }
}
</script>

<template>
  <section id="Spesifikasi" class="w-full py-2 sm:py-4 scroll-mt-28">
    <!-- Key Metrics 4-Column Bar: Moved to Top (Directly below Red Sticky Navbar) -->
    <div class="mb-6 sm:mb-8 bg-white/90 rounded-xl border border-slate-200/80 p-3.5 sm:p-4 shadow-2xs">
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

    <!-- Main 2-Column Section: 3D Model Viewer (Left) + Specifications & Swatches (Right) -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 items-center">
      <!-- LEFT COLUMN: Interactive 3D Model Viewer -->
      <div class="relative w-full aspect-square sm:aspect-[4/3] lg:aspect-auto lg:h-[340px] rounded-2xl bg-gradient-to-b from-slate-50/50 to-white flex items-center justify-center overflow-hidden border border-slate-100 shadow-xs">
        <model-viewer
          ref="modelViewerRef"
          :src="model3dUrl"
          loading="eager"
          alt="3D Model Louvre KENCANA"
          camera-controls
          auto-rotate
          auto-rotate-delay="1500"
          rotation-per-second="18deg"
          shadow-intensity="1"
          shadow-softness="0.75"
          exposure="1.08"
          camera-orbit="40deg 60deg auto"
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
            Lapisan Pelindung
          </span>
          <p class="text-sm font-bold text-slate-800 tracking-tight mb-1">
            Zinc – Aluminium
          </p>
          <p class="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-md">
            Digunakan untuk penyaringan sederhana pada bangunan serta menambah nilai estetika.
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
                @click="selectSwatch(swatch)"
              >
                <button
                  type="button"
                  class="w-5 h-5 sm:w-6 sm:h-6 rounded-full overflow-hidden transition-all duration-200 cursor-pointer relative shrink-0 focus:outline-none"
                  :class="[
                    activeSwatch.id === swatch.id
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
                    {{ swatch.description }}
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
              {{ activeSwatch.name }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

