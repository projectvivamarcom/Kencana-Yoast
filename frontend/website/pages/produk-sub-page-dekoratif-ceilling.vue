<script setup lang="ts">
import { computed } from 'vue'
import { useCeilingProduct } from '~/composables/useCeilingProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import ProductIntroSection from '~/components/product/ProductIntroSection.vue'
import ProductTechnicalBanner from '~/components/product/ProductTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import ProductSpecifications from '~/components/product/ProductSpecifications.vue'
import ProductFeatures from '~/components/product/ProductFeatures.vue'
import ProductAccessories from '~/components/product/ProductAccessories.vue'
import ProductInstallationVideo from '~/components/product/ProductInstallationVideo.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'
import { useI18n } from '~/composables/useI18n'

definePageMeta({
  alias: ['/products/dekoratif-ceiling', '/products/dekoratif-ceilling', '/detail-produk-dekoratif-ceilling', '/detail-produk-dekoratif-ceiling', '/produk-sub-page-dekoratif-ceiling']
})

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const {
  productData,
  showcaseItems,
  keyMetrics,
  specDetails,
  materialDescription,
  features,
  accessories,
  isTechnicalDrawingOpen,
  activeNavSection,
  openTechnicalDrawing,
  closeTechnicalDrawing
} = useCeilingProduct()

useHead({
  title: () => (isEn.value
    ? 'Decorative Product Details / Ceiling 3D - Kencana Lightweight Steel Expert'
    : 'Detail Produk Dekoratif / Ceilling 3D - Kencana Ahlinya Baja Ringan'),
  meta: [
    {
      name: 'description',
      content: () => (isEn.value
        ? 'Products / Decorative / Ceiling 3D. Innovative ceiling solution with a corrugated profile creating a modern and elegant 3D visual effect.'
        : 'Produk / Dekoratif / Ceiling 3D. Solusi plafon inovatif dengan permukaan bergelombang yang menciptakan efek visual 3D yang modern dan elegan. Dibuat dari material berkualitas tinggi dengan finishing premium, KENCANA Ceiling adalah pilihan ideal bagi Anda yang menginginkan plafon dengan kesan modern.')
    },
    {
      property: 'og:title',
      content: () => (isEn.value
        ? 'Decorative Product Details / Ceiling 3D - Kencana Lightweight Steel Expert'
        : 'Detail Produk Dekoratif / Ceilling 3D - Kencana Ahlinya Baja Ringan')
    },
    {
      property: 'og:description',
      content: () => (isEn.value
        ? 'Innovative ceiling solution with a corrugated profile creating a modern and elegant 3D visual effect from KENCANA.'
        : 'Solusi plafon inovatif dengan permukaan bergelombang yang menciptakan efek visual 3D yang modern dan elegan dari KENCANA.')
    },
    { property: 'og:image', content: '/assets/img/homepage/heroceiling.jpeg' },
    { property: 'og:type', content: 'product' }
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
    <!-- 1. Hero Banner with Breadcrumbs -->
    <ProductHeroBanner
      :title="productData.title"
      :category="productData.category"
      :parent-category="productData.parentCategory"
      :bg-image="productData.heroBgImage || '/assets/img/homepage/heroceiling.jpeg'"
    />

    <!-- 2. Tagline, Description & High-Res Product Visual -->
    <ProductIntroSection
      :tagline="productData.tagline"
      :description="productData.description"
      :showcase-items="showcaseItems"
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
    <main class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10 sm:space-y-12">
      <!-- Unified Specifications & Features Card Box matching live site (radial-gradient) -->
      <div
        class="w-full rounded-2xl sm:rounded-3xl border border-slate-200/80 p-5 sm:p-7 lg:p-9 shadow-xs transition-all"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        <!-- Spesifikasi & 3D Model with Interactive Color Swatches -->
        <ProductSpecifications
          :metrics="keyMetrics"
          :spec-details="specDetails"
          :description="materialDescription"
          :swatches="productData.colorSwatches"
          default-color-id="color-acacia-wood-cherry"
        />

        <!-- Fitur & Keunggulan (Real HTML Typography & Authentic Icons) -->
        <ProductFeatures
          :features="features"
        />
      </div>

      <!-- Aksesoris & Penunjang (Real HTML Typography & Clean Product Photos) -->
      <ProductAccessories
        :accessories="accessories"
      />

      <!-- Video Panduan Instalasi -->
      <ProductInstallationVideo
        :video-url="productData.installationVideoUrl"
        :product-name="isEn ? 'Ceiling' : 'Ceiling'"
        :title="isEn ? 'Ceiling Installation Guide' : 'Petunjuk Pemasangan Ceiling'"
        :video-title="isEn ? 'How to Install KENCANA 3D Ceiling' : 'Petunjuk Pemasangan Ceiling 3D KENCANA'"
      />
    </main>

    <!-- ========== PRE-FOOTER BANNER: MEMBANGUN NEGERI BERSAMA KENCANA ========== -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.png"
        :alt="isEn ? 'Building the Nation with KENCANA' : 'Membangun Negeri Bersama KENCANA'"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>

    <!-- 7. Lightbox Modal: Gambar Teknis Spek Ceiling 3D PU -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productData.technicalDrawingImage"
      :title="isEn ? '3D PU Ceiling Technical Drawing Specifications — KENCANA' : 'Gambar Teknis Spek Ceiling 3D PU — KENCANA'"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
