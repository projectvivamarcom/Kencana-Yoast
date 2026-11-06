<script setup lang="ts">
import { computed } from 'vue'
import { useParaParaProduct } from '~/composables/useParaParaProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import ParaParaIntroSection from '~/components/product/ParaParaIntroSection.vue'
import LouvreTechnicalBanner from '~/components/product/LouvreTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import ParaParaSpecifications from '~/components/product/ParaParaSpecifications.vue'
import ParaParaFeatures from '~/components/product/ParaParaFeatures.vue'
import ParaParaHangerSpecSection from '~/components/product/ParaParaHangerSpecSection.vue'
import ParaParaAccessoriesSection from '~/components/product/ParaParaAccessoriesSection.vue'
import ParaParaInstallation from '~/components/product/ParaParaInstallation.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'
import { useI18n } from '~/composables/useI18n'

definePageMeta({
  alias: [
    '/produk-sub-page-dekoratif-para-para',
    '/products/dekoratif-para-para',
    '/produk/dekoratif-para-para'
  ]
})

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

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

const paraParaSteps = computed(() => isEn.value ? [
  'Measure and determine the elevation height of the louver ceiling frame',
  'Install T-ROD M4 suspension rods and secure with precision M4 nuts',
  'Assemble 0.75 mm interlocking modular ceiling hanger frames',
  'Clip on Para-Para grille blades until tightly locked without visible screws'
] : [
  'Ukur dan tentukan elevasi ketinggian rangka plafon kisi-kisi',
  'Pasang batang penggantung T-ROD M4 dan kunci dengan Mur M4 presisi',
  'Pasang rangka Hanger Plafon interlocking modular 0.75 mm',
  'Kaitkan bilah kisi-kisi Para-Para hingga terkunci rapat tanpa baut'
])

useHead({
  title: () => (isEn.value
    ? 'Decorative Product Details / Para-Para - Kencana Lightweight Steel Expert'
    : 'Detail Produk Dekoratif / Para-Para - Kencana Ahlinya Baja Ringan'),
  meta: [
    {
      name: 'description',
      content: () => (isEn.value
        ? 'Products / Decorative / Para-Para. Lightweight steel decorative louver innovation for optimal aesthetics, ventilation, and daylighting. Made of SNI-standard ZINIUM G550.'
        : 'Produk / Dekoratif / Para-Para. Inovasi kisi-kisi baja ringan dekoratif untuk estetika, ventilasi, dan sirkulasi cahaya optimal. Berbahan ZINIUM G550 berstandar SNI.')
    },
    {
      property: 'og:title',
      content: () => (isEn.value
        ? 'Decorative Product Details / Para-Para - Kencana Lightweight Steel Expert'
        : 'Detail Produk Dekoratif / Para-Para - Kencana Ahlinya Baja Ringan')
    },
    {
      property: 'og:description',
      content: () => (isEn.value
        ? 'Lightweight steel decorative louver innovation for optimal aesthetics, ventilation, and daylighting from KENCANA.'
        : 'Inovasi kisi-kisi baja ringan dekoratif untuk estetika, ventilasi, dan sirkulasi cahaya optimal dari KENCANA.')
    },
    {
      property: 'og:image',
      content: '/images/products/para-para/Group-48096894-2-Medium.png'
    },
    {
      property: 'og:type',
      content: 'product'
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
    <!-- 1. Hero Banner with Breadcrumbs & Title matching Ceiling & Louvre -->
    <ProductHeroBanner
      :title="productData.title"
      :category="productData.category"
      :parent-category="productData.parentCategory"
      :bg-image="productData.heroBgImage"
    />

    <!-- 2. Intro Section: Heading, Description, Standing Sample & 2-Column Showcase -->
    <ParaParaIntroSection
      :badge="productData.introBadge"
      :heading="productData.tagline"
      :description="productData.description"
      :side-image="productData.sideImage"
      :showcase-items="productData.showcaseItems"
    />

    <!-- 3. Technical Banner: Tagline & Gambar Teknis Modal Button -->
    <LouvreTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      :banner-text="productData.technicalBannerText"
      bg-position="center right"
      text-max-width-class="max-w-[300px] sm:max-w-[320px]"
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
        <!-- Section A: Spesifikasi Para-Para & 3D Interactive Model with PBR Colors -->
        <ParaParaSpecifications
          :metrics="keyMetrics"
          :material-specs="materialSpecs"
          :swatches="colorSwatches"
          :active-color="activeColor"
          :model-url="productData.model3dUrl"
          :hanger-model-url="productData.hangerModel3dUrl"
          :technical-profile-image="productData.technicalProfileImage"
          :technical-hanger-image="productData.technicalHangerImage"
          @select-color="selectColor"
          @open-technical-drawing="openTechnicalDrawing"
        />

        <!-- Section B: Fitur & Keunggulan (8 Cards in Pure HTML with Modern Icons) -->
        <ParaParaFeatures
          :features="features"
        />

        <!-- Section C: Spesifikasi Hanger Plafon (3D Model #2 with Hanger-Plafon.glb) -->
        <ParaParaHangerSpecSection
          :swatches="colorSwatches"
          :hanger-model-url="productData.hangerModel3dUrl"
          :technical-hanger-image="productData.technicalHangerImage"
          @open-technical-drawing="openTechnicalDrawing"
        />
      </div>

      <!-- Section D: Aksesori & Penunjang (Real HTML Typography & Clean Product Photos) -->
      <ParaParaAccessoriesSection
        :accessories="accessories"
      />

      <!-- Section E: Video Panduan Instalasi -->
      <ParaParaInstallation
        :video-url="productData.installationVideoUrl"
        :steps="paraParaSteps"
        :product-name="isEn ? 'Para-Para' : 'Para-Para'"
        :title="isEn ? 'Para-Para Installation Guide' : 'Petunjuk Pemasangan Para-Para'"
        :video-title="isEn ? 'How to Install KENCANA Para-Para' : 'Petunjuk Pemasangan Para-Para KENCANA'"
      />
    </main>

    <!-- 6. Pre-Footer Banner: Membangun Negeri Bersama Kencana -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.webp"
        :alt="isEn ? 'Building the Nation with KENCANA' : 'Membangun Negeri Bersama KENCANA'"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>

    <!-- 7. Lightbox Modal: Gambar Teknis Spek Para-Para Plafon -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productData.technicalDrawingImage"
      :title="isEn ? 'KENCANA Para-Para Ceiling Technical Drawing Specifications' : 'Gambar Teknis Spesifikasi Para-Para Plafon KENCANA'"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
