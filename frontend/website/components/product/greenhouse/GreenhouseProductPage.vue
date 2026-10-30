<script setup lang="ts">
import { computed } from 'vue'
import { useGreenhouseProduct } from '~/composables/useGreenhouseProduct'
import { useI18n } from '~/composables/useI18n'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import GreenhouseIntroSection from '~/components/product/greenhouse/GreenhouseIntroSection.vue'
import GreenhouseTechnicalBanner from '~/components/product/greenhouse/GreenhouseTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import GreenhouseSpecifications from '~/components/product/greenhouse/GreenhouseSpecifications.vue'
import GreenhouseFeatures from '~/components/product/greenhouse/GreenhouseFeatures.vue'
import GreenhouseAccessories from '~/components/product/greenhouse/GreenhouseAccessories.vue'
import ProductInstallationVideo from '~/components/product/ProductInstallationVideo.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

const { t, locale } = useI18n()

const {
  productData,
  navSections,
  keyMetrics,
  materialSpecs,
  colorSwatches,
  introCards,
  features,
  accessories,
  installationSteps,
  isTechnicalDrawingOpen,
  activeNavSection,
  openTechnicalDrawing,
  closeTechnicalDrawing
} = useGreenhouseProduct()

useHead({
  title: computed(() => locale.value === 'en'
    ? 'Product Detail Structural Green House / Spring Clip - Kencana Light Steel Expert'
    : 'Detail Produk Struktural Green House / Spring Clip - Kencana Ahlinya Baja Ringan'
  ),
  meta: [
    {
      name: 'description',
      content: computed(() => locale.value === 'en'
        ? 'Products / Structural Green House / Spring Clip. Spring clip serves as an auxiliary tool for installing UV plastic or shading net during greenhouse construction.'
        : 'Produk / Struktural Green House / Spring Clip. Spring clip hadir sebagai alat bantu untuk memasang plastik UV atau paranet pada proses pembuatan greenhouse (pembangunan rangkanya). Dengan spring clip, Anda bisa memasang plastik UV dengan rapi dan kuat, dengan metode penjepitan yang dihasilkan oleh bantuan spring clip.'
      )
    },
    {
      property: 'og:title',
      content: computed(() => locale.value === 'en'
        ? 'Product Detail Structural Green House / Spring Clip - Kencana Light Steel Expert'
        : 'Detail Produk Struktural Green House / Spring Clip - Kencana Ahlinya Baja Ringan'
      )
    },
    {
      property: 'og:description',
      content: computed(() => locale.value === 'en'
        ? 'Spring clip serves as an auxiliary tool for installing UV plastic or shading net during greenhouse construction neatly and firmly from KENCANA.'
        : 'Spring clip hadir sebagai alat bantu untuk memasang plastik UV atau paranet pada proses pembuatan greenhouse dengan rapi dan kuat dari KENCANA.'
      )
    },
    {
      property: 'og:image',
      content: '/assets/greenhouse/Group-48096603-1-scaled.png'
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
    <!-- 1. Hero Banner with Breadcrumbs & Title matching Ceiling, Louvre & Pintu -->
    <ProductHeroBanner
      :title="productData.title"
      :category="productData.category"
      :parent-category="productData.parentCategory"
      :bg-image="productData.heroBgImage"
    />

    <!-- 2. Intro Section: Physical Profile Sample + Clean HTML 3-Detail Showcase -->
    <GreenhouseIntroSection
      :standing-image="productData.sideImage"
      :standing-image-alt="locale === 'en' ? `KENCANA ${productData.title} Product Sample` : `Sampel Produk ${productData.title} KENCANA`"
      :tagline="productData.introHeading"
      :description="productData.introDescription"
      :section-title="locale === 'en' ? 'Structural Superiority & KENCANA Spring Clip Details' : 'Keunggulan Struktur & Detail Spring Clip KENCANA'"
      :cards="introCards"
    />

    <!-- 3. Technical Banner: Tagline & Gambar Teknis Modal Button -->
    <GreenhouseTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      :banner-text="productData.technicalBannerText"
      :technical-image="productData.technicalDrawingImage"
      vertical-position="bottom"
      text-max-width-class="max-w-[420px] sm:max-w-[460px]"
      @open-technical-drawing="openTechnicalDrawing"
    />

    <!-- 4. Sticky Red Navigation Pill Bar -->
    <ProductStickyNav
      :sections="navSections"
      v-model:active-section="activeNavSection"
    />

    <!-- 5. Main Product Content Container -->
    <main class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-12 sm:space-y-16">
      <!-- Unified Specifications & Features Card Box matching live site (radial-gradient) -->
      <div
        class="w-full rounded-3xl sm:rounded-[32px] border border-slate-200/70 p-6 sm:p-10 lg:p-14 shadow-xs transition-all"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        <!-- Spesifikasi: 3D Model Viewer + Material Specs + Swatch + 4 Key Metrics Bar -->
        <GreenhouseSpecifications
          :metrics="keyMetrics"
          :material-specs="materialSpecs"
          :model3d-url="productData.model3dUrl"
          :swatches="colorSwatches"
          :clean-typography="true"
        />

        <!-- Fitur & Keunggulan: 5 Cards with Modern Lucide Icons -->
        <GreenhouseFeatures
          :features="features"
        />
      </div>

      <!-- Aksesoris & Penunjang: Baut Waferhead, Drilling Screw -->
      <GreenhouseAccessories
        :accessories="accessories"
      />

      <!-- Video Panduan Instalasi (Centered) -->
      <ProductInstallationVideo
        :video-url="productData.installationVideoUrl"
        :product-name="productData.title"
        :title="locale === 'en' ? `${productData.title} Installation Guide` : `Petunjuk Pemasangan ${productData.title}`"
        :video-title="locale === 'en' ? `How to Install KENCANA ${productData.title}` : `Petunjuk Pemasangan ${productData.title} KENCANA`"
      />
    </main>

    <!-- 6. Prefooter Banner: Membangun Negeri Bersama KENCANA (Full-Width Edge-to-Edge) -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.png"
        :alt="locale === 'en' ? 'Building the Nation with KENCANA' : 'Membangun Negeri Bersama KENCANA'"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>

    <!-- 7. Lightbox Modal: Gambar Teknis Blueprint Profil Spring Clip -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productData.technicalDrawingImage"
      :title="locale === 'en' ? 'Technical Drawing Spring Clip Profile — KENCANA' : 'Gambar Teknis Profil Spring Clip — KENCANA'"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
