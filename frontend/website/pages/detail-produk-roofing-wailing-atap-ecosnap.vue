<script setup lang="ts">
import { useEcosnapProduct } from '~/composables/useEcosnapProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import RoofingIntroSection from '~/components/product/roofing/RoofingIntroSection.vue'
import RoofingTechnicalBanner from '~/components/product/roofing/RoofingTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import RoofingSpecifications from '~/components/product/roofing/RoofingSpecifications.vue'
import RoofingFeatures from '~/components/product/roofing/RoofingFeatures.vue'
import RoofingTypes from '~/components/product/roofing/RoofingTypes.vue'
import RoofingAccessories from '~/components/product/roofing/RoofingAccessories.vue'
import RoofingInstallation from '~/components/product/roofing/RoofingInstallation.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

definePageMeta({
  alias: [
    '/detail-produk-roofing-wailing-atap-ecosnap/',
    '/detail-produk-roofingwailing-atap-ecosnap',
    '/detail-produk-roofingwailing-atap-ecosnap/'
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
} = useEcosnapProduct()

useHead({
  title: 'Detail Produk Roofing & Walling / Ecosnap-445 - Kencana Ahlinya Baja Ringan',
  meta: [
    {
      name: 'description',
      content:
        'Produk / Roofing & Walling / Atap / Ecosnap-445. Atap snap-lock interlocking modern dengan baut tak terlihat (concealed fixing) dan lebar praktis 445 mm. Solusi atap bebas bocor dan fasad minimalis dari KENCANA®.'
    },
    { property: 'og:title', content: 'Detail Produk Ecosnap-445 - Kencana Ahlinya Baja Ringan' },
    {
      property: 'og:description',
      content:
        'Atap standing seam snap-on arsitektural modern bebas sekrup luar dengan alur pengait fixing snap anti-bocor dari KENCANA®.'
    },
    { property: 'og:image', content: '/assets/roofing-walling/atap/ecosnap.png' },
    { property: 'og:type', content: 'product' },
    { property: 'og:site_name', content: 'Kencana Ahlinya Baja Ringan' }
  ],
  link: [
    { rel: 'canonical', href: 'http://localhost:3000/detail-produk-roofing-wailing-atap-ecosnap' }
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
    <RoofingIntroSection
      :badge="productData.introBadge"
      :heading="productData.introHeading"
      :description="productData.introDescription"
      :side-image="productData.sideImage"
      :showcase-items="showcaseItems"
    />

    <!-- 3. Technical Banner: Tagline & Gambar Teknis Modal Button -->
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
      <!-- Unified Specifications & Features Card Box matching live site (radial-gradient) -->
      <div
        class="w-full rounded-3xl sm:rounded-[32px] border border-slate-200/70 p-6 sm:p-10 lg:p-14 shadow-xs transition-all"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        <RoofingSpecifications
        :metrics="keyMetrics"
        :spec-details="specDetails"
        :model3d-url="productData.model3dUrl"
        :swatches="colorSwatches"
      />

      <!-- Fitur & Keunggulan: Clean HTML Typography with Modern Lucide Icons (Replacing image text) -->
      <RoofingFeatures
        :features="features"
      />
      </div>

      <!-- Tipe: Ecosnap 445 in Pure HTML Cards -->
      <RoofingTypes
        :product-title="productData.title"
        :types="typesList"
      />

      <!-- Aksesoris & Penunjang: Pure HTML Cards with Clean Cropped Photos (Replacing image text) -->
      <RoofingAccessories
        :accessories="accessories"
      />

      <!-- Video Panduan & Checklist Instalasi -->
      <RoofingInstallation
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

    <!-- 7. Lightbox Modal: Gambar Teknis Spek Ecosnap Blueprint -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productData.technicalDrawingImage"
      title="Gambar Teknis Spek Ecosnap 445 — KENCANA"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
