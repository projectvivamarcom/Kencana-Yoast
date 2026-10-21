<script setup lang="ts">
import { ref, onMounted, nextTick, watch } from 'vue'
import { Maximize2, RotateCcw } from 'lucide-vue-next'
import type { ParaParaMetric, ParaParaMaterialSpec, ParaParaColorSwatch, ParaParaFeatureItem } from '~/composables/useParaParaProduct'

const props = defineProps<{
  metrics: ParaParaMetric[]
  materialSpecs: ParaParaMaterialSpec[]
  swatches: ParaParaColorSwatch[]
  activeColor: ParaParaColorSwatch
  modelUrl: string
  technicalProfileImage: string
  sideImage: string
  features: ParaParaFeatureItem[]
}>()

const emit = defineEmits<{
  (e: 'select-color', swatch: ParaParaColorSwatch): void
  (e: 'open-technical-drawing'): void
}>()

// 3D Model Viewer Reference
const modelViewerRef = ref<any>(null)
const isModelLoaded = ref(false)
const originalTexture = ref<any>(null)
const hoveredSwatch = ref<ParaParaColorSwatch | null>(null)

interface PbrConfig {
  factor: [number, number, number, number]
  useTexture: boolean
  roughness: number
  metallic: number
}

// 5 Official Colors mapped to GLB PBR material parameters
const colorPbrMap: Record<string, PbrConfig> = {
  'swatch-acacia': {
    factor: [0.76, 0.46, 0.28, 1.0],
    useTexture: true,
    roughness: 0.45,
    metallic: 0.05
  },
  'swatch-black': {
    factor: [0.02, 0.02, 0.02, 1.0],
    useTexture: false,
    roughness: 0.5,
    metallic: 0.08
  },
  'swatch-grey': {
    factor: [0.55, 0.56, 0.58, 1.0],
    useTexture: false,
    roughness: 0.45,
    metallic: 0.15
  },
  'swatch-white': {
    factor: [0.96, 0.96, 0.96, 1.0],
    useTexture: false,
    roughness: 0.35,
    metallic: 0.05
  },
  'swatch-cherry': {
    factor: [0.92, 0.65, 0.42, 1.0],
    useTexture: true,
    roughness: 0.45,
    metallic: 0.05
  }
}

const applyColorToModel = (swatch: ParaParaColorSwatch) => {
  const mv = modelViewerRef.value
  if (!mv || !mv.model) return

  const cfg = colorPbrMap[swatch.id] || {
    factor: [1, 1, 1, 1],
    useTexture: true,
    roughness: 0.5,
    metallic: 0.1
  }

  try {
    const materials = mv.model.materials || []
    const mat =
      materials.find((m: any) =>
        m.name?.toLowerCase().includes('metal') ||
        m.name?.toLowerCase().includes('galvanized') ||
        m.name?.toLowerCase().includes('para')
      ) || materials[0]

    if (mat && mat.pbrMetallicRoughness) {
      const pbr = mat.pbrMetallicRoughness

      if (!originalTexture.value && pbr.baseColorTexture?.texture) {
        originalTexture.value = pbr.baseColorTexture.texture
      }

      if (cfg.useTexture && originalTexture.value) {
        try {
          pbr.baseColorTexture?.setTexture?.(originalTexture.value)
        } catch (err) {}
      } else if (!cfg.useTexture) {
        try {
          pbr.baseColorTexture?.setTexture?.(null)
        } catch (err) {}
      }

      if (typeof pbr.setBaseColorFactor === 'function') {
        pbr.setBaseColorFactor(cfg.factor)
      }
      if (typeof pbr.setRoughnessFactor === 'function') {
        pbr.setRoughnessFactor(cfg.roughness)
      }
      if (typeof pbr.setMetallicFactor === 'function') {
        pbr.setMetallicFactor(cfg.metallic)
      }
    }
  } catch (e) {
    console.error('Error applying 3D model color:', e)
  }
}

const onSelectSwatch = (swatch: ParaParaColorSwatch) => {
  emit('select-color', swatch)
  applyColorToModel(swatch)
}

watch(
  () => props.activeColor,
  (newColor) => {
    if (newColor) {
      applyColorToModel(newColor)
    }
  }
)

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

const onModelViewerLoad = () => {
  isModelLoaded.value = true
  const mv = modelViewerRef.value
  if (!mv) return

  try {
    const mat =
      mv.model?.materials?.find((m: any) =>
        m.name?.toLowerCase().includes('metal') ||
        m.name?.toLowerCase().includes('galvanized')
      ) || mv.model?.materials?.[0]

    if (mat?.pbrMetallicRoughness?.baseColorTexture?.texture) {
      originalTexture.value = mat.pbrMetallicRoughness.baseColorTexture.texture
    }
  } catch (e) {}

  if (props.activeColor) {
    applyColorToModel(props.activeColor)
  }
}

onMounted(() => {
  nextTick(() => {
    const mv = modelViewerRef.value
    if (mv) {
      mv.addEventListener('load', onModelViewerLoad)
    }
  })
})
</script>

<template>
  <div class="w-full space-y-12 sm:space-y-16">
    <!-- 1. SPESIFIKASI PARA - PARA SECTION (Matching Container ff6a4d3) -->
    <section id="Spesifikasi" class="w-full py-8 sm:py-12 scroll-mt-28">
      <div class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <!-- Section Header matching live site -->
        <div data-reveal="fade-up" class="text-center">
          <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Spesifikasi Para - Para
          </h2>
        </div>

        <!-- Technical Specification Banner Drawing (para-para-spek.png) -->
        <div
          data-reveal="fade-up"
          data-reveal-delay="90"
          class="w-full max-w-4xl mx-auto cursor-pointer hover:opacity-95 transition-opacity"
          @click="$emit('open-technical-drawing')"
        >
          <img
            :src="technicalProfileImage"
            alt="Spesifikasi Dimensi Para-Para KENCANA"
            class="w-full h-auto object-contain rounded-xl border border-slate-200/80 p-2 sm:p-4 bg-white shadow-2xs"
            loading="lazy"
          />
        </div>

        <!-- Main 2-Column Showcase: 3D Model #1 (Left) + Standing Sample & Colors (Right) -->
        <div data-reveal="fade-up" data-reveal-delay="140" class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-4">
          <!-- 3D Model #1: Para-para-30x54-1.glb -->
          <div class="lg:col-span-7 relative w-full h-[320px] sm:h-[380px] flex items-center justify-center">
            <model-viewer
              ref="modelViewerRef"
              :src="modelUrl"
              alt="KENCANA Para-Para 3D Model"
              camera-controls
              auto-rotate
              auto-rotate-delay="1500"
              rotation-per-second="18deg"
              shadow-intensity="1"
              shadow-softness="0.75"
              exposure="1.08"
              camera-orbit="40deg 60deg auto"
              touch-action="pan-y"
              ar
              interaction-prompt="none"
              class="w-full h-full bg-transparent focus:outline-none"
              style="--poster-color: transparent;"
            >
              <!-- Controls: Reset Camera & Fullscreen -->
              <div class="absolute bottom-3 right-3 z-10 flex items-center gap-1.5">
                <button
                  type="button"
                  @click="resetCamera"
                  class="w-8 h-8 rounded-lg bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-sm border border-slate-200/90 flex items-center justify-center transition-all cursor-pointer focus:outline-none"
                  title="Reset Posisi Kamera"
                  aria-label="Reset Camera"
                >
                  <RotateCcw :size="14" />
                </button>
                <button
                  type="button"
                  @click="toggleFullscreen"
                  class="w-8 h-8 rounded-lg bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-sm border border-slate-200/90 flex items-center justify-center transition-all cursor-pointer focus:outline-none"
                  title="Layar Penuh"
                  aria-label="Toggle Fullscreen"
                >
                  <Maximize2 :size="14" />
                </button>
              </div>
            </model-viewer>

            <!-- Active Color Badge -->
            <div class="absolute bottom-3 left-3 bg-white/90 backdrop-blur-xs border border-slate-200/80 rounded-lg px-2.5 py-1 flex items-center gap-1.5 shadow-2xs z-10">
              <span class="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0" :style="{ backgroundImage: `url(${activeColor.bgPattern})`, backgroundSize: 'cover' }"></span>
              <span class="text-[11px] font-semibold text-slate-700">
                {{ activeColor.name }}
              </span>
            </div>
          </div>

          <!-- Standing Sample (Group-48096485.png) & Color Selector (Right) -->
          <div class="lg:col-span-5 flex flex-col justify-center space-y-6">
            <div class="w-full h-[200px] sm:h-[240px] flex items-center justify-center bg-white rounded-2xl border border-slate-100 p-4">
              <img
                :src="sideImage"
                alt="Standing Sample Para-Para"
                class="max-h-full max-w-full object-contain"
                loading="lazy"
              />
            </div>

            <!-- Color Swatches Row -->
            <div>
              <span class="text-xs font-semibold text-slate-500 block mb-2">
                Warna
              </span>
              <div class="flex items-center gap-2.5 flex-wrap">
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
                    class="w-7 h-7 rounded-full overflow-hidden transition-all duration-200 cursor-pointer relative shrink-0 focus:outline-none"
                    :class="[
                      activeColor.id === swatch.id
                        ? 'ring-2 ring-red-600 ring-offset-2 scale-110 shadow-sm border border-transparent'
                        : 'hover:scale-105 hover:shadow-2xs border border-black/15'
                    ]"
                    :aria-label="`Pilih warna ${swatch.name}`"
                  >
                    <img
                      :src="swatch.bgPattern"
                      :alt="swatch.name"
                      class="w-full h-full object-cover"
                    />
                  </button>

                  <!-- Hover Tooltip Popup -->
                  <div
                    v-show="hoveredSwatch?.id === swatch.id"
                    class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-28 p-1.5 bg-white rounded-xl shadow-xl border border-slate-200/90 z-30 pointer-events-none"
                  >
                    <img
                      :src="swatch.maskImage"
                      :alt="swatch.name"
                      class="w-full h-auto object-contain rounded-md"
                    />
                    <p class="text-[9px] text-slate-600 text-center font-medium mt-1 truncate">
                      {{ swatch.name }}
                    </p>
                  </div>
                </div>
              </div>
              <span class="text-[11px] text-slate-400 italic font-medium block mt-1.5">
                *Warna sesuai pemesanan
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. FITUR & KEUNGGULAN SECTION (Matching Container ecd421e) -->
    <section id="Fitur&Keunggulan" class="w-full py-8 sm:py-12 scroll-mt-28 border-t border-slate-100">
      <div class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div class="text-center">
          <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Fitur &amp; Keunggulan
          </h2>
        </div>

        <!-- Official Infographic Banner Image -->
        <div class="w-full max-w-4xl mx-auto">
          <img
            src="/images/products/para-para/Group-48096547-scaled.png"
            alt="Infografis Fitur & Keunggulan Para-Para KENCANA"
            class="w-full h-auto object-contain drop-shadow-xs"
            loading="lazy"
          />
        </div>

        <!-- Pure HTML Features Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
          <div
            v-for="feat in features"
            :key="feat.id"
            class="bg-white rounded-xl p-5 border border-slate-200/80 shadow-2xs hover:shadow-xs transition-shadow"
          >
            <h4 class="text-sm font-semibold text-slate-900 mb-1.5">
              {{ feat.title }}
            </h4>
            <p v-if="feat.description" class="text-xs text-slate-500 leading-relaxed">
              {{ feat.description }}
            </p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

