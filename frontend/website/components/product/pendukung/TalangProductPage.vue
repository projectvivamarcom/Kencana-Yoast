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
  talang3dModels,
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
const active3dIndex = ref(0)
const isTechnicalDrawingOpen = ref(false)

const onSelectComponent = (componentId: string) => {
  const map: Record<string, number> = {
    'talang': 0,
    'downpipe': 1,
    'support-downpipe': 2,
    'elbow': 3,
    'hanger': 4,
    'klem': 4,
    'fixing-talang': 5,
    'endcap': 6,
    'cap-kanan': 6,
    'cap-kiri': 7
  }
  if (componentId in map) {
    active3dIndex.value = map[componentId]
    const el = document.getElementById('Spesifikasi')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }
}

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

    <!-- 2. 6-Card Components Breakdown Section -->
    <TalangCardsShowcase @select-component="onSelectComponent" />

    <!-- 3. Technical Quote Banner (Banner + Tombol Gambar Teknis) -->
    <RoofingTechnicalBanner
      :banner-bg="productInfo.technicalBannerBg"
      :banner-text="productInfo.technicalBannerText"
      align="right"
      bg-position="center left"
      text-max-width-class="max-w-[320px] sm:max-w-[340px]"
      @open-technical-drawing="openTechnicalDrawing"
    />

    <!-- 4. Sticky Red Navigation Pill Bar -->
    <ProductStickyNav
      :sections="navSections"
      v-model:active-section="activeSection"
    />

    <!-- 5. Main Product Content Sections Container -->
    <main class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-12 sm:space-y-16">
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
          :models3d="talang3dModels"
          v-model:active-model-index="active3dIndex"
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
