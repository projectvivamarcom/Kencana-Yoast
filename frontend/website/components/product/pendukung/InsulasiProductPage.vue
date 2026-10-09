<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import {
  Sun,
  VolumeX,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Ruler,
  Maximize2,
  RotateCcw,
  ShieldAlert
} from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { useInsulasiProduct } from '~/composables/useInsulasiProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import RoofingTechnicalBanner from '~/components/product/roofing/RoofingTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import RoofingFeatures from '~/components/product/roofing/RoofingFeatures.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const {
  productInfo,
  keyMetrics,
  variants,
  showcaseItems,
  coreSpecs,
  colorSwatches,
  features,
  accessories,
  installationTips,
  navSections,
  seoData
} = useInsulasiProduct()

const roofingFormattedFeatures = computed(() =>
  features.value.map((f, i) => ({
    id: `insulasi-feat-${i}`,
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
  'silver-reflective': { factor: [0.92, 0.94, 0.96, 1.0], roughness: 0.18, metallic: 0.92 },
  'metalizing-glossy': { factor: [0.65, 0.7, 0.75, 1.0], roughness: 0.3, metallic: 0.8 }
}

const applyColorToModel = (swatch: typeof colorSwatches.value[0]) => {
  activeSwatch.value = swatch
  const mv = modelViewerRef.value
  if (!mv || !mv.model) return

  const cfg = colorConfig[swatch.id] || { factor: [0.92, 0.94, 0.96, 1.0], roughness: 0.18, metallic: 0.92 }

  try {
    const materials = mv.model.materials || []
    for (const m of materials) {
      if (m.name === 'Aluminium_Foil' && m.pbrMetallicRoughness) {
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
    console.error('Error applying 3D model color to Insulasi:', e)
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
  <div class="insulasi-product-page bg-white min-h-screen text-slate-800 font-sans antialiased selection:bg-[#E3000F] selection:text-white">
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

    <!-- 2. Intro Section: Centered Product Visual & Proportional Typography -->
    <section class="w-full overflow-hidden bg-white">
      <div class="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-8 sm:pb-10 text-center">
        <!-- Render of Bubble Insulation Roll -->
        <div class="w-full flex justify-center items-center mb-6 sm:mb-8">
          <div class="w-full max-w-2xl h-[180px] sm:h-[220px] md:h-[250px] lg:h-[280px] flex items-center justify-center">
            <img
              :src="productInfo.horizontalProductImage"
              alt="Bubble Insulation KENCANA"
              class="max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-500 hover:scale-105"
              loading="lazy"
            />
          </div>
        </div>

        <!-- Centered Badge, Title & Description -->
        <div class="max-w-3xl mx-auto space-y-2.5 px-2">
          <h2 class="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
            {{ productInfo.title }}
          </h2>

          <p class="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
            {{ productInfo.description }}
          </p>
        </div>
      </div>

      <!-- 2b. Interactive Feature Showcase Section: 2-Column Grid matching Ceiling & Louvre -->
      <div
        v-if="showcaseItems && showcaseItems.length >= 3"
        class="w-full bg-[#F8F9FA] border-y border-slate-200/70 py-10 sm:py-12 lg:py-14"
      >
        <div class="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-12">
          <!-- Section Header -->
          <div class="text-center max-w-xl mx-auto mb-8 sm:mb-10">
            <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
              {{ isEn ? 'Product Anatomy & Technology' : 'Teknologi & Anatomi Produk' }}
            </span>
            <h3 class="text-lg sm:text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
              {{ isEn ? 'Bubble Insulation Thermal & Acoustic Advantages' : 'Keunggulan Struktur & Peredam Panas Bubble Insulation KENCANA' }}
            </h3>
          </div>

          <!-- 2-Column Grid: Featured Large Card (Left: 7 cols) + 2 Stacked Cards (Right: 5 cols) -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            <!-- Featured Card: Left 7 cols -->
            <div class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group">
              <div class="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[300px] flex items-center justify-center overflow-hidden mb-5 bg-transparent rounded-xl p-2">
                <img
                  :src="showcaseItems[0].image"
                  :alt="showcaseItems[0].imageAlt || showcaseItems[0].title"
                  class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div class="pt-2">
                <h4 class="text-base sm:text-lg lg:text-xl font-extrabold text-slate-900 leading-snug">
                  {{ showcaseItems[0].title }}
                </h4>
              </div>
            </div>

            <!-- Stacked Cards: Right 5 cols -->
            <div class="lg:col-span-5 flex flex-col gap-5 lg:gap-6 justify-between">
              <!-- Card 2 -->
              <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group flex-1">
                <div class="relative w-full h-[120px] sm:h-[135px] flex items-center justify-center overflow-hidden mb-3 bg-transparent rounded-xl p-2">
                  <img
                    :src="showcaseItems[1].image"
                    :alt="showcaseItems[1].imageAlt || showcaseItems[1].title"
                    class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </div>
                <div class="pt-1">
                  <h4 class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                    {{ showcaseItems[1].title }}
                  </h4>
                </div>
              </div>

              <!-- Card 3 -->
              <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group flex-1">
                <div class="relative w-full h-[120px] sm:h-[135px] flex items-center justify-center overflow-hidden mb-3 bg-transparent rounded-xl p-2">
                  <img
                    :src="showcaseItems[2].image"
                    :alt="showcaseItems[2].imageAlt || showcaseItems[2].title"
                    class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </div>
                <div class="pt-1">
                  <h4 class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                    {{ showcaseItems[2].title }}
                  </h4>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. Technical Quote Banner (Banner + Tombol Gambar Teknis) -->
    <RoofingTechnicalBanner
      :banner-bg="productInfo.technicalBannerBg"
      :banner-text="productInfo.technicalBannerText"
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
            {{ isEn ? 'Bubble Insulation Specifications' : 'Spesifikasi Bubble Insulation' }}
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

          <!-- Right: Pure Code Specs -->
          <div class="flex flex-col justify-center space-y-5 text-left">
            <div v-if="productInfo.materialName">
              <span class="text-[11px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-0.5">
                {{ isEn ? 'Material' : 'Material' }}
              </span>
              <h3 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                {{ productInfo.materialName }}
              </h3>
              <p v-if="productInfo.materialSub" class="text-xs text-slate-500 font-medium">
                {{ productInfo.materialSub }}
              </p>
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
                <span class="text-xs font-bold text-slate-700">{{ isEn ? 'Appearance / Type:' : 'Tampilan / Tipe:' }}</span>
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

        <!-- Fitur & Keunggulan: Clean HTML Typography with Modern Lucide Icons -->
        <RoofingFeatures
          :features="roofingFormattedFeatures"
          :title="isEn ? 'Bubble Insulation Features & Advantages' : 'Fitur & Keunggulan Bubble Insulation'"
          :subtitle="isEn ? 'Dual protection reflecting solar heat and dampening rain noise, eco-friendly and safe for health.' : 'Perlindungan ganda pemantul panas matahari dan peredam suara hujan yang ramah lingkungan serta aman bagi kesehatan keluarga.'"
        />
      </div>

      <!-- 7. Pilihan Tipe Bubble Insulation Section -->
      <section id="Tipe" class="w-full scroll-mt-28 pt-6 border-t border-slate-200/80">
        <div class="text-center max-w-xl mx-auto mb-10 space-y-1">
          <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
            {{ isEn ? 'TYPE COMPARISON TABLE' : 'TABEL KOMPARASI TIPE' }}
          </span>
          <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {{ isEn ? 'KENCANA Bubble Insulation Type Selection' : 'Pilihan Tipe Bubble Insulation KENCANA' }}
          </h2>
          <p class="text-xs sm:text-sm text-slate-500 leading-relaxed">
            {{ isEn ? 'Comparison of laminated structural specifications, roll sizes, and project applications.' : 'Perbandingan spesifikasi struktur laminasi, ukuran roll, dan aplikasi kebutuhan proyek Anda.' }}
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            v-for="v in variants"
            :key="v.id"
            class="bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-red-200 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <!-- Visual Image -->
              <div class="w-full h-48 bg-slate-50/70 rounded-2xl mb-5 p-4 flex items-center justify-center overflow-hidden border border-slate-100">
                <img
                  :src="v.image || productInfo.productImage"
                  :alt="v.name"
                  class="max-h-full max-w-full object-contain hover:scale-105 transition-transform duration-300 drop-shadow-sm"
                  loading="lazy"
                />
              </div>

              <!-- Title & Subtitle -->
              <h3 class="text-lg font-bold text-slate-900 mb-1">
                {{ v.name }}
              </h3>
              <p class="text-xs text-slate-500 mb-4 leading-relaxed font-normal">
                {{ v.subType }}
              </p>

              <!-- Detailed Spec Table/List -->
              <div class="space-y-2.5 text-xs bg-slate-50/60 p-4 rounded-xl border border-slate-100">
                <div class="flex justify-between py-1 border-b border-slate-200/60">
                  <span class="text-slate-500 font-medium">{{ isEn ? 'Structure:' : 'Struktur:' }}</span>
                  <span class="font-bold text-slate-800 text-right max-w-[60%]">{{ v.spec }}</span>
                </div>
                <div class="flex justify-between py-1 border-b border-slate-200/60">
                  <span class="text-slate-500 font-medium">{{ isEn ? 'Coverage Area:' : 'Luas Area:' }}</span>
                  <span class="font-bold text-slate-800">{{ v.area }}</span>
                </div>
                <div class="flex justify-between py-1 border-b border-slate-200/60">
                  <span class="text-slate-500 font-medium">{{ isEn ? 'Roll Diameter:' : 'Diameter Roll:' }}</span>
                  <span class="font-bold text-slate-800">{{ v.diameter }}</span>
                </div>
                <div class="flex justify-between py-1 border-b border-slate-200/60">
                  <span class="text-slate-500 font-medium">{{ isEn ? 'Thickness & Weight:' : 'Tebal & Berat:' }}</span>
                  <span class="font-bold text-slate-800">{{ v.thicknessWeight }}</span>
                </div>
                <div class="pt-1">
                  <span class="text-slate-500 font-medium block mb-1">{{ isEn ? 'Recommended Application:' : 'Rekomendasi Aplikasi:' }}</span>
                  <p class="text-slate-700 font-medium leading-relaxed">{{ v.application }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 8. Aksesori & Penunjang Section -->
      <section id="Aksesori&Penunjang" class="w-full scroll-mt-28 pt-6 border-t border-slate-200/80">
        <div class="text-center max-w-xl mx-auto mb-10 space-y-1">
          <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
            {{ isEn ? 'SUPPORTING COMPONENTS' : 'KOMPONEN PENUNJANG' }}
          </span>
          <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {{ isEn ? 'Insulation Accessories & Support' : 'Aksesori & Penunjang Insulasi' }}
          </h2>
          <p class="text-xs sm:text-sm text-slate-500 leading-relaxed">
            {{ isEn ? 'Installation accessories for tight joint seams and taut, non-sagging spans.' : 'Perlengkapan penunjang instalasi untuk kerapatan sambungan dan bentangan yang kokoh tanpa melendut.' }}
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          <div
            v-for="item in accessories"
            :key="item.name"
            class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md hover:border-red-200 transition-all flex flex-col justify-between group"
          >
            <div class="w-full h-48 bg-slate-50/70 flex items-center justify-center p-4 border-b border-slate-100 overflow-hidden">
              <img
                :src="item.image"
                :alt="item.name"
                class="max-h-[90%] max-w-[90%] object-contain group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>
            <div class="p-5 flex-1 flex flex-col justify-between space-y-2">
              <div>
                <span class="text-[10px] font-bold uppercase tracking-wider text-red-600 block mb-1">
                  {{ item.subtitle }}
                </span>
                <h3 class="text-base font-bold text-slate-900 tracking-tight">
                  {{ item.name }}
                </h3>
                <p class="text-xs text-slate-600 leading-relaxed mt-2">
                  {{ item.desc }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 9. Panduan Instalasi Section -->
      <section id="Instalasi" class="w-full scroll-mt-28 pt-6 border-t border-slate-200/80">
        <div class="text-center max-w-xl mx-auto mb-10 space-y-1">
          <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
            {{ isEn ? 'APPLICATOR GUIDELINES' : 'PETUNJUK APLIKATOR' }}
          </span>
          <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {{ isEn ? 'Installation Guide & Steps' : 'Panduan & Tahapan Instalasi' }}
          </h2>
          <p class="text-xs sm:text-sm text-slate-500 leading-relaxed">
            {{ isEn ? 'Steps for laying and joining KENCANA technical-standard Bubble Insulation for maximum cooling efficiency.' : 'Tahapan penggelaran dan penyambungan Bubble Insulation berstandar teknis KENCANA untuk efisiensi pendinginan maksimal.' }}
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div
            v-for="tip in installationTips"
            :key="tip.step"
            class="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between"
          >
            <div>
              <span class="text-3xl font-black text-[#E3000F]/30 block mb-3 font-mono">
                {{ tip.step }}
              </span>
              <h3 class="text-sm sm:text-base font-bold text-slate-900 mb-2">
                {{ tip.title }}
              </h3>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {{ tip.description }}
              </p>
            </div>
          </div>
        </div>

        <!-- Safety Callout in Pure HTML Code -->
        <div class="mt-8 p-4 rounded-xl bg-amber-50 border border-amber-200/80 flex items-start gap-3 max-w-3xl mx-auto">
          <ShieldAlert class="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <p class="text-xs text-amber-800 leading-relaxed">
            <strong v-if="isEn">Technical Notice:</strong>
            <strong v-else>Peringatan Teknis:</strong>
            {{ isEn
              ? ' Always maintain at least 5–10 cm overlap at every sheet seam and seal tightly with KENCANA Aluminium Foil Tape to prevent hot air moisture infiltration.'
              : ' Selalu berikan overlapping minimal 5–10 cm pada setiap sambungan lembaran dan rekatkan erat dengan Aluminium Foil Tape KENCANA untuk mencegah kebocoran uap udara panas.'
            }}
          </p>
        </div>
      </section>
    </main>

    <!-- 10. Konsultasi CTA Section -->
    <section class="py-14 sm:py-20 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white relative overflow-hidden mt-16">
      <div class="absolute inset-0 opacity-10 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px]"></div>
      <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 relative z-10 text-center space-y-6">
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-red-400 bg-red-950/60 border border-red-800/60">
          {{ isEn ? 'TECHNICAL CONSULTATION & ORDERS' : 'KONSULTASI TEKNIS & PEMESANAN' }}
        </span>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight max-w-2xl mx-auto">
          {{ isEn ? 'Need Bubble Insulation for Your Project?' : 'Butuh Bubble Insulation untuk Proyek Anda?' }}
        </h2>
        <p class="text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
          {{ isEn
            ? 'KENCANA technical specialists are ready to calculate insulation roll requirements, recommend heavy-duty / FR grades, and provide the best official distributor quotations.'
            : 'Tim spesialis teknis KENCANA siap membantu perhitungan luas roll insulasi, rekomendasi tipe heavy duty / FR, serta penawaran distributor resmi terbaik.'
          }}
        </p>
        <div class="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
          <NuxtLink
            to="/contact"
            class="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-lg shadow-red-600/30 transition-all hover:scale-105 active:scale-95"
          >
            {{ isEn ? 'Contact Technical Specialist' : 'Hubungi Spesialis Teknis' }}
          </NuxtLink>
          <NuxtLink
            to="/kalkulator-kencana"
            class="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/20 backdrop-blur-xs transition-all hover:scale-105 active:scale-95"
          >
            {{ isEn ? 'Calculate in Calculator' : 'Hitung di Kalkulator' }}
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Pre-Footer Banner: Membangun Negeri Bersama KENCANA (Full-Width Edge-to-Edge) -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.png"
        :alt="isEn ? 'Building the Nation with KENCANA' : 'Membangun Negeri Bersama KENCANA'"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>

    <!-- 11. Technical Drawing Modal Lightbox -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productInfo.diagramImage"
      :title="isEn ? 'Technical Drawing: KENCANA Bubble Insulation Structure' : 'Gambar Teknis Struktur Bubble Insulation KENCANA'"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
