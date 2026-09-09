<script setup lang="ts">
import { useCeilingProduct } from '~/composables/useCeilingProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import ProductIntroSection from '~/components/product/ProductIntroSection.vue'
import ProductTechnicalBanner from '~/components/product/ProductTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import ProductSpecifications from '~/components/product/ProductSpecifications.vue'
import ProductColorPalette from '~/components/product/ProductColorPalette.vue'
import ProductFeatures from '~/components/product/ProductFeatures.vue'
import ProductAccessories from '~/components/product/ProductAccessories.vue'
import ProductInstallationVideo from '~/components/product/ProductInstallationVideo.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

definePageMeta({
  alias: ['/products/dekoratif-ceiling', '/detail-produk-dekoratif-ceilling']
})

const {
  productData,
  isTechnicalDrawingOpen,
  activeNavSection,
  openTechnicalDrawing,
  closeTechnicalDrawing
} = useCeilingProduct()

useHead({
  title: 'Detail Produk Dekoratif / Ceilling 3D - Kencana Ahlinya Baja Ringan',
  meta: [
    {
      name: 'description',
      content:
        'Produk / Dekoratif / Ceiling 3D. Solusi plafon inovatif dengan permukaan bergelombang yang menciptakan efek visual 3D yang modern dan elegan. Dibuat dari material berkualitas tinggi dengan finishing premium, KENCANA Ceiling adalah pilihan ideal bagi Anda yang menginginkan plafon dengan kesan modern.'
    },
    { property: 'og:title', content: 'Detail Produk Dekoratif / Ceilling 3D - Kencana Ahlinya Baja Ringan' },
    {
      property: 'og:description',
      content:
        'Solusi plafon inovatif dengan permukaan bergelombang yang menciptakan efek visual 3D yang modern dan elegan dari KENCANA.'
    },
    { property: 'og:image', content: '/assets/img/detil-produk-ceiling-3d.webp' },
    { property: 'og:type', content: 'product' }
  ],
  link: [
    { rel: 'canonical', href: 'https://kencanaindonesia.co.id/produk-sub-page-dekoratif-ceilling/' }
  ]
})
</script>

<template>
  <div class="min-h-screen bg-white text-slate-800 font-sans antialiased selection:bg-red-600 selection:text-white">
    <!-- 1. Hero Banner with Breadcrumbs -->
    <ProductHeroBanner
      :title="productData.title"
      :category="productData.category"
      :parent-category="productData.parentCategory"
    />

    <!-- 2. Tagline, Description & High-Res Product Visual -->
    <ProductIntroSection
      :tagline="productData.tagline"
      :description="productData.description"
    />

    <!-- 3. Premium Finishing Callout & Lightbox Button -->
    <ProductTechnicalBanner
      :banner-text="productData.technicalBannerText"
      @open-technical-drawing="openTechnicalDrawing"
    />

    <!-- 4. Sticky Section Navigation -->
    <ProductStickyNav
      :sections="productData.navSections"
      v-model:active-section="activeNavSection"
    />

    <!-- 5. Main Product Content Sections Container -->
    <main class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 py-6">
      <!-- Spesifikasi & Diagram -->
      <ProductSpecifications
        :spec-diagram-image="productData.specDiagramImage"
        :spec-table-image="productData.specTableImage"
      />

      <!-- Color Swatches (Warna) -->
      <ProductColorPalette
        :swatches="productData.colorSwatches"
      />

      <!-- Fitur & Keunggulan -->
      <ProductFeatures
        :features-graphic-image="productData.featuresGraphicImage"
      />

      <!-- Aksesoris & Penunjang -->
      <ProductAccessories
        :accessories-ceiling-image="productData.accessoriesCeilingImage"
        :accessories-penunjang-image="productData.accessoriesPenunjangImage"
      />

      <!-- Video Panduan Instalasi -->
      <ProductInstallationVideo
        :video-url="productData.installationVideoUrl"
      />
    </main>

    <!-- 6. Prefooter Banner: Membangun Negeri Bersama KENCANA -->
    <section class="w-full bg-[#F4F4F4] overflow-hidden pt-8 pb-0">
      <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 flex justify-center">
        <img
          src="/assets/img/Group-48096489-scaled.png"
          alt="Membangun Negeri Bersama KENCANA"
          class="w-full max-w-5xl h-auto object-contain"
          loading="lazy"
        />
      </div>
    </section>

    <!-- 7. Lightbox Modal: Gambar Teknis Spek Ceiling 3D PU -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productData.technicalDrawingImage"
      title="Gambar Teknis Spek Ceiling 3D PU — KENCANA"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>

