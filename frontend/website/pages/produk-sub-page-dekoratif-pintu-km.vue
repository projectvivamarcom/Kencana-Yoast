<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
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

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const {
  filterCategories,
  navSections,
  keyMetrics,
  productData,
  doorModels,
  colorSwatches,
  introCards,
  features,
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
  title: () => isEn.value
    ? 'Decorative Products / Bathroom Doors - Kencana Lightweight Steel Expert'
    : 'Detail Produk Dekoratif / Pintu Kamar Mandi - Kencana Ahlinya Baja Ringan',
  meta: [
    {
      name: 'description',
      content: () => isEn.value
        ? 'KENCANA Bathroom Doors provide innovative lightweight steel solutions that are strong, durable, and ideal for wet and humid areas.'
        : 'Pintu Kamar Mandi KENCANA hadir sebagai solusi inovatif berbahan baja ringan yang kuat, tahan lama, dan cocok untuk area basah dan lembap.'
    },
    {
      property: 'og:title',
      content: () => isEn.value
        ? 'Decorative Products / Bathroom Doors - Kencana Lightweight Steel Expert'
        : 'Detail Produk Dekoratif / Pintu Kamar Mandi - Kencana Ahlinya Baja Ringan'
    },
    {
      property: 'og:description',
      content: () => isEn.value
        ? 'KENCANA Bathroom Doors offer exceptional resistance to humidity, corrosion, termites, and rotting for life.'
        : 'Pintu Kamar Mandi KENCANA memiliki daya tahan luar biasa terhadap kelembapan, karat, serta bebas rayap dan pelapukan seumur hidup.'
    },
    {
      property: 'og:image',
      content: () => productData.value.heroBgImage
    },
    {
      property: 'og:type',
      content: 'product'
    }
  ],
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
      :standing-image-alt="isEn ? 'KENCANA Bathroom Door Leaf Sample' : 'Sampel Daun Pintu Kamar Mandi KENCANA'"
      :tagline="productData.secondaryTagline"
      :description="productData.tagline"
      :section-title="isEn ? 'Structural Excellence of KENCANA Bathroom Doors' : 'Keunggulan Struktur Pintu Kamar Mandi KENCANA'"
      :cards="introCards"
    />

    <!-- 3. Technical Banner: Tagline & Gambar Teknis Modal Button -->
    <PintuTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      :banner-text="isEn ? 'Lightweight Steel Bathroom Doors Strong, Waterproof & Hygienic for' : 'Pintu Kamar Mandi Baja Ringan Kuat, Tahan Air & Higienis untuk'"
      :highlight-text="isEn ? 'Modern Wet Areas.' : 'Area Basah Modern.'"
      @open-technical-drawing="openTechnicalDrawing"
    />

    <!-- 4. Sticky Red Navigation Pill Bar -->
    <ProductStickyNav
      :sections="navSections"
      v-model:active-section="activeNavSection"
    />

    <!-- 5. Main Product Content Sections Container -->
    <main class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 py-6 space-y-12 sm:space-y-16">
      <!-- Unified Specifications & Features Card Box matching live site (radial-gradient) -->
      <div
        class="w-full rounded-3xl sm:rounded-[32px] border border-slate-200/70 p-6 sm:p-10 lg:p-14 shadow-xs transition-all"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        <!-- Section 1: Spesifikasi & Varian Pintu (Replacing 3D Model Viewer) -->
        <PintuSpecifications
          ref="pintuSpecsRef"
          :door-models="doorModels"
          :metrics="keyMetrics"
          :swatches="colorSwatches"
          :initial-model-id="selectedModelId"
          :material-title="isEn ? 'Zinium Steel G550' : 'Baja Zinium G550'"
          :characteristics="isEn ? 'Lightweight steel bathroom doors: highly waterproof, anti-corrosion, termite-proof & warp-resistant for wet areas.' : 'Pintu baja ringan area basah: tahan air & kelembapan tinggi, anti karat, bebas rayap, tidak memuai & higienis seumur hidup.'"
          @select-model="selectModel"
          @open-technical-drawing="openTechnicalDrawing"
        />

        <!-- Section 2: Fitur & Keunggulan (Pure HTML Typography & Authentic Icons) -->
        <ProductFeatures
          :features="features"
        />
      </div>

      <!-- Section 3: Tipe & Varian Model Pintu Lengkap (Full Catalog Grid) -->
      <PintuTypesSection
        :door-models="doorModels"
        :categories="filterCategories"
        :title="isEn ? 'Bathroom Door Types & Models' : 'Tipe & Model Pintu Kamar Mandi'"
        :subtitle="isEn ? 'Complete range of bathroom door models with louver ventilation options, frosted glass panels, and watertight solid leaves.' : 'Pilihan varian model pintu kamar mandi lengkap dengan opsi kisi ventilasi louver, panel kaca buram, dan daun solid kedap air.'"
        @select-model="handleSelectModelFromTypes"
        @open-technical-drawing="openTechnicalDrawing"
      />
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

    <!-- 7. Lightbox Modal: Gambar Teknis Spek Pintu Kamar Mandi -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productData.technicalDrawingImage"
      :title="isEn ? 'Technical Drawing & Specs: Bathroom Doors — KENCANA' : 'Gambar Teknis Spek Pintu Kamar Mandi — KENCANA'"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
