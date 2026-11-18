<script setup lang="ts">
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import { Maximize2, RotateCcw } from 'lucide-vue-next'
import type { EcoclipMetric, EcoclipSpecDetail } from '~/composables/useEcoclipProduct'
import type { ColorSwatchItem } from '~/types/product'
import { getZiniumColorSwatches } from '~/composables/useRoofingColors'
import { useI18n } from '~/composables/useI18n'
import { translateProductText, formatSpecValue } from '~/utils/productTranslations'

const { t, locale } = useI18n()

const translateLabel = (text?: string): string => {
  if (!text || locale.value !== 'en') return text || ''
  return translateProductText(text, locale.value)
}

const translateValue = (text?: string, label?: string): string => {
  if (!text) return ''
  const translated = translateProductText(text, locale.value)
  return formatSpecValue(translated, label)
}

const formatMetricValue = (val?: string) => {
  if (!val) return ''
  const trimmed = val.trim()
  if (/sesuai\s+pesanan.*ros/i.test(trimmed)) {
    return 'Custom'
  }
  return translateValue(trimmed)
}

const props = withDefaults(
  defineProps<{
    metrics: EcoclipMetric[]
    specDetails: EcoclipSpecDetail[]
    model3dUrl?: string
    productImage?: string
    swatches?: ColorSwatchItem[]
  }>(),
  {
    model3dUrl: '',
    productImage: '',
    swatches: () => []
  }
)

const modelViewerRef = ref<any>(null)
const isModelLoaded = ref(false)

const effectiveSpecDetails = computed(() => {
  if (!props.specDetails || !props.specDetails.length) return []
  if (!props.metrics || !props.metrics.length) return props.specDetails

  const metricLabels = new Set(
    props.metrics.map(m => m.label?.trim().toLowerCase()).filter(Boolean)
  )

  return props.specDetails.filter(item => {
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

interface ColorVariantData {
  factor: [number, number, number, number]
  roughness: number
  metallic: number
  bgPattern?: string
  maskImage?: string
  hex?: string
}

// Zinium color master configurations with verified public assets and 3D PBR factors
const ZINIUM_COLOR_MAP: Record<string, ColorVariantData> = {
  'biru-bromo': {
    factor: [0.12, 0.28, 0.58, 1.0],
    roughness: 0.38,
    metallic: 0.15,
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-biru-bromo.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-5-1-300x216.png',
    hex: '#1A365D'
  },
  'hijau-borneo': {
    factor: [0.15, 0.45, 0.25, 1.0],
    roughness: 0.38,
    metallic: 0.15,
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-hijau-borneo.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-4-3-300x216.png',
    hex: '#22543D'
  },
  'merah-merapi': {
    factor: [0.55, 0.12, 0.12, 1.0],
    roughness: 0.38,
    metallic: 0.15,
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-merah-merapi.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-2-5-300x216.png',
    hex: '#B91C1C'
  },
  'merah-carita': {
    factor: [0.72, 0.15, 0.15, 1.0],
    roughness: 0.38,
    metallic: 0.15,
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-merah-carita.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-1-7-300x216.png',
    hex: '#9B2C2C'
  },
  'coklat-bengkalis': {
    factor: [0.42, 0.26, 0.18, 1.0],
    roughness: 0.42,
    metallic: 0.15,
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-coklat-bengkalis.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-1-8-300x216.png',
    hex: '#744210'
  },
  'coklat-toraja': {
    factor: [0.42, 0.26, 0.18, 1.0],
    roughness: 0.42,
    metallic: 0.15,
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-coklat-bengkalis.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-1-8-300x216.png',
    hex: '#744210'
  },
  'hitam-rumbai': {
    factor: [0.02, 0.02, 0.02, 1.0],
    roughness: 0.45,
    metallic: 0.05,
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-hitam-rumbai.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-7-300x216.png',
    hex: '#4A5568'
  },
  'abu-abu': {
    factor: [0.45, 0.45, 0.48, 1.0],
    roughness: 0.35,
    metallic: 0.3,
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-hitam-rumbai.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-7-300x216.png',
    hex: '#4A5568'
  },
  'abu-abu-kelabu': {
    factor: [0.45, 0.45, 0.48, 1.0],
    roughness: 0.35,
    metallic: 0.3,
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-hitam-rumbai.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-7-300x216.png',
    hex: '#4A5568'
  },
  'netral-zinium': {
    factor: [0.85, 0.86, 0.88, 1.0],
    roughness: 0.3,
    metallic: 0.7,
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-netral-zinium.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-1-5-300x216.png',
    hex: '#CBD5E0'
  },
  'natural-zinium': {
    factor: [0.85, 0.86, 0.88, 1.0],
    roughness: 0.3,
    metallic: 0.7,
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-netral-zinium.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-1-5-300x216.png',
    hex: '#CBD5E0'
  },
  'natural-zinium-silver': {
    factor: [0.85, 0.86, 0.88, 1.0],
    roughness: 0.3,
    metallic: 0.7,
    bgPattern: '/assets/roofing-walling/atap/swatch-clean-netral-zinium.png',
    maskImage: '/assets/roofing-walling/atap/Mask-group-1-5-300x216.png',
    hex: '#CBD5E0'
  }
}

const normalizeSlug = (str?: string) => {
  if (!str) return ''
  return str.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

const findColorConfig = (swatch: any): ColorVariantData | undefined => {
  if (!swatch) return undefined
  const idSlug = normalizeSlug(swatch.id)
  if (idSlug && ZINIUM_COLOR_MAP[idSlug]) return ZINIUM_COLOR_MAP[idSlug]

  const nameSlug = normalizeSlug(swatch.name)
  if (nameSlug && ZINIUM_COLOR_MAP[nameSlug]) return ZINIUM_COLOR_MAP[nameSlug]

  const codeSlug = normalizeSlug(swatch.code)
  if (codeSlug && ZINIUM_COLOR_MAP[codeSlug]) return ZINIUM_COLOR_MAP[codeSlug]

  for (const key of Object.keys(ZINIUM_COLOR_MAP)) {
    if (nameSlug.includes(key) || key.includes(nameSlug)) {
      return ZINIUM_COLOR_MAP[key]
    }
  }

  return undefined
}

// Robust normalized swatches that guarantees every swatch has id, hex, and if available, bgPattern & maskImage
const normalizedSwatches = computed<ColorSwatchItem[]>(() => {
  const rawList = props.swatches && props.swatches.length > 0 ? props.swatches : getZiniumColorSwatches()
  return rawList.map((s, idx) => {
    const matched = findColorConfig(s)
    const id = s.id || normalizeSlug(s.name) || `color-${idx}`
    const bgPattern = s.bgPattern || matched?.bgPattern || ''
    const maskImage = s.maskImage || matched?.maskImage || ''
    const hex = s.hex || matched?.hex || '#CBD5E0'
    return {
      ...s,
      id,
      name: s.name || `Warna ${idx + 1}`,
      bgPattern,
      maskImage,
      hex,
      code: s.code || ''
    }
  })
})

const activeSwatch = ref<ColorSwatchItem | null>(null)
const hoveredSwatch = ref<ColorSwatchItem | null>(null)

// Sync activeSwatch when normalizedSwatches changes
watch(
  normalizedSwatches,
  (swatches) => {
    if (!swatches.length) {
      activeSwatch.value = null
      return
    }
    if (!activeSwatch.value) {
      activeSwatch.value = swatches[6] || swatches[0]
      if (isModelLoaded.value) {
        applyColorToModel(activeSwatch.value)
      }
    } else {
      const found = swatches.find((s) => s.id === activeSwatch.value?.id || s.name === activeSwatch.value?.name)
      if (found) {
        activeSwatch.value = found
      } else {
        activeSwatch.value = swatches[0]
      }
    }
  },
  { immediate: true }
)

const applyColorToModel = (swatch: ColorSwatchItem | null) => {
  if (!swatch) return
  activeSwatch.value = swatch
  const mv = modelViewerRef.value
  if (!mv || !mv.model) return

  const matched = findColorConfig(swatch)
  const cfg = matched || { factor: [0.85, 0.86, 0.88, 1.0] as [number, number, number, number], roughness: 0.35, metallic: 0.6 }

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
    console.error('Error applying 3D model color to Ecoclip:', e)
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
            {{ translateLabel(metric.label) }}
          </span>
          <span class="text-base sm:text-lg lg:text-xl xl:text-2xl font-bold text-[#b91c1c] tracking-tight leading-tight">
            {{ formatMetricValue(metric.value) }}
          </span>
        </div>
      </div>
    </div>

    <!-- Main 2-Column Section: 3D Model Viewer or 2D Product Visual (Left) + Specifications & Swatches (Right) -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 items-center">
      <!-- LEFT COLUMN: Interactive 3D Model Viewer OR 2D Product Visual -->
      <div data-reveal="fade-right" class="relative w-full aspect-square sm:aspect-[4/3] lg:aspect-auto lg:h-[380px] flex items-center justify-center p-4">
        <model-viewer
          v-if="model3dUrl"
          ref="modelViewerRef"
          :src="model3dUrl"
          loading="eager"
          alt="3D Model KENCANA"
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
        <img
          v-else-if="productImage"
          :src="productImage"
          :alt="locale === 'en' ? 'Product Visual' : 'Visual Produk'"
          class="max-w-[85%] max-h-[85%] object-contain drop-shadow-md"
          loading="lazy"
        />
        <div v-else class="text-slate-400 text-xs text-center font-medium">
          PT Kencana Maju Bersama
        </div>
      </div>

      <!-- RIGHT COLUMN: Real Typography Specifications & Color Selector (Text Code) -->
      <div data-reveal="fade-left" data-reveal-delay="100" class="flex flex-col justify-center space-y-4 sm:space-y-5">
        <!-- Parameter Specifications (Clean Typography) -->
        <div v-if="effectiveSpecDetails && effectiveSpecDetails.length" class="space-y-3.5 sm:space-y-4">
          <div
            v-for="(item, idx) in effectiveSpecDetails"
            :key="idx"
          >
            <div v-if="item.label" class="text-xs sm:text-sm font-normal text-slate-500 mb-0.5">
              {{ translateLabel(item.label) }}
            </div>
            <div v-if="item.value" class="text-lg sm:text-xl font-bold text-slate-900 tracking-tight leading-snug">
              {{ translateValue(item.value, item.label) }}
            </div>

          </div>
        </div>

        <!-- 4. Interactive Color Swatches Row -->
        <div v-if="normalizedSwatches && normalizedSwatches.length > 0" class="pt-1">
          <div v-if="activeSwatch" class="text-lg sm:text-xl font-bold text-slate-900 tracking-tight leading-snug mb-2">
            {{ translateProductText(activeSwatch.name, locale) }}
          </div>
          <div class="flex items-center gap-2.5 sm:gap-3 flex-wrap">
            <span class="text-xs font-bold text-slate-700 shrink-0">
              {{ t('roofing_shared.color') }}
            </span>

            <!-- Rounded Pill Capsule holding the circular swatches -->
            <div class="inline-flex items-center justify-center gap-2 bg-slate-100/90 border border-slate-200/80 rounded-full px-3 py-2 shadow-inner">
              <div
                v-for="swatch in normalizedSwatches"
                :key="swatch.id"
                class="relative group flex items-center justify-center"
                @mouseenter="hoveredSwatch = swatch"
                @mouseleave="hoveredSwatch = null"
                @click="selectSwatch(swatch)"
              >
                <button
                  type="button"
                  class="w-5 h-5 sm:w-6 sm:h-6 rounded-full overflow-hidden transition-all duration-200 cursor-pointer relative shrink-0 focus:outline-none flex items-center justify-center leading-none"
                  :style="{ backgroundColor: swatch.hex || '#CBD5E0' }"
                  :class="[
                    activeSwatch?.id === swatch.id
                      ? 'ring-2 ring-red-600 ring-offset-1 scale-110 shadow-sm border border-transparent'
                      : 'hover:scale-110 hover:shadow-xs border border-black/10'
                  ]"
                  :aria-label="locale === 'en' ? `Select color ${translateProductText(swatch.name, locale)}` : `Pilih warna ${swatch.name}`"
                >
                  <img
                    v-if="swatch.bgPattern"
                    :src="swatch.bgPattern"
                    :alt="translateProductText(swatch.name, locale)"
                    class="w-full h-full object-cover block"
                    @error="($event.target as HTMLElement).style.display = 'none'"
                  />
                </button>

                <!-- Floating Hover / Active Preview Tooltip Popup -->
                <div
                  v-show="hoveredSwatch?.id === swatch.id"
                  class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 w-32 p-1.5 bg-white rounded-xl shadow-xl border border-slate-200/90 z-30 transition-all duration-150 pointer-events-none"
                >
                  <div class="w-full rounded-lg overflow-hidden bg-slate-50/80 flex items-center justify-center p-0.5 min-h-[50px]">
                    <img
                      v-if="swatch.maskImage"
                      :src="swatch.maskImage"
                      :alt="translateProductText(swatch.name, locale)"
                      class="w-full h-auto object-contain drop-shadow-2xs"
                      @error="($event.target as HTMLElement).style.display = 'none'"
                    />
                    <div
                      v-else
                      class="w-full h-12 rounded flex items-center justify-center text-xs font-bold text-white shadow-xs"
                      :style="{ backgroundColor: swatch.hex || '#64748B' }"
                    >
                      {{ swatch.code || swatch.name }}
                    </div>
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
              {{ t('roofing_shared.colors_on_order') }}
            </span>
          </div>
        </div>
      </div>
    </div>

    
  </section>
</template>

