<script setup lang="ts">
import { useKf620Product } from '~/composables/useKf620Product'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import RoofingTechnicalBanner from '~/components/product/roofing/RoofingTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import PartisiSpecifications from '~/components/product/partisi/PartisiSpecifications.vue'
import RoofingFeatures from '~/components/product/roofing/RoofingFeatures.vue'
import RoofingTypes from '~/components/product/roofing/RoofingTypes.vue'
import RoofingAccessories from '~/components/product/roofing/RoofingAccessories.vue'
import StrukturalRelatedProducts from '~/components/product/struktural/StrukturalRelatedProducts.vue'
import RoofingInstallation from '~/components/product/roofing/RoofingInstallation.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

definePageMeta({
  alias: [
    '/detail-produk-struktural-struktural-decking-kf-620/',
    '/detail-produk-struktural-decking-kf-620',
    '/detail-produk-struktural-decking-kf-620/',
    '/detail-produk-struktural-struktural-decking-kf620',
    '/detail-produk-struktural-struktural-decking-kf620/'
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
  showcaseItems,
  isTechnicalDrawingOpen,
  activeNavSection,
  openTechnicalDrawing,
  closeTechnicalDrawing
} = useKf620Product()

useHead({
  title: 'Detail Produk Struktural / Struktural Decking / KF-620 - Kencana Ahlinya Baja Ringan',
  meta: [
    {
      name: 'description',
      content:
        'Produk / Struktural / Struktural Decking / KF-620. Dek Lantai Kencana memiliki motif sirip pengaku sebagai connector yang dapat memberikan pegangan pada beton jauh lebih kuat, mencegah getaran, dan menghemat beton hingga 18.31%.'
    },
    { property: 'og:title', content: 'Detail Produk Struktural / Decking / KF-620 - Kencana Ahlinya Baja Ringan' },
    {
      property: 'og:description',
      content:
        'KF-620 KENCANA® floordeck bentang lebar beban berat dengan rusuk kuncian dalam, hemat cor beton hingga 18.31%, dan bersertifikasi SNI.'
    },
    { property: 'og:image', content: '/assets/struktural/prod-sub-decking-kf620.webp' },
    { property: 'og:type', content: 'product' },
    { property: 'og:site_name', content: 'Kencana Ahlinya Baja Ringan' }
  ],
  link: [
    {
      rel: 'canonical',
      href: '/detail-produk-struktural-struktural-decking-kf-620'
    }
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
      <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 sm:space-y-8">
        <!-- Render of KF-620 Profile -->
        <div class="w-full flex justify-center items-center py-2 sm:py-4">
          <img
            :src="productData.horizontalProductImage"
            alt="KF 620 KENCANA® Floordeck Bentang Lebar Beban Berat"
            class="w-full max-w-2xl h-auto object-contain transition-transform duration-500 hover:scale-[1.02]"
            loading="eager"
          />
        </div>

        <!-- Centered Badge, Title & Description -->
        <div class="max-w-3xl mx-auto space-y-3 px-2">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-100">
            <span class="w-1.5 h-1.5 rounded-full bg-red-600"></span>
            KENCANA® COMPOSITE FLOOR DECK SYSTEMS
          </div>

          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {{ productData.introHeading }}
          </h2>

          <p class="text-sm sm:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
            {{ productData.introDescription }}
          </p>
        </div>
      </div>
    </section>

    <!-- 3. Teknologi & Anatomi Produk: 3 Pure HTML Cards with Real Code Typography -->
    <section class="w-full bg-[#F8F9FA] py-10 sm:py-14 lg:py-16 border-y border-slate-200/70">
      <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8">
        <!-- Section Header -->
        <div class="text-center max-w-xl mx-auto mb-8 sm:mb-12">
          <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Teknologi &amp; Anatomi Produk
          </span>
          <h3 class="text-lg sm:text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
            Keunggulan Struktur &amp; Desain KF 620 KENCANA®
          </h3>
        </div>

        <!-- 3-Card Grid: Left Large Card (7 cols) + Right 2 Stacked Cards (5 cols) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <!-- Card 1 (Left: 7 cols) -->
          <div class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between items-center group">
            <div class="w-full flex-1 flex items-center justify-center p-2 sm:p-4 min-h-[220px] sm:min-h-[280px]">
              <img
                :src="showcaseItems[0].image"
                :alt="showcaseItems[0].imageAlt"
                class="max-h-[260px] w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>
            <div class="pt-4 text-center">
              <span class="text-[11px] font-bold uppercase tracking-wider text-red-700 bg-red-50 px-2.5 py-1 rounded-md border border-red-100 inline-block mb-2">
                {{ showcaseItems[0].badge }}
              </span>
              <p class="text-base sm:text-lg lg:text-xl font-extrabold text-slate-900 tracking-tight leading-snug">
                {{ showcaseItems[0].title }}
              </p>
              <p class="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
                {{ showcaseItems[0].description }}
              </p>
            </div>
          </div>

          <!-- Stacked Cards (Right: 5 cols) -->
          <div class="lg:col-span-5 flex flex-col gap-6 lg:gap-8 justify-between">
            <!-- Card 2 (Top) -->
            <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row items-center justify-between gap-4 group flex-1">
              <div class="w-full sm:w-1/2 flex items-center justify-center p-2 h-[130px] sm:h-[150px]">
                <img
                  :src="showcaseItems[1].image"
                  :alt="showcaseItems[1].imageAlt"
                  class="max-h-[120px] w-auto object-contain rounded-xl group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div class="w-full sm:w-1/2 text-center sm:text-left space-y-1">
                <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 inline-block">
                  {{ showcaseItems[1].badge }}
                </span>
                <p class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                  {{ showcaseItems[1].title }}
                </p>
                <p class="text-xs text-slate-500 leading-relaxed">
                  {{ showcaseItems[1].description }}
                </p>
              </div>
            </div>

            <!-- Card 3 (Bottom) -->
            <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col items-center justify-between group flex-1">
              <div class="w-full flex items-center justify-center p-2 h-[120px] sm:h-[140px]">
                <img
                  :src="showcaseItems[2].image"
                  :alt="showcaseItems[2].imageAlt"
                  class="max-h-[110px] w-auto object-contain rounded-xl group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div class="pt-2 text-center space-y-1">
                <span class="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100 inline-block">
                  {{ showcaseItems[2].badge }}
                </span>
                <p class="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight leading-snug">
                  {{ showcaseItems[2].title }}
                </p>
                <p class="text-xs text-slate-500 leading-relaxed max-w-xs mx-auto">
                  {{ showcaseItems[2].description }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. Technical Banner (Banner + Tombol Gambar Teknis) -->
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
    <main class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-12 sm:space-y-16">
      <!-- Unified Specifications & Features Card Box matching Image 2 (radial-gradient) -->
      <div
        class="w-full rounded-3xl sm:rounded-[32px] border border-slate-200/70 p-6 sm:p-10 lg:p-14 shadow-xs transition-all"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        <PartisiSpecifications
          :metrics="keyMetrics"
          :core-specs="compactSpecs"
          :model3d-url="productData.model3dUrl"
          :has-3d-model="productData.has3dModel"
          :product-image="productData.productImage"
          :swatches="colorSwatches"
          material-name="Zinium® G550"
          material-sub="Tegangan leleh minimum 5500 kg/cm² (Baja Mutu Tinggi)"
          sni="4096:2007 &amp; SNI 8399:2017"
        />

        <!-- Fitur & Keunggulan: 8 feature cards with modern Lucide icons -->
        <RoofingFeatures
          :features="features"
          title="Fitur &amp; Keunggulan"
          subtitle="Inovasi teknologi sirip pengaku embossed connector KF 620 KENCANA® memberikan pegangan mekanis beton maksimal serta hemat cor hingga 18.31%."
        />
      </div>

      <!-- 7. Tipe Section -->
      <RoofingTypes
        :product-title="productData.title"
        :types="typesList"
        height-label="Tinggi Gelombang"
      />

      <!-- 8. Aksesori & Penunjang Section -->
      <RoofingAccessories
        :accessories="accessories"
        title="Aksesori &amp; Penunjang Floordeck"
        subtitle="Kelengkapan komponen pendukung resmi untuk pengecoran pelat lantai komposit yang presisi, kokoh, dan tahan lama."
      />

      <!-- 9. Related Products Section -->
      <StrukturalRelatedProducts
        current-product-id="kf-620"
      />

      <!-- 10. Panduan Instalasi Section -->
      <RoofingInstallation
        :steps="installationSteps"
        title="Panduan &amp; Petunjuk Instalasi"
        subtitle="Ikuti panduan resmi teknisi KENCANA® untuk hasil pemasangan floordeck dan pengecoran pelat lantai yang kokoh dan aman."
        safety-warning="Peringatan Teknis: Pastikan seluruh sambungan antar lembar floordeck disekrup rapat dan pasang End Stop di batas tepi balok untuk mencegah luberan semen cor basah."
      />
    </main>

    <!-- 12. Konsultasi CTA Section -->
    <section class="py-14 sm:py-20 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white relative overflow-hidden">
      <div class="absolute inset-0 opacity-10 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px]"></div>
      <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-red-400 bg-red-950/60 border border-red-800/60">
          KONSULTASI TEKNIS &amp; PEMESANAN
        </span>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight max-w-2xl mx-auto">
          Butuh Floordeck Bentang Lebar Hemat Beton untuk Proyek Anda?
        </h2>
        <p class="text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
          Tim spesialis teknis KENCANA siap membantu perhitungan volume lembaran KF 620, analisis bentang balok, serta penawaran resmi distributor terbaik.
        </p>
        <div class="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
          <NuxtLink
            to="/contact"
            class="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm shadow-lg shadow-red-600/30 transition-all hover:scale-105 active:scale-95"
          >
            Hubungi Spesialis Teknis
          </NuxtLink>
          <NuxtLink
            to="/kalkulator-kencana"
            class="w-full sm:w-auto inline-flex items-center justify-center px-8 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/20 backdrop-blur-xs transition-all hover:scale-105 active:scale-95"
          >
            Hitung di Kalkulator
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- 13. Technical Drawing Modal Lightbox -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productData.technicalDrawingImage"
      title="Gambar Teknis Floordeck KF 620 KENCANA®"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>

