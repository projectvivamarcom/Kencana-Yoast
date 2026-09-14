<script setup lang="ts">
import { ref } from 'vue'
import { usePintuKMProduct } from '~/composables/usePintuKMProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import PintuIntroSection from '~/components/product/pintu/PintuIntroSection.vue'
import PintuTechnicalBanner from '~/components/product/pintu/PintuTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import PintuSpecifications from '~/components/product/pintu/PintuSpecifications.vue'
import ProductFeatures from '~/components/product/ProductFeatures.vue'
import PintuTypesSection from '~/components/product/pintu/PintuTypesSection.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

definePageMeta({
  alias: ['/produk-sub-page-dekoratif-pintu-km/']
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
} = usePintuKMProduct()

const pintuSpecsRef = ref<any>(null)

const handleSelectModelFromTypes = (modelId: string) => {
  selectModel(modelId)
  if (pintuSpecsRef.value?.setActiveModel) {
    pintuSpecsRef.value.setActiveModel(modelId)
  }
}

useHead({
  title: 'Detail Produk Dekoratif / Pintu Kamar Mandi - Kencana Ahlinya Baja Ringan',
  meta: [
    {
      name: 'description',
      content:
        'Pintu Kamar Mandi KENCANA hadir sebagai solusi inovatif berbahan baja ringan yang kuat, tahan lama, dan cocok untuk area basah dan lembap.'
    },
    {
      property: 'og:title',
      content: 'Detail Produk Dekoratif / Pintu Kamar Mandi - Kencana Ahlinya Baja Ringan'
    },
    {
      property: 'og:description',
      content:
        'Pintu Kamar Mandi KENCANA memiliki daya tahan luar biasa terhadap kelembapan, karat, serta bebas rayap dan pelapukan seumur hidup.'
    },
    {
      property: 'og:image',
      content: productData.heroBgImage
    },
    {
      property: 'og:url',
      content: 'https://kencanaindonesia.co.id/produk-sub-page-dekoratif-pintu-km/'
    },
    {
      property: 'og:type',
      content: 'product'
    }
  ],
  link: [
    {
      rel: 'canonical',
      href: 'https://kencanaindonesia.co.id/produk-sub-page-dekoratif-pintu-km/'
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
      standing-image-alt="Sampel Daun Pintu Kamar Mandi KENCANA"
      badge-text="KENCANA® Waterproof Door Series"
      :tagline="productData.secondaryTagline"
      :description="productData.tagline"
      section-title="Keunggulan Struktur Pintu Kamar Mandi KENCANA®"
      :cards="introCards"
    />

    <!-- 3. Technical Banner: Tagline & Gambar Teknis Modal Button -->
    <PintuTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      banner-text="Pintu Kamar Mandi Baja Ringan Kuat, Tahan Air & Higienis untuk"
      highlight-text="Area Basah Modern."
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
        material-title="Baja Zinium® G550 Tahan Lembap"
        sni-title="4096:2007"
        characteristics="Pintu baja ringan 100% tahan air, anti jamur, anti keropos, dan higienis untuk kamar mandi hunian dan komersial."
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
        title="Tipe &amp; Model Pintu Kamar Mandi"
        subtitle="Pilihan varian model pintu kamar mandi lengkap dengan opsi kisi ventilasi louver, panel kaca buram, dan daun solid kedap air."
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

    <!-- 7. Lightbox Modal: Gambar Teknis Spek Pintu Kamar Mandi -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productData.technicalDrawingImage"
      title="Gambar Teknis Spek Pintu Kamar Mandi — KENCANA"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
