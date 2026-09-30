<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import {
  ShieldCheck,
  Zap,
  Droplets,
  Ruler,
  Feather,
  CheckCircle2,
  Maximize2,
  RotateCcw,
  ShieldAlert
} from 'lucide-vue-next'
import { useTalangProduct } from '~/composables/useTalangProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import RoofingTechnicalBanner from '~/components/product/roofing/RoofingTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import RoofingSpecifications from '~/components/product/roofing/RoofingSpecifications.vue'
import RoofingFeatures from '~/components/product/roofing/RoofingFeatures.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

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
  features.map((f, i) => ({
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
const activeSwatch = ref(colorSwatches[0])

const colorConfig: Record<string, { factor: [number, number, number, number]; roughness: number; metallic: number }> = {
  'natural-zinium': { factor: [0.85, 0.85, 0.85, 1.0], roughness: 0.25, metallic: 0.85 },
  'black-coated': { factor: [0.12, 0.15, 0.18, 1.0], roughness: 0.45, metallic: 0.4 }
}

const applyColorToModel = (swatch: typeof colorSwatches[0]) => {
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

const selectSwatch = (swatch: typeof colorSwatches[0]) => {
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

const iconMap: Record<string, any> = {
  ShieldCheck,
  Zap,
  Droplets,
  Ruler,
  Feather,
  CheckCircle2
}

useHead({
  title: seoData.title,
  meta: [
    { name: 'description', content: seoData.description },
    { property: 'og:title', content: seoData.title },
    { property: 'og:description', content: seoData.description },
    { property: 'og:image', content: seoData.ogImage },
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

    <!-- 2. Intro Section: Profile Visual + Description + 6 Component Cards -->
    <section class="w-full bg-white pt-10 sm:pt-14 pb-12 sm:pb-16 overflow-hidden">
      <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8 sm:space-y-10">
        <!-- Render of Talang Profile (Proportional Sizing) -->
        <div class="w-full flex justify-center items-center py-2">
          <img
            :src="productInfo.horizontalProductImage"
            alt="Talang System KENCANA"
            class="w-full max-w-2xl sm:max-w-3xl lg:max-w-4xl h-auto max-h-[360px] sm:max-h-[420px] object-contain drop-shadow-md transition-transform duration-500 hover:scale-[1.01]"
            loading="eager"
          />
        </div>

        <!-- Centered Badge, Title & Description -->
        <div class="max-w-3xl mx-auto space-y-3 px-2">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-100">
            <span class="w-1.5 h-1.5 rounded-full bg-red-600"></span>
            KENCANA PENDUKUNG
          </div>

          <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            {{ productInfo.title }}
          </h2>

          <p class="text-sm sm:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
            {{ productInfo.description }}
          </p>
        </div>

        <!-- 6 Component Cards Grid (HD Images with zero baked-in text, no fake detail links) -->
        <div class="pt-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            <div
              v-for="comp in components"
              :key="comp.id"
              class="group bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-red-200 transition-all duration-300 flex flex-col justify-between text-left"
            >
              <!-- Large HD Component Photo (Clean Cutout, prominent, zero text) -->
              <div class="w-full h-56 sm:h-64 lg:h-72 bg-slate-50/80 rounded-2xl mb-5 flex items-center justify-center p-4 sm:p-6 overflow-hidden border border-slate-100">
                <img
                  :src="comp.image"
                  :alt="comp.name"
                  class="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105 drop-shadow-sm"
                  loading="lazy"
                />
              </div>

              <!-- Content Info in Pure HTML Code -->
              <div class="space-y-2">
                <h3 class="text-lg sm:text-xl font-bold text-slate-900 group-hover:text-red-600 transition-colors">
                  {{ comp.name }}
                </h3>
                <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {{ comp.description }}
                </p>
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
      align="right"
      @open-technical-drawing="openTechnicalDrawing"
    />

    <!-- 4. Sticky Red Navigation Pill Bar -->
    <ProductStickyNav
      :sections="navSections"
      v-model:active-section="activeSection"
    />

    <!-- 5. Main Product Content Sections Container -->
    <main class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-12 sm:space-y-16">
      <!-- Spesifikasi Box with radial-gradient matching standard pages -->
      <div
        id="Spesifikasi"
        class="w-full rounded-3xl sm:rounded-[32px] border border-slate-200/70 p-6 sm:p-10 lg:p-14 shadow-xs transition-all scroll-mt-28"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        <RoofingSpecifications
          :metrics="keyMetrics"
          :spec-details="coreSpecs"
          :model3d-url="productInfo.model3dUrl"
          :swatches="colorSwatches"
          material-name="Talang System KENCANA"
          material-sub="Talang Air Baja Lapis Zinium Anti Karat &amp; Anti Bocor"
          sni="Standar Uji Aliran &amp; Kapasitas KENCANA"
        />

        <!-- Fitur & Keunggulan: Clean HTML Typography with Modern Lucide Icons -->
        <RoofingFeatures
          :features="roofingFormattedFeatures"
          title="Fitur &amp; Keunggulan Talang System"
          subtitle="Perlindungan maksimal dari risiko rembesan air ke dinding dan plafon dengan material Zinium bermutu tinggi dan pengerjaan presisi."
        />
      </div>
    </main>
    <!-- 11. Technical Drawing Modal Lightbox -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productInfo.diagramImage"
      title="Gambar Teknis Spesifikasi Talang System KENCANA"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
