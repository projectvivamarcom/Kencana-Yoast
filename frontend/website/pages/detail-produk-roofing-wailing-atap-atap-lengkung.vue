<script setup lang="ts">
import { unref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import { useAtapLengkungProduct } from '~/composables/useAtapLengkungProduct'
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
    '/detail-produk-roofing-wailing-atap-atap-lengkung/',
    '/detail-produk-roofingwailing-atap-atap-lengkung',
    '/detail-produk-roofingwailing-atap-atap-lengkung/',
    '/detail-produk-roofing-wailing-atap-lengkung',
    '/detail-produk-roofing-wailing-atap-lengkung/',
    '/detail-produk-roofingwailing-atap-lengkung',
    '/detail-produk-roofingwailing-atap-lengkung/'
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
} = useAtapLengkungProduct()

const { locale } = useI18n()

useHead({
  title: computed(() => locale.value === 'en'
    ? `Product Detail ${unref(productData).title} - Kencana Lightweight Steel Expert`
    : `Detail Produk ${unref(productData).title} - Kencana Ahlinya Baja Ringan`
  ),
  meta: [
    {
      name: 'description',
      content: computed(() => locale.value === 'en'
        ? `${unref(productData).title} official product specification, modern aesthetics, and structural advantages by KENCANA Indonesia.`
        : `${unref(productData).introDescription || (unref(productData).title + ' solusi baja ringan berkualitas berstandar SNI dari KENCANA.')}`
      )
    },
    {
      property: 'og:title',
      content: computed(() => locale.value === 'en'
        ? `Product Detail ${unref(productData).title} - Kencana Lightweight Steel Expert`
        : `Detail Produk ${unref(productData).title} - Kencana Ahlinya Baja Ringan`
      )
    },
    {
      property: 'og:description',
      content: computed(() => locale.value === 'en'
        ? `${unref(productData).title} official product specification and structural advantages by KENCANA Indonesia.`
        : (unref(productData).introDescription || '')
      )
    },
    { property: 'og:image', content: '/assets/roofing-walling/atap/atap-lengkung.png' },
    { property: 'og:type', content: 'product' },
    {
      property: 'og:site_name',
      content: computed(() => locale.value === 'en'
        ? 'Kencana Lightweight Steel Expert'
        : 'Kencana Ahlinya Baja Ringan'
      )
    }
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
      :showcase-image="productData.showcaseImage"
      :showcase-items="showcaseItems"
    />

    <!-- 3. Technical Banner: Tagline & Gambar Teknis Modal Button -->
    <RoofingTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      :banner-text="productData.technicalBannerText"
      :technical-image="productData.technicalDrawingImage"
      bg-position="right center"
      @open-technical-drawing="openTechnicalDrawing"
    />

    <!-- 4. Sticky Red Navigation Pill Bar & Unified Specifications Container -->
    <div class="relative">
      <ProductStickyNav
        :sections="navSections"
        v-model:active-section="activeNavSection"
      />

      <div class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <!-- Unified Specifications & Features Card Box matching live site (radial-gradient) -->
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

          <!-- Fitur & Keunggulan: Clean HTML Typography with Modern Lucide Icons -->
          <RoofingFeatures
            :features="features"
          />
        </div>
      </div>
    </div>

    <!-- 5. Main Product Content Sections Container (Accessories & Others) -->
    <main class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10 sm:space-y-12">
      <!-- Aksesoris & Penunjang: Pure HTML Cards with Clean Photos -->
      <RoofingAccessories
        :accessories="accessories"
      />

    </main>

    <!-- 6. Prefooter Banner: Membangun Negeri Bersama KENCANA (Full-Width Edge-to-Edge) -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.webp"
        :alt="locale === 'en' ? 'Building the Nation Together with KENCANA' : 'Membangun Negeri Bersama KENCANA'"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>

    <!-- 7. Lightbox Modal: Gambar Teknis Spek Atap Lengkung Blueprint -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productData.technicalDrawingImage"
      :title="locale === 'en' ? 'Curved Roof Technical Drawing Specifications — KENCANA' : 'Gambar Teknis Spek Atap Lengkung — KENCANA'"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>

