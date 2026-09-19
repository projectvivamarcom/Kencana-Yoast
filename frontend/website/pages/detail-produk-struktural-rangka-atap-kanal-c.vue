<script setup lang="ts">
import { useKanalCProduct } from '~/composables/useKanalCProduct'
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
    '/detail-produk-struktural-rangka-atap-kanal-c/',
    '/detail-produk-struktural-rangkaatap-kanal-c',
    '/detail-produk-struktural-rangkaatap-kanal-c/'
  ]
})

const {
  productData,
  navSections,
  colorSwatches,
  keyMetrics,
  specDetails,
  features,
  typesList,
  accessories,
  installationSteps,
  isTechnicalDrawingOpen,
  activeNavSection,
  openTechnicalDrawing,
  closeTechnicalDrawing
} = useKanalCProduct()

useHead({
  title: 'Detail Produk Struktural / Rangka Atap / Kanal C - Kencana Ahlinya Baja Ringan',
  meta: [
    {
      name: 'description',
      content:
        'Produk / Struktural / Rangka Baja Ringan / Kanal C. Kanal C KENCANA® hadir sebagai solusi rangka baja ringan bangunan dengan ketebalan pasti #TidakTipuTipu dan tahan terhadap karat.'
    },
    { property: 'og:title', content: 'Detail Produk Kanal C (Truss) - Kencana Ahlinya Baja Ringan' },
    {
      property: 'og:description',
      content:
        'Kanal C KENCANA® hadir sebagai solusi rangka baja ringan bangunan dengan ketebalan pasti dan tahan terhadap karat. Produk ini umum digunakan untuk rangka atap dan kuda-kuda baja ringan.'
    },
    { property: 'og:image', content: '/assets/struktural/Group-48096767-scaled.png' },
    { property: 'og:type', content: 'product' },
    { property: 'og:site_name', content: 'Kencana Ahlinya Baja Ringan' }
  ],
  link: [
    {
      rel: 'canonical',
      href: '/detail-produk-struktural-rangka-atap-kanal-c'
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
    <!-- 1. Hero Banner with Real Construction Aerial Truss Photo & Glass Breadcrumb -->
    <ProductHeroBanner
      :title="productData.title"
      :category="productData.category"
      :parent-category="productData.parentCategory"
      :parent-category-url="productData.parentCategoryUrl"
      :sub-category="productData.subCategory"
      :sub-category-url="productData.subCategoryUrl"
      :bg-image="productData.heroBgImage"
    />

    <!-- 2. Intro Section: Wide Horizontal Profile Visual + Badge + Centered Typography -->
    <section class="w-full bg-white pt-10 sm:pt-14 pb-12 sm:pb-16 overflow-hidden">
      <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 sm:space-y-8">
        <!-- Giant Horizontal Render of Kanal C Profile (Clean transparent asset, no box) -->
        <div class="w-full flex justify-center items-center py-2 sm:py-4">
          <img
            :src="productData.horizontalProductImage"
            alt="Kanal C KENCANA® Profil Rangka Baja Ringan"
            class="w-full max-w-4xl h-auto object-contain transition-transform duration-500 hover:scale-[1.02]"
            loading="eager"
          />
        </div>

        <!-- Centered Badge, Title & Description -->
        <div class="max-w-3xl mx-auto space-y-3 px-2">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-100">
            <span class="w-1.5 h-1.5 rounded-full bg-red-600"></span>
            KENCANA® STRUCTURAL TRUSS SERIES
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

    <!-- 3. Teknologi & Anatomi Produk: 3 Pure HTML Cards with Real Code Typography (Replacing Image Text) -->
    <section class="w-full bg-[#F8F9FA] py-10 sm:py-14 lg:py-16 border-y border-slate-200/70">
      <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8">
        <!-- Section Header -->
        <div class="text-center max-w-xl mx-auto mb-8 sm:mb-12">
          <span class="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Teknologi &amp; Anatomi Produk
          </span>
          <h3 class="text-lg sm:text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight">
            Keunggulan Struktur &amp; Material Kanal C KENCANA®
          </h3>
        </div>

        <!-- 3-Card Grid: Left Large Card (7 cols) + Right 2 Stacked Cards (5 cols) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <!-- Card 1 (Left: 7 cols) - SNI Emboss Profile -->
          <div class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between items-center group">
            <div class="w-full flex-1 flex items-center justify-center p-2 sm:p-4 min-h-[220px] sm:min-h-[280px]">
              <img
                src="/assets/struktural/part-kanal-c-sni.png"
                alt="Kanal C Berstandar Nasional Indonesia (SNI)"
                class="max-h-[260px] w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>
            <div class="pt-4 text-center">
              <span class="text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100 inline-block mb-2">
                SNI Terverifikasi
              </span>
              <p class="text-base sm:text-lg lg:text-xl font-extrabold text-slate-900 tracking-tight leading-snug">
                Berstandar Nasional Indonesia (SNI)
              </p>
              <p class="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
                Sertifikasi SNI 4096:2019 (BjLAS) dan SNI 8399:2017 menjamin ketebalan profil dan massa lapisan terukur presisi #TidakTipuTipu.
              </p>
            </div>
          </div>

          <!-- Stacked Cards (Right: 5 cols) -->
          <div class="lg:col-span-5 flex flex-col gap-6 lg:gap-8 justify-between">
            <!-- Card 2 (Top): Berlapis Aluminium-Zinc (AZ) 100 -->
            <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row items-center justify-between gap-4 group flex-1">
              <div class="w-full sm:w-1/2 flex items-center justify-center p-2 h-[130px] sm:h-[150px]">
                <img
                  src="/assets/struktural/part-kanal-c-az100.png"
                  alt="Berlapis Aluminium-Zinc (AZ) 100"
                  class="max-h-[120px] w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div class="w-full sm:w-1/2 text-center sm:text-left space-y-1">
                <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 inline-block">
                  Zinium® AZ 100
                </span>
                <p class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                  Berlapis Aluminium-Zinc (AZ) 100
                </p>
                <p class="text-xs text-slate-500 leading-relaxed">
                  Paduan 55% Al, 43.5% Zn, dan 1.5% Si memberikan perlindungan anti-korosi optimal di iklim tropis.
                </p>
              </div>
            </div>

            <!-- Card 3 (Bottom): Tahan Karat -->
            <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col items-center justify-between group flex-1">
              <div class="w-full flex items-center justify-center p-2 h-[120px] sm:h-[140px]">
                <img
                  src="/assets/struktural/part-kanal-c-tahankarat.png"
                  alt="Tahan Karat"
                  class="max-h-[110px] w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div class="pt-2 text-center space-y-1">
                <span class="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100 inline-block">
                  Performa Maksimal
                </span>
                <p class="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight leading-snug">
                  Tahan Karat &amp; Rusuk Pengaku
                </p>
                <p class="text-xs text-slate-500 leading-relaxed max-w-xs mx-auto">
                  Rusuk pengaku emboss longitudinal memperkokoh profil dari tekuk puntir dan tahan karat bertahun-tahun.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. Technical Banner: Metallic Background, Tagline & Modal Button -->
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
      <!-- Unified Specifications & Features Card Box matching standard template -->
      <div
        class="w-full rounded-3xl sm:rounded-[32px] border border-slate-200/70 p-6 sm:p-10 lg:p-14 shadow-xs transition-all"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        <RoofingSpecifications
          :metrics="keyMetrics"
          :spec-details="specDetails"
          :model3d-url="productData.model3dUrl"
          :swatches="colorSwatches"
          material-name="Zinium® G550"
          material-sub="Tegangan leleh minimum 5500 kg/cm² (Baja Mutu Tinggi)"
          sni="4096:2019 &amp; SNI 8399:2017"
        />

        <!-- Fitur & Keunggulan: 8 feature cards with Lucide icons -->
        <RoofingFeatures
          :features="features"
        />
      </div>

      <!-- Tipe & Dimensi: 3 HTML Cards -->
      <RoofingTypes
        :product-title="productData.title"
        :types="typesList"
        height-label="Tinggi Sayap (Flange)"
      />

      <!-- Pilihan Ketebalan Presisi Standar SNI 8399:2017 (#TidakTipuTipu) -->
      <div class="bg-slate-50/80 rounded-2xl border border-slate-200/80 p-6 sm:p-8 text-center max-w-4xl mx-auto space-y-4">
        <span class="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-600 block">
          Pilihan Ketebalan Presisi Standar SNI 8399:2017 (#TidakTipuTipu)
        </span>
        <div class="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          <span
            v-for="thick in ['0.45 mm', '0.50 mm', '0.55 mm', '0.60 mm', '0.65 mm', '0.70 mm', '0.75 mm', '0.80 mm', '0.85 mm', '1.00 mm']"
            :key="thick"
            class="px-3.5 py-1.5 bg-white rounded-lg border border-slate-200 text-xs sm:text-sm font-bold text-slate-800 shadow-2xs hover:border-red-400 hover:text-red-600 transition-colors"
          >
            {{ thick }}
          </span>
        </div>
        <p class="text-[11px] sm:text-xs text-slate-400 italic">
          *Toleransi ketebalan dijamin presisi dan konsisten dari ujung ke ujung tanpa pengurangan dimensi
        </p>
      </div>

      <!-- Aksesoris & Penunjang: 4-column HTML Cards with Clean Photos -->
      <RoofingAccessories
        :accessories="accessories"
      />

      <!-- Produk Terkait Section -->
      <StrukturalRelatedProducts current-product-id="kanal-c" />

      <!-- Video Panduan & Checklist Instalasi -->
      <RoofingInstallation
        :video-url="productData.installationVideoUrl"
        :steps="installationSteps"
        video-caption="Cara Pasang Rangka Atap Baja Ringan Kanal C KENCANA®"
      />
    </main>

    <!-- 7. Prefooter Banner: Membangun Negeri Bersama KENCANA (Full-Width Edge-to-Edge) -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.png"
        alt="Membangun Negeri Bersama KENCANA"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>

    <!-- 8. Lightbox Modal: Gambar Teknis Blueprint -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productData.technicalDrawingImage"
      title="Gambar Teknis Spek Kanal C (Truss) — KENCANA®"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
