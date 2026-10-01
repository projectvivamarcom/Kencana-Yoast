<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRight, Ruler, Layers, ShieldCheck, Maximize2 } from 'lucide-vue-next'
import { usePipaGalvanisProduct, type PipaVariant } from '~/composables/usePipaGalvanisProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import RoofingTechnicalBanner from '~/components/product/roofing/RoofingTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import RoofingSpecifications from '~/components/product/roofing/RoofingSpecifications.vue'
import RoofingFeatures from '~/components/product/roofing/RoofingFeatures.vue'
import PipaGalvanisVariants from './PipaGalvanisVariants.vue'
import RoofingAccessories from '~/components/product/roofing/RoofingAccessories.vue'
import StrukturalRelatedProducts from '~/components/product/struktural/StrukturalRelatedProducts.vue'
import RoofingInstallation from '~/components/product/roofing/RoofingInstallation.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

const {
  productData,
  variants,
  navSections,
  colorSwatches,
  keyMetrics,
  specDetails,
  compactSpecs,
  features,
  accessories,
  installationSteps,
  seoData,
  isTechnicalDrawingOpen,
  activeNavSection,
  openTechnicalDrawing,
  closeTechnicalDrawing
} = usePipaGalvanisProduct()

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

const selectedDrawingImage = ref('/assets/struktural/Group-48096809-2.png')

const showVariantDrawing = (drawingUrl: string) => {
  selectedDrawingImage.value = drawingUrl
  isTechnicalDrawingOpen.value = true
}
</script>

<template>
  <div class="min-h-screen bg-white text-slate-800 font-sans antialiased selection:bg-red-600 selection:text-white">
    <!-- 1. Hero Banner with Breadcrumbs & Centered Title -->
    <ProductHeroBanner
      :title="productData.title"
      :category="productData.category"
      :parent-category="productData.parentCategory"
      :parent-category-url="productData.parentCategoryUrl"
      :sub-category="productData.subCategory"
      :sub-category-url="productData.subCategoryUrl"
      :bg-image="productData.heroBgImage"
    />

    <!-- 2. Intro Section: Clean Profile Visual + Description + 6 Variant Cards (Matching Live Site) -->
    <section class="w-full bg-white pt-10 sm:pt-14 pb-12 sm:pb-16 overflow-hidden">
      <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8 sm:space-y-10">
        <!-- Render of Pipa Hollow Profile -->
        <div class="w-full flex justify-center items-center py-2">
          <img
            :src="productData.horizontalProductImage"
            alt="Pipa Hollow Galvanis KENCANA"
            class="w-full max-w-xl h-auto object-contain transition-transform duration-500 hover:scale-[1.02]"
            loading="eager"
          />
        </div>

        <!-- Centered Badge, Title & Description -->
        <div class="max-w-3xl mx-auto space-y-3 px-2">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-100">
            <span class="w-1.5 h-1.5 rounded-full bg-red-600"></span>
            KENCANA STRUKTURAL
          </div>

          <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            {{ productData.title }}
          </h2>

          <p class="text-sm sm:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
            {{ productData.introDescription }}
          </p>
        </div>

        <!-- 6 Authentic Product Cards Grid (Matching Live Site: 40x60, 20x20, 20x40, 15x35, 35x35, 40x40) -->
        <div class="pt-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            <div
              v-for="v in variants"
              :key="v.id"
              class="group bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-red-200 transition-all duration-300 flex flex-col justify-between text-left"
            >
              <!-- Product Image Cutout -->
              <div class="w-full flex items-center justify-center p-3 h-44 sm:h-48 bg-slate-50/70 rounded-2xl mb-4 overflow-hidden">
                <img
                  :src="v.image"
                  :alt="v.name"
                  class="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105 drop-shadow-sm"
                  loading="lazy"
                />
              </div>

              <!-- Content Info -->
              <div class="space-y-1.5 mb-4">
                <h3 class="text-base sm:text-lg font-bold text-slate-900 group-hover:text-red-600 transition-colors">
                  {{ v.name }}
                </h3>
                <p class="text-xs text-slate-500 font-medium line-clamp-1">
                  Tebal: <span class="text-slate-800 font-semibold">{{ v.thickness }}</span> &bull; P: 6.000 mm
                </p>
                <p class="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {{ v.bestFor }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. Technical Quote Banner (Banner + Tombol Gambar Teknis) -->
    <RoofingTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      :banner-text="productData.technicalBannerText"
      @open-technical-drawing="openTechnicalDrawing"
    />

    <!-- 4. Sticky Red Navigation Pill Bar -->
    <ProductStickyNav
      :sections="navSections"
      v-model:active-section="activeNavSection"
    />

    <!-- 5. Main Product Content Sections Container -->
    <main class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-12 sm:space-y-16">
      <!-- Unified Specifications & Features Card Box matching Gambar 2 (radial-gradient) -->
      <div
        class="w-full rounded-3xl sm:rounded-[32px] border border-slate-200/70 p-6 sm:p-10 lg:p-14 shadow-xs transition-all"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        <RoofingSpecifications
          :metrics="keyMetrics"
          :spec-details="specDetails"
          :model3d-url="productData.model3dUrl || productData.productImage"
          :swatches="colorSwatches"
        />

        <!-- Fitur & Keunggulan: 8 feature cards with modern Lucide icons -->
        <RoofingFeatures
          :features="features"
          title="Fitur &amp; Keunggulan"
          subtitle="Pipa Hollow Galvanis KENCANA diproduksi dengan presisi tinggi dan lapisan zinc Z12 untuk ketahanan korosi optimal dan estetika struktur modern."
        />
      </div>

      <!-- 9. Panduan Instalasi Section -->
      <RoofingInstallation
        :steps="installationSteps"
        title="Panduan &amp; Petunjuk Instalasi"
        subtitle="Ikuti panduan teknisi resmi KENCANA untuk pengerjaan fabrikasi, pemotongan, dan pengelasan pipa hollow galvanis yang kokoh dan tahan karat."
        safety-warning="Peringatan Teknis: Gunakan kacamata las, sarung tangan kulit, dan masker saat proses pemotongan dan pengelasan. Selalu semprotkan cat zinc cold galvanize pada area sambungan las untuk menjaga ketahanan anti karat."
      />
    </main>

    <!-- 11. Technical Drawing Modal Lightbox -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="selectedDrawingImage"
      title="Gambar Teknis Pipa Hollow Galvanis KENCANA"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
