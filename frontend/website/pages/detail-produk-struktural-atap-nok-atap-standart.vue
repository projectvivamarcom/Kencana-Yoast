<script setup lang="ts">
import { computed, unref } from 'vue'
import { useI18n } from '~/composables/useI18n'
import { useNokAtapStandartProduct } from '~/composables/useNokAtapStandartProduct'
import { translateProductText } from '~/utils/productTranslations'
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
    '/detail-produk-struktural-atap-nok-atap-standart/',
    '/detail-produk-struktural-atap-nok-standart',
    '/detail-produk-struktural-atap-nok-standart/',
    '/detail-produk-roofing-wailing-aksesoris-nokstandart',
    '/detail-produk-roofing-wailing-aksesoris-nokstandart/'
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
} = useNokAtapStandartProduct()

const { locale } = useI18n()
const prod = computed(() => unref(productData))

useHead({
  title: computed(() => locale.value === 'en'
    ? `Product Detail ${translateProductText(prod.value.title, locale.value)} - Kencana Lightweight Steel Expert`
    : `Detail Produk ${prod.value.title} - Kencana Ahlinya Baja Ringan`
  ),
  meta: [
    {
      name: 'description',
      content: computed(() => locale.value === 'en'
        ? `${translateProductText(prod.value.title, locale.value)} official product specification, modern aesthetics, and structural advantages by KENCANA Indonesia.`
        : `${prod.value.introDescription || (prod.value.title + ' solusi baja ringan berkualitas berstandar SNI dari KENCANA.')}`
      )
    },
    {
      property: 'og:title',
      content: computed(() => locale.value === 'en'
        ? `Product Detail ${translateProductText(prod.value.title, locale.value)} - Kencana Lightweight Steel Expert`
        : `Detail Produk ${prod.value.title} - Kencana Ahlinya Baja Ringan`
      )
    },
    {
      property: 'og:description',
      content: computed(() => locale.value === 'en'
        ? `${translateProductText(prod.value.title, locale.value)} official product specification and structural advantages by KENCANA Indonesia.`
        : (prod.value.introDescription || '')
      )
    },
    { property: 'og:image', content: '/assets/roofing-walling/aksesoris/nok-standar-segitiga.png' },
    { property: 'og:type', content: 'product' },
    {
      property: 'og:site_name',
      content: computed(() => locale.value === 'en' ? 'Kencana Lightweight Steel Expert' : 'Kencana Ahlinya Baja Ringan')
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
    <main class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10 sm:space-y-12">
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

      <!-- Tipe: Pure HTML Cards -->
      <RoofingTypes
        :product-title="productData.title"
        :types="typesList"
        :technical-image="productData.technicalDrawingImage"
      />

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

    <!-- 7. Lightbox Modal: Gambar Teknis Spek Nok Standart Blueprint -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productData.technicalDrawingImage"
      :title="locale === 'en' ? `Technical Drawing Blueprint ${translateProductText(productData.title, 'en')} — KENCANA` : `Gambar Teknis Spek ${productData.title} — KENCANA`"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>

