<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import { useTalangProduct } from '~/composables/useTalangProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import RoofingTechnicalBanner from '~/components/product/roofing/RoofingTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import RoofingSpecifications from '~/components/product/roofing/RoofingSpecifications.vue'
import RoofingFeatures from '~/components/product/roofing/RoofingFeatures.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'
import TalangCardsShowcase from '~/components/product/pendukung/TalangCardsShowcase.vue'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const {
  productInfo,
  keyMetrics,
  specDetails,
  components,
  coreSpecs,
  colorSwatches,
  features,
  accessories,
  installationTips,
  navSections,
  seoData
} = useTalangProduct()

const roofingFormattedFeatures = computed(() =>
  features.value.map((f, i) => ({
    id: `talang-feat-${i}`,
    title: f.title,
    description: f.description,
    iconName: f.icon
  }))
)

const activeSection = ref('Spesifikasi')
const isTechnicalDrawingOpen = ref(false)

const openTechnicalDrawing = () => {
  isTechnicalDrawingOpen.value = true
}

const closeTechnicalDrawing = () => {
  isTechnicalDrawingOpen.value = false
}

useHead({
  title: () => seoData.value.title,
  meta: [
    { name: 'description', content: () => seoData.value.description },
    { property: 'og:title', content: () => seoData.value.title },
    { property: 'og:description', content: () => seoData.value.description },
    { property: 'og:image', content: () => seoData.value.ogImage },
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
  <div class="talang-product-page bg-white min-h-screen text-slate-800 font-sans antialiased selection:bg-[#E3000F] selection:text-white">
    <!-- 1. Hero Banner with Standard Breadcrumbs & Centered Title -->
    <ProductHeroBanner
      :title="productInfo.title"
      :category="productInfo.category"
      :parent-category="productInfo.parentCategory"
      :parent-category-url="productInfo.parentCategoryUrl"
      :sub-category="productInfo.subCategory"
      :sub-category-url="productInfo.subCategoryUrl"
      :bg-image="productInfo.heroBgImage"
    />

    <!-- 2. Intro Section: Talang System Layout (Full Bleed matching Figma design) -->
    <section class="w-full overflow-hidden bg-white relative">
      <div class="relative w-full select-none">
        <!-- 6-Product Showcase Image (Full Bleed Edge-to-Edge with Gentle Floating Animation) -->
        <img
          :src="productInfo.horizontalProductImage"
          :alt="productInfo.title"
          class="talang-floating-products w-full h-auto block pointer-events-none select-none"
          loading="eager"
        />

        <!-- Overlay Title & Description in Center-Bottom Pocket (Desktop & Tablet: md and up) -->
        <div
          class="hidden md:flex absolute inset-x-0 bottom-2 md:bottom-4 lg:bottom-6 xl:bottom-10 top-[64%] flex-col items-center justify-center text-center pointer-events-auto px-4 z-10"
        >
          <div class="max-w-md md:max-w-lg lg:max-w-xl xl:max-w-2xl mx-auto space-y-1 sm:space-y-1.5 lg:space-y-2.5">
            <h2 class="text-base sm:text-lg md:text-xl lg:text-2xl xl:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
              {{ productInfo.title }}
            </h2>

            <p class="text-[10px] sm:text-[11px] md:text-xs lg:text-sm xl:text-[15px] text-slate-600 leading-relaxed font-normal max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl mx-auto">
              {{ productInfo.description }}
            </p>
          </div>
        </div>
      </div>

      <!-- Mobile Fallback Typography (< md screens) -->
      <div class="md:hidden text-center space-y-2 px-4 py-4 bg-white">
        <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight leading-snug">
          {{ productInfo.title }}
        </h2>

        <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal max-w-md mx-auto">
          {{ productInfo.description }}
        </p>
      </div>
    </section>

    <!-- 2c. 6-Card Components Breakdown Section -->
    <TalangCardsShowcase />

    <!-- 3. Technical Quote Banner (Banner + Tombol Gambar Teknis) -->
    <RoofingTechnicalBanner
      :banner-bg="productInfo.technicalBannerBg"
      :banner-text="productInfo.technicalBannerText"
      align="right"
      @open-technical-drawing="openTechnicalDrawing"
    />

    <!-- 4. Sticky Red Navigation Pill Bar -->
    <ProductStickyNav
      :sections="navSections"
      v-model:active-section="activeSection"
    />

    <!-- 5. Main Product Content Sections Container -->
    <main class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 py-6 space-y-12 sm:space-y-16">
      <!-- Spesifikasi Box with radial-gradient matching standard pages -->
      <div
        id="Spesifikasi"
        class="w-full rounded-3xl sm:rounded-[32px] border border-slate-200/70 p-6 sm:p-10 lg:p-14 shadow-xs transition-all scroll-mt-28"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        <RoofingSpecifications
          :metrics="keyMetrics"
          :spec-details="specDetails"
          :model3d-url="productInfo.model3dUrl || productInfo.productImage"
          :swatches="[]"
          :clean-typography="true"
        />

        <!-- Fitur & Keunggulan: Unified with Spesifikasi matching standard pages -->
        <RoofingFeatures
          :features="roofingFormattedFeatures"
          :title="isEn ? 'Features & Advantages' : 'Fitur & Keunggulan'"
        />
      </div>

    </main>

  

    <!-- Pre-Footer Banner: Membangun Negeri Bersama KENCANA (Full-Width Edge-to-Edge) -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.png"
        :alt="isEn ? 'Building the Nation with KENCANA' : 'Membangun Negeri Bersama KENCANA'"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>

    <!-- 7. Technical Drawing Modal Lightbox -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productInfo.diagramImage"
      :title="isEn ? 'Technical Drawing & Specs: Talang System KENCANA' : 'Gambar Teknis Spesifikasi Talang System KENCANA'"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>

<style scoped>
/*
  Animasi floating produk talang: melayang tipis, halus, dan elegan seperti di halaman utama.
  - translate3d vertikal ~12-14px dengan rotasi mikro 0.25deg agar gerakan terasa alami dan hidup.
  - Menggunakan will-change untuk hardware acceleration (GPU) tanpa lag.
*/
@keyframes talangFloatSubtle {
  0%, 100% {
    transform: translate3d(0, 0, 0) rotate(0deg);
  }
  50% {
    transform: translate3d(0, -14px, 0) rotate(0.25deg);
  }
}

.talang-floating-products {
  animation: talangFloatSubtle 4.2s ease-in-out infinite;
  will-change: transform;
  transform-origin: 50% 50%;
}

@media (max-width: 767px) {
  @keyframes talangFloatSubtle {
    0%, 100% {
      transform: translate3d(0, 0, 0) rotate(0deg);
    }
    50% {
      transform: translate3d(0, -8px, 0) rotate(0.15deg);
    }
  }
}

@media (prefers-reduced-motion: reduce) {
  .talang-floating-products {
    animation: none;
  }
}
</style>
