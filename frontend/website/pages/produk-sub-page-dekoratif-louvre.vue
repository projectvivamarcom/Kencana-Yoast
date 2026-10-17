<script setup lang="ts">
import { computed } from 'vue'
import { useLouvreProduct } from '~/composables/useLouvreProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import LouvreIntroSection from '~/components/product/LouvreIntroSection.vue'
import LouvreTechnicalBanner from '~/components/product/LouvreTechnicalBanner.vue'
import LouvreStickyNav from '~/components/product/LouvreStickyNav.vue'
import LouvreSpecifications from '~/components/product/LouvreSpecifications.vue'
import LouvreFeatures from '~/components/product/LouvreFeatures.vue'
import LouvreInstallationVideo from '~/components/product/LouvreInstallationVideo.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'
import { useI18n } from '~/composables/useI18n'

definePageMeta({
  alias: ['/products/dekoratif-louvre', '/detail-produk-dekoratif-louvre']
})

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const {
  productData,
  navSections,
  keyMetrics,
  materialSpecs,
  colorSwatches,
  features,
  showcaseItems,
  isTechnicalDrawingOpen,
  activeNavSection,
  openTechnicalDrawing,
  closeTechnicalDrawing
} = useLouvreProduct()

useHead({
  title: () => (isEn.value
    ? 'Decorative Product Details / Louvre - Kencana Lightweight Steel Expert'
    : 'Detail Produk Dekoratif / Louvre - Kencana Ahlinya Baja Ringan'),
  meta: [
    {
      name: 'description',
      content: () => (isEn.value
        ? 'Products / Decorative / Louvre. KENCANA Louvre provides lightweight steel architectural window grille solutions designed to regulate natural light, temperature, and ventilation.'
        : 'Produk / Dekoratif / Louvre. Louvre KENCANA hadir sebagai solusi jendela berbahan baja ringan yang dirancang untuk mengatur cahaya alami, suhu, dan sirkulasi udara. Digunakan untuk penyaringan sederhana pada bangunan serta menambah nilai estetika.')
    },
    {
      property: 'og:title',
      content: () => (isEn.value
        ? 'Decorative Product Details / Louvre - Kencana Lightweight Steel Expert'
        : 'Detail Produk Dekoratif / Louvre - Kencana Ahlinya Baja Ringan')
    },
    {
      property: 'og:description',
      content: () => (isEn.value
        ? 'KENCANA Louvre provides lightweight steel architectural window grille solutions designed to regulate natural light, temperature, and ventilation.'
        : 'Louvre KENCANA hadir sebagai solusi jendela berbahan baja ringan yang dirancang untuk mengatur cahaya alami, suhu, dan sirkulasi udara.')
    },
    {
      property: 'og:image',
      content: '/images/products/louvre/detil-produk-louvre-1.webp'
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
    <!-- 1. Hero Banner with Breadcrumbs & Title -->
    <ProductHeroBanner
      :title="productData.title"
      :category="productData.category"
      :parent-category="productData.parentCategory"
      :bg-image="productData.heroBgImage"
    />

    <!-- 2. Intro Section: Heading, Description, Standing Sample & Clean HTML Feature Showcase -->
    <LouvreIntroSection
      :heading="productData.introHeading"
      :description="productData.introDescription"
      :side-image="productData.sideImage"
      :showcase-items="showcaseItems"
    />

    <!-- 3. Technical Banner: Tagline & Gambar Teknis Modal Button -->
    <LouvreTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      :banner-text="productData.technicalBannerText"
      :highlight-text="productData.technicalBannerHighlight"
      @open-technical-drawing="openTechnicalDrawing"
    />

    <!-- 4. Sticky Red Navigation Pill Bar -->
    <LouvreStickyNav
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
        <!-- Spesifikasi: 4-Column Metric Bar (HTML) + 3D Interactive Model + Zinium G550 Specs (HTML) + Integrated Color Swatches -->
        <LouvreSpecifications
          :metrics="keyMetrics"
          :material-specs="materialSpecs"
          :model-3d-url="productData.model3dUrl"
          :swatches="colorSwatches"
        />

        <!-- Fitur & Keunggulan: 9 Cards in Pure HTML with Modern Icons -->
        <LouvreFeatures
          :features="features"
        />
      </div>

      <!-- Video Panduan Instalasi -->
      <LouvreInstallationVideo
        :video-url="productData.installationVideoUrl"
        :product-name="isEn ? 'Louvre' : 'Louvre'"
        :title="isEn ? 'Louvre Installation Guide' : 'Petunjuk Pemasangan Louvre'"
        :video-title="isEn ? 'How to Install KENCANA Louvre' : 'Petunjuk Pemasangan Louvre KENCANA'"
      />
    </main>

    <!-- 6. Prefooter Banner: Membangun Negeri Bersama KENCANA (Full-Width Edge-to-Edge) -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.png"
        :alt="isEn ? 'Building the Nation with KENCANA' : 'Membangun Negeri Bersama KENCANA'"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>

    <!-- 7. Lightbox Modal: Gambar Teknis Spek Louvre Blueprint -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productData.technicalDrawingImage"
      :title="isEn ? 'Louvre Technical Drawing Blueprint — KENCANA' : 'Gambar Teknis Spek Louvre — KENCANA'"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
