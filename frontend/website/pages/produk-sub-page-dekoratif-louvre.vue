<script setup lang="ts">
import { computed } from 'vue'
import { useLouvreProduct } from '~/composables/useLouvreProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import LouvreIntroSection from '~/components/product/LouvreIntroSection.vue'
import LouvreTechnicalBanner from '~/components/product/LouvreTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import RoofingSpecifications from '~/components/product/roofing/RoofingSpecifications.vue'
import RoofingFeatures from '~/components/product/roofing/RoofingFeatures.vue'
import LouvreInstallationVideo from '~/components/product/LouvreInstallationVideo.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

definePageMeta({
  alias: ['/products/dekoratif-louvre', '/detail-produk-dekoratif-louvre']
})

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

const specDetails = computed(() => materialSpecs)

const formattedFeatures = computed(() =>
  features.map((f, i) => ({
    id: f.id || `louvre-feat-${i}`,
    title: f.title,
    description: f.description || '',
    iconName: f.iconName || 'ShieldCheck'
  }))
)

useHead({
  title: 'Detail Produk Dekoratif / Louvre - Kencana Ahlinya Baja Ringan',
  meta: [
    {
      name: 'description',
      content:
        'Produk / Dekoratif / Louvre. Louvre KENCANA hadir sebagai solusi jendela berbahan baja ringan yang dirancang untuk mengatur cahaya alami, suhu, dan sirkulasi udara. Digunakan untuk penyaringan sederhana pada bangunan serta menambah nilai estetika.'
    },
    {
      property: 'og:title',
      content: 'Detail Produk Dekoratif / Louvre - Kencana Ahlinya Baja Ringan'
    },
    {
      property: 'og:description',
      content:
        'Louvre KENCANA hadir sebagai solusi jendela berbahan baja ringan yang dirancang untuk mengatur cahaya alami, suhu, dan sirkulasi udara.'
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
      :badge="productData.introBadge"
      :heading="productData.introHeading"
      :description="productData.introDescription"
      :side-image="productData.sideImage"
      :showcase-items="showcaseItems"
    />

    <!-- 3. Technical Banner: Tagline & Gambar Teknis Modal Button -->
    <LouvreTechnicalBanner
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

        <RoofingFeatures
          :features="formattedFeatures"
        />
      </div>

      <!-- Video Panduan Instalasi -->
      <LouvreInstallationVideo
        :video-url="productData.installationVideoUrl"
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

    <!-- 7. Lightbox Modal: Gambar Teknis Spek Louvre Blueprint -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productData.technicalDrawingImage"
      title="Gambar Teknis Spek Louvre — KENCANA"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
