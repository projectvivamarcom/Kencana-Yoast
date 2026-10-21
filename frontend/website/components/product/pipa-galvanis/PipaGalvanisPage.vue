<script setup lang="ts">
import { ref, computed } from 'vue'
import { ArrowRight, Ruler, Layers, ShieldCheck, Maximize2 } from 'lucide-vue-next'
import { usePipaGalvanisProduct, type PipaVariant } from '~/composables/usePipaGalvanisProduct'
import { useI18n } from '~/composables/useI18n'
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

const { t, locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const {
  productData,
  variants,
  navSections,
  colorSwatches,
  keyMetrics,
  specDetails,
  compactSpecs,
  features,
  accessories,
  installationSteps,
  seoData,
  isTechnicalDrawingOpen,
  activeNavSection,
  openTechnicalDrawing,
  closeTechnicalDrawing
} = usePipaGalvanisProduct()

useHead({
  title: computed(() => seoData.value.title),
  meta: [
    { name: 'description', content: computed(() => seoData.value.description) },
    { property: 'og:title', content: computed(() => seoData.value.title) },
    { property: 'og:description', content: computed(() => seoData.value.description) },
    { property: 'og:image', content: seoData.value.ogImage },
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
const selectedDrawingTitle = ref('Gambar Teknis Pipa Hollow Galvanis KENCANA')

const openDefaultTechnicalDrawing = () => {
  selectedDrawingImage.value = productData.value.technicalDrawingImage || '/assets/struktural/Group-48096809-2.png'
  selectedDrawingTitle.value = isEn.value ? 'KENCANA Galvanized Hollow Pipe Technical Drawing' : 'Gambar Teknis Pipa Hollow Galvanis KENCANA'
  isTechnicalDrawingOpen.value = true
}

const showVariantDrawing = (v: PipaVariant) => {
  selectedDrawingImage.value = v.drawingImage
  selectedDrawingTitle.value = isEn.value ? `KENCANA ${v.name} Technical Drawing` : `Gambar Teknis ${v.name} KENCANA`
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
      <div class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8 sm:space-y-10">
        <!-- Render of Pipa Hollow Profile -->
        <div data-reveal="fade-up" class="w-full flex justify-center items-center mb-8 sm:mb-10">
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
        <div data-reveal="fade-up" data-reveal-delay="90" class="max-w-3xl mx-auto space-y-3 px-2">
          <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            {{ productData.title }}
          </h2>

          <p class="text-sm sm:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
            {{ productData.introDescription }}
          </p>
        </div>
      </div>
    </section>

    <!-- 2c. Variant Cards Section (Matches Gambar 1 & Gambar 3 Layout with Technical Drawing Detail) -->
    <section class="w-full bg-[#F6F7F9] py-10 sm:py-14 lg:py-16 overflow-hidden">
      <div class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8">
        <!-- 6 Variant Cards Grid (Matching Image 1 & Image 3) -->
        <div data-reveal-group="fade-up" data-reveal-stagger="70" class="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6 lg:gap-8">
          <div
            v-for="v in variants"
            :key="v.id"
            @click="showVariantDrawing(v)"
            class="group relative bg-white rounded-2xl sm:rounded-3xl lg:rounded-[28px] border border-slate-200/80 shadow-[0_2px_14px_rgba(0,0,0,0.03)] hover:shadow-xl hover:border-slate-300 transition-all duration-300 overflow-hidden cursor-pointer flex flex-col justify-between aspect-[4/3.2] min-h-[220px] sm:min-h-[270px] lg:min-h-[295px]"
          >
            <!-- Full-card Cutout Image (Flushed to bottom edge) -->
            <div class="absolute inset-0 w-full h-full flex items-end justify-center pointer-events-none overflow-hidden transition-transform duration-500 ease-out group-hover:scale-[1.03]">
              <img
                :src="v.cutoutImage || v.image"
                :alt="v.alt || v.name"
                class="w-full h-full object-contain pointer-events-none select-none"
                :class="v.imageScaleClass"
                loading="lazy"
              />
            </div>

            <!-- Floating Label & Detail Pill Button -->
            <div
              class="relative z-10 p-3.5 sm:p-5 lg:p-6 flex flex-col pointer-events-auto select-none"
              :class="[
                v.labelPosition === 'bottom-left' ? 'mt-auto mr-auto items-start text-left' :
                v.labelPosition === 'top-right' ? 'mb-auto ml-auto items-end text-right' :
                v.labelPosition === 'top-left' ? 'mb-auto mr-auto items-start text-left' :
                'mt-auto ml-auto items-end text-right'
              ]"
            >
              <div
                class="flex flex-col mb-1 sm:mb-1.5"
                :class="v.labelPosition === 'bottom-left' || v.labelPosition === 'top-left' ? 'items-start text-left' : 'items-end text-right'"
              >
                <span class="text-[11px] sm:text-xs lg:text-sm font-medium text-slate-500 transition-colors">
                  {{ isEn ? 'Galvanized Pipe' : 'Pipa Galvanis' }}
                </span>
                <span class="text-sm sm:text-base lg:text-xl font-bold text-slate-900 tracking-tight leading-tight">
                  {{ v.dimension.replace(/\s+/g, '').replace('mm', '') }}
                </span>
              </div>
              <button
                type="button"
                @click.stop="showVariantDrawing(v)"
                class="px-3.5 sm:px-4 py-0.5 sm:py-1 rounded-full bg-[#D1D5DB] group-hover:bg-[#E31E24] text-white text-[10px] sm:text-xs font-semibold tracking-wide shadow-2xs hover:shadow-xs transition-colors duration-300 flex items-center gap-1 cursor-pointer active:scale-95"
                :title="isEn ? `Click to view technical drawing for ${v.name}` : `Klik untuk melihat gambar teknis ${v.name}`"
              >
                <span>{{ isEn ? 'Details' : 'Detail' }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. Technical Quote Banner -->
    <RoofingTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      :banner-text="productData.technicalBannerText"
      bg-position="center bottom"
      :show-button="false"
      @open-technical-drawing="openDefaultTechnicalDrawing"
    />

    <!-- 4. Sticky Red Navigation Pill Bar -->
    <ProductStickyNav
      :sections="navSections"
      v-model:active-section="activeNavSection"
    />

    <!-- 5. Main Product Content Sections Container -->
    <main class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-12 sm:space-y-16">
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
          :clean-typography="true"
        />

        <!-- Fitur & Keunggulan: 5 feature cards with modern Lucide icons -->
        <RoofingFeatures
          :features="features"
          :title="isEn ? 'Features & Advantages' : 'Fitur & Keunggulan'"
          :subtitle="isEn ? 'KENCANA Galvanized Hollow Pipe is produced with high precision and Z12 zinc coating for optimal corrosion resistance and modern structural aesthetics.' : 'Pipa Hollow Galvanis KENCANA diproduksi dengan presisi tinggi dan lapisan zinc Z12 untuk ketahanan korosi optimal dan estetika struktur modern.'"
        />
      </div>
    </main>

    <!-- 6. Pre-Footer Banner: Membangun Negeri Bersama KENCANA (Full-Width Edge-to-Edge) -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.png"
        :alt="isEn ? 'Building the Nation Together with KENCANA' : 'Membangun Negeri Bersama KENCANA'"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>

    <!-- 7. Technical Drawing Modal Lightbox -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="selectedDrawingImage"
      :title="selectedDrawingTitle"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>