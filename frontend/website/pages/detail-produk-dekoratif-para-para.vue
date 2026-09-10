<script setup lang="ts">
import { useParaParaProduct } from '~/composables/useParaParaProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import ParaParaIntroSection from '~/components/product/ParaParaIntroSection.vue'
import ParaParaTechnicalBanner from '~/components/product/ParaParaTechnicalBanner.vue'
import ParaParaStickyNav from '~/components/product/ParaParaStickyNav.vue'
import ParaParaSpecifications from '~/components/product/ParaParaSpecifications.vue'
import ParaParaFeatures from '~/components/product/ParaParaFeatures.vue'
import ParaParaAccessories from '~/components/product/ParaParaAccessories.vue'
import ParaParaInstallation from '~/components/product/ParaParaInstallation.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

definePageMeta({
  alias: [
    '/produk-sub-page-dekoratif-para-para',
    '/products/dekoratif-para-para',
    '/produk/dekoratif-para-para'
  ]
})

const {
  productData,
  navSections,
  keyMetrics,
  materialSpecs,
  colorSwatches,
  activeColor,
  selectColor,
  features,
  highlightBadges,
  accessories,
  isTechnicalDrawingOpen,
  activeNavSection,
  openTechnicalDrawing,
  closeTechnicalDrawing
} = useParaParaProduct()

useHead({
  title: 'Detail Produk Dekoratif / Para-Para - Kencana Ahlinya Baja Ringan',
  meta: [
    {
      name: 'description',
      content:
        'Produk / Dekoratif / Para-Para. Inovasi kisi-kisi baja ringan dekoratif untuk estetika, ventilasi, dan sirkulasi cahaya optimal. Berbahan ZINIUM® G550 berstandar SNI.'
    },
    {
      property: 'og:title',
      content: 'Detail Produk Dekoratif / Para-Para - Kencana Ahlinya Baja Ringan'
    },
    {
      property: 'og:description',
      content:
        'Inovasi kisi-kisi baja ringan dekoratif untuk estetika, ventilasi, dan sirkulasi cahaya optimal dari KENCANA.'
    },
    {
      property: 'og:image',
      content: '/images/products/para-para/Group-48096597-2.png'
    },
    {
      property: 'og:url',
      content: 'https://kencanaindonesia.co.id/detail-produk-dekoratif-para-para/'
    },
    {
      property: 'og:type',
      content: 'product'
    }
  ],
  link: [
    {
      rel: 'canonical',
      href: 'https://kencanaindonesia.co.id/detail-produk-dekoratif-para-para/'
    }
  ]
})
</script>

<template>
  <div class="min-h-screen bg-white text-slate-800 font-sans antialiased selection:bg-red-600 selection:text-white">
    <!-- 1. Hero Banner with Breadcrumbs & Title -->
    <ProductHeroBanner
      :title="productData.title"
      :category="productData.category"
      :parent-category="productData.parentCategory"
      :bg-image="productData.heroBgImage"
    />

    <!-- 2. Intro Section: Centered Standing Visual, Company Profile Heading & Highlight Badges -->
    <ParaParaIntroSection
      :heading="productData.title"
      :description="productData.description"
      :side-image="productData.sideImage"
      :highlight-badges="highlightBadges"
    />

    <!-- 3. Technical Banner: Tagline & Gambar Teknis Modal Trigger -->
    <ParaParaTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      :banner-text="productData.technicalBannerText"
      @open-technical-drawing="openTechnicalDrawing"
    />

    <!-- 4. Sticky Section Navigation -->
    <ParaParaStickyNav
      :sections="navSections"
      v-model:active-section="activeNavSection"
    />

    <!-- 5. Main Product Content Sections Container -->
    <main class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 py-6">
      <!-- Spesifikasi: Interactive 5 Color Swatch Swapper & Technical Profile/Hanger Drawings -->
      <ParaParaSpecifications
        :metrics="keyMetrics"
        :material-specs="materialSpecs"
        :swatches="colorSwatches"
        :active-color="activeColor"
        :technical-profile-image="productData.technicalProfileImage"
        :technical-hanger-image="productData.technicalHangerImage"
        @select-color="selectColor"
        @open-technical-drawing="openTechnicalDrawing"
      />

      <!-- Fitur & Keunggulan (Real HTML Typography & Authentic Icons) -->
      <ParaParaFeatures
        :features="features"
      />

      <!-- Aksesoris & Penunjang (Real HTML Typography & Clean Product Photos) -->
      <ParaParaAccessories
        :accessories="accessories"
      />

      <!-- Video Panduan Instalasi -->
      <ParaParaInstallation
        :video-url="productData.installationVideoUrl"
      />
    </main>

    <!-- 6. Technical Drawing Modal Lightbox -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productData.technicalDrawingImage"
      title="Gambar Teknis Spesifikasi Para-Para Plafon KENCANA"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>

