<script setup lang="ts">
import { useLouvreProduct } from '~/composables/useLouvreProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import LouvreIntroSection from '~/components/product/LouvreIntroSection.vue'
import LouvreTechnicalBanner from '~/components/product/LouvreTechnicalBanner.vue'
import LouvreStickyNav from '~/components/product/LouvreStickyNav.vue'
import LouvreSpecifications from '~/components/product/LouvreSpecifications.vue'
import LouvreColorPalette from '~/components/product/LouvreColorPalette.vue'
import LouvreFeatures from '~/components/product/LouvreFeatures.vue'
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
  isTechnicalDrawingOpen,
  activeNavSection,
  openTechnicalDrawing,
  closeTechnicalDrawing
} = useLouvreProduct()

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
      property: 'og:url',
      content: 'https://kencanaindonesia.co.id/produk-sub-page-dekoratif-louvre/'
    },
    {
      property: 'og:type',
      content: 'product'
    }
  ],
  link: [
    {
      rel: 'canonical',
      href: 'https://kencanaindonesia.co.id/produk-sub-page-dekoratif-louvre/'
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

    <!-- 2. Intro Section: Heading, Description, Standing Sample & Full-Width Showcase -->
    <LouvreIntroSection
      :heading="productData.introHeading"
      :description="productData.introDescription"
      :side-image="productData.sideImage"
      :showcase-image-desktop="productData.showcaseImageDesktop"
      :showcase-image-mobile="productData.showcaseImageMobile"
    />

    <!-- 3. Technical Banner: Tagline & Gambar Teknis Modal Button -->
    <LouvreTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      :banner-text="productData.technicalBannerText"
      @open-technical-drawing="openTechnicalDrawing"
    />

    <!-- 4. Sticky Red Navigation Pill Bar -->
    <LouvreStickyNav
      :sections="navSections"
      v-model:active-section="activeNavSection"
    />

    <!-- 5. Main Product Content Sections Container -->
    <main class="w-full">
      <!-- Spesifikasi: 4-Column Metric Bar (HTML) + 3D Interactive Model + Zinium G550 Specs (HTML) -->
      <LouvreSpecifications
        :metrics="keyMetrics"
        :material-specs="materialSpecs"
        :model-3d-url="productData.model3dUrl"
      />

      <!-- Color Swatches: 5 Swatch Circles with Hover Previews -->
      <LouvreColorPalette
        :swatches="colorSwatches"
      />

      <!-- Fitur & Keunggulan: 9 Cards in Pure HTML with Modern Icons -->
      <LouvreFeatures
        :features="features"
      />

      <!-- Video Panduan Instalasi -->
      <LouvreInstallationVideo
        :video-url="productData.installationVideoUrl"
      />
    </main>

    <!-- 6. Prefooter Banner: Membangun Negeri Bersama KENCANA -->
    <section class="w-full bg-[#F4F4F4] overflow-hidden pt-8 pb-0">
      <div class="max-w-[1246px] mx-auto px-4 sm:px-6 flex justify-center">
        <img
          :src="productData.prefooterImage"
          alt="Membangun Negeri Bersama KENCANA"
          class="w-full max-w-5xl h-auto object-contain"
          loading="lazy"
        />
      </div>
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
