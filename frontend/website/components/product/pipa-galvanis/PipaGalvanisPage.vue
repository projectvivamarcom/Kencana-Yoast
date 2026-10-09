<script setup lang="ts">
import { ref } from 'vue'
import { ArrowRight, Ruler, Layers, ShieldCheck, Maximize2 } from 'lucide-vue-next'
import { usePipaGalvanisProduct, type PipaVariant } from '~/composables/usePipaGalvanisProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import RoofingTechnicalBanner from '~/components/product/roofing/RoofingTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import RoofingSpecifications from '~/components/product/roofing/RoofingSpecifications.vue'
import RoofingFeatures from '~/components/product/roofing/RoofingFeatures.vue'
import PipaGalvanisVariants from './PipaGalvanisVariants.vue'
import RoofingAccessories from '~/components/product/roofing/RoofingAccessories.vue'
import StrukturalRelatedProducts from '~/components/product/struktural/StrukturalRelatedProducts.vue'
import RoofingInstallation from '~/components/product/roofing/RoofingInstallation.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

const {
  productData,
  variants,
  navSections,
  colorSwatches,
  keyMetrics,
  specDetails,
  compactSpecs,
  features,
  showcaseItems,
  accessories,
  installationSteps,
  seoData,
  isTechnicalDrawingOpen,
  activeNavSection,
  openTechnicalDrawing,
  closeTechnicalDrawing
} = usePipaGalvanisProduct()

useHead({
  title: seoData.title,
  meta: [
    { name: 'description', content: seoData.description },
    { property: 'og:title', content: seoData.title },
    { property: 'og:description', content: seoData.description },
    { property: 'og:image', content: seoData.ogImage },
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

const selectedDrawingImage = ref('/assets/struktural/Group-48096809-2.png')

const showVariantDrawing = (drawingUrl: string) => {
  selectedDrawingImage.value = drawingUrl
  isTechnicalDrawingOpen.value = true
}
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

    <!-- 2. Intro Section: Clean Profile Visual + Description + 6 Variant Cards (Matching Live Site) -->
    <section class="w-full bg-white pt-10 sm:pt-14 pb-12 sm:pb-16 overflow-hidden">
      <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 text-center space-y-8 sm:space-y-10">
        <!-- Render of Pipa Hollow Profile -->
        <div class="w-full flex justify-center items-center mb-8 sm:mb-10">
          <div class="w-full max-w-4xl h-[260px] sm:h-[320px] md:h-[360px] lg:h-[400px] flex items-center justify-center">
            <img
              :src="productData.horizontalProductImage"
              alt="Pipa Hollow Galvanis KENCANA"
              class="max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-500 hover:scale-105"
              loading="lazy"
            />
          </div>
        </div>

        <!-- Centered Badge, Title & Description -->
        <div class="max-w-3xl mx-auto space-y-3 px-2">
          <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            {{ productData.title }}
          </h2>

          <p class="text-sm sm:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
            {{ productData.introDescription }}
          </p>
        </div>
      </div>
    </section>

    <!-- 2b. Interactive Feature Showcase Section: 2-Column Grid matching Ceiling & Louvre -->
    <div
      v-if="showcaseItems && showcaseItems.length >= 3"
      class="w-full bg-[#F8F9FA] border-y border-slate-200/70 py-10 sm:py-12 lg:py-14"
    >
      <div class="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-12">
        <!-- Section Header -->
        <div class="text-center max-w-xl mx-auto mb-8 sm:mb-10">
          <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Teknologi & Anatomi Produk
          </span>
          <h3 class="text-lg sm:text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
            Keunggulan Struktur & Desain Pipa Hollow Galvanis KENCANA
          </h3>
        </div>

        <!-- 2-Column Grid: Featured Large Card (Left: 7 cols) + 2 Stacked Cards (Right: 5 cols) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <!-- Featured Card: Left 7 cols -->
          <div class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group">
            <div class="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[300px] flex items-center justify-center overflow-hidden mb-5 bg-transparent rounded-xl p-2">
              <img
                :src="showcaseItems[0].image"
                :alt="showcaseItems[0].imageAlt || showcaseItems[0].title"
                class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>
            <div class="pt-2">
              <h4 class="text-base sm:text-lg lg:text-xl font-extrabold text-slate-900 leading-snug">
                {{ showcaseItems[0].title }}
              </h4>
            </div>
          </div>

          <!-- Stacked Cards: Right 5 cols -->
          <div class="lg:col-span-5 flex flex-col gap-5 lg:gap-6 justify-between">
            <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group flex-1">
              <div class="relative w-full h-[120px] sm:h-[135px] flex items-center justify-center overflow-hidden mb-3 bg-transparent rounded-xl p-2">
                <img
                  :src="showcaseItems[1].image"
                  :alt="showcaseItems[1].imageAlt || showcaseItems[1].title"
                  class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div class="pt-1">
                <h4 class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                  {{ showcaseItems[1].title }}
                </h4>
              </div>
            </div>

            <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group flex-1">
              <div class="relative w-full h-[120px] sm:h-[135px] flex items-center justify-center overflow-hidden mb-3 bg-transparent rounded-xl p-2">
                <img
                  :src="showcaseItems[2].image"
                  :alt="showcaseItems[2].imageAlt || showcaseItems[2].title"
                  class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div class="pt-1">
                <h4 class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                  {{ showcaseItems[2].title }}
                </h4>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 2c. Variant Cards Section -->
    <section class="w-full bg-white pb-12 sm:pb-16 overflow-hidden">
      <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 text-center">

        <!-- 6 Authentic Product Cards Grid (Matching Live Site: 40x60, 20x20, 20x40, 15x35, 35x35, 40x40) -->
        <div class="pt-4">
          <div class="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
            <div
              v-for="v in variants"
              :key="v.id"
              class="group bg-white rounded-xl sm:rounded-3xl p-3 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-red-200 transition-all duration-300 flex flex-col justify-between text-left"
            >
              <!-- Product Image Cutout -->
              <div class="w-full flex items-center justify-center p-2 sm:p-3 h-28 sm:h-48 bg-slate-50/70 rounded-lg sm:rounded-2xl mb-2 sm:mb-4 overflow-hidden">
                <img
                  :src="v.image"
                  :alt="v.name"
                  class="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105 drop-shadow-sm"
                  loading="lazy"
                />
              </div>

              <!-- Content Info -->
              <div class="space-y-1 sm:space-y-1.5 mb-2 sm:mb-4">
                <h3 class="text-xs sm:text-lg font-bold text-slate-900 group-hover:text-red-600 transition-colors line-clamp-1">
                  {{ v.name }}
                </h3>
                <p class="text-[10px] sm:text-xs text-slate-500 font-medium line-clamp-1">
                  Tebal: <span class="text-slate-800 font-semibold">{{ v.thickness }}</span> &bull; P: 6.000 mm
                </p>
                <p class="text-[10px] sm:text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {{ v.bestFor }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. Technical Quote Banner (Banner + Tombol Gambar Teknis) -->
    <RoofingTechnicalBanner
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
    <main class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 py-6 space-y-12 sm:space-y-16">
      <!-- Unified Specifications & Features Card Box matching Gambar 2 (radial-gradient) -->
      <div
        class="w-full rounded-3xl sm:rounded-[32px] border border-slate-200/70 p-6 sm:p-10 lg:p-14 shadow-xs transition-all"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        <RoofingSpecifications
          :metrics="keyMetrics"
          :spec-details="specDetails"
          :model3d-url="productData.model3dUrl || productData.productImage"
          :swatches="colorSwatches"
        />

        <!-- Fitur & Keunggulan: 8 feature cards with modern Lucide icons -->
        <RoofingFeatures
          :features="features"
          title="Fitur &amp; Keunggulan"
          subtitle="Pipa Hollow Galvanis KENCANA diproduksi dengan presisi tinggi dan lapisan zinc Z12 untuk ketahanan korosi optimal dan estetika struktur modern."
        />
      </div>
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

    <!-- 7. Technical Drawing Modal Lightbox -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="selectedDrawingImage"
      title="Gambar Teknis Pipa Hollow Galvanis KENCANA"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>