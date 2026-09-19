<script setup lang="ts">
import { useURunnerProduct } from '~/composables/useURunnerProduct'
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
    '/detail-produk-struktural-rangka-partisi-urunner/',
    '/detail-produk-struktural-rangka-partisi-u-runner',
    '/detail-produk-struktural-rangka-partisi-u-runner/',
    '/detail-produk-struktural-rangkapartisi-urunner',
    '/detail-produk-struktural-rangkapartisi-urunner/'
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
  isTechnicalDrawingOpen,
  activeNavSection,
  openTechnicalDrawing,
  closeTechnicalDrawing
} = useURunnerProduct()

useHead({
  title: 'Detail Produk Struktural / Rangka Partisi / U Runner - Kencana Ahlinya Baja Ringan',
  meta: [
    {
      name: 'description',
      content:
        'Produk / Struktural / Rangka Partisi / U Runner. U Runner KENCANA® merupakan solusi rangka dinding baja ringan yang fleksibel untuk dipadukan dengan berbagai produk cladding KENCANA, termasuk Ceiling, maupun material penutup lain seperti papan gypsum, papan semen, dan triplek.'
    },
    { property: 'og:title', content: 'Detail Produk Struktural / Rangka Partisi / U Runner - Kencana Ahlinya Baja Ringan' },
    {
      property: 'og:description',
      content:
        'U Runner KENCANA® profil penuntun berbentuk U presisi sebagai dudukan atas dan bawah tiang metal stud agar dinding sekat kokoh, rata, dan lurus sempurna.'
    },
    { property: 'og:image', content: '/assets/struktural/prod-sub-u-runner.webp' },
    { property: 'og:type', content: 'product' },
    { property: 'og:site_name', content: 'Kencana Ahlinya Baja Ringan' }
  ],
  link: [
    {
      rel: 'canonical',
      href: '/detail-produk-struktural-rangka-partisi-urunner'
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
        <!-- Render of U Runner Profile -->
        <div class="w-full flex justify-center items-center py-2 sm:py-4">
          <img
            :src="productData.horizontalProductImage"
            alt="U Runner KENCANA® Profil Rangka Bantalan Dinding Partisi"
            class="w-full max-w-xl h-auto object-contain transition-transform duration-500 hover:scale-[1.02]"
            loading="eager"
          />
        </div>

        <!-- Centered Badge, Title & Description -->
        <div class="max-w-3xl mx-auto space-y-3 px-2">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-100">
            <span class="w-1.5 h-1.5 rounded-full bg-red-600"></span>
            KENCANA® DRYWALL &amp; PARTITION SYSTEMS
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
            Keunggulan Struktur &amp; Desain U Runner KENCANA®
          </h3>
        </div>

        <!-- 3-Card Grid: Left Large Card (7 cols) + Right 2 Stacked Cards (5 cols) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <!-- Card 1 (Left: 7 cols) - Tahan Api & Kokoh -->
          <div class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between items-center group">
            <div class="w-full flex-1 flex items-center justify-center p-2 sm:p-4 min-h-[220px] sm:min-h-[280px]">
              <img
                src="/assets/struktural/part-u-runner-tahanapi.png"
                alt="U Runner Kencana Tahan Api & Anti Rayap"
                class="max-h-[260px] w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>
            <div class="pt-4 text-center">
              <span class="text-[11px] font-bold uppercase tracking-wider text-red-700 bg-red-50 px-2.5 py-1 rounded-md border border-red-100 inline-block mb-2">
                Proteksi Kebakaran
              </span>
              <p class="text-base sm:text-lg lg:text-xl font-extrabold text-slate-900 tracking-tight leading-snug">
                Tahan Api &amp; Anti Rayap
              </p>
              <p class="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
                Baja ringan Zinium® non-combustible tidak menyebarkan nyala api dan kebal serangan hama rayap seumur bangunan.
              </p>
            </div>
          </div>

          <!-- Stacked Cards (Right: 5 cols) -->
          <div class="lg:col-span-5 flex flex-col gap-6 lg:gap-8 justify-between">
            <!-- Card 2 (Top): Ringan & Presisi -->
            <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row items-center justify-between gap-4 group flex-1">
              <div class="w-full sm:w-1/2 flex items-center justify-center p-2 h-[130px] sm:h-[150px]">
                <img
                  src="/assets/struktural/part-u-runner-ringan.png"
                  alt="U Runner Ringan & Presisi"
                  class="max-h-[120px] w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div class="w-full sm:w-1/2 text-center sm:text-left space-y-1">
                <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 inline-block">
                  Akurasi Milimeter
                </span>
                <p class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                  Ringan &amp; Praktis
                </p>
                <p class="text-xs text-slate-500 leading-relaxed">
                  Profil berbobot enteng memudahkan pemasangan acuan garis lurus pada bidang lantai dan plafon gedung.
                </p>
              </div>
            </div>

            <!-- Card 3 (Bottom): Bantalan Tiang Sempurna -->
            <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col items-center justify-between group flex-1">
              <div class="w-full flex items-center justify-center p-2 h-[120px] sm:h-[140px]">
                <img
                  src="/assets/struktural/part-u-runner-dudukan.png"
                  alt="Dudukan Kokoh Tiang Partisi"
                  class="max-h-[110px] w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div class="pt-2 text-center space-y-1">
                <span class="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100 inline-block">
                  Flange Presisi 75 mm
                </span>
                <p class="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight leading-snug">
                  Bantalan Tiang Sempurna
                </p>
                <p class="text-xs text-slate-500 leading-relaxed max-w-xs mx-auto">
                  Dudukan berbentuk U presisi mengunci posisi tiang Metal Stud Kencana secara kokoh tanpa goyang atau melintir.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. Technical Banner (Banner Jalur Teknis + Tombol Gambar Teknis) -->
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
          :swatches="colorSwatches"
          material-name="Zinium® G550"
          material-sub="Tegangan leleh minimum 5500 kg/cm² (Baja Mutu Tinggi)"
          sni="4096:2007 &amp; SNI 8399:2017"
        />

        <!-- Fitur & Keunggulan: 8 feature cards with modern Lucide icons -->
        <RoofingFeatures
          :features="features"
          title="Fitur &amp; Keunggulan"
          subtitle="Inovasi teknologi dan performa presisi sistem partisi KENCANA® memberikan perlindungan serta efisiensi maksimal."
        />
      </div>

      <!-- 7. Tipe Section -->
      <RoofingTypes
        :product-title="productData.title"
        :types="typesList"
        height-label="Tinggi Sayap (Flange)"
      />

      <!-- 8. Aksesori & Penunjang Section -->
      <RoofingAccessories
        :accessories="accessories"
        title="Aksesori &amp; Penunjang Partisi"
        subtitle="Kelengkapan komponen pendukung resmi untuk pemasangan dinding partisi yang presisi, kokoh, dan tahan lama."
      />

      <!-- 9. Related Products Section -->
      <StrukturalRelatedProducts
        current-product-id="u-runner"
      />

      <!-- 10. Panduan Instalasi Section -->
      <RoofingInstallation
        :steps="installationSteps"
        title="Panduan &amp; Petunjuk Instalasi"
        subtitle="Ikuti panduan resmi teknisi KENCANA® untuk hasil perakitan rangka partisi yang presisi, kokoh, dan rapi sempurna."
        safety-warning="Peringatan Teknis: Gunakan sekrup wafer head SDS untuk pertemuan sayap Metal Stud dan U Runner agar tidak membentuk gundukan saat ditutup papan gypsum."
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
          Ingin Memasang Sistem Partisi Dinding KENCANA®?
        </h2>
        <p class="text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
          Dapatkan panduan teknis pemasangan, perhitungan kebutuhan material U Runner &amp; Metal Stud, serta harga distributor terdekat di kota Anda.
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
      title="Gambar Teknis U Runner KENCANA®"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
