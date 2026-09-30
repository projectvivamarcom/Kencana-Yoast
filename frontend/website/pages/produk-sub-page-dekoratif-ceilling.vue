<script setup lang="ts">
import { computed } from 'vue'
import { useCeilingProduct } from '~/composables/useCeilingProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import ProductIntroSection from '~/components/product/ProductIntroSection.vue'
import ProductTechnicalBanner from '~/components/product/ProductTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import RoofingSpecifications from '~/components/product/roofing/RoofingSpecifications.vue'
import RoofingFeatures from '~/components/product/roofing/RoofingFeatures.vue'
import ProductAccessories from '~/components/product/ProductAccessories.vue'
import ProductInstallationVideo from '~/components/product/ProductInstallationVideo.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

definePageMeta({
  alias: ['/products/dekoratif-ceiling', '/detail-produk-dekoratif-ceilling']
})

const {
  productData,
  keyMetrics,
  specDetails,
  features,
  accessories,
  isTechnicalDrawingOpen,
  activeNavSection,
  openTechnicalDrawing,
  closeTechnicalDrawing
} = useCeilingProduct()

const formattedFeatures = computed(() =>
  features.map((f, i) => ({
    id: f.id || `ceil-feat-${i}`,
    title: f.title,
    description: f.description || '',
    iconName: ['Wrench', 'Coins', 'Ruler', 'ShieldCheck', 'Sparkles', 'Layers', 'CheckCircle2'][i % 7]
  }))
)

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
    { property: 'og:image', content: '/assets/img/ceil.png' },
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
      :bg-image="productData.heroBgImage || '/assets/img/ceil.png'"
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
    <main class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-12 sm:space-y-16">
      <!-- Unified Specifications & Features Card Box matching live site (radial-gradient) -->
      <div
        class="w-full rounded-3xl sm:rounded-[32px] border border-slate-200/70 p-6 sm:p-10 lg:p-14 shadow-xs transition-all"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        <!-- Spesifikasi & 3D Model with Interactive Color Swatches -->
        <RoofingSpecifications
          :metrics="keyMetrics"
          :spec-details="specDetails"
          :model3d-url="productData.heroBgImage || '/assets/img/ceil.png'"
          :swatches="productData.colorSwatches"
        />

        <!-- Fitur & Keunggulan -->
        <RoofingFeatures
          :features="formattedFeatures"
        />
      </div>

      <!-- Aksesoris & Penunjang (Real HTML Typography & Clean Product Photos) -->
      <ProductAccessories
        :accessories="accessories"
      />

      <!-- Video Panduan Instalasi -->
      <ProductInstallationVideo
        :video-url="productData.installationVideoUrl"
      />
    </main>

  <!-- ========== PRE-FOOTER BANNER: MEMBANGUN NEGERI BERSAMA KENCANA ========== -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.png"
        alt="Membangun Negeri Bersama KENCANA"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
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

