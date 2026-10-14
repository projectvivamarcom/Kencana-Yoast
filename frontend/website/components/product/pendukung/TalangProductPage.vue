<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import {
  Maximize2,
  RotateCcw,
  ShieldAlert
} from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { useTalangProduct } from '~/composables/useTalangProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import RoofingTechnicalBanner from '~/components/product/roofing/RoofingTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import RoofingFeatures from '~/components/product/roofing/RoofingFeatures.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'
import TalangCardsShowcase from '~/components/product/pendukung/TalangCardsShowcase.vue'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const {
  productInfo,
  keyMetrics,
  components,
  coreSpecs,
  colorSwatches,
  features,
  accessories,
  installationTips,
  navSections,
  seoData
} = useTalangProduct()

const roofingFormattedFeatures = computed(() =>
  features.value.map((f, i) => ({
    id: `talang-feat-${i}`,
    title: f.title,
    description: f.description,
    iconName: f.icon
  }))
)

const activeSection = ref('Spesifikasi')
const isTechnicalDrawingOpen = ref(false)
const modelViewerRef = ref<any>(null)
const isModelLoaded = ref(false)
const activeSwatch = ref(colorSwatches.value[0])

const colorConfig: Record<string, { factor: [number, number, number, number]; roughness: number; metallic: number }> = {
  'natural-zinium': { factor: [0.85, 0.85, 0.85, 1.0], roughness: 0.25, metallic: 0.85 },
  'black-coated': { factor: [0.12, 0.15, 0.18, 1.0], roughness: 0.45, metallic: 0.4 }
}

const applyColorToModel = (swatch: typeof colorSwatches.value[0]) => {
  activeSwatch.value = swatch
  const mv = modelViewerRef.value
  if (!mv || !mv.model) return

  const cfg = colorConfig[swatch.id] || { factor: [0.85, 0.85, 0.85, 1.0], roughness: 0.25, metallic: 0.85 }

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
    console.error('Error applying 3D model color to Talang:', e)
  }
}

const selectSwatch = (swatch: typeof colorSwatches.value[0]) => {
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

const openTechnicalDrawing = () => {
  isTechnicalDrawingOpen.value = true
}

const closeTechnicalDrawing = () => {
  isTechnicalDrawingOpen.value = false
}

useHead({
  title: () => seoData.value.title,
  meta: [
    { name: 'description', content: () => seoData.value.description },
    { property: 'og:title', content: () => seoData.value.title },
    { property: 'og:description', content: () => seoData.value.description },
    { property: 'og:image', content: () => seoData.value.ogImage },
    { property: 'og:type', content: 'product' },
    { property: 'og:site_name', content: 'Kencana Ahlinya Baja Ringan' }
  ],
  script: [
    {
      type: 'module',
      src: 'https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js'
    }
  ]
})
</script>

<template>
  <div class="talang-product-page bg-white min-h-screen text-slate-800 font-sans antialiased selection:bg-[#E3000F] selection:text-white">
    <!-- 1. Hero Banner with Standard Breadcrumbs & Centered Title -->
    <ProductHeroBanner
      :title="productInfo.title"
      :category="productInfo.category"
      :parent-category="productInfo.parentCategory"
      :parent-category-url="productInfo.parentCategoryUrl"
      :sub-category="productInfo.subCategory"
      :sub-category-url="productInfo.subCategoryUrl"
      :bg-image="productInfo.heroBgImage"
    />

    <!-- 2. Intro Section: Talang System Layout (Full Bleed matching Figma design) -->
    <section class="w-full overflow-hidden bg-white relative">
      <div class="relative w-full select-none">
        <!-- 6-Product Showcase Image (Full Bleed Edge-to-Edge with Gentle Floating Animation) -->
        <img
          :src="productInfo.horizontalProductImage"
          :alt="productInfo.title"
          class="talang-floating-products w-full h-auto block pointer-events-none select-none"
          loading="eager"
        />

        <!-- Overlay Title & Description in Center-Bottom Pocket (Desktop & Tablet: md and up) -->
        <div
          class="hidden md:flex absolute inset-x-0 bottom-2 md:bottom-4 lg:bottom-6 xl:bottom-10 top-[64%] flex-col items-center justify-center text-center pointer-events-auto px-4 z-10"
        >
          <div class="max-w-md md:max-w-lg lg:max-w-xl xl:max-w-2xl mx-auto space-y-1 sm:space-y-1.5 lg:space-y-2.5">
            <h2 class="text-base sm:text-lg md:text-xl lg:text-2xl xl:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
              {{ productInfo.title }}
            </h2>

            <p class="text-[10px] sm:text-[11px] md:text-xs lg:text-sm xl:text-[15px] text-slate-600 leading-relaxed font-normal max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl mx-auto">
              {{ productInfo.description }}
            </p>
          </div>
        </div>
      </div>

      <!-- Mobile Fallback Typography (< md screens) -->
      <div class="md:hidden text-center space-y-2 px-4 py-4 bg-white">
        <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight leading-snug">
          {{ productInfo.title }}
        </h2>

        <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal max-w-md mx-auto">
          {{ productInfo.description }}
        </p>
      </div>
    </section>

    <!-- 2c. 6-Card Components Breakdown Section -->
    <TalangCardsShowcase />

    <!-- 3. Technical Quote Banner (Banner + Tombol Gambar Teknis) -->
    <RoofingTechnicalBanner
      :banner-bg="productInfo.technicalBannerBg"
      :banner-text="productInfo.technicalBannerText"
      align="right"
      @open-technical-drawing="openTechnicalDrawing"
    />

    <!-- 4. Sticky Red Navigation Pill Bar -->
    <ProductStickyNav
      :sections="navSections"
      v-model:active-section="activeSection"
    />

    <!-- 5. Main Product Content Sections Container -->
    <main class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 py-6 space-y-12 sm:space-y-16">
      <!-- Spesifikasi Box with radial-gradient matching standard pages -->
      <div
        id="Spesifikasi"
        class="w-full rounded-3xl sm:rounded-[32px] border border-slate-200/70 p-6 sm:p-10 lg:p-14 shadow-xs transition-all scroll-mt-28"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        <!-- Section Header -->
        <div class="text-center max-w-xl mx-auto mb-8">
          <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B] block mb-1">
            {{ isEn ? 'TECHNICAL STANDARDS' : 'STANDAR TEKNIS' }}
          </span>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {{ isEn ? 'Talang System Specifications' : 'Spesifikasi Talang System' }}
          </h2>
        </div>

        <!-- Key Metrics 4-Column Bar in Pure HTML Code (Replaces raster text images) -->
        <div class="bg-white/90 rounded-2xl border border-slate-200/80 p-4 sm:p-6 mb-10 shadow-xs">
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-0 divide-y md:divide-y-0 md:divide-x divide-slate-200/80">
            <div
              v-for="(metric, idx) in keyMetrics"
              :key="metric.label"
              class="flex flex-col justify-center text-center px-4"
              :class="idx > 0 ? 'pt-3 md:pt-0' : ''"
            >
              <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                {{ metric.label }}
              </span>
              <span class="text-base sm:text-lg lg:text-xl font-extrabold text-[#E3000F] font-geist tracking-tight">
                {{ metric.value }}
              </span>
            </div>
          </div>
        </div>

        <!-- 2-Column: Left (Interactive 3D Model Viewer) + Right (Pure Code Specs & Swatches) -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <!-- Left: Interactive 3D Model Viewer -->
          <div class="relative w-full aspect-square sm:aspect-[4/3] lg:aspect-auto lg:h-[360px] rounded-2xl bg-gradient-to-b from-slate-50/60 to-white flex items-center justify-center overflow-hidden border border-slate-200/80 shadow-xs group">
            <model-viewer
              ref="modelViewerRef"
              :src="productInfo.model3dUrl"
              loading="eager"
              :alt="`3D Model ${productInfo.title} KENCANA`"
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
              <!-- Top-Left 3D Badge -->
              <div class="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-white/95 backdrop-blur-xs border border-slate-200 shadow-xs flex items-center gap-1.5 text-[10px] font-bold text-slate-700 uppercase tracking-wider">
                <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>{{ isEn ? 'Interactive 3D Model' : '3D Model Interaktif' }}</span>
              </div>

              <!-- Bottom-Right Controls: Reset Camera & Fullscreen Button -->
              <div class="absolute bottom-2.5 right-2.5 sm:bottom-3 sm:right-3 z-10 flex items-center gap-1.5">
                <button
                  type="button"
                  @click="resetCamera"
                  class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-sm hover:shadow border border-slate-200/90 flex items-center justify-center transition-all cursor-pointer focus:outline-none"
                  :title="isEn ? 'Reset 3D View' : 'Reset Tampilan 3D'"
                  aria-label="Reset Camera Position"
                >
                  <RotateCcw :size="15" />
                </button>
                <button
                  type="button"
                  @click="toggleFullscreen"
                  class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-white/95 hover:bg-white text-slate-700 hover:text-red-600 shadow-sm hover:shadow border border-slate-200/90 flex items-center justify-center transition-all cursor-pointer focus:outline-none"
                  :title="isEn ? 'Fullscreen' : 'Layar Penuh'"
                  aria-label="Toggle Fullscreen"
                >
                  <Maximize2 :size="16" />
                </button>
              </div>
            </model-viewer>
          </div>

          <!-- Right: Pure Code Specs (Replaces Group-48096485-3.png raster image) -->
          <div class="flex flex-col justify-center space-y-5 text-left">
            <div v-if="productInfo.materialName">
              <span class="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
                {{ isEn ? 'Material' : 'Material' }}
              </span>
              <h3 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                {{ productInfo.materialName }}
              </h3>
              <p class="text-xs text-slate-500 font-medium">
                {{ productInfo.materialSub }}
              </p>
            </div>

            <div v-if="productInfo.sni">
              <span class="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
                {{ isEn ? 'SNI Material' : 'SNI Material' }}
              </span>
              <div class="text-xl sm:text-2xl font-bold font-geist text-slate-900 tracking-tight">
                {{ productInfo.sni }}
              </div>
            </div>

            <!-- Parameters in Compact Clean Box -->
            <div class="space-y-2 bg-white p-4 rounded-xl border border-slate-200/80 shadow-2xs">
              <div
                v-for="(spec, idx) in coreSpecs"
                :key="spec.label"
                class="flex items-center justify-between text-xs sm:text-sm"
                :class="idx > 0 ? 'pt-1.5 border-t border-slate-100' : ''"
              >
                <span class="text-slate-500 font-medium">{{ spec.label }}:</span>
                <span :class="spec.highlight ? 'font-bold text-red-600' : 'font-bold text-slate-800'">
                  {{ spec.value }}
                </span>
              </div>
            </div>

            <!-- Color Swatches (Pure CSS & HTML with active state & click handler) -->
            <div class="pt-2">
              <div class="flex items-center gap-3">
                <span class="text-xs font-bold text-slate-700">{{ isEn ? 'Color:' : 'Warna:' }}</span>
                <div class="inline-flex items-center gap-2 bg-slate-100 border border-slate-200 rounded-full px-3 py-1.5">
                  <button
                    v-for="swatch in colorSwatches"
                    :key="swatch.id"
                    type="button"
                    @click="selectSwatch(swatch)"
                    class="w-6 h-6 rounded-full border shadow-inner cursor-pointer transition-transform hover:scale-110 focus:outline-none"
                    :class="activeSwatch.id === swatch.id ? 'ring-2 ring-red-600 ring-offset-2 scale-110 border-white' : 'border-slate-300'"
                    :style="{ backgroundColor: swatch.color }"
                    :title="swatch.name"
                  ></button>
                </div>
                <span class="text-xs text-slate-600 font-medium">{{ activeSwatch.name }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Fitur & Keunggulan: Unified with Spesifikasi matching standard pages -->
        <RoofingFeatures
          :features="roofingFormattedFeatures"
          :title="isEn ? 'Features & Advantages' : 'Fitur & Keunggulan'"
        />
      </div>

    </main>

  

    <!-- Pre-Footer Banner: Membangun Negeri Bersama KENCANA (Full-Width Edge-to-Edge) -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.png"
        :alt="isEn ? 'Building the Nation with KENCANA' : 'Membangun Negeri Bersama KENCANA'"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>

    <!-- 7. Technical Drawing Modal Lightbox -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productInfo.diagramImage"
      :title="isEn ? 'Technical Drawing & Specs: Talang System KENCANA' : 'Gambar Teknis Spesifikasi Talang System KENCANA'"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>

<style scoped>
/*
  Animasi floating produk talang: melayang tipis, halus, dan elegan seperti di halaman utama.
  - translate3d vertikal ~12-14px dengan rotasi mikro 0.25deg agar gerakan terasa alami dan hidup.
  - Menggunakan will-change untuk hardware acceleration (GPU) tanpa lag.
*/
@keyframes talangFloatSubtle {
  0%, 100% {
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
  50% {
    transform: translate3d(0, -14px, 0) rotate(0.25deg);
  }
}

.talang-floating-products {
  animation: talangFloatSubtle 4.2s ease-in-out infinite;
  will-change: transform;
  transform-origin: 50% 50%;
}

@media (max-width: 767px) {
  @keyframes talangFloatSubtle {
    0%, 100% {
      transform: translate3d(0, 0, 0) rotate(0deg);
    }
    50% {
      transform: translate3d(0, -8px, 0) rotate(0.15deg);
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .talang-floating-products {
    animation: none;
  }
}
</style>
