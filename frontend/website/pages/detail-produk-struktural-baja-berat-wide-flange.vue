<script setup lang="ts">
import { useWideFlangeProduct } from '~/composables/useWideFlangeProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import RoofingTechnicalBanner from '~/components/product/roofing/RoofingTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import RoofingFeatures from '~/components/product/roofing/RoofingFeatures.vue'
import RoofingTypes from '~/components/product/roofing/RoofingTypes.vue'
import RoofingAccessories from '~/components/product/roofing/RoofingAccessories.vue'
import StrukturalRelatedProducts from '~/components/product/struktural/StrukturalRelatedProducts.vue'
import RoofingInstallation from '~/components/product/roofing/RoofingInstallation.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

definePageMeta({
  alias: [
    '/detail-produk-struktural-baja-berat-wide-flange/',
    '/detail-produk-struktural-baja-berat-wide-flange'
  ]
})

const {
  productData,
  navSections,
  keyMetrics,
  wfTable,
  specDetails,
  features,
  typesList,
  accessories,
  installationSteps,
  isTechnicalDrawingOpen,
  activeNavSection,
  openTechnicalDrawing,
  closeTechnicalDrawing
} = useWideFlangeProduct()

useHead({
  title: 'Detail Produk Besi Wide Flange (WF) - Kencana Ahlinya Baja Ringan',
  meta: [
    {
      name: 'description',
      content:
        'Produk / Struktural / Rangka Baja Berat / Besi Wide Flange (WF). Fungsi utamanya meliputi penggunaan sebagai balok penopang horizontal atau kolom vertikal pada bangunan dan jembatan.'
    },
    { property: 'og:title', content: 'Detail Produk Besi Wide Flange (WF) - Kencana Ahlinya Baja Ringan' },
    {
      property: 'og:description',
      content:
        'Besi Wide Flange (WF) KENCANA® berstandar SNI untuk struktur kolom utama, balok lantai, dan rangka portal bentang panjang konstruksi industri dan komersial.'
    },
    { property: 'og:image', content: '/assets/struktural/prod-wf-raw.png' },
    { property: 'og:type', content: 'product' },
    { property: 'og:site_name', content: 'Kencana Ahlinya Baja Ringan' }
  ],
  link: [
    {
      rel: 'canonical',
      href: '/detail-produk-struktural-baja-berat-wide-flange'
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

    <!-- 2. Intro Section: Wide Horizontal Profile Visual + Badge + Centered Typography -->
    <section class="w-full bg-white pt-10 sm:pt-14 pb-12 sm:pb-16 overflow-hidden">
      <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 sm:space-y-8">
        <!-- Giant Horizontal Render of Wide Flange Profile -->
        <div class="w-full flex justify-center items-center py-2 sm:py-4">
          <img
            :src="productData.horizontalProductImage"
            alt="Besi Wide Flange (WF) KENCANA® Balok Struktural Baja Berat"
            class="w-full max-w-4xl h-auto object-contain transition-transform duration-500 hover:scale-[1.02]"
            loading="eager"
          />
        </div>

        <!-- Centered Badge, Title & Description -->
        <div class="max-w-3xl mx-auto space-y-3 px-2">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-100">
            <span class="w-1.5 h-1.5 rounded-full bg-red-600"></span>
            KENCANA® HEAVY STRUCTURAL STEEL SERIES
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
            Keunggulan Struktur &amp; Material Besi Wide Flange KENCANA®
          </h3>
        </div>

        <!-- 3-Card Grid: Left Large Card (7 cols) + Right 2 Stacked Cards (5 cols) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <!-- Card 1 (Left: 7 cols) - Balok Bentang Panjang -->
          <div class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between items-center group">
            <div class="w-full flex-1 flex items-center justify-center p-2 sm:p-4 min-h-[220px] sm:min-h-[280px]">
              <img
                src="/assets/struktural/prod-wf-raw.png"
                alt="Besi Wide Flange Balok Bentang Panjang"
                class="max-h-[260px] w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>
            <div class="pt-4 text-center">
              <span class="text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100 inline-block mb-2">
                Bentang Panjang
              </span>
              <p class="text-base sm:text-lg lg:text-xl font-extrabold text-slate-900 tracking-tight leading-snug">
                Efektif Menopang Beban Berat di Bentang Panjang
              </p>
              <p class="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
                WF sangat efektif untuk menopang beban berat di bentang panjang, menjadikannya pilihan ideal untuk konstruksi industri, gudang, gedung bertingkat, dan infrastruktur.
              </p>
            </div>
          </div>

          <!-- Stacked Cards (Right: 5 cols) -->
          <div class="lg:col-span-5 flex flex-col gap-6 lg:gap-8 justify-between">
            <!-- Card 2 (Top): Tahan Karat & Lapisan Pelindung -->
            <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row items-center justify-between gap-4 group flex-1">
              <div class="w-full sm:w-1/2 flex items-center justify-center p-2 h-[130px] sm:h-[150px]">
                <img
                  src="/assets/struktural/prod-sub-wide-flange.webp"
                  alt="Wide Flange Tahan Karat"
                  class="max-h-[120px] w-auto object-contain group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div class="w-full sm:w-1/2 text-center sm:text-left space-y-1">
                <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 inline-block">
                  Durabilitas Tinggi
                </span>
                <p class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                  Tahan Karat &amp; Lapisan Pelindung
                </p>
                <p class="text-xs text-slate-500 leading-relaxed">
                  Material baja struktural mutu tinggi siap diaplikasikan dengan sistem coating anti-korosi untuk daya tahan optimal di lingkungan industri.
                </p>
              </div>
            </div>

            <!-- Card 3 (Bottom): Terdapat Lubang Support & Kemudahan Fabrikasi -->
            <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col items-center justify-between group flex-1">
              <div class="w-full flex items-center justify-center p-2 h-[120px] sm:h-[140px]">
                <img
                  src="/assets/struktural/exp-wf-banner.jpg"
                  alt="Wide Flange Kemudahan Fabrikasi Sambungan"
                  class="max-h-[110px] w-full object-cover rounded-xl group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div class="pt-2 text-center space-y-1">
                <span class="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-100 inline-block">
                  Kemudahan Sambungan
                </span>
                <p class="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight leading-snug">
                  Terdapat Lubang Support &amp; Sambungan Presisi
                </p>
                <p class="text-xs text-slate-500 leading-relaxed max-w-xs mx-auto">
                  Sangat fleksibel untuk dibentuk, dipotong, dilas, dan disambung menggunakan baut mutu tinggi (HTB) di workshop maupun lokasi proyek.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. Technical Banner: Tagline & Gambar Teknis Modal Button -->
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
      <!-- Unified Specifications & Features Card Box matching live site (radial-gradient) -->
      <div
        id="Spesifikasi"
        class="w-full rounded-3xl sm:rounded-[32px] border border-slate-200/70 p-6 sm:p-10 lg:p-14 shadow-xs transition-all space-y-10 sm:space-y-12"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        <!-- Section Title -->
        <div class="text-center max-w-md mx-auto">
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Spesifikasi
          </h2>
        </div>

        <!-- 4-Column Key Metrics Bar -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          <div
            v-for="(metric, idx) in keyMetrics"
            :key="idx"
            class="bg-white/90 backdrop-blur-xs rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-xs text-center"
          >
            <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              {{ metric.label }}
            </p>
            <p class="text-base sm:text-lg font-extrabold text-[#C90000]">
              {{ metric.value }}
            </p>
          </div>
        </div>

        <!-- Dimensional Matrix Table from Live Site -->
        <div class="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div class="px-6 py-4 border-b border-slate-200/80 bg-slate-50/80 flex items-center justify-between">
            <h3 class="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight">
              Tabel Matriks Dimensi &amp; Berat Besi Wide Flange (WF)
            </h3>
            <span class="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-1 rounded-full border border-red-100">
              SNI 07-7178-2006
            </span>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs sm:text-sm">
              <thead class="bg-slate-100/80 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th class="py-3 px-4 sm:px-6 text-red-700">Dimensi</th>
                  <th class="py-3 px-4 sm:px-6 text-red-700">H x B (mm)</th>
                  <th class="py-3 px-4 sm:px-6 text-red-700">t1 (mm)</th>
                  <th class="py-3 px-4 sm:px-6 text-red-700">t2 (mm)</th>
                  <th class="py-3 px-4 sm:px-6 text-red-700">Berat (kg/m)</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 font-medium text-slate-700">
                <tr
                  v-for="(row, idx) in wfTable"
                  :key="idx"
                  :class="idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'"
                  class="hover:bg-red-50/40 transition-colors"
                >
                  <td class="py-3 px-4 sm:px-6 font-bold text-slate-900">{{ row.dimensi }}</td>
                  <td class="py-3 px-4 sm:px-6">{{ row.hxb }}</td>
                  <td class="py-3 px-4 sm:px-6">{{ row.t1 }}</td>
                  <td class="py-3 px-4 sm:px-6">{{ row.t2 }}</td>
                  <td class="py-3 px-4 sm:px-6 font-bold text-slate-900">{{ row.berat }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Parameter Specifications Detail Table -->
        <div class="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div class="px-6 py-4 border-b border-slate-200/80 bg-slate-50/80">
            <h3 class="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight">
              Parameter Spesifikasi Teknis Lengkap
            </h3>
          </div>
          <div class="divide-y divide-slate-100 text-xs sm:text-sm">
            <div
              v-for="(spec, idx) in specDetails"
              :key="idx"
              class="grid grid-cols-1 sm:grid-cols-3 p-4 sm:px-6 hover:bg-slate-50/60 transition-colors"
            >
              <div class="font-bold text-slate-700 sm:col-span-1">{{ spec.label }}</div>
              <div class="text-slate-600 sm:col-span-2 mt-1 sm:mt-0 font-normal">{{ spec.value }}</div>
            </div>
          </div>
        </div>

        <!-- Fitur & Keunggulan: Clean HTML Typography with Modern Lucide Icons -->
        <div id="Fitur&Keunggulan" class="pt-4">
          <RoofingFeatures
            :features="features"
          />
        </div>
      </div>

      <!-- Tipe & Dimensi: Pure HTML Cards -->
      <RoofingTypes
        :product-title="productData.title"
        :types="typesList"
      />

      <!-- Aksesoris & Penunjang: Pure HTML Cards with Clean Photos -->
      <RoofingAccessories
        :accessories="accessories"
      />

      <!-- Produk Terkait Section -->
      <StrukturalRelatedProducts current-product-id="wide-flange" />

      <!-- Video Panduan & Checklist Instalasi -->
      <RoofingInstallation
        :video-url="productData.installationVideoUrl"
        :steps="installationSteps"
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

    <!-- 8. Lightbox Modal: Gambar Teknis Spek Wide Flange Blueprint -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productData.technicalDrawingImage"
      title="Gambar Teknis Besi Wide Flange (WF) — KENCANA®"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>

