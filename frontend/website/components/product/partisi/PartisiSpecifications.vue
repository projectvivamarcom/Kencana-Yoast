<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { Maximize2, RotateCcw } from 'lucide-vue-next'
import type { ColorSwatchItem } from '~/types/product'
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'

const { t, locale } = useI18n()

const formatMetricValue = (val?: string) => {
  if (!val) return ''
  const trimmed = val.trim()
  if (/sesuai\s+pesanan.*ros/i.test(trimmed)) {
    return 'Custom'
  }
  return translateProductText(trimmed, locale.value)
}

export interface PartisiMetric {
  label: string
  value: string
}

export interface PartisiCoreSpec {
  label: string
  value: string
  isHighlight?: boolean
}

const props = withDefaults(
  defineProps<{
    metrics: PartisiMetric[]
    coreSpecs: PartisiCoreSpec[]
    model3dUrl?: string
    has3dModel?: boolean
    productImage?: string
    visualBadgeText?: string
    swatches: ColorSwatchItem[]
    materialName?: string
    materialSub?: string
    sni?: string
  }>(),
  {
    has3dModel: true,
    visualBadgeText: 'Visual Produk Resmi',
    materialName: 'Zinium G550',
    materialSub: 'Tegangan leleh minimum 5500 kg/cm² (Baja Mutu Tinggi)',
    sni: '4096:2007 & SNI 8399:2017'
  }
)

const modelViewerRef = ref<any>(null)
const isModelLoaded = ref(false)

// Select default swatch: prefer 'netral-zinium', otherwise the last or first swatch
const defaultSwatch = props.swatches.find(s => s.id === 'netral-zinium') || props.swatches[props.swatches.length - 1] || props.swatches[0]
const activeSwatch = ref<ColorSwatchItem>(defaultSwatch)
const hoveredSwatch = ref<ColorSwatchItem | null>(null)

interface ColorVariantData {
  factor: [number, number, number, number]
  roughness: number
  metallic: number
}

// Zinium color calibration for PBR model viewer
const colorConfig: Record<string, ColorVariantData> = {
  'biru-bromo': {
    factor: [0.12, 0.28, 0.58, 1.0],
    roughness: 0.38,
    metallic: 0.15
  },
  'hijau-borneo': {
    factor: [0.15, 0.45, 0.25, 1.0],
    roughness: 0.38,
    metallic: 0.15
  },
  'merah-merapi': {
    factor: [0.55, 0.12, 0.12, 1.0],
    roughness: 0.38,
    metallic: 0.15
  },
  'merah-carita': {
    factor: [0.72, 0.15, 0.15, 1.0],
    roughness: 0.38,
    metallic: 0.15
  },
  'coklat-toraja': {
    factor: [0.42, 0.26, 0.18, 1.0],
    roughness: 0.42,
    metallic: 0.15
  },
  'coklat-bengkalis': {
    factor: [0.42, 0.26, 0.18, 1.0],
    roughness: 0.42,
    metallic: 0.15
  },
  'hitam-rumbai': {
    factor: [0.22, 0.22, 0.24, 1.0],
    roughness: 0.35,
    metallic: 0.45
  },
  'abu-abu': {
    factor: [0.45, 0.45, 0.48, 1.0],
    roughness: 0.35,
    metallic: 0.3
  },
  'netral-zinium': {
    factor: [0.88, 0.89, 0.90, 1.0],
    roughness: 0.3,
    metallic: 0.7
  }
}

const applyColorToModel = (swatch: ColorSwatchItem) => {
  activeSwatch.value = swatch
  const mv = modelViewerRef.value
  if (!mv || !mv.model) return

  const cfg = colorConfig[swatch.id] || { factor: [0.88, 0.89, 0.90, 1.0], roughness: 0.3, metallic: 0.7 }

  try {
    const materials = mv.model.materials || []
    for (const m of materials) {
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
    console.error('Error applying 3D model color to Partisi:', e)
  }
}

const selectSwatch = (swatch: ColorSwatchItem) => {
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
    <!-- Judul Section Spesifikasi (Figma) -->
    <h2 data-reveal="fade-up" class="text-center text-xl sm:text-2xl font-bold text-slate-800 mb-8 sm:mb-10 tracking-tight">
      {{ t('product_page.specs') || (locale === 'en' ? 'Specifications' : 'Spesifikasi') }}
    </h2>

    <!-- Key Metrics 4-Column Bar: Figma Design (Clean, Borderless, Vertical Dividers, Straight Aligned) -->
    <div
      v-if="metrics && metrics.length > 0"
      data-reveal-group="fade-up"
      data-reveal-stagger="70"
      class="mb-10 sm:mb-14 w-full"
    >
      <div class="grid grid-cols-2 md:grid-cols-4 gap-y-6 md:gap-y-0 items-stretch">
        <div
          v-for="(metric, idx) in metrics"
          :key="metric.label"
          class="relative flex flex-col items-center justify-start px-2 sm:px-4 text-center h-full"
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

          <span class="text-xs sm:text-sm font-normal sm:font-medium text-slate-700 mb-1.5 min-h-[18px] sm:min-h-[20px] flex items-center justify-center text-center">
            {{ translateProductText(metric.label, locale) }}
          </span>
          <span class="text-base sm:text-lg lg:text-xl xl:text-2xl font-bold text-[#b91c1c] tracking-tight leading-tight">
            {{ formatMetricValue(metric.value) }}
          </span>
        </div>
      </div>
    </div>

    <!-- Main 2-Column Section: 3D Model Viewer (Left) + Specifications & Swatches (Right) -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 items-center">
      <!-- LEFT COLUMN: Interactive 3D Model Viewer OR Product Visual Showcase -->
      <div data-reveal="fade-right" class="relative w-full aspect-square sm:aspect-[4/3] lg:aspect-auto lg:h-[380px] flex items-center justify-center">
        <model-viewer
          v-if="has3dModel && model3dUrl"
          ref="modelViewerRef"
          :src="model3dUrl"
          loading="eager"
          :alt="`3D Model ${materialName} KENCANA`"
          camera-controls
          auto-rotate
          auto-rotate-delay="1500"
          rotation-per-second="18deg"
          shadow-intensity="1"
          shadow-softness="0.75"
          exposure="1.15"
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
              :title="locale === 'en' ? 'Reset 3D View' : 'Reset Tampilan 3D'"
              :aria-label="locale === 'en' ? 'Reset Camera Position' : 'Reset Tampilan Kamera'"
            >
              <RotateCcw :size="15" />
            </button>
            <button
              type="button"
              @click="toggleFullscreen"
              class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-sm hover:shadow border border-slate-200/90 flex items-center justify-center transition-all cursor-pointer focus:outline-none"
              :title="locale === 'en' ? 'Fullscreen' : 'Layar Penuh'"
              :aria-label="locale === 'en' ? 'Toggle Fullscreen' : 'Layar Penuh'"
            >
              <Maximize2 :size="16" />
            </button>
          </div>
        </model-viewer>

        <!-- Product Image Showcase when 3D model is not available -->
        <div
          v-else
          class="w-full h-full flex flex-col items-center justify-center p-6 sm:p-8 group relative"
        >
          <img
            :src="productImage || '/assets/img/8-KF-620.webp'"
            :alt="`Visual ${materialName} KENCANA`"
            class="max-h-[300px] w-auto object-contain transition-transform duration-500 group-hover:scale-105"
            loading="eager"
          />
          <div class="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-white/90 backdrop-blur-xs border border-slate-200/80 shadow-xs text-[10px] font-bold text-slate-600 tracking-wider">
            {{ visualBadgeText || (locale === 'en' ? 'Official Product Visual' : 'Visual Produk Resmi') }}
          </div>
        </div>
      </div>

      <!-- RIGHT COLUMN: Real Typography Specifications & Color Selector -->
      <div data-reveal="fade-left" data-reveal-delay="100" class="flex flex-col justify-center space-y-4 sm:space-y-5">
        <!-- 1. Material -->
        <div v-if="materialName">
          <span class="text-[11px] sm:text-xs font-semibold text-slate-500 tracking-wider block mb-0.5">
            Material
          </span>
          <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {{ materialName }}
          </h2>
          <p class="text-xs text-slate-500 font-medium">
            {{ translateProductText(materialSub || '', locale) }}
          </p>
        </div>

        <!-- 2. SNI Material -->
        <div v-if="sni">
          <span class="text-[11px] sm:text-xs font-semibold text-slate-500 tracking-wider block mb-0.5">
            {{ locale === 'en' ? 'Material Standard' : 'SNI Material' }}
          </span>
          <div class="text-xl sm:text-2xl font-bold font-figtree text-slate-900 tracking-tight">
            {{ sni }}
          </div>
        </div>

        <!-- 3. Parameter Specifications (Clean Typography) -->
        <div v-if="coreSpecs && coreSpecs.length" class="space-y-3.5 sm:space-y-4">
          <div
            v-for="spec in coreSpecs"
            :key="spec.label"
          >
            <div class="text-xs sm:text-sm font-normal text-slate-500 mb-0.5">
              {{ translateProductText(spec.label, locale) }}
            </div>
            <div class="text-lg sm:text-xl font-bold text-slate-900 tracking-tight leading-snug">
              {{ translateProductText(spec.value, locale) }}
            </div>
          </div>
        </div>

        <!-- 4. Interactive Color Swatches Row -->
        <div v-if="swatches && swatches.length > 0" class="pt-1">
          <div v-if="activeSwatch" class="text-lg sm:text-xl font-bold text-slate-900 tracking-tight leading-snug mb-2">
            {{ activeSwatch.name }}
          </div>
          <div class="flex items-center gap-2.5 sm:gap-3 flex-wrap">
            <span class="text-xs font-bold text-slate-700 shrink-0">
              {{ locale === 'en' ? 'Color' : 'Warna' }}
            </span>

            <!-- Rounded Pill Capsule holding the circular swatches -->
            <div class="inline-flex items-center justify-center gap-2 bg-slate-100/90 border border-slate-200/80 rounded-full px-3 py-2 shadow-inner">
              <div
                v-for="swatch in swatches"
                :key="swatch.id"
                class="relative group flex items-center justify-center"
                @mouseenter="hoveredSwatch = swatch"
                @mouseleave="hoveredSwatch = null"
                @click="selectSwatch(swatch)"
              >
                <button
                  type="button"
                  class="w-5 h-5 sm:w-6 sm:h-6 rounded-full overflow-hidden transition-all duration-200 cursor-pointer relative shrink-0 focus:outline-none flex items-center justify-center leading-none"
                  :class="[
                    activeSwatch?.id === swatch.id
                      ? 'ring-2 ring-red-600 ring-offset-1 scale-110 shadow-sm border border-transparent'
                      : 'hover:scale-110 hover:shadow-xs border border-black/10'
                  ]"
                  :aria-label="`${locale === 'en' ? 'Select color' : 'Pilih warna'} ${swatch.name}`"
                >
                  <img
                    :src="swatch.bgPattern"
                    :alt="swatch.name"
                    class="w-full h-full object-cover block"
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
                  <!-- Tooltip Arrow -->
                  <div class="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-white rotate-45 border-b border-r border-slate-200"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Color Footnote -->
          <div class="mt-2">
            <span class="text-[11px] text-slate-400 italic font-medium block">
              {{ locale === 'en' ? '*Colors available upon request' : '*Warna sesuai pemesanan' }}
            </span>
          </div>
        </div>
      </div>
    </div>

    
  </section>
</template>

