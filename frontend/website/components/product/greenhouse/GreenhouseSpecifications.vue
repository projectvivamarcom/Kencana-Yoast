<script setup lang="ts">
import { ref } from 'vue'
import { Maximize2, RotateCcw } from 'lucide-vue-next'
import type {
  GreenhouseMetric,
  GreenhouseMaterialSpec,
  GreenhouseColorSwatch
} from '~/composables/useGreenhouseProduct'
import { useI18n } from '~/composables/useI18n'

const { t, locale } = useI18n()

const formatMetricValue = (val?: string) => {
  if (!val) return ''
  const trimmed = val.trim()
  if (/sesuai\s+pesanan.*ros/i.test(trimmed)) {
    return 'Custom'
  }
  return trimmed
}

const props = withDefaults(
  defineProps<{
    metrics: GreenhouseMetric[]
    materialSpecs: GreenhouseMaterialSpec[]
    model3dUrl: string
    swatches?: GreenhouseColorSwatch[]
    cleanTypography?: boolean
  }>(),
  {
    cleanTypography: true,
    swatches: () => []
  }
)

const modelViewerRef = ref<any>(null)
const isModelLoaded = ref(false)

const effectiveMaterialSpecs = computed(() => {
  if (!props.materialSpecs || !props.materialSpecs.length) return []
  if (!props.metrics || !props.metrics.length) return props.materialSpecs

  const metricLabels = new Set(
    props.metrics.map(m => m.label?.trim().toLowerCase()).filter(Boolean)
  )

  return props.materialSpecs.filter(item => {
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
    if ((l === 'bahan' || l === 'material') &&
        [...metricLabels].some(ml => ml.includes('bahan') || ml.includes('material'))) {
      return false
    }
    return true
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
</script>

<template>
  <section id="spesifikasi" class="w-full py-2 sm:py-4 scroll-mt-40">
    <!-- Judul Section Spesifikasi (Figma) -->
    <h2 data-reveal="fade-up" class="text-center text-xl sm:text-2xl font-bold text-slate-800 mb-8 sm:mb-10 tracking-tight">
      {{ t('product_page.specs') || (locale === 'en' ? 'Specifications' : 'Spesifikasi') }}
    </h2>

    <!-- KEY METRICS: Bar bersih tanpa box dengan pemisah vertikal (Figma, Straight Aligned) -->
    <div data-reveal-group="fade-up" data-reveal-stagger="70" class="mb-10 sm:mb-14 w-full">
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-y-6 lg:gap-y-0 items-stretch">
        <div
          v-for="(metric, idx) in metrics"
          :key="idx"
          class="relative flex flex-col items-center justify-start px-2 sm:px-4 text-center h-full"
        >
          <!-- Desktop vertical divider (between all 4 items) -->
          <div
            v-if="idx > 0"
            class="hidden lg:block absolute left-0 top-1/2 -translate-y-1/2 w-[1px] h-9 sm:h-10 bg-slate-300"
            aria-hidden="true"
          />
          <!-- Mobile vertical divider (between column 1 & 2) -->
          <div
            v-if="idx % 2 === 1"
            class="lg:hidden absolute left-0 top-1/2 -translate-y-1/2 w-[1px] h-8 bg-slate-300"
            aria-hidden="true"
          />

          <span class="text-xs sm:text-sm font-normal sm:font-medium text-slate-700 mb-1.5 min-h-[18px] sm:min-h-[20px] flex items-center justify-center text-center">
            {{ metric.label }}
          </span>
          <div class="mt-0.5 flex items-baseline justify-center gap-1 whitespace-nowrap">
            <span class="text-base sm:text-lg lg:text-xl xl:text-2xl font-bold text-[#C90000] tracking-tight leading-tight">
              {{ formatMetricValue(metric.value) }}
            </span>
            <span v-if="metric.unit" class="text-xs sm:text-sm font-bold text-[#C90000]">
              {{ metric.unit }}
            </span>
          </div>
          <span v-if="metric.sublabel" class="text-[10px] text-slate-400 mt-0.5 font-normal">
            {{ metric.sublabel }}
          </span>
        </div>
      </div>
    </div>

    <!-- 2 kolom: 3D viewer (kiri) + spesifikasi & warna (kanan), tinggi sejajar -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 items-stretch">
      <!-- KIRI: 3D Model Viewer -->
      <div
        data-reveal="fade-right"
        class="relative w-full aspect-square sm:aspect-[4/3] lg:aspect-auto lg:h-[360px] flex items-center justify-center"
      >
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
          class="absolute inset-0 w-full h-full bg-transparent focus:outline-none cursor-grab active:cursor-grabbing"
          style="--poster-color: transparent;"
          @load="isModelLoaded = true"
        ></model-viewer>

        <!-- Kontrol: Reset Camera & Fullscreen (di luar model-viewer supaya selalu tampil) -->
        <div class="absolute bottom-2.5 right-2.5 sm:bottom-3 sm:right-3 z-10 flex items-center gap-1.5">
          <button
            type="button"
            class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-sm hover:shadow border border-slate-200/90 flex items-center justify-center transition-all cursor-pointer focus:outline-none"
            :title="t('product_page.reset_3d')"
            :aria-label="t('product_page.reset_3d')"
            @click="resetCamera"
          >
            <RotateCcw :size="15" />
          </button>
          <button
            type="button"
            class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-sm hover:shadow border border-slate-200/90 flex items-center justify-center transition-all cursor-pointer focus:outline-none"
            :title="t('product_page.fullscreen')"
            :aria-label="t('product_page.fullscreen')"
            @click="toggleFullscreen"
          >
            <Maximize2 :size="16" />
          </button>
        </div>
      </div>

      <!-- KANAN: Tabel spesifikasi & warna -->
      <div data-reveal="fade-left" data-reveal-delay="100" class="flex flex-col justify-center space-y-5 sm:space-y-6">
        <!-- Clean Typography Mode matching user reference -->
        <div v-if="cleanTypography" class="space-y-3.5 sm:space-y-4">
          <div
            v-for="(item, idx) in effectiveMaterialSpecs"
            :key="idx"
          >
            <div v-if="item.label" class="text-xs sm:text-sm font-normal text-slate-500 mb-0.5">
              {{ item.label }}
            </div>
            <div class="text-lg sm:text-xl font-bold text-slate-900 tracking-tight leading-snug">
              {{ item.value }}
            </div>

          </div>
        </div>

        <!-- Classic Boxed Mode -->
        <div
          v-else-if="effectiveMaterialSpecs && effectiveMaterialSpecs.length"
          class="bg-slate-50/80 px-4 py-3 rounded-xl border border-slate-200/70"
        >
          <div
            v-for="(item, idx) in effectiveMaterialSpecs"
            :key="item.label"
            class="flex items-center justify-between gap-4 py-2 text-xs sm:text-sm"
            :class="idx > 0 ? 'border-t border-slate-200/60' : ''"
          >
            <span class="text-slate-500 font-medium">{{ item.label }}:</span>
            <span class="font-bold text-slate-800 text-right">{{ item.value }}</span>
          </div>
        </div>

        <!-- Pilihan Warna: Rounded Pill Capsule matching standard site component -->
        <div v-if="swatches && swatches.length" class="pt-1">
          <div class="flex items-center gap-2.5 sm:gap-3 flex-wrap">
            <span class="text-xs font-bold text-slate-700 shrink-0">
              {{ locale === 'en' ? 'Color' : 'Warna' }}
            </span>

            <!-- Rounded Pill Capsule holding circular swatch -->
            <div class="inline-flex items-center justify-center gap-2 bg-slate-100/90 border border-slate-200/80 rounded-full px-3 py-2 shadow-inner">
              <div
                v-for="swatch in swatches"
                :key="swatch.id"
                class="relative group flex items-center justify-center"
              >
                <button
                  type="button"
                  class="w-5 h-5 sm:w-6 sm:h-6 rounded-full overflow-hidden transition-all duration-200 cursor-pointer relative shrink-0 focus:outline-none flex items-center justify-center leading-none ring-2 ring-red-600 ring-offset-2 ring-offset-slate-100 scale-105 shadow-sm border border-transparent"
                  :title="swatch.name"
                  :aria-label="`${locale === 'en' ? 'Select color' : 'Pilih warna'} ${swatch.name}`"
                >
                  <img
                    :src="swatch.image"
                    :alt="swatch.name"
                    class="w-full h-full object-cover block"
                  />
                </button>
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