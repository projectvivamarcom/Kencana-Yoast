<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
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
} = usePintuRuanganProduct()

const pintuSpecsRef = ref<any>(null)

const handleSelectModelFromTypes = (modelId: string) => {
  selectModel(modelId)
  if (pintuSpecsRef.value?.setActiveModel) {
    pintuSpecsRef.value.setActiveModel(modelId)
  }
}

useHead({
  title: () => isEn.value
    ? 'Decorative Products / Room Doors - Kencana Lightweight Steel Expert'
    : 'Detail Produk Dekoratif / Pintu Ruangan - Kencana Ahlinya Baja Ringan',
  meta: [
    {
      name: 'description',
      content: () => isEn.value
        ? 'KENCANA Room Doors provide innovative lightweight steel Zinium solutions, sturdy, aesthetic, and termite-proof for bedrooms and all types of spaces.'
        : 'Pintu Ruangan KENCANA hadir sebagai solusi inovatif berbahan baja ringan Zinium yang kuat, estetis, dan bebas rayap seumur hidup untuk kamar tidur dan berbagai jenis ruangan.'
    },
    {
      property: 'og:title',
      content: () => isEn.value
        ? 'Decorative Products / Room Doors - Kencana Lightweight Steel Expert'
        : 'Detail Produk Dekoratif / Pintu Ruangan - Kencana Ahlinya Baja Ringan'
    },
    {
      property: 'og:description',
      content: () => isEn.value
        ? 'KENCANA Room Doors provide innovative lightweight steel Zinium solutions, sturdy, aesthetic, and termite-proof for various building designs.'
        : 'Pintu Ruangan KENCANA hadir sebagai solusi inovatif berbahan baja ringan Zinium, kuat, estetis, dan bebas rayap untuk berbagai desain bangunan.'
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
      :standing-image-alt="isEn ? 'KENCANA Room Door Leaf Sample' : 'Sampel Daun Pintu Ruangan KENCANA'"
      :tagline="productData.secondaryTagline"
      :description="productData.tagline"
      :section-title="isEn ? 'Structural Excellence of KENCANA Room Doors' : 'Keunggulan Struktur Pintu Ruangan KENCANA'"
      :cards="introCards"
    />

    <!-- 3. Technical Banner: Tagline & Gambar Teknis Modal Button -->
    <PintuTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      :banner-text="isEn ? 'Delivering a minimalist and stylish aesthetic for' : 'Memberikan tampilan yang minimalis dan stylish untuk'"
      :highlight-text="isEn ? 'all types of spaces.' : 'berbagai jenis ruangan.'"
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
          :characteristics="isEn ? 'Lightweight steel interior doors: natural wood grain aesthetic, termite-proof, zero expansion, precise & sturdy for a lifetime.' : 'Pintu ruangan baja ringan bermotif serat kayu alami: anti rayap, tidak memuai, presisi tinggi & kokoh seumur hidup.'"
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
        :title="isEn ? 'Room Door Types & Models' : 'Tipe & Model Pintu Ruangan'"
        :subtitle="isEn ? 'Complete collection of premium interior room door models with wood grain finishes, solid panels, and architectural glass.' : 'Pilihan koleksi model pintu ruangan lengkap dengan finishing serat kayu, panel solid kokoh, dan kaca arsitektural.'"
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

    <!-- 7. Lightbox Modal: Gambar Teknis Spek Pintu Ruangan -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productData.technicalDrawingImage"
      :title="isEn ? 'Technical Drawing & Specs: Room Doors — KENCANA' : 'Gambar Teknis Spek Pintu Ruangan — KENCANA'"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
