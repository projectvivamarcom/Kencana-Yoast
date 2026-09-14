<script setup lang="ts">
import { ref } from 'vue'
import { usePintuRuanganProduct } from '~/composables/usePintuRuanganProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import PintuIntroSection from '~/components/product/pintu/PintuIntroSection.vue'
import PintuTechnicalBanner from '~/components/product/pintu/PintuTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import PintuSpecifications from '~/components/product/pintu/PintuSpecifications.vue'
import ProductFeatures from '~/components/product/ProductFeatures.vue'
import PintuTypesSection from '~/components/product/pintu/PintuTypesSection.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

definePageMeta({
  alias: ['/detail-produk-dekoratif-pintu-ruangan/']
})

const {
  filterCategories,
  navSections,
  keyMetrics,
  productData,
  doorModels,
  colorSwatches,
  introCards,
  features,
  accessoriesList,
  installationSteps,
  isTechnicalDrawingOpen,
  activeNavSection,
  selectedModelId,
  selectModel,
  openTechnicalDrawing,
  closeTechnicalDrawing
} = usePintuRuanganProduct()

const pintuSpecsRef = ref<any>(null)

const handleSelectModelFromTypes = (modelId: string) => {
  selectModel(modelId)
  if (pintuSpecsRef.value?.setActiveModel) {
    pintuSpecsRef.value.setActiveModel(modelId)
  }
}

useHead({
  title: 'Detail Produk Dekoratif / Pintu Ruangan - Kencana Ahlinya Baja Ringan',
  meta: [
    {
      name: 'description',
      content:
        'Pintu Ruangan KENCANA hadir sebagai solusi inovatif berbahan baja ringan Zinium® yang kuat, estetis, dan bebas rayap seumur hidup untuk kamar tidur dan berbagai jenis ruangan.'
    },
    {
      property: 'og:title',
      content: 'Detail Produk Dekoratif / Pintu Ruangan - Kencana Ahlinya Baja Ringan'
    },
    {
      property: 'og:description',
      content:
        'Pintu Ruangan KENCANA hadir sebagai solusi inovatif berbahan baja ringan Zinium®, kuat, estetis, dan bebas rayap untuk berbagai desain bangunan.'
    },
    {
      property: 'og:image',
      content: productData.heroBgImage
    },
    {
      property: 'og:url',
      content: 'https://kencanaindonesia.co.id/detail-produk-dekoratif-pintu-ruangan/'
    },
    {
      property: 'og:type',
      content: 'product'
    }
  ],
  link: [
    {
      rel: 'canonical',
      href: 'https://kencanaindonesia.co.id/detail-produk-dekoratif-pintu-ruangan/'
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

    <!-- 2. Tagline, Description, Standing Sample & 2-Column Detail Cards matching Ceiling & Louvre -->
    <PintuIntroSection
      :standing-image="productData.illustrationImage"
      standing-image-alt="Sampel Daun Pintu Ruangan KENCANA"
      badge-text="KENCANA® Architectural Door Series"
      :tagline="productData.secondaryTagline"
      :description="productData.tagline"
      section-title="Keunggulan Struktur Pintu Ruangan KENCANA®"
      :cards="introCards"
    />

    <!-- 3. Technical Banner: Tagline & Gambar Teknis Modal Button -->
    <PintuTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      banner-text="Memberikan tampilan yang minimalis dan stylish untuk"
      highlight-text="berbagai jenis ruangan."
      @open-technical-drawing="openTechnicalDrawing"
    />

    <!-- 4. Sticky Red Navigation Pill Bar -->
    <ProductStickyNav
      :sections="navSections"
      v-model:active-section="activeNavSection"
    />

    <!-- 5. Main Product Content Sections Container -->
    <main class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 py-6">
      <!-- Section 1: Spesifikasi & Varian Pintu (Replacing 3D Model Viewer) -->
      <PintuSpecifications
        ref="pintuSpecsRef"
        :door-models="doorModels"
        :metrics="keyMetrics"
        material-title="Baja Zinium® G550"
        sni-title="4096:2007"
        characteristics="Pintu baja ringan anti rayap, tidak memuai, presisi & kokoh seumur hidup untuk berbagai konsep interior."
        :swatches="colorSwatches"
        :initial-model-id="selectedModelId"
        @select-model="selectModel"
        @open-technical-drawing="openTechnicalDrawing"
      />

      <!-- Section 2: Fitur & Keunggulan (Pure HTML Typography & Authentic Icons) -->
      <ProductFeatures
        :features="features"
      />

      <!-- Section 3: Tipe & Varian Model Pintu Lengkap (Full Catalog Grid) -->
      <PintuTypesSection
        :door-models="doorModels"
        :categories="filterCategories"
        title="Tipe &amp; Model Pintu Ruangan"
        subtitle="Pilihan varian model pintu ruangan lengkap berbahan baja Zinium® G550 dengan presisi dan estetika serat kayu alami."
        @select-model="handleSelectModelFromTypes"
        @open-technical-drawing="openTechnicalDrawing"
      />
    </main>

    <!-- 6. Pre-Footer Banner: Membangun Negeri Bersama KENCANA (Full-Width Edge-to-Edge) -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.png"
        alt="Membangun Negeri Bersama KENCANA"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>

    <!-- 7. Lightbox Modal: Gambar Teknis Spek Pintu Ruangan -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productData.technicalDrawingImage"
      title="Gambar Teknis Spek Pintu Ruangan — KENCANA"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
