<script setup lang="ts">
import { useKr5Product } from '~/composables/useKr5Product'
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
    '/detail-produk-roofingwailing-atap-kr5-750/',
    '/detail-produk-roofing-wailing-atap-kr5-750',
    '/detail-produk-roofing-wailing-atap-kr5-750/'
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
} = useKr5Product()

const { locale } = useI18n()

useHead({
  title: computed(() => locale.value === 'en'
    ? `Product Detail ${productData.title} - Kencana Lightweight Steel Expert`
    : `Detail Produk ${productData.title} - Kencana Ahlinya Baja Ringan`
  ),
  meta: [
    {
      name: 'description',
      content: computed(() => locale.value === 'en'
        ? `${productData.title} official product specification, modern aesthetics, and structural advantages by KENCANA Indonesia.`
        : `${productData.introDescription || (productData.title + ' solusi baja ringan berkualitas berstandar SNI dari KENCANA.')}`
      )
    },
    {
      property: 'og:title',
      content: computed(() => locale.value === 'en'
        ? `Product Detail ${productData.title} - Kencana Lightweight Steel Expert`
        : `Detail Produk ${productData.title} - Kencana Ahlinya Baja Ringan`
      )
    },
    {
      property: 'og:description',
      content: computed(() => locale.value === 'en'
        ? `${productData.title} official product specification and structural advantages by KENCANA Indonesia.`
        : (productData.introDescription || '')
      )
    },
    { property: 'og:image', content: '/assets/roofing-walling/atap/kr5.png' },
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
      bg-position="center right"
      bg-size="cover"
      min-height-class="min-h-[340px] sm:min-h-[420px] md:min-h-[500px] lg:min-h-[560px] xl:min-h-[620px]"
      overlay-class="bg-gradient-to-r from-slate-950/75 via-slate-900/35 to-transparent"
      button-class="bg-white text-slate-800 hover:bg-slate-100 hover:text-slate-950 border border-white/80 shadow-md"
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

      <!-- Fitur & Keunggulan: Clean HTML Typography with Modern Lucide Icons (Replacing image text) -->
      <RoofingFeatures
        :features="features"
      />
      </div>

      <!-- Tipe: KR-5 (750) in Pure HTML Cards -->
      <RoofingTypes
        :product-title="productData.title"
        :types="typesList"
      />

      <!-- Aksesoris & Penunjang: Pure HTML Cards with Clean Cropped Photos (Replacing image text) -->
      <RoofingAccessories
        :accessories="accessories"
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

    <!-- 7. Lightbox Modal: Gambar Teknis Spek KR 5750 Blueprint -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productData.technicalDrawingImage"
      title="Gambar Teknis Spek KR 5750 — KENCANA"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
