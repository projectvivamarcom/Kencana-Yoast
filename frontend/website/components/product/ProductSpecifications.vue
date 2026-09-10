<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import type { CeilingMetric, CeilingSpecDetail } from '~/composables/useCeilingProduct'
import { Maximize2, RotateCcw } from 'lucide-vue-next'

const props = defineProps<{
  metrics: CeilingMetric[]
  specDetails: CeilingSpecDetail[]
}>()

// 3D Model Viewer Reference
const modelViewerRef = ref<any>(null)
const isModelLoaded = ref(false)
const originalTexture = ref<any>(null)

interface ColorVariant {
  id: string
  name: string
  previewBg: string
  borderClass?: string
  factor: [number, number, number, number]
  useTexture: boolean
  roughness?: number
  metallic?: number
}

// 8 Color Variants matching live site and screenshot
const colorSwatches: ColorVariant[] = [
  {
    id: 'kayu-coklat',
    name: 'Kayu Coklat (Original Teak Wood)',
    previewBg: 'radial-gradient(circle, #a06030 0%, #633516 100%)',
    factor: [1.0, 1.0, 1.0, 1.0],
    useTexture: true,
    roughness: 0.5,
    metallic: 0.1
  },
  {
    id: 'hitam',
    name: 'Hitam (Charcoal Black)',
    previewBg: '#1f1f1f',
    factor: [0.08, 0.08, 0.08, 1.0],
    useTexture: true,
    roughness: 0.6,
    metallic: 0.05
  },
  {
    id: 'kayu-abu',
    name: 'Kayu Abu (Ash Wood)',
    previewBg: '#877569',
    factor: [0.65, 0.60, 0.55, 1.0],
    useTexture: true,
    roughness: 0.5,
    metallic: 0.05
  },
  {
    id: 'abu-abu',
    name: 'Abu-abu (Modern Gray)',
    previewBg: '#9c9e9f',
    factor: [0.45, 0.45, 0.45, 1.0],
    useTexture: false,
    roughness: 0.45,
    metallic: 0.1
  },
  {
    id: 'putih',
    name: 'Putih (Pure White)',
    previewBg: '#ffffff',
    borderClass: 'border-slate-300',
    factor: [0.98, 0.98, 0.98, 1.0],
    useTexture: false,
    roughness: 0.35,
    metallic: 0.0
  },
  {
    id: 'silver',
    name: 'Silver (Galvalum Metallic)',
    previewBg: 'linear-gradient(135deg, #d8dbdd 0%, #a4a9ad 100%)',
    factor: [0.82, 0.84, 0.86, 1.0],
    useTexture: false,
    roughness: 0.25,
    metallic: 0.8
  },
  {
    id: 'oranye',
    name: 'Oranye (Terracotta)',
    previewBg: '#dc6525',
    factor: [0.92, 0.42, 0.15, 1.0],
    useTexture: true,
    roughness: 0.45,
    metallic: 0.1
  },
  {
    id: 'coklat-tua',
    name: 'Coklat Tua (Espresso)',
    previewBg: '#301f16',
    factor: [0.25, 0.14, 0.08, 1.0],
    useTexture: true,
    roughness: 0.55,
    metallic: 0.05
  }
]

const activeColor = ref<ColorVariant>(colorSwatches[0])

const applyColorToModel = (swatch: ColorVariant) => {
  activeColor.value = swatch
  const mv = modelViewerRef.value
  if (!mv || !mv.model) return

  try {
    const materials = mv.model.materials || []
    // Ceiling 3D embossed front face material
    const frontMat = materials.find((m: any) =>
      m.name?.toLowerCase().includes('wood') ||
      m.name?.toLowerCase().includes('ceiling') ||
      m.name?.toLowerCase().includes('embos')
    ) || materials[1] || materials[0]

    if (frontMat && frontMat.pbrMetallicRoughness) {
      const pbr = frontMat.pbrMetallicRoughness

      // Save initial texture if not already stored
      if (!originalTexture.value && pbr.baseColorTexture?.texture) {
        originalTexture.value = pbr.baseColorTexture.texture
      }

      // Handle texture swap
      if (swatch.useTexture && originalTexture.value) {
        try {
          pbr.baseColorTexture?.setTexture?.(originalTexture.value)
        } catch (err) {
          // fallback
        }
      } else if (!swatch.useTexture) {
        try {
          pbr.baseColorTexture?.setTexture?.(null)
        } catch (err) {
          // fallback
        }
      }

      // Apply base color factor (linear RGBA normalized 0-1)
      if (typeof pbr.setBaseColorFactor === 'function') {
        pbr.setBaseColorFactor(swatch.factor)
      }

      // Apply roughness & metallic
      if (swatch.roughness !== undefined && typeof pbr.setRoughnessFactor === 'function') {
        pbr.setRoughnessFactor(swatch.roughness)
      }
      if (swatch.metallic !== undefined && typeof pbr.setMetallicFactor === 'function') {
        pbr.setMetallicFactor(swatch.metallic)
      }
    }
  } catch (e) {
    console.error('Error applying 3D model color:', e)
  }
}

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

onMounted(() => {
  nextTick(() => {
    const mv = modelViewerRef.value
    if (mv) {
      mv.addEventListener('load', () => {
        isModelLoaded.value = true
        try {
          const mat = mv.model?.materials?.find((m: any) => m.name?.toLowerCase().includes('wood')) || mv.model?.materials?.[1]
          if (mat?.pbrMetallicRoughness?.baseColorTexture?.texture) {
            originalTexture.value = mat.pbrMetallicRoughness.baseColorTexture.texture
          }
        } catch (e) {}

        // Apply initial color swatch
        if (activeColor.value) {
          applyColorToModel(activeColor.value)
        }
      })
    }
  })
})
</script>

<template>
  <section id="Spesifikasi" class="w-full py-6 sm:py-10 scroll-mt-28">
    <!-- Main 2-Column Section: 3D Model Viewer (Left) + Specifications & Swatches (Right) -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-center">
      <!-- LEFT COLUMN: Interactive 3D Model Viewer -->
      <div class="relative w-full aspect-square sm:aspect-[4/3] lg:aspect-auto lg:h-[430px] rounded-2xl bg-gradient-to-b from-slate-50/50 to-white flex items-center justify-center overflow-hidden border border-slate-100 shadow-xs">
        <model-viewer
          ref="modelViewerRef"
          src="/models/Ceiling-3D-Embos.glb"
          alt="KENCANA Ceiling 3D Embos"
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
          class="w-full h-full bg-transparent focus:outline-none"
          style="--poster-color: transparent;"
        >
          <!-- Bottom-Right Controls: Reset Camera & Fullscreen Button -->
          <div class="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-10 flex items-center gap-2">
            <button
              type="button"
              @click="resetCamera"
              class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-md hover:shadow-lg border border-slate-200/90 flex items-center justify-center transition-all cursor-pointer focus:outline-none"
              title="Reset Tampilan 3D"
              aria-label="Reset Camera Position"
            >
              <RotateCcw :size="16" />
            </button>
            <button
              type="button"
              @click="toggleFullscreen"
              class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-md hover:shadow-lg border border-slate-200/90 flex items-center justify-center transition-all cursor-pointer focus:outline-none"
              title="Layar Penuh"
              aria-label="Toggle Fullscreen"
            >
              <Maximize2 :size="18" />
            </button>
          </div>
        </model-viewer>
      </div>

      <!-- RIGHT COLUMN: Real Typography Specifications & Dynamic Color Selector -->
      <div class="flex flex-col justify-center space-y-6 sm:space-y-7">
        <!-- 1. Bahan -->
        <div>
          <span class="text-xs sm:text-sm font-semibold text-slate-500 uppercase tracking-wider block mb-1">
            Bahan
          </span>
          <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            Pre-Painted Galvalum
          </h2>
        </div>

        <!-- 2. SNI Bahan -->
        <div>
          <span class="text-xs sm:text-sm font-semibold text-slate-500 uppercase tracking-wider block mb-1">
            SNI Bahan
          </span>
          <div class="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-geist text-slate-900 tracking-tight">
            4096:2007
          </div>
        </div>

        <!-- 3. Karakteristik / Keunggulan 3D -->
        <div>
          <p class="text-base sm:text-lg text-slate-700 font-medium leading-relaxed max-w-lg">
            Memberikan tampilan 3D pada permukaan plafon
          </p>
        </div>

        <!-- 4. Interactive Color Swatches Row -->
        <div class="pt-2">
          <div class="flex items-center gap-3 sm:gap-4 flex-wrap">
            <span class="text-xs sm:text-sm font-bold text-slate-700 shrink-0">
              Warna
            </span>

            <!-- Rounded Pill Capsule holding the 8 circular swatches -->
            <div class="inline-flex items-center gap-2 sm:gap-2.5 bg-slate-100/90 border border-slate-200/80 rounded-full px-3.5 sm:px-4 py-2 shadow-inner">
              <button
                v-for="swatch in colorSwatches"
                :key="swatch.id"
                type="button"
                @click="applyColorToModel(swatch)"
                class="w-6 h-6 sm:w-7 sm:h-7 rounded-full transition-all duration-200 cursor-pointer relative shrink-0 focus:outline-none"
                :class="[
                  activeColor.id === swatch.id
                    ? 'ring-2 ring-red-600 ring-offset-2 scale-110 shadow-sm border border-transparent'
                    : 'hover:scale-110 hover:shadow-xs border',
                  swatch.borderClass || 'border-black/10'
                ]"
                :style="{ background: swatch.previewBg }"
                :title="swatch.name"
                :aria-label="`Pilih warna ${swatch.name}`"
              />
            </div>
          </div>

          <!-- Color Footnote -->
          <div class="flex items-center justify-between mt-2.5 max-w-sm">
            <span class="text-xs text-slate-400 italic font-medium">
              *Warna sesuai pemesanan
            </span>
            <span class="text-xs font-semibold text-slate-600 truncate max-w-[200px]">
              {{ activeColor.name }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Key Metrics 4-Column Bar (Clean HTML Typography & Geist numbers) -->
    <div class="mt-12 sm:mt-16 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
      <div class="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-0 divide-y md:divide-y-0 md:divide-x divide-slate-200">
        <div
          v-for="(metric, idx) in metrics"
          :key="metric.label"
          class="flex flex-col justify-center text-center px-4 sm:px-6"
          :class="idx > 0 ? 'pt-4 md:pt-0' : ''"
        >
          <span class="text-xs sm:text-sm font-medium text-slate-700 tracking-normal mb-1 sm:mb-2">
            {{ metric.label }}
          </span>
          <span class="text-2xl sm:text-3xl lg:text-4xl font-black font-geist text-[#B3000B] tracking-tight">
            {{ metric.value }}
          </span>
        </div>
      </div>
    </div>
  </section>
</template>
