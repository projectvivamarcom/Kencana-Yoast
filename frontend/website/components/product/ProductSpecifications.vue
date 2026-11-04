<script setup lang="ts">
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import type { CeilingMetric, CeilingSpecDetail } from '~/composables/useCeilingProduct'
import type { ColorSwatchItem } from '~/types/product'
import { getZiniumColorSwatches } from '~/composables/useRoofingColors'
import { Maximize2, RotateCcw } from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { translateProductText, formatSpecValue } from '~/utils/productTranslations'

const { t, locale } = useI18n()

const formatMetricLabel = (label: string) => {
  return translateProductText(label, locale.value)
}

const formatMetricValue = (val?: string) => {
  if (!val) return ''
  const trimmed = val.trim()
  if (/sesuai\s+pesanan.*ros/i.test(trimmed)) {
    return 'Custom'
  }
  return translateProductText(trimmed, locale.value)
}

const formatSpecLabel = (label: string) => {
  return translateProductText(label, locale.value)
}

const props = withDefaults(
  defineProps<{
    metrics: CeilingMetric[]
    specDetails: CeilingSpecDetail[]
    description?: string
    swatches?: ColorSwatchItem[]
    defaultColorId?: string
  }>(),
  {
    description: '',
    swatches: () => [],
    defaultColorId: ''
  }
)

// 3D Model Viewer Reference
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
const originalTexture = ref<any>(null)

interface PbrConfig {
  factor: [number, number, number, number]
  useTexture: boolean
  roughness: number
  metallic: number
}

// 8 Official Catalog Colors mapped to GLB PBR parameters
const colorPbrMap: Record<string, PbrConfig> = {
  'color-black': {
    factor: [0.03, 0.03, 0.03, 1.0],
    useTexture: false,
    roughness: 0.5,
    metallic: 0.08
  },
  'black': {
    factor: [0.03, 0.03, 0.03, 1.0],
    useTexture: false,
    roughness: 0.5,
    metallic: 0.08
  },
  'color-cherry-wood': {
    factor: [2.35, 1.75, 0.75, 1.0],
    useTexture: true,
    roughness: 0.45,
    metallic: 0.05
  },
  'color-acacia-wood-cherry': {
    factor: [0.75, 0.50, 0.35, 1.0],
    useTexture: true,
    roughness: 0.5,
    metallic: 0.05
  },
  'color-white': {
    factor: [0.97, 0.97, 0.97, 1.0],
    useTexture: false,
    roughness: 0.35,
    metallic: 0.0
  },
  'color-grey': {
    factor: [0.55, 0.54, 0.53, 1.0],
    useTexture: false,
    roughness: 0.45,
    metallic: 0.1
  },
  'color-cherry-wood-bubble': {
    factor: [0.65, 0.44, 0.28, 1.0],
    useTexture: true,
    roughness: 0.5,
    metallic: 0.05
  },
  'color-hair-line-gold': {
    factor: [0.75, 0.71, 0.54, 1.0],
    useTexture: false,
    roughness: 0.25,
    metallic: 0.52
  },
  'color-zinc-metal-grey': {
    factor: [0.38, 0.32, 0.28, 1.0],
    useTexture: false,
    roughness: 0.35,
    metallic: 0.65
  }
}

// Default swatches matching useCeilingProduct
const defaultSwatches: ColorSwatchItem[] = [
  {
    id: 'color-black',
    name: 'Black',
    bgPattern: '/assets/img/color/Group-48096290-1.png',
    maskImage: '/assets/img/color/hitam.png',
    hex: '#212020',
    description: 'Finishing hitam arang berkelas & modern'
  },
  {
    id: 'color-cherry-wood',
    name: 'Cherry Wood',
    bgPattern: '/assets/img/color/Group-48096295-1-1.png',
    maskImage: '/assets/img/color/cherry.png',
    hex: '#EB8538',
    description: 'Finishing serat kayu cherry bernuansa hangat alami'
  },
  {
    id: 'color-acacia-wood-cherry',
    name: 'Acacia Wood Cherry',
    bgPattern: '/assets/img/color/Group-48096289-2.png',
    maskImage: '/assets/img/color/acacia.png',
    hex: '#96613D',
    description: 'Finishing serat kayu akasia eksotis nan mewah'
  },
  {
    id: 'color-white',
    name: 'White',
    bgPattern: '/assets/img/color/Group-48096293-7.png',
    maskImage: '/assets/img/color/white.png',
    hex: '#FFFFFF',
    description: 'Finishing putih bersih elegan & terang'
  },
  {
    id: 'color-grey',
    name: 'Grey',
    bgPattern: '/assets/img/color/Group-48096292-1.png',
    maskImage: '/assets/img/color/abuabu.png',
    hex: '#A09E9D',
    description: 'Finishing abu-abu netral minimalis kontemporer'
  },
  {
    id: 'color-cherry-wood-bubble',
    name: 'Cherry Wood Bubble',
    bgPattern: '/assets/img/color/Group-48096296-1.png',
    maskImage: '/assets/img/color/cherrywood.png',
    hex: '#8C5731',
    description: 'Finishing serat kayu cherry bubble klasik bernuansa dalam'
  },
  {
    id: 'color-hair-line-gold',
    name: 'Hair Line Gold',
    bgPattern: '/assets/img/color/Group-48096291-3.png',
    maskImage: '/assets/img/color/hairline.png',
    hex: '#CDC6A5',
    description: 'Finishing guratan halus gold berkarakter mewah'
  },
  {
    id: 'color-zinc-metal-grey',
    name: 'Zinc Metal Grey',
    bgPattern: '/assets/img/color/Group-48096294-1-1.png',
    maskImage: '/assets/img/color/zincmetal.png',
    hex: '#625246',
    description: 'Finishing logam zinc abu-abu tangguh bernuansa industrial'
  }
]

const normalizeSlug = (str?: string) => {
  if (!str) return ''
  return str.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

const ziniumSwatches = getZiniumColorSwatches()

const displayedSwatches = computed<ColorSwatchItem[]>(() => {
  const raw = props.swatches && props.swatches.length > 0 ? props.swatches : defaultSwatches
  return raw.map((s, idx) => {
    const item: ColorSwatchItem = typeof s === 'string'
      ? { id: normalizeSlug(s), name: s }
      : (s as ColorSwatchItem)

    let bgPattern = item.bgPattern || ''
    let maskImage = item.maskImage || ''
    let hex = item.hex || ''

    if (!bgPattern || !maskImage) {
      const sSlug = normalizeSlug(item.name || item.id || item.code)
      if (sSlug === 'netral' || sSlug === 'neutral' || sSlug.includes('netral') || sSlug.includes('neutral')) {
        bgPattern = '/assets/roofing-walling/atap/swatch-clean-netral-zinium.png'
        maskImage = '/assets/struktural/swatch-netral.png'
        hex = '#CBD5E0'
      } else {
        // Check ceiling defaults
        const foundCeiling = defaultSwatches.find((d) => normalizeSlug(d.name) === sSlug || d.id === item.id)
        if (foundCeiling) {
          if (!bgPattern) bgPattern = foundCeiling.bgPattern || ''
          if (!maskImage) maskImage = foundCeiling.maskImage || ''
          if (!hex) hex = foundCeiling.hex || ''
        } else {
          // Check Zinium swatches
          const foundZinium = ziniumSwatches.find((z) => {
            const zSlug = normalizeSlug(z.name)
            const zId = normalizeSlug(z.id)
            return zSlug === sSlug || zId === sSlug || sSlug.includes(zSlug) || zSlug.includes(sSlug)
          })
          if (foundZinium) {
            if (!bgPattern) bgPattern = foundZinium.bgPattern || ''
            if (!maskImage) maskImage = foundZinium.maskImage || ''
            if (!hex) hex = foundZinium.hex || ''
          }
        }
      }
    }

    return {
      ...item,
      id: item.id || normalizeSlug(item.name) || `swatch-${idx}`,
      name: item.name || `Warna ${idx + 1}`,
      bgPattern,
      maskImage,
      hex: hex || '#CBD5E0',
      code: item.code || ''
    }
  })
})

const activeSwatch = ref<ColorSwatchItem | null>(null)
const hoveredSwatch = ref<ColorSwatchItem | null>(null)

watch(
  displayedSwatches,
  (swatches) => {
    if (!swatches.length) {
      activeSwatch.value = null
      return
    }
    if (!activeSwatch.value) {
      const preferred = props.defaultColorId
        ? swatches.find((s) => s.id === props.defaultColorId || s.name === props.defaultColorId)
        : null
      const neutral = swatches.find((s) => s.id?.includes('netral') || s.name?.toLowerCase().includes('netral') || s.name?.toLowerCase().includes('neutral'))
      const acacia = swatches.find((s) => s.id?.includes('acacia') || s.name?.toLowerCase().includes('acacia'))
      activeSwatch.value = preferred || (swatches.length === 1 ? swatches[0] : (neutral || acacia || swatches[1] || swatches[0]))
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

const applyColorToModel = (swatch: ColorSwatchItem) => {
  activeSwatch.value = swatch
  const mv = modelViewerRef.value
  if (!mv || !mv.model) return

  const cfg = colorPbrMap[swatch.id] ||
    colorPbrMap[normalizeSlug(swatch.name)] ||
    colorPbrMap[`color-${normalizeSlug(swatch.name)}`] || {
      factor: [1, 1, 1, 1],
      useTexture: true,
      roughness: 0.5,
      metallic: 0.1
    }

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
      if (cfg.useTexture && originalTexture.value) {
        try {
          pbr.baseColorTexture?.setTexture?.(originalTexture.value)
        } catch (err) {
          // fallback
        }
      } else if (!cfg.useTexture) {
        try {
          pbr.baseColorTexture?.setTexture?.(null)
        } catch (err) {
          // fallback
        }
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
    console.error('Error applying 3D model color to Ceiling:', e)
  }
}

const selectSwatch = (swatch: ColorSwatchItem) => {
  applyColorToModel(swatch)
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
        if (activeSwatch.value) {
          applyColorToModel(activeSwatch.value)
        }
      })
    }
  })
})
</script>

<template>
  <section id="Spesifikasi" class="w-full py-2 sm:py-4 scroll-mt-28">
    <!-- Judul Section Spesifikasi (Figma) -->
    <h2 data-reveal="fade-up" class="text-center text-xl sm:text-2xl font-bold text-slate-800 mb-6 sm:mb-8 tracking-tight">
      {{ t('product_page.specs') || 'Spesifikasi' }}
    </h2>

    <!-- Key Metrics 4-Column Bar: Figma Design (Clean, Borderless, Vertical Dividers, Straight Aligned) -->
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
            {{ formatMetricLabel(metric.label) }}
          </span>
          <span class="text-base sm:text-lg lg:text-xl xl:text-2xl font-bold text-[#C90000] tracking-tight leading-tight">
            {{ formatMetricValue(metric.value) }}
          </span>
        </div>
      </div>
    </div>

    <!-- Main 2-Column Section: 3D Model Viewer (Left) + Specifications & Swatches (Right) -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 items-center">
      <!-- LEFT COLUMN: Interactive 3D Model Viewer -->
      <div data-reveal="fade-right" class="relative w-full aspect-square sm:aspect-[4/3] lg:aspect-auto lg:h-[360px] flex items-center justify-center">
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
          <div class="absolute bottom-2.5 right-2.5 sm:bottom-3 sm:right-3 z-10 flex items-center gap-1.5">
            <button
              type="button"
              @click="resetCamera"
              class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-sm hover:shadow border border-slate-200/90 flex items-center justify-center transition-all cursor-pointer focus:outline-none"
              :title="t('product_page.reset_3d')"
              :aria-label="t('product_page.reset_3d')"
            >
              <RotateCcw :size="15" />
            </button>
            <button
              type="button"
              @click="toggleFullscreen"
              class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-sm hover:shadow border border-slate-200/90 flex items-center justify-center transition-all cursor-pointer focus:outline-none"
              :title="t('product_page.fullscreen')"
              :aria-label="t('product_page.fullscreen')"
            >
              <Maximize2 :size="16" />
            </button>
          </div>
        </model-viewer>
      </div>

      <!-- RIGHT COLUMN: Real Typography Specifications & Dynamic Color Selector -->
      <div data-reveal="fade-left" data-reveal-delay="100" class="flex flex-col justify-center space-y-5 sm:space-y-6">
        <!-- Parameter Specifications (Clean Typography) -->
        <div v-if="effectiveSpecDetails && effectiveSpecDetails.length" class="space-y-3.5 sm:space-y-4">
          <div
            v-for="item in effectiveSpecDetails"
            :key="item.label"
          >
            <div class="text-xs sm:text-sm font-normal text-slate-500 mb-0.5">
              {{ formatSpecLabel(item.label) }}
            </div>
            <div class="text-lg sm:text-xl font-bold text-slate-900 tracking-tight leading-snug">
              {{ formatSpecValue(translateProductText(item.value, locale), item.label) }}
            </div>
          </div>
        </div>

        <!-- Material Feature / Benefit Description -->
        <div class="pt-0.5 space-y-1">
          <p v-if="description" class="text-xs sm:text-sm text-slate-600 leading-relaxed">
            {{ description }}
          </p>
          <p class="text-[11px] sm:text-xs text-slate-500 italic">
            * {{ locale === 'en' ? 'Also available in Polyurethane (PU) Layer' : 'Tersedia juga dalam Lapisan Polyurethane' }}
          </p>
        </div>

        <!-- 4. Interactive Color Swatches Row -->
        <div class="pt-1">
          <div v-if="displayedSwatches.length === 1 && activeSwatch" class="text-lg sm:text-xl font-bold text-slate-900 tracking-tight leading-snug mb-2">
            {{ translateProductText(activeSwatch.name, locale) }}
          </div>

          <div class="flex items-center gap-2.5 sm:gap-3 flex-wrap">
            <span class="text-xs font-bold text-slate-700 shrink-0">
              {{ t('product_page.color') }}
            </span>

            <!-- Rounded Pill Capsule holding the circular swatches -->
            <div class="inline-flex items-center justify-center gap-2 bg-slate-100/90 border border-slate-200/80 rounded-full px-3 py-2 shadow-inner">
              <div
                v-for="swatch in displayedSwatches"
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
                  :aria-label="`Pilih warna ${swatch.name}`"
                >
                  <img
                    v-if="swatch.bgPattern"
                    :src="swatch.bgPattern"
                    :alt="swatch.name"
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
                      :alt="swatch.name"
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
              {{ displayedSwatches.length > 1 ? t('product_page.color_custom_note') : (locale === 'en' ? '*Standard neutral color' : '*Warna standar netral') }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
