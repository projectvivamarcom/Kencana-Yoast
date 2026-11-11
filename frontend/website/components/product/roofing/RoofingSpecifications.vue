<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { Maximize2, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import type { ColorSwatchItem } from '~/types/product'
import { useI18n } from '~/composables/useI18n'

const { t, locale } = useI18n()

export interface Model3dItem {
  id?: string
  name: string
  nameEn?: string
  sublabel?: string
  sublabelEn?: string
  url: string
  specDetails?: SpecItem[]
}

import { translateProductText, formatSpecValue } from '~/utils/productTranslations'

const translateLabel = (text?: string): string => {
  if (!text || locale.value !== 'en') return text || ''
  return translateProductText(text, locale.value)
}

const translateValue = (text?: string, label?: string): string => {
  if (!text) return ''
  const translated = translateProductText(text, locale.value)
  return formatSpecValue(translated, label)
}

const formatMetricValue = (val?: string): string => {
  if (!val) return ''
  let trimmed = val.trim()
  if (/sesuai\s+pesanan.*ros/i.test(trimmed)) {
    return 'Custom'
  }
  if (trimmed.includes(' | ') && /\d+\s*x\s*\d+/i.test(trimmed)) {
    trimmed = trimmed.replace(/\s*\|\s*/g, '\n')
  }
  return translateValue(trimmed)
}

interface MetricItem {
  label: string
  value: string
}

interface SpecEntry {
  value: string
  sublabel?: string
  note?: string
}

export interface SpecItem {
  label: string
  value?: string
  sublabel?: string
  sublabelClass?: string
  highlight?: boolean
  entries?: SpecEntry[]
  note?: string
}

const props = withDefaults(
  defineProps<{
    materialName?: string
    materialSub?: string
    sni?: string
    cleanTypography?: boolean
    cameraOrbit?: string
    specDetails: SpecItem[]
    model3dUrl: string
    models3d?: Model3dItem[]
    activeModelIndex?: number
    swatches: ColorSwatchItem[]
    metrics?: MetricItem[]
  }>(),
  {
    cleanTypography: true,
    metrics: () => [],
    models3d: () => []
  }
)

const emit = defineEmits<{
  (e: 'update:activeModelIndex', index: number): void
}>()

const internalModelIndex = ref(props.activeModelIndex ?? 0)

watch(
  () => props.activeModelIndex,
  (newVal) => {
    if (newVal !== undefined && newVal !== internalModelIndex.value) {
      internalModelIndex.value = newVal
    }
  }
)

const activeModelIndex = computed({
  get: () => internalModelIndex.value,
  set: (val: number) => {
    internalModelIndex.value = val
    emit('update:activeModelIndex', val)
  }
})

const hasMultipleModels = computed(() => {
  return Array.isArray(props.models3d) && props.models3d.length > 1
})

const currentModelItem = computed<Model3dItem | null>(() => {
  if (props.models3d && props.models3d.length > 0) {
    const idx = Math.min(Math.max(0, activeModelIndex.value), props.models3d.length - 1)
    return props.models3d[idx]
  }
  return null
})

const activeModel3dUrl = computed(() => {
  return currentModelItem.value?.url || props.model3dUrl
})

const effectiveSpecDetails = computed(() => {
  let specs: SpecItem[] = []
  if (currentModelItem.value?.specDetails && currentModelItem.value.specDetails.length > 0) {
    specs = currentModelItem.value.specDetails
  } else {
    specs = props.specDetails || []
  }

  if (!props.metrics || !props.metrics.length) return specs

  const metricLabels = new Set(
    props.metrics.map(m => m.label?.trim().toLowerCase()).filter(Boolean)
  )

  return specs.filter(item => {
    if (!item.label) return true
    const l = item.label.trim().toLowerCase()
    if (metricLabels.has(l)) return false
    if ((l === 'panjang max' || l === 'panjang maksimum' || l === 'panjang') &&
        [...metricLabels].some(ml => ml.includes('panjang'))) {
      return false
    }
    if ((l === 'ketebalan' || l === 'tebal') &&
        [...metricLabels].some(ml => ml.includes('tebal') || ml.includes('thick'))) {
      return false
    }
    if ((l === 'ukuran' || l === 'dimensi') &&
        [...metricLabels].some(ml => ml.includes('ukuran') || ml.includes('dimensi'))) {
      return false
    }
    return true
  })
})

const prevModel = () => {
  if (!props.models3d || props.models3d.length <= 1) return
  if (activeModelIndex.value > 0) {
    activeModelIndex.value--
  } else {
    activeModelIndex.value = props.models3d.length - 1
  }
}

const nextModel = () => {
  if (!props.models3d || props.models3d.length <= 1) return
  if (activeModelIndex.value < props.models3d.length - 1) {
    activeModelIndex.value++
  } else {
    activeModelIndex.value = 0
  }
}

const selectModel = (idx: number) => {
  if (!props.models3d || idx < 0 || idx >= props.models3d.length) return
  activeModelIndex.value = idx
}

const modelViewerRef = ref<any>(null)
const isModelLoaded = ref(false)

const defaultNeutralSwatch: ColorSwatchItem = {
  id: 'netral-zinium',
  name: 'Netral',
  bgPattern: '/assets/roofing-walling/atap/swatch-clean-netral-zinium.png',
  maskImage: '/assets/struktural/swatch-netral.png',
  hex: '#CBD5E0',
  description: 'Warna Netral Alami Zinium KENCANA'
}

// Ensure even products only available in neutral still render a clean single neutral swatch palette
const effectiveSwatches = computed<ColorSwatchItem[]>(() => {
  if (props.swatches && props.swatches.length > 0) {
    return props.swatches
  }
  return [defaultNeutralSwatch]
})

// Select default swatch: prefer 'netral-zinium' (Silver) or 'putih-doff', otherwise first available
const defaultSwatch = computed<ColorSwatchItem>(() => {
  return (
    effectiveSwatches.value.find(s => s.id === 'netral-zinium') ||
    effectiveSwatches.value.find(s => s.id === 'netral') ||
    effectiveSwatches.value.find(s => s.id === 'putih-doff') ||
    effectiveSwatches.value[0] ||
    defaultNeutralSwatch
  )
})

const activeSwatch = ref<ColorSwatchItem>(defaultSwatch.value)
const hoveredSwatch = ref<ColorSwatchItem | null>(null)

// Watch effectiveSwatches changes
watch(
  effectiveSwatches,
  () => {
    activeSwatch.value = defaultSwatch.value
  },
  { immediate: true }
)

interface ColorVariantData {
  factor: [number, number, number, number]
  roughness: number
  metallic: number
}

// 7 Zinium Color configurations & uPVC colors (Calibrated linear PBR factors)
const colorConfig: Record<string, ColorVariantData> = {
  // Biru Bromo: Vivid Royal Blue
  'biru-bromo': {
    factor: [0.06, 0.42, 0.95, 1.0],
    roughness: 0.35,
    metallic: 0.15
  },
  // Biru Laut: Fresh Cerulean / Sky Blue (#489cc9)
  'biru-laut': {
    factor: [0.28, 0.61, 0.85, 1.0],
    roughness: 0.35,
    metallic: 0.15
  },
  // Hijau Borneo: Fresh Emerald Green
  'hijau-borneo': {
    factor: [0.08, 0.72, 0.25, 1.0],
    roughness: 0.35,
    metallic: 0.15
  },
  // Merah Merapi: Bold Crimson Red
  'merah-merapi': {
    factor: [0.85, 0.08, 0.08, 1.0],
    roughness: 0.35,
    metallic: 0.15
  },
  // Merah Carita: Bright Coral Scarlet
  'merah-carita': {
    factor: [0.98, 0.22, 0.18, 1.0],
    roughness: 0.35,
    metallic: 0.15
  },
  // Coklat Bengkalis / Toraja: Warm Rich Chocolate Brown
  'coklat-bengkalis': {
    factor: [0.55, 0.30, 0.16, 1.0],
    roughness: 0.42,
    metallic: 0.18
  },
  'coklat-toraja': {
    factor: [0.55, 0.30, 0.16, 1.0],
    roughness: 0.42,
    metallic: 0.18
  },
  // Hitam Rumbai: Dark Slate / Charcoal Black
  'hitam-rumbai': {
    factor: [0.22, 0.22, 0.24, 1.0],
    roughness: 0.35,
    metallic: 0.45
  },
  // Abu-Abu Metalik (supports 'abu-abu', 'abu-abu-metalik', and 'hitam-rumbai')
  'abu-abu': {
    factor: [0.45, 0.48, 0.52, 1.0],
    roughness: 0.32,
    metallic: 0.55
  },
  'abu-abu-metalik': {
    factor: [0.45, 0.48, 0.52, 1.0],
    roughness: 0.32,
    metallic: 0.55
  },
  // Netral Zinium: Natural Galvanized Spangle Steel
  'netral-zinium': {
    factor: [1.0, 1.0, 1.0, 1.0],
    roughness: 0.5,
    metallic: 0.5
  },
  // uPVC Colors
  'putih-doff': {
    factor: [1.0, 1.0, 1.0, 1.0],
    roughness: 0.6,
    metallic: 0.02
  },
  'biru-doff': {
    factor: [0.15, 0.45, 0.90, 1.0],
    roughness: 0.5,
    metallic: 0.05
  },
  'biru': {
    factor: [0.15, 0.45, 0.90, 1.0],
    roughness: 0.5,
    metallic: 0.05
  },
  'semi-transparan': {
    factor: [0.92, 0.95, 1.0, 0.85],
    roughness: 0.2,
    metallic: 0.1
  }
}

// Store original material properties from the GLB
const originalMaterials = new Map<number, { factor: number[]; roughness: number; metallic: number }>()

const isGlbModel = computed(() => {
  const url = activeModel3dUrl.value
  return typeof url === 'string' && url.toLowerCase().endsWith('.glb')
})

const applyColorToModel = (swatch: ColorSwatchItem) => {
  activeSwatch.value = swatch
  const mv = modelViewerRef.value
  if (!mv || !mv.model) return

  const materials = mv.model.materials || []
  if (!materials.length) return

  // If restoring to Netral Zinium, restore authentic original material values
  if (swatch.id === 'netral-zinium' || swatch.id === 'netral' || swatch.id === 'putih-doff') {
    for (let i = 0; i < materials.length; i++) {
      const m = materials[i]
      const orig = originalMaterials.get(i)
      const isStoneCoated = (orig?.roughness ?? 0.5) >= 0.8
      if (orig && m.pbrMetallicRoughness) {
        if (typeof m.pbrMetallicRoughness.setBaseColorFactor === 'function') {
          m.pbrMetallicRoughness.setBaseColorFactor(isStoneCoated ? [0.82, 0.82, 0.84, 1.0] : orig.factor)
        }
        if (typeof m.pbrMetallicRoughness.setRoughnessFactor === 'function') {
          m.pbrMetallicRoughness.setRoughnessFactor(orig.roughness)
        }
        if (typeof m.pbrMetallicRoughness.setMetallicFactor === 'function') {
          m.pbrMetallicRoughness.setMetallicFactor(orig.metallic)
        }
      }
    }
    return
  }

  // Apply color configuration
  const cfg = colorConfig[swatch.id]
  if (!cfg) return

  try {
    for (let i = 0; i < materials.length; i++) {
      const m = materials[i]
      const orig = originalMaterials.get(i)
      const isStoneCoated = (orig?.roughness ?? 0.5) >= 0.8

      if (m.pbrMetallicRoughness) {
        if (typeof m.pbrMetallicRoughness.setBaseColorFactor === 'function') {
          m.pbrMetallicRoughness.setBaseColorFactor(cfg.factor)
        }
        if (typeof m.pbrMetallicRoughness.setRoughnessFactor === 'function') {
          m.pbrMetallicRoughness.setRoughnessFactor(isStoneCoated ? (orig?.roughness ?? 0.90) : cfg.roughness)
        }
        if (typeof m.pbrMetallicRoughness.setMetallicFactor === 'function') {
          m.pbrMetallicRoughness.setMetallicFactor(isStoneCoated ? (orig?.metallic ?? 0.05) : cfg.metallic)
        }
      }
    }
  } catch (e) {
    console.error('Error applying color to 3D model:', e)
  }
}

const selectSwatch = (swatch: ColorSwatchItem) => {
  applyColorToModel(swatch)
}

const handleModelLoad = () => {
  isModelLoaded.value = true
  const mv = modelViewerRef.value
  if (!mv || !mv.model) return

  const materials = mv.model.materials || []
  originalMaterials.clear()
  for (let i = 0; i < materials.length; i++) {
    const m = materials[i]
    if (m.pbrMetallicRoughness) {
      const origFactor = m.pbrMetallicRoughness.baseColorFactor ? [...m.pbrMetallicRoughness.baseColorFactor] : [1, 1, 1, 1]
      const origRoughness = m.pbrMetallicRoughness.roughnessFactor ?? 0.5
      const origMetallic = m.pbrMetallicRoughness.metallicFactor ?? 0.5
      originalMaterials.set(i, {
        factor: origFactor,
        roughness: origRoughness,
        metallic: origMetallic
      })
    }
  }

  // Only apply custom color if user selected something other than default netral
  if (activeSwatch.value && activeSwatch.value.id !== 'netral-zinium' && activeSwatch.value.id !== 'netral' && activeSwatch.value.id !== 'putih-doff') {
    applyColorToModel(activeSwatch.value)
  }
}

onMounted(() => {
  nextTick(() => {
    const mv = modelViewerRef.value
    if (mv) {
      if (mv.loaded) {
        handleModelLoad()
      } else {
        mv.addEventListener('load', handleModelLoad)
      }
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

watch(activeModelIndex, () => {
  isModelLoaded.value = false
  nextTick(() => {
    resetCamera()
  })
})
</script>

<template>
  <section id="Spesifikasi" class="w-full py-2 sm:py-4 scroll-mt-28 lg:scroll-mt-36">
    <!-- Judul Section Spesifikasi (Figma) -->
    <h2 data-reveal="fade-up" class="text-center text-xl sm:text-2xl font-bold text-slate-800 mb-6 sm:mb-8 tracking-tight">
      {{ t('product_page.specs') || (locale === 'en' ? 'Specifications' : 'Spesifikasi') }}
    </h2>

    <!-- 1. Key Metrics 4-Column Bar: Figma Design (Clean, Borderless, Vertical Dividers, Straight Aligned) -->
    <div
      v-if="metrics && metrics.length > 0"
      data-reveal-group="fade-up"
      data-reveal-stagger="70"
      class="mb-8 sm:mb-10 w-full max-w-4xl mx-auto"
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
            class="hidden md:block absolute left-0 top-1/2 -translate-y-1/2 w-[1px] h-8 sm:h-9 bg-slate-200"
            aria-hidden="true"
          />
          <!-- Mobile vertical divider (between column 1 & 2) -->
          <div
            v-if="idx % 2 === 1"
            class="md:hidden absolute left-0 top-1/2 -translate-y-1/2 w-[1px] h-7 bg-slate-200"
            aria-hidden="true"
          />

          <span class="text-xs sm:text-[13px] font-normal sm:font-medium text-slate-600 mb-1.5 min-h-[18px] sm:min-h-[20px] flex items-center justify-center text-center">
            {{ translateLabel(metric.label) }}
          </span>
          <span class="text-base sm:text-lg lg:text-xl xl:text-2xl font-bold text-[#C90000] tracking-tight leading-tight whitespace-pre-line">
            {{ formatMetricValue(metric.value) }}
          </span>
        </div>
      </div>
    </div>

    <!-- 2. Main 2-Column Section: 3D Model Viewer (Left) + Specifications & Swatches (Right) -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 items-center">
      <!-- LEFT COLUMN: Interactive 3D Model Viewer or 3D Render Image -->
      <div data-reveal="fade-right" class="flex flex-col gap-2.5 w-full">
        <div class="relative w-full aspect-square sm:aspect-[4/3] lg:aspect-auto lg:h-[360px] flex items-center justify-center group/viewer">
          
          <!-- Slide Navigation: Prev Button (Left) -->
          <button
            v-if="hasMultipleModels"
            type="button"
            @click="prevModel"
            class="absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 hover:bg-[#C90000] text-slate-700 hover:text-white shadow-md hover:shadow-lg border border-slate-200/90 flex items-center justify-center transition-all duration-200 cursor-pointer focus:outline-none group active:scale-90 hover:scale-105"
            :title="locale === 'en' ? 'Previous 3D Model' : 'Model 3D Sebelumnya'"
            :aria-label="locale === 'en' ? 'Previous 3D Model' : 'Model 3D Sebelumnya'"
          >
            <ChevronLeft class="w-5 h-5 transition-transform group-hover:-translate-x-0.5" />
          </button>

          <!-- Slide Navigation: Next Button (Right) -->
          <button
            v-if="hasMultipleModels"
            type="button"
            @click="nextModel"
            class="absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 hover:bg-[#C90000] text-slate-700 hover:text-white shadow-md hover:shadow-lg border border-slate-200/90 flex items-center justify-center transition-all duration-200 cursor-pointer focus:outline-none group active:scale-90 hover:scale-105"
            :title="locale === 'en' ? 'Next 3D Model' : 'Model 3D Berikutnya'"
            :aria-label="locale === 'en' ? 'Next 3D Model' : 'Model 3D Berikutnya'"
          >
            <ChevronRight class="w-5 h-5 transition-transform group-hover:translate-x-0.5" />
          </button>

          <!-- Loading overlay when model is downloading / rendering -->
          <div
            v-if="!isModelLoaded && isGlbModel"
            class="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/80 backdrop-blur-[2px] transition-opacity duration-300 pointer-events-none"
          >
            <div class="w-8 h-8 rounded-full border-2 border-[#C90000] border-t-transparent animate-spin mb-2"></div>
            <span class="text-xs text-slate-600 font-medium tracking-wide">
              {{ locale === 'en' ? 'Loading 3D Model...' : 'Memuat Model 3D...' }}
            </span>
          </div>

          <!-- Bottom Center Pagination Dots -->
          <div
            v-if="hasMultipleModels"
            class="absolute bottom-2.5 sm:bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 bg-white/90 backdrop-blur-xs px-2.5 py-1.5 rounded-full border border-slate-200/80 shadow-xs"
          >
            <button
              v-for="(model, idx) in models3d"
              :key="idx"
              type="button"
              @click="selectModel(idx)"
              class="h-1.5 rounded-full transition-all duration-300 focus:outline-none cursor-pointer"
              :class="idx === activeModelIndex ? 'w-5 bg-[#C90000]' : 'w-1.5 bg-slate-300 hover:bg-slate-400'"
              :title="locale === 'en' ? (model.nameEn || model.name) : model.name"
            />
          </div>

          <!-- If GLB 3D model is provided -->
          <model-viewer
            v-if="isGlbModel"
            ref="modelViewerRef"
            :src="activeModel3dUrl"
            loading="eager"
            @load="handleModelLoad"
            :alt="currentModelItem?.name || materialName || '3D Model KENCANA'"
            autoplay
            camera-controls
            auto-rotate
            auto-rotate-delay="1500"
            rotation-per-second="18deg"
            shadow-intensity="1"
            shadow-softness="0.75"
            exposure="1.15"
            :camera-orbit="cameraOrbit || '40deg 60deg auto'"
            min-camera-orbit="auto auto auto"
            max-camera-orbit="auto auto auto"
            touch-action="pan-y"
            ar
            interaction-prompt="none"
            class="w-full h-full bg-transparent focus:outline-none cursor-grab active:cursor-grabbing"
            style="--poster-color: transparent;"
          >
            <!-- Bottom-Right Controls: Reset Camera & Fullscreen Button -->
            <div class="absolute bottom-2.5 right-2.5 sm:bottom-3 sm:right-3 z-10 flex items-center gap-1.5">
              <button
                type="button"
                @click="resetCamera"
                class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-sm hover:shadow border border-slate-200/90 flex items-center justify-center transition-all cursor-pointer focus:outline-none"
                :title="t('roofing_shared.reset_3d')"
                :aria-label="t('roofing_shared.reset_3d')"
              >
                <RotateCcw :size="15" />
              </button>
              <button
                type="button"
                @click="toggleFullscreen"
                class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-sm hover:shadow border border-slate-200/90 flex items-center justify-center transition-all cursor-pointer focus:outline-none"
                :title="t('roofing_shared.fullscreen')"
                :aria-label="t('roofing_shared.fullscreen')"
              >
                <Maximize2 :size="16" />
              </button>
            </div>
          </model-viewer>

          <!-- Fallback 3D Isometric Render Display (for products without GLB) -->
          <div v-else class="relative w-full h-full flex items-center justify-center p-6 select-none group">
            <img
              :src="activeModel3dUrl"
              :alt="materialName || 'Model KENCANA'"
              class="max-w-[90%] max-h-[85%] object-contain drop-shadow-xl transition-all duration-300 hover:scale-105 cursor-zoom-in"
            />
          </div>
        </div>

        <!-- Component Selector Chips under 3D viewer (Quick Click) -->
        <div v-if="hasMultipleModels" class="flex items-center gap-1.5 overflow-x-auto py-1 px-0.5 no-scrollbar">
          <button
            v-for="(model, idx) in models3d"
            :key="idx"
            type="button"
            @click="selectModel(idx)"
            class="px-2.5 py-1 rounded-lg text-xs whitespace-nowrap transition-all duration-200 cursor-pointer border shrink-0"
            :class="idx === activeModelIndex
              ? 'bg-[#C90000] text-white border-[#C90000] shadow-xs font-semibold'
              : 'bg-white hover:bg-slate-100 text-slate-600 hover:text-slate-900 border-slate-200/90 font-medium'"
          >
            {{ locale === 'en' ? model.nameEn || model.name : model.name }}
          </button>
        </div>
      </div>

      <!-- RIGHT COLUMN: Real Typography Specifications & Color Selector (Text Code) -->
      <div data-reveal="fade-left" data-reveal-delay="100" class="flex flex-col justify-center space-y-4 sm:space-y-5">
        <!-- Active 3D Component Header (When multiple models present) -->
        <div v-if="hasMultipleModels && currentModelItem" class="pb-3 border-b border-slate-200/80">
          <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-50 text-[#C90000] text-[11px] font-semibold tracking-wide mb-1.5">
            <span class="w-1.5 h-1.5 rounded-full bg-[#C90000]"></span>
            <span>{{ locale === 'en' ? '3D Component Model' : 'Model Komponen 3D' }} ({{ activeModelIndex + 1 }}/{{ models3d.length }})</span>
          </div>
          <h3 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {{ locale === 'en' ? currentModelItem.nameEn || currentModelItem.name : currentModelItem.name }}
          </h3>
          <p v-if="currentModelItem.sublabel" class="text-xs sm:text-sm text-slate-500 mt-0.5">
            {{ locale === 'en' ? currentModelItem.sublabelEn || currentModelItem.sublabel : currentModelItem.sublabel }}
          </p>
        </div>

        <!-- Clean Typography Mode matching user reference -->
        <div v-if="cleanTypography" class="space-y-3.5 sm:space-y-4">
          <div
            v-for="(item, idx) in effectiveSpecDetails"
            :key="idx"
          >
            <div v-if="item.label" class="text-xs sm:text-sm font-normal text-slate-500 mb-0.5">
              {{ translateLabel(item.label) }}
            </div>

            <!-- Multiple entries under same label (e.g. Nok: G550 + G300) -->
            <div v-if="item.entries && item.entries.length" class="space-y-1.5 sm:space-y-2">
              <div v-for="(entry, eIdx) in item.entries" :key="eIdx">
                <div class="text-lg sm:text-xl font-bold text-slate-900 tracking-tight leading-snug">
                  {{ translateValue(entry.value) }}
                </div>
                <div v-if="entry.note" class="text-[11px] sm:text-xs text-slate-500 italic font-medium mt-0.5">
                  {{ translateValue(entry.note) }}
                </div>

              </div>
            </div>

            <!-- Single entry -->
            <template v-else>
              <div v-if="item.value" class="text-lg sm:text-xl font-bold text-slate-900 tracking-tight leading-snug">
                {{ translateValue(item.value) }}
              </div>
              <div v-if="item.note" class="text-[11px] sm:text-xs text-slate-500 italic font-medium mt-0.5">
                {{ translateValue(item.note) }}
              </div>

            </template>
          </div>
        </div>

        <!-- Classic Boxed Mode (for backward compatibility) -->
        <template v-else>
          <!-- 1. Material -->
          <div v-if="materialName">
            <span class="text-[11px] sm:text-xs font-semibold text-slate-500 tracking-wider block mb-0.5">
              {{ t('roofing_shared.material') }}
            </span>
            <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {{ materialName }}
            </h2>

          </div>

          <!-- 2. SNI Material -->
          <div v-if="sni">
            <span class="text-[11px] sm:text-xs font-semibold text-slate-500 tracking-wider block mb-0.5">
              SNI Material
            </span>
            <div class="text-xl sm:text-2xl font-bold font-figtree text-slate-900 tracking-tight">
              {{ sni }}
            </div>
          </div>

          <!-- 3. Parameter Specifications (Text Code, replacing images) -->
          <div class="space-y-1.5 bg-slate-50/80 p-3.5 rounded-xl border border-slate-200/70">
            <div
              v-for="(item, idx) in specDetails"
              :key="idx"
              class="flex items-center justify-between text-xs sm:text-sm"
              :class="idx > 0 ? 'pt-1.5 border-t border-slate-200/60' : ''"
            >
              <span class="text-slate-500 font-medium">{{ translateLabel(item.label) }}:</span>
              <span class="font-bold text-slate-800">
                <template v-if="item.entries">
                  {{ item.entries.map(e => translateValue(e.value, item.label)).join(' | ') }}
                </template>
                <template v-else>
                  {{ translateValue(item.value, item.label) }}
                </template>
              </span>
            </div>
          </div>
        </template>

        <!-- 4. Interactive Color Swatches Row -->
        <div v-if="effectiveSwatches && effectiveSwatches.length > 0" class="pt-1">
          <!-- In clean typography mode, display active color name as clean headline above the pill -->
          <div v-if="cleanTypography" class="text-lg sm:text-xl font-bold text-slate-900 tracking-tight leading-snug mb-2">
            {{ translateProductText(activeSwatch?.name || 'Netral', locale) }}
          </div>

          <div class="flex items-center gap-2.5 sm:gap-3 flex-wrap">
            <span class="text-xs font-bold text-slate-700 shrink-0">
              {{ t('roofing_shared.color') }}
            </span>

            <!-- Rounded Pill Capsule holding the circular swatches -->
            <div class="inline-flex items-center justify-center gap-2 bg-slate-100/90 border border-slate-200/80 rounded-full px-3 py-2 shadow-inner">
              <div
                v-for="swatch in effectiveSwatches"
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
                      ? 'ring-2 ring-slate-700 ring-offset-2 ring-offset-slate-100 scale-105 shadow-sm border border-transparent'
                      : 'hover:scale-105 hover:shadow-xs border border-black/10'
                  ]"
                  :aria-label="locale === 'en' ? `Select color ${translateProductText(swatch.name, 'en')}` : `Pilih warna ${swatch.name}`"
                >
                  <img
                    :src="swatch.bgPattern"
                    :alt="translateProductText(swatch.name, locale)"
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
                      :alt="translateProductText(swatch.name, locale)"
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
              {{ effectiveSwatches.length > 1 ? t('roofing_shared.colors_on_order') : (locale === 'en' ? '*Standard neutral color' : '*Warna standar netral') }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
