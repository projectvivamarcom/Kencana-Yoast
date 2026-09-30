<script setup lang="ts">
import { ref, computed } from 'vue'
import { usePintuRuanganProduct } from '~/composables/usePintuRuanganProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import PintuIntroSection from '~/components/product/pintu/PintuIntroSection.vue'
import PintuTechnicalBanner from '~/components/product/pintu/PintuTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import RoofingSpecifications from '~/components/product/roofing/RoofingSpecifications.vue'
import RoofingFeatures from '~/components/product/roofing/RoofingFeatures.vue'
import PintuTypesSection from '~/components/product/pintu/PintuTypesSection.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

definePageMeta({
  alias: ['/detail-produk-dekoratif-pintu-ruangan/']
})

const {
  filterCategories,
  navSections,
  keyMetrics,
  productData,
  doorModels,
  colorSwatches,
  introCards,
  features,
  accessoriesList,
  installationSteps,
  isTechnicalDrawingOpen,
  activeNavSection,
  selectedModelId,
  selectModel,
  openTechnicalDrawing,
  closeTechnicalDrawing
} = usePintuRuanganProduct()

const specDetails = [
  { label: 'Nama Produk', value: 'Pintu Ruangan KENCANA' },
  { label: 'Bahan / Material', value: 'Baja Lapis Zinium G550' },
  { label: 'Finishing', value: 'Motif Serat Kayu Alami Tahan Gores' },
  { label: 'Dimensi Standar', value: '90 cm × 210 cm (Tersedia Custom)' },
  { label: 'Ketebalan Baja', value: '0.55 mm' },
  { label: 'Kusen & Daun', value: 'Presisi Modular Fabrikasi, Anti Rayap & Bebas Muai' },
  { label: 'Standar Mutu', value: 'SNI 4096:2007' }
]

const formattedSwatches = computed(() =>
  colorSwatches.map(s => ({
    id: s.id,
    name: s.name,
    bgPattern: (s as any).icon || (s as any).bgPattern || ''
  }))
)

const formattedFeatures = computed(() =>
  features.map((f, i) => ({
    id: f.id || `pintu-feat-${i}`,
    title: f.title,
    description: f.description,
    iconName: ['ShieldCheck', 'Sparkles', 'CheckCircle2', 'Layers', 'Lock', 'Maximize2'][i % 6]
  }))
)

useHead({
  title: 'Detail Produk Dekoratif / Pintu Ruangan - Kencana Ahlinya Baja Ringan',
  meta: [
    {
      name: 'description',
      content:
        'Pintu Ruangan KENCANA hadir sebagai solusi inovatif berbahan baja ringan Zinium yang kuat, estetis, dan bebas rayap seumur hidup untuk kamar tidur dan berbagai jenis ruangan.'
    },
    {
      property: 'og:title',
      content: 'Detail Produk Dekoratif / Pintu Ruangan - Kencana Ahlinya Baja Ringan'
    },
    {
      property: 'og:description',
      content:
        'Pintu Ruangan KENCANA hadir sebagai solusi inovatif berbahan baja ringan Zinium, kuat, estetis, dan bebas rayap untuk berbagai desain bangunan.'
    },
    {
      property: 'og:image',
      content: productData.heroBgImage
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
      standing-image-alt="Sampel Daun Pintu Ruangan KENCANA"
      badge-text="KENCANA Architectural Door Series"
      :tagline="productData.secondaryTagline"
      :description="productData.tagline"
      section-title="Keunggulan Struktur Pintu Ruangan KENCANA"
      :cards="introCards"
    />

    <!-- 3. Technical Banner: Tagline & Gambar Teknis Modal Button -->
    <PintuTechnicalBanner
      :banner-bg="productData.technicalBannerBg"
      banner-text="Memberikan tampilan yang minimalis dan stylish untuk"
      highlight-text="berbagai jenis ruangan."
      @open-technical-drawing="openTechnicalDrawing"
    />

    <!-- 4. Sticky Red Navigation Pill Bar -->
    <ProductStickyNav
      :sections="navSections"
      v-model:active-section="activeNavSection"
    />

    <!-- 5. Main Product Content Sections Container -->
    <main class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-12 sm:space-y-16">
      <!-- Unified Specifications & Features Card Box matching live site (radial-gradient) -->
      <div
        class="w-full rounded-3xl sm:rounded-[32px] border border-slate-200/70 p-6 sm:p-10 lg:p-14 shadow-xs transition-all"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        <RoofingSpecifications
          :metrics="keyMetrics"
          :spec-details="specDetails"
          :model3d-url="productData.illustrationImage || '/assets/pintu/ruangan-classic/DSC8464-copy-5-1.png'"
          :swatches="formattedSwatches"
        />

        <!-- Section 2: Fitur & Keunggulan -->
        <RoofingFeatures
          :features="formattedFeatures"
        />
      </div>

      <!-- Section 3: Tipe & Varian Model Pintu Lengkap (Full Catalog Grid) -->
      <PintuTypesSection
        :door-models="doorModels"
        :categories="filterCategories"
        title="Tipe &amp; Model Pintu Ruangan"
        subtitle="Pilihan varian model pintu ruangan lengkap berbahan baja Zinium G550 dengan presisi dan estetika serat kayu alami."
        @select-model="selectModel"
        @open-technical-drawing="openTechnicalDrawing"
      />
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

    <!-- 7. Lightbox Modal: Gambar Teknis Spek Pintu Ruangan -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productData.technicalDrawingImage"
      title="Gambar Teknis Spek Pintu Ruangan — KENCANA"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
