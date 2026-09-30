<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import {
  Zap,
  Layers,
  ShieldCheck,
  Crosshair,
  Activity,
  Wrench,
  CheckCircle2,
  Maximize2,
  RotateCcw,
  ShieldAlert
} from 'lucide-vue-next'
import { useBautProduct } from '~/composables/useBautProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import RoofingTechnicalBanner from '~/components/product/roofing/RoofingTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import RoofingSpecifications from '~/components/product/roofing/RoofingSpecifications.vue'
import RoofingFeatures from '~/components/product/roofing/RoofingFeatures.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

const {
  productInfo,
  keyMetrics,
  variants,
  coreSpecs,
  colorSwatches,
  features,
  accessories,
  installationTips,
  navSections,
  seoData
} = useBautProduct()

const roofingFormattedFeatures = computed(() =>
  features.map((f, i) => ({
    id: `baut-feat-${i}`,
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
  'zinc-plated': { factor: [0.82, 0.85, 0.88, 1.0], roughness: 0.22, metallic: 0.88 },
  'ruspert-grey': { factor: [0.35, 0.38, 0.42, 1.0], roughness: 0.5, metallic: 0.6 }
}

const applyColorToModel = (swatch: typeof colorSwatches[0]) => {
  activeSwatch.value = swatch
  const mv = modelViewerRef.value
  if (!mv || !mv.model) return

  const cfg = colorConfig[swatch.id] || { factor: [0.82, 0.85, 0.88, 1.0], roughness: 0.22, metallic: 0.88 }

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
    console.error('Error applying 3D model color to Baut:', e)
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
  Zap,
  Layers,
  ShieldCheck,
  Crosshair,
  Activity,
  Wrench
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
  <div class="baut-product-page bg-white min-h-screen text-slate-800 font-sans antialiased selection:bg-[#E3000F] selection:text-white">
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

    <!-- 2. Intro Section: Product Visual + Description + 4 Variant Cards -->
    <section class="w-full bg-white pt-10 sm:pt-14 pb-12 sm:pb-16 overflow-hidden">
      <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8 sm:space-y-10">
        <!-- Render of Baut Lineup (Proportional Sizing) -->
        <div class="w-full flex justify-center items-center py-2">
          <img
            :src="productInfo.horizontalProductImage"
            alt="Baut SDS &amp; Waferhead KENCANA"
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

        <!-- 4 Variant Cards Grid in Pure Code & Typography (No fake detail links, HD images) -->
        <div class="pt-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            <div
              v-for="v in variants"
              :key="v.id"
              class="group bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-red-200 transition-all duration-300 flex flex-col justify-between text-left"
            >


              <!-- Product Photo (Clean HD, no text baked into image) -->
              <div class="w-full h-48 sm:h-56 bg-slate-50/70 rounded-2xl mb-4 p-4 flex items-center justify-center overflow-hidden border border-slate-100">
                <img
                  :src="v.image"
                  :alt="v.name"
                  class="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105 drop-shadow-sm"
                  loading="lazy"
                />
              </div>

              <!-- Content Info in Pure HTML Code -->
              <div class="space-y-1.5 flex-1">
                <h3 class="text-base font-bold text-slate-900 group-hover:text-red-600 transition-colors leading-snug">
                  {{ v.name }}
                </h3>
                <p class="text-xs text-slate-500 leading-relaxed">
                  {{ v.description }}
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
          material-name="Baut Baja Ringan KENCANA"
          material-sub="Self Drilling Screw &amp; Waferhead Berdaya Cengkeram Tinggi"
          sni="Standar Mutu Uji Tarik &amp; Torsi KENCANA"
        />

        <!-- Fitur & Keunggulan: Clean HTML Typography with Modern Lucide Icons -->
        <RoofingFeatures
          :features="roofingFormattedFeatures"
          title="Fitur &amp; Keunggulan Baut KENCANA"
          subtitle="Daya cengkeram kuat dan presisi dengan perlindungan anti korosi ekstra untuk menjamin keamanan konstruksi baja ringan."
        />
      </div>
    </main>

    <!-- 11. Technical Drawing Modal Lightbox -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productInfo.diagramImage"
      title="Gambar Teknis Spesifikasi Baut SDS KENCANA"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
