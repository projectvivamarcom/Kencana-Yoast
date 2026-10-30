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
  alias: ['/detail-produk-dekoratif-pintu-ruangan', '/detail-produk-dekoratif-pintu-ruangan/']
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

    <!-- 3. Technical Banner: Tagline (Tombol Gambar Teknis dinonaktifkan karena belum tersedia gambar) -->
    <PintuTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      :banner-text="isEn ? 'Delivering a minimalist and stylish aesthetic for' : 'Memberikan tampilan yang minimalis dan stylish untuk'"
      :highlight-text="isEn ? 'all types of spaces.' : 'berbagai jenis ruangan.'"
      :show-button="false"
      align="right"
      bg-position="center left"
      text-max-width-class="max-w-[260px] sm:max-w-[280px]"
    />

    <!-- 4. Sticky Red Navigation Pill Bar -->
    <ProductStickyNav
      :sections="navSections"
      v-model:active-section="activeNavSection"
    />

    <!-- 5. Main Product Content Sections Container -->
    <main class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10 sm:space-y-12">
      <!-- Unified Specifications & Features Card Box matching live site (radial-gradient) -->
      <div
        class="w-full rounded-2xl sm:rounded-3xl border border-slate-200/80 p-5 sm:p-7 lg:p-9 shadow-xs transition-all"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        <!-- Section 1: Spesifikasi & Varian Pintu (Replacing 3D Model Viewer) -->
        <PintuSpecifications
          ref="pintuSpecsRef"
          :door-models="doorModels"
          :metrics="keyMetrics"
          :swatches="colorSwatches"
          :initial-model-id="selectedModelId"
          :material-title="'Zinium® G550'"
          :sni-title="'4096:2017'"
          :protective-coating="'Zinc – Aluminium'"
          @select-model="selectModel"
        />

        <!-- Section 2: Fitur & Keunggulan (Pure HTML Typography & Authentic Icons) -->
        <ProductFeatures
          :features="features"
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
  </div>
</template>