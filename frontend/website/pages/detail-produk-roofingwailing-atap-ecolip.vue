<script setup lang="ts">
import { useEcoclipProduct } from '~/composables/useEcoclipProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import EcoclipIntroSection from '~/components/product/ecoclip/EcoclipIntroSection.vue'
import EcoclipTechnicalBanner from '~/components/product/ecoclip/EcoclipTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import RoofingSpecifications from '~/components/product/roofing/RoofingSpecifications.vue'
import EcoclipFeatures from '~/components/product/ecoclip/EcoclipFeatures.vue'
import EcoclipTypes from '~/components/product/ecoclip/EcoclipTypes.vue'
import EcoclipAccessories from '~/components/product/ecoclip/EcoclipAccessories.vue'
import EcoclipInstallation from '~/components/product/ecoclip/EcoclipInstallation.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

definePageMeta({
  alias: [
    '/detail-produk-roofingwailing-atap-ecolip/',
    '/detail-produk-roofing-wailing-atap-ecoclip',
    '/detail-produk-roofing-wailing-atap-ecoclip/'
  ]
})

const {
  productData,
  navSections,
  colorSwatches,
  keyMetrics,
  specDetails,
  showcaseItems,
  features,
  typesList,
  accessories,
  installationSteps,
  isTechnicalDrawingOpen,
  activeNavSection,
  openTechnicalDrawing,
  closeTechnicalDrawing
} = useEcoclipProduct()

useHead({
  title: 'Detail Produk Roofing & Walling / Ecoclip (690 & 1000) - Kencana Ahlinya Baja Ringan',
  meta: [
    {
      name: 'description',
      content:
        'Produk / Roofing & Walling / Atap / Ecoclip (690 & 1000). Atap yang dirancang dengan sistem overlapping yang presisi, dimana lembaran atap tidak mengalami pelubangan (Boltless). KENCANA Ecoclip adalah pilihan ideal untuk atap modern bebas kebocoran.'
    },
    { property: 'og:title', content: 'Detail Produk Ecoclip (690 & 1000) - Kencana Ahlinya Baja Ringan' },
    {
      property: 'og:description',
      content:
        'Atap baja ringan boltless dengan sistem pengikatan tersembunyi (concealed fixing) bebas pelubangan sekrup dari KENCANA.'
    },
    { property: 'og:image', content: '/assets/roofing-walling/atap/ecoclip.png' },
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

    <!-- 2. Intro Section: Heading, Description, Standing Sample & Clean HTML Feature Showcase -->
    <EcoclipIntroSection
      :badge="productData.introBadge"
      :heading="productData.introHeading"
      :description="productData.introDescription"
      :side-image="productData.sideImage"
      :showcase-image="productData.showcaseImage"
      :showcase-items="showcaseItems"
    />

    <!-- 3. Technical Banner: Tagline & Gambar Teknis Modal Button -->
    <EcoclipTechnicalBanner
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
    <main class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 py-6 space-y-12 sm:space-y-16">
      <!-- Unified Specifications & Features Card Box matching live site (radial-gradient) -->
      <div
        class="w-full rounded-3xl sm:rounded-[32px] border border-slate-200/70 p-6 sm:p-10 lg:p-14 shadow-xs transition-all"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        <RoofingSpecifications
          :metrics="keyMetrics"
          :spec-details="specDetails"
          :model3d-url="productData.model3dUrl || productData.sideImage"
          :swatches="colorSwatches"
          :clean-typography="true"
        />

      <!-- Fitur & Keunggulan: 7 Cards in Pure HTML Typography with Modern Lucide Icons (Replacing image text) -->
      <EcoclipFeatures
        :features="features"
      />
      </div>

      <!-- Tipe: Ecoclip 690 & Ecoclip 1000 in Pure HTML Cards -->
      <EcoclipTypes
        :types="typesList"
      />

      <!-- Aksesoris & Penunjang: Pure HTML Cards with Clean Cropped Photos (Replacing image text) -->
      <EcoclipAccessories
        :accessories="accessories"
      />

      <!-- Video Panduan Instalasi -->
      <EcoclipInstallation
        :video-url="productData.installationVideoUrl"
        :steps="installationSteps"
      />
    </main>

    <!-- 6. Prefooter Banner: Membangun Negeri Bersama KENCANA (Full-Width Edge-to-Edge) -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.png"
        alt="Membangun Negeri Bersama KENCANA"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>

    <!-- 7. Lightbox Modal: Gambar Teknis Spek Ecoclip Blueprint -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productData.technicalDrawingImage"
      title="Gambar Teknis Spek Ecoclip (690 &amp; 1000) — KENCANA"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
