<script setup lang="ts">
import { useShadowLineProduct } from '~/composables/useShadowLineProduct'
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
    '/detail-produk-struktural-rangka-atap-shadow-line/',
    '/detail-produk-struktural-rangka-plafon-shadow-line',
    '/detail-produk-struktural-rangka-plafon-shadow-line/',
    '/detail-produk-struktural-rangkaplafon-shadow-line',
    '/detail-produk-struktural-rangkaplafon-shadow-line/'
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
} = useShadowLineProduct()

const { locale } = useI18n()

useHead({
  title: computed(() => locale.value === 'en'
    ? `Product Detail ${productData.value.title} - Kencana Lightweight Steel Expert`
    : `Detail Produk ${productData.value.title} - Kencana Ahlinya Baja Ringan`
  ),
  meta: [
    {
      name: 'description',
      content: computed(() => locale.value === 'en'
        ? `${productData.value.title} official product specification, modern aesthetics, and structural advantages by KENCANA Indonesia.`
        : `${productData.value.introDescription || (productData.value.title + ' solusi baja ringan berkualitas berstandar SNI dari KENCANA.')}`
      )
    },
    {
      property: 'og:title',
      content: computed(() => locale.value === 'en'
        ? `Product Detail ${productData.value.title} - Kencana Lightweight Steel Expert`
        : `Detail Produk ${productData.value.title} - Kencana Ahlinya Baja Ringan`
      )
    },
    {
      property: 'og:description',
      content: computed(() => locale.value === 'en'
        ? `${productData.value.title} official product specification and structural advantages by KENCANA Indonesia.`
        : (productData.value.introDescription || '')
      )
    },
    { property: 'og:image', content: '/assets/struktural/card-clean-shadow-line.png' },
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
      :technical-image="productData.technicalDrawingImage"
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
          :subtitle="locale === 'en'
            ? 'The innovative Z-profile design of KENCANA Shadow Line delivers a luxurious, neat shadow gap while preventing wall corner cracking.'
            : 'Inovasi rancangan profil Z Shadow Line KENCANA memberikan kemewahan celah tali air rapi sekaligus mencegah retak sudutan dinding.'"
        />
      </div>

      <!-- 10. Panduan Instalasi Section -->
      <RoofingInstallation
        :video-url="productData.installationVideoUrl"
        :steps="installationSteps"
        :title="locale === 'en' ? 'Installation Guide & Instructions' : 'Panduan & Petunjuk Instalasi'"
        :subtitle="locale === 'en'
          ? 'Follow official KENCANA technician guidelines for precision assembly and perfectly neat perimeter shadow gap accents.'
          : 'Ikuti panduan resmi teknisi KENCANA untuk hasil perakitan aksen celah tali air perimeter yang presisi dan rapi sempurna.'"
        :safety-warning="locale === 'en'
          ? 'Technical Notice: Apply masking tape during the plastering and painting process to ensure the 10x10 mm shadow gap remains clean and neat.'
          : 'Peringatan Teknis: Gunakan masking tape penutup saat proses pelapisan compound dan pengecatan agar celah tali air 10x10 mm tetap bersih dan rapi sempurna.'"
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
      :title="locale === 'en' ? 'Technical Drawing of KENCANA Shadow Line' : 'Gambar Teknis Shadow Line KENCANA'"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>

