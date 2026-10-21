<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { Maximize2, RotateCcw } from 'lucide-vue-next'
import type { ParaParaMetric, ParaParaMaterialSpec, ParaParaColorSwatch } from '~/composables/useParaParaProduct'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const props = withDefaults(
  defineProps<{
    metrics: ParaParaMetric[]
    materialSpecs: ParaParaMaterialSpec[]
    swatches: ParaParaColorSwatch[]
    activeColor: ParaParaColorSwatch
    modelUrl?: string
    hangerModelUrl?: string
    technicalProfileImage: string
    technicalHangerImage: string
  }>(),
  {
    modelUrl: '/models/Para-para-30x54-1.glb',
    hangerModelUrl: '/models/Hanger-Plafon.glb'
  }
)

const emit = defineEmits<{
  (e: 'select-color', swatch: ParaParaColorSwatch): void
  (e: 'open-technical-drawing'): void
}>()

// Active View Mode: 'profile3d' | 'hanger3d' | 'photo'
const activeView = ref<'profile3d' | 'hanger3d' | 'photo'>('profile3d')
const hoveredSwatch = ref<ParaParaColorSwatch | null>(null)

// 3D Model Viewer References
const modelViewerRef = ref<any>(null)
const hangerViewerRef = ref<any>(null)
const isModelLoaded = ref(false)
const originalTexture = ref<any>(null)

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
  const mv = activeView.value === 'hanger3d' ? hangerViewerRef.value : modelViewerRef.value
  if (!mv || !mv.model) return

  const cfg = colorPbrMap[swatch.id] || {
    factor: [1, 1, 1, 1],
    useTexture: true,
    roughness: 0.5,
    metallic: 0.1
  }

  try {
    const materials = mv.model.materials || []
    for (const mat of materials) {
      if (!mat.pbrMetallicRoughness) continue
      const pbr = mat.pbrMetallicRoughness

      // Save initial texture if not already stored
      if (!originalTexture.value && pbr.baseColorTexture?.texture) {
        originalTexture.value = pbr.baseColorTexture.texture
      }

      // Handle texture swap
      if (cfg.useTexture && originalTexture.value) {
        try {
          pbr.baseColorTexture?.setTexture?.(originalTexture.value)
        } catch (err) {}
      } else if (!cfg.useTexture) {
        try {
          pbr.baseColorTexture?.setTexture?.(null)
        } catch (err) {}
      }

      // Apply base color factor (linear RGBA normalized 0-1)
      if (typeof pbr.setBaseColorFactor === 'function') {
        pbr.setBaseColorFactor(cfg.factor)
      }

      // Apply roughness & metallic
      if (typeof pbr.setRoughnessFactor === 'function') {
        pbr.setRoughnessFactor(cfg.roughness)
      }
      if (typeof pbr.setMetallicFactor === 'function') {
        pbr.setMetallicFactor(cfg.metallic)
      }
    }
  } catch (e) {
    console.error('Error applying 3D model color to Para-Para:', e)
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

watch(activeView, () => {
  nextTick(() => {
    if (props.activeColor) {
      applyColorToModel(props.activeColor)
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
    mv.cameraOrbit = '45deg 65deg auto'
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

  // Apply initial active color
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
  <section id="Spesifikasi" class="w-full py-2 sm:py-4 scroll-mt-28">
    <!-- Judul Section Spesifikasi (Figma) -->
    <h2 data-reveal="fade-up" class="text-center text-xl sm:text-2xl font-bold text-slate-800 mb-8 sm:mb-10 tracking-tight">
      {{ isEn ? 'Specifications' : 'Spesifikasi' }}
    </h2>

    <!-- Key Metrics 4-Column Bar: Figma Design (Clean, Borderless, Vertical Dividers) -->
    <div
      v-if="metrics && metrics.length > 0"
      data-reveal-group="fade-up"
      data-reveal-stagger="70"
      class="mb-10 sm:mb-14 w-full"
    >
      <div class="grid grid-cols-2 md:grid-cols-4 gap-y-6 md:gap-y-0 items-center">
        <div
          v-for="(metric, idx) in metrics"
          :key="metric.label"
          class="relative flex flex-col items-center justify-center px-3 sm:px-6 text-center"
        >
          <!-- Desktop vertical divider (between all 4 items) -->
          <div
            v-if="idx > 0"
            class="hidden md:block absolute left-0 top-1/2 -translate-y-1/2 w-[1px] h-9 sm:h-10 bg-slate-300"
            aria-hidden="true"
          />
          <!-- Mobile vertical divider (between column 1 & 2) -->
          <div
            v-if="idx % 2 === 1"
            class="md:hidden absolute left-0 top-1/2 -translate-y-1/2 w-[1px] h-8 bg-slate-300"
            aria-hidden="true"
          />

          <span class="text-xs sm:text-sm font-normal sm:font-medium text-slate-700 mb-1">
            {{ metric.label }}
          </span>
          <span class="text-xl sm:text-2xl lg:text-[28px] font-bold text-[#b91c1c] tracking-tight leading-tight">
            {{ metric.value }}
          </span>
        </div>
      </div>
    </div>

    <!-- Main 2-Column Section: 3D Model Viewer (Left) + Specifications & Swatches (Right) -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 items-center">
      <!-- LEFT COLUMN: Interactive 3D Model / Photo Viewer -->
      <div data-reveal="fade-right" class="relative w-full aspect-square sm:aspect-[4/3] lg:aspect-auto lg:h-[360px] flex items-center justify-center group">
        <!-- View Mode Segmented Switcher (Top Left) -->
        <div class="absolute top-3 left-3 z-20 flex items-center bg-white/95 backdrop-blur-xs border border-slate-200/90 rounded-lg p-0.5 shadow-2xs">
          <button
            type="button"
            @click="activeView = 'profile3d'"
            class="px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all cursor-pointer focus:outline-none"
            :class="activeView === 'profile3d' ? 'bg-red-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'"
          >
            {{ isEn ? '3D Grille' : '3D Kisi-Kisi' }}
          </button>
          <button
            type="button"
            @click="activeView = 'hanger3d'"
            class="px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all cursor-pointer focus:outline-none"
            :class="activeView === 'hanger3d' ? 'bg-red-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'"
          >
            3D Hanger
          </button>
          <button
            type="button"
            @click="activeView = 'photo'"
            class="px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all cursor-pointer focus:outline-none"
            :class="activeView === 'photo' ? 'bg-red-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'"
          >
            {{ isEn ? 'Real Photo' : 'Foto Real' }}
          </button>
        </div>

        <!-- 1. 3D Model View: Para-Para Profil Kisi-Kisi -->
        <model-viewer
          v-if="activeView === 'profile3d'"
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
          camera-orbit="45deg 65deg auto"
          min-camera-orbit="auto auto auto"
          max-camera-orbit="auto auto auto"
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
              class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-sm hover:shadow border border-slate-200/90 flex items-center justify-center transition-all cursor-pointer focus:outline-none"
              :title="isEn ? 'Reset 3D View' : 'Reset Tampilan 3D'"
              :aria-label="isEn ? 'Reset Camera Position' : 'Reset Posisi Kamera'"
            >
              <RotateCcw :size="15" />
            </button>
            <button
              type="button"
              @click="toggleFullscreen"
              class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-sm hover:shadow border border-slate-200/90 flex items-center justify-center transition-all cursor-pointer focus:outline-none"
              :title="isEn ? 'Fullscreen' : 'Layar Penuh'"
              :aria-label="isEn ? 'Toggle Fullscreen' : 'Layar Penuh'"
            >
              <Maximize2 :size="15" />
            </button>
          </div>
        </model-viewer>

        <!-- 2. 3D Model View: Hanger Plafon Interlocking -->
        <model-viewer
          v-else-if="activeView === 'hanger3d'"
          ref="hangerViewerRef"
          :src="hangerModelUrl"
          alt="KENCANA Hanger Plafon 3D Model"
          camera-controls
          auto-rotate
          auto-rotate-delay="1500"
          rotation-per-second="18deg"
          shadow-intensity="1"
          shadow-softness="0.75"
          exposure="1.08"
          camera-orbit="30deg 60deg auto"
          touch-action="pan-y"
          ar
          interaction-prompt="none"
          class="w-full h-full bg-transparent focus:outline-none"
          style="--poster-color: transparent;"
        >
          <!-- Controls: Fullscreen -->
          <div class="absolute bottom-3 right-3 z-10 flex items-center gap-1.5">
            <button
              type="button"
              @click="toggleFullscreen"
              class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-sm hover:shadow border border-slate-200/90 flex items-center justify-center transition-all cursor-pointer focus:outline-none"
              :title="isEn ? 'Fullscreen' : 'Layar Penuh'"
              :aria-label="isEn ? 'Toggle Fullscreen' : 'Layar Penuh'"
            >
              <Maximize2 :size="15" />
            </button>
          </div>
        </model-viewer>

        <!-- 3. Photo View: Clean Studio Render matching Active Color -->
        <div v-else class="w-full h-full flex items-center justify-center p-6">
          <Transition name="fade" mode="out-in">
            <img
              :key="activeColor.id"
              :src="activeColor.renderImage"
              :alt="isEn ? `KENCANA Para-Para color ${activeColor.name}` : `KENCANA Para-Para warna ${activeColor.name}`"
              class="w-auto max-h-[85%] max-w-[85%] object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
            />
          </Transition>
        </div>

        <!-- Current Color Badge Overlay (Bottom Left) -->
        <div class="absolute bottom-3 left-3 bg-white/90 backdrop-blur-xs border border-slate-200/80 rounded-lg px-2.5 py-1 flex items-center gap-1.5 shadow-2xs z-10">
          <span class="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0" :style="{ backgroundImage: `url(${activeColor.bgPattern})`, backgroundSize: 'cover' }"></span>
          <span class="text-[11px] font-semibold text-slate-700">
            {{ activeColor.name }}
          </span>
        </div>
      </div>

      <!-- RIGHT COLUMN: Real Typography Specifications & Color Selector -->
      <div data-reveal="fade-left" data-reveal-delay="100" class="flex flex-col justify-center space-y-5 sm:space-y-6">
        <!-- Parameter Specifications (Clean Typography) -->
        <div v-if="materialSpecs && materialSpecs.length" class="space-y-3.5 sm:space-y-4">
          <div
            v-for="item in materialSpecs"
            :key="item.label"
          >
            <div class="text-xs sm:text-sm font-normal text-slate-500 mb-0.5">
              {{ item.label }}
            </div>
            <div class="text-lg sm:text-xl font-bold text-slate-900 tracking-tight leading-snug">
              {{ item.value }}
            </div>
            <div v-if="item.sublabel" class="text-[11px] sm:text-xs text-slate-500 font-normal mt-0.5">
              {{ item.sublabel }}
            </div>
          </div>
        </div>

        <!-- 4. Interactive Color Swatches Row -->
        <div class="pt-1">
          <div class="flex items-center gap-2.5 sm:gap-3 flex-wrap">
            <span class="text-xs font-bold text-slate-700 shrink-0">
              {{ isEn ? 'Color' : 'Warna' }}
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
                  :aria-label="isEn ? `Select color ${swatch.name}` : `Pilih warna ${swatch.name}`"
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
              {{ isEn ? '*Colors upon request' : '*Warna sesuai pemesanan' }}
            </span>
            <span class="text-[11px] font-semibold text-slate-600 truncate max-w-[180px]">
              {{ activeColor.name }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Technical Specifications Display (2 Cards: Profile & Hanger) in Real HTML Text -->
    <div data-reveal-group="fade-up" data-reveal-stagger="90" class="mt-8 sm:mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
      <!-- Profile Specs Card in Real HTML Text -->
      <div
        class="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-2xs flex flex-col justify-between group hover:border-red-200 hover:shadow-sm transition-all"
      >
        <div>
          <div class="flex items-center justify-between mb-4">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-500">
              {{ isEn ? 'Grille Profile Dimensions' : 'Dimensi Profil Kisi-Kisi' }}
            </span>
            <span class="text-[11px] font-semibold text-red-600 bg-red-50 px-2.5 py-0.5 rounded border border-red-100/80">
              {{ isEn ? '4 Size Options' : '4 Pilihan Ukuran' }}
            </span>
          </div>

          <!-- Real HTML Typography replacing para-para-spek.png -->
          <div class="relative w-full min-h-[160px] sm:min-h-[180px] flex items-center justify-center bg-slate-50/70 rounded-xl p-4 sm:p-6 border border-slate-100">
            <div class="w-full grid grid-cols-2 divide-x divide-slate-300 text-center">
              <div class="px-2 sm:px-4 flex flex-col justify-center">
                <span class="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">
                  {{ isEn ? 'Type' : 'Tipe' }}
                </span>
                <span class="text-base sm:text-lg lg:text-xl font-extrabold text-[#E31E24] tracking-tight leading-snug">
                  30×54 | 30×79<br class="hidden sm:inline" /> 72×24 | 114×24
                </span>
              </div>
              <div class="px-2 sm:px-4 flex flex-col justify-center">
                <span class="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">
                  {{ isEn ? 'Thickness' : 'Ketebalan' }}
                </span>
                <span class="text-base sm:text-lg lg:text-xl font-extrabold text-[#E31E24] tracking-tight leading-snug">
                  (0.35 – 0.55) mm
                </span>
              </div>
            </div>
          </div>
        </div>

        <p class="text-xs text-slate-500 mt-3 text-center">
          {{ isEn ? 'KENCANA architectural standard grille blade profile options' : 'Pilihan dimensi profil bilah kisi-kisi standar arsitektural KENCANA' }}
        </p>
      </div>

      <!-- Hanger Specs Card in Real HTML Text -->
      <div
        class="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/90 shadow-2xs flex flex-col justify-between group hover:border-red-200 hover:shadow-sm transition-all"
      >
        <div>
          <div class="flex items-center justify-between mb-4">
            <span class="text-xs font-bold uppercase tracking-wider text-slate-500">
              {{ isEn ? 'Ceiling Hanger Frame' : 'Rangka Hanger Plafon' }}
            </span>
            <span class="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-100/80">
              {{ isEn ? 'Thickness 0.75 mm' : 'Tebal 0.75 mm' }}
            </span>
          </div>

          <!-- Real HTML Typography replacing hanger-spek.png -->
          <div class="relative w-full min-h-[160px] sm:min-h-[180px] flex items-center justify-center bg-slate-50/70 rounded-xl p-4 sm:p-6 border border-slate-100">
            <div class="w-full grid grid-cols-3 divide-x divide-slate-300 text-center">
              <div class="px-1.5 sm:px-3 flex flex-col justify-center">
                <span class="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">
                  {{ isEn ? 'Type' : 'Tipe' }}
                </span>
                <span class="text-sm sm:text-base lg:text-lg font-extrabold text-[#E31E24] tracking-tight">
                  (31×35) mm
                </span>
              </div>
              <div class="px-1.5 sm:px-3 flex flex-col justify-center">
                <span class="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">
                  {{ isEn ? 'Length' : 'Panjang' }}
                </span>
                <span class="text-sm sm:text-base lg:text-lg font-extrabold text-[#E31E24] tracking-tight">
                  Custom
                </span>
              </div>
              <div class="px-1.5 sm:px-3 flex flex-col justify-center">
                <span class="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1.5">
                  {{ isEn ? 'Thickness' : 'Ketebalan' }}
                </span>
                <span class="text-sm sm:text-base lg:text-lg font-extrabold text-[#E31E24] tracking-tight">
                  0.75 mm
                </span>
              </div>
            </div>
          </div>
        </div>

        <p class="text-xs text-slate-500 mt-3 text-center">
          {{ isEn ? 'Precision hanger profile with interlocking lock without visible screws' : 'Profil hanger presisi dengan kuncian interlocking tanpa baut sekrup' }}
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
