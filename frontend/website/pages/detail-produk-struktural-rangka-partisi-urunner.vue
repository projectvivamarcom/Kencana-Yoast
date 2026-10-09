<script setup lang="ts">
import { useURunnerProduct } from '~/composables/useURunnerProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import RoofingTechnicalBanner from '~/components/product/roofing/RoofingTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import RoofingSpecifications from '~/components/product/roofing/RoofingSpecifications.vue'
import RoofingFeatures from '~/components/product/roofing/RoofingFeatures.vue'
import RoofingTypes from '~/components/product/roofing/RoofingTypes.vue'
import RoofingAccessories from '~/components/product/roofing/RoofingAccessories.vue'
import StrukturalRelatedProducts from '~/components/product/struktural/StrukturalRelatedProducts.vue'
import RoofingInstallation from '~/components/product/roofing/RoofingInstallation.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

definePageMeta({
  alias: [
    '/detail-produk-struktural-rangka-partisi-urunner/',
    '/detail-produk-struktural-rangka-partisi-u-runner',
    '/detail-produk-struktural-rangka-partisi-u-runner/',
    '/detail-produk-struktural-rangkapartisi-urunner',
    '/detail-produk-struktural-rangkapartisi-urunner/'
  ]
})

const {
  productData,
  navSections,
  colorSwatches,
  keyMetrics,
  compactSpecs,
  specDetails,
  features,
  typesList,
  accessories,
  installationSteps,
  isTechnicalDrawingOpen,
  activeNavSection,
  openTechnicalDrawing,
  closeTechnicalDrawing
} = useURunnerProduct()

useHead({
  title: 'Detail Produk Struktural / Rangka Partisi / U Runner - Kencana Ahlinya Baja Ringan',
  meta: [
    {
      name: 'description',
      content:
        'Produk / Struktural / Rangka Partisi / U Runner. U Runner KENCANA merupakan solusi rangka dinding baja ringan yang fleksibel untuk dipadukan dengan berbagai produk cladding KENCANA, termasuk Ceiling, maupun material penutup lain seperti papan gypsum, papan semen, dan triplek.'
    },
    { property: 'og:title', content: 'Detail Produk Struktural / Rangka Partisi / U Runner - Kencana Ahlinya Baja Ringan' },
    {
      property: 'og:description',
      content:
        'U Runner KENCANA profil penuntun berbentuk U presisi sebagai dudukan atas dan bawah tiang metal stud agar dinding sekat kokoh, rata, dan lurus sempurna.'
    },
    { property: 'og:image', content: '/assets/struktural/prod-sub-u-runner.webp' },
    { property: 'og:type', content: 'product' },
    { property: 'og:site_name', content: 'Kencana Ahlinya Baja Ringan' }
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
    <!-- 1. Hero Banner with Breadcrumbs & Centered Title -->
    <ProductHeroBanner
      :title="productData.title"
      :category="productData.category"
      :parent-category="productData.parentCategory"
      :parent-category-url="productData.parentCategoryUrl"
      :sub-category="productData.subCategory"
      :sub-category-url="productData.subCategoryUrl"
      :bg-image="productData.heroBgImage"
    />

    <!-- 2. Intro Section: Clean Profile Visual + Badge + Centered Typography -->
    <section class="w-full bg-white pt-10 sm:pt-14 pb-12 sm:pb-16 overflow-hidden">
      <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 text-center space-y-6 sm:space-y-8">
        <!-- Render of U Runner Profile -->
        <div class="w-full flex justify-center items-center mb-8 sm:mb-10">
          <div class="w-full max-w-4xl h-[260px] sm:h-[320px] md:h-[360px] lg:h-[400px] flex items-center justify-center">
            <img
              :src="productData.horizontalProductImage"
              alt="U Runner KENCANA Profil Rangka Bantalan Dinding Partisi"
              class="max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-500 hover:scale-105"
              loading="lazy"
            />
          </div>
        </div>

        <!-- Centered Badge, Title & Description -->
        <div class="max-w-3xl mx-auto space-y-3 px-2">
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {{ productData.introHeading }}
          </h2>

          <p class="text-sm sm:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
            {{ productData.introDescription }}
          </p>
        </div>
      </div>
    </section>

    <!-- 4. Technical Banner (Banner Jalur Teknis + Tombol Gambar Teknis) -->
    <RoofingTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      :banner-text="productData.technicalBannerText"
      @open-technical-drawing="openTechnicalDrawing"
    />

    <!-- 5. Sticky Red Navigation Pill Bar -->
    <ProductStickyNav
      :sections="navSections"
      v-model:active-section="activeNavSection"
    />

    <!-- 6. Main Product Content Sections Container -->
    <main class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 py-6 space-y-12 sm:space-y-16">
      <!-- Unified Specifications & Features Card Box matching Image 2 (radial-gradient) -->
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

        <!-- Fitur & Keunggulan: 8 feature cards with modern Lucide icons -->
        <RoofingFeatures
          :features="features"
          title="Fitur &amp; Keunggulan"
          subtitle="Inovasi teknologi dan performa presisi sistem partisi KENCANA memberikan perlindungan serta efisiensi maksimal."
        />
      </div>


      <!-- 10. Panduan Instalasi Section -->
      <RoofingInstallation
        :steps="installationSteps"
        title="Panduan &amp; Petunjuk Instalasi"
        subtitle="Ikuti panduan resmi teknisi KENCANA untuk hasil perakitan rangka partisi yang presisi, kokoh, dan rapi sempurna."
        safety-warning="Peringatan Teknis: Gunakan sekrup wafer head SDS untuk pertemuan sayap Metal Stud dan U Runner agar tidak membentuk gundukan saat ditutup papan gypsum."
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

    <!-- 13. Technical Drawing Modal Lightbox -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productData.technicalDrawingImage"
      title="Gambar Teknis U Runner KENCANA"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
