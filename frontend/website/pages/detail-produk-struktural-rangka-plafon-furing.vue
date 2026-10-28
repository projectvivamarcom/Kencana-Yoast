<script setup lang="ts">
import { useFuringProduct } from '~/composables/useFuringProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import RoofingIntroSection from '~/components/product/roofing/RoofingIntroSection.vue'
import RoofingTechnicalBanner from '~/components/product/roofing/RoofingTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import RoofingSpecifications from '~/components/product/roofing/RoofingSpecifications.vue'
import RoofingFeatures from '~/components/product/roofing/RoofingFeatures.vue'
import RoofingTypes from '~/components/product/roofing/RoofingTypes.vue'
import RoofingAccessories from '~/components/product/roofing/RoofingAccessories.vue'
import StrukturalRelatedProducts from '~/components/product/struktural/StrukturalRelatedProducts.vue'
import RoofingInstallation from '~/components/product/roofing/RoofingInstallation.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

definePageMeta({
  alias: [
    '/detail-produk-struktural-rangka-plafon-furing/',
    '/detail-produk-struktural-rangkaplafon-furing',
    '/detail-produk-struktural-rangkaplafon-furing/'
  ]
})

const {
  productData,
  navSections,
  colorSwatches,
  keyMetrics,
  compactSpecs,
  specDetails,
  features,
  typesList,
  accessories,
  installationSteps,
  showcaseItems,
  isTechnicalDrawingOpen,
  activeNavSection,
  openTechnicalDrawing,
  closeTechnicalDrawing
} = useFuringProduct()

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
    { property: 'og:image', content: '/assets/struktural/card-clean-furing.png' },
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
      :side-image="productData.sideImage || productData.horizontalProductImage"
      :showcase-items="showcaseItems"
    />

    <!-- 4. Technical Banner (Banner + Tombol Gambar Teknis) -->
    <RoofingTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      :banner-text="productData.technicalBannerText"
      align="right"
      @open-technical-drawing="openTechnicalDrawing"
    />

    <!-- 5. Sticky Red Navigation Pill Bar -->
    <ProductStickyNav
      :sections="navSections"
      v-model:active-section="activeNavSection"
    />

    <!-- 6. Main Product Content Sections Container -->
    <main class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10 sm:space-y-12">
      <!-- Unified Specifications & Features Card Box matching Image 2 (radial-gradient) -->
      <div
        class="w-full rounded-2xl sm:rounded-3xl border border-slate-200/80 p-5 sm:p-7 lg:p-9 shadow-xs transition-all"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        <RoofingSpecifications
          :metrics="keyMetrics"
          :spec-details="specDetails"
          :model3d-url="productData.model3dUrl"
          :swatches="colorSwatches"
          :clean-typography="true"
        />

        <!-- Fitur & Keunggulan: 8 feature cards with modern Lucide icons -->
        <RoofingFeatures
          :features="features"
          :title="locale === 'en' ? 'Features & Advantages' : 'Fitur & Keunggulan'"
          :subtitle="locale === 'en' ? 'KENCANA Furing System modular suspension technology delivers fast installation and precise flat suspended ceiling surfaces.' : 'Inovasi teknologi suspensi modular Furing System KENCANA menghadirkan kecepatan waktu instalasi dan kerataan permukaan plafon gantung yang presisi.'"
        />
      </div>

      <!-- 10. Panduan Instalasi Section -->
      <RoofingInstallation
        :video-url="productData.installationVideoUrl"
        :steps="installationSteps"
        :title="locale === 'en' ? 'Installation Guide & Instructions' : 'Panduan & Petunjuk Instalasi'"
        :subtitle="locale === 'en' ? 'Follow official KENCANA technician guidelines for precise, perfectly flat, and sturdy suspended ceiling furring frame assembly.' : 'Ikuti panduan resmi teknisi KENCANA untuk perakitan rangka furing plafon gantung yang presisi, rata sempurna, dan kokoh.'"
        :safety-warning="locale === 'en' ? 'Technical Warning: Lock the M4 nut bolts on the dual ceiling hanger to ensure the suspension rod is locked rigidly and does not shift under gypsum loading.' : 'Peringatan Teknis: Kunci baut mur M4 pada hanger plafon ganda untuk memastikan batang suspensi terkunci kaku dan tidak bergeser saat pembebanan gipsum.'"
      />
    </main>

    <!-- 6. Prefooter Banner: Membangun Negeri Bersama KENCANA (Full-Width Edge-to-Edge) -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.png"
        :alt="locale === 'en' ? 'Building the Nation Together with KENCANA' : 'Membangun Negeri Bersama KENCANA'"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>

    <!-- 13. Technical Drawing Modal Lightbox -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productData.technicalDrawingImage"
      title="Gambar Teknis Furing System KENCANA"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>

