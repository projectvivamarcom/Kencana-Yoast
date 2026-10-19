<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import { useInsulasiProduct } from '~/composables/useInsulasiProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import RoofingIntroSection from '~/components/product/roofing/RoofingIntroSection.vue'
import RoofingTechnicalBanner from '~/components/product/roofing/RoofingTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import RoofingSpecifications from '~/components/product/roofing/RoofingSpecifications.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const {
  productInfo,
  keyMetrics,
  variants,
  models3d,
  defaultSpecDetails,
  navSections,
  seoData
} = useInsulasiProduct()

const activeSection = ref('Spesifikasi')
const activeModelIndex = ref(0)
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
  ]
})
</script>

<template>
  <div class="insulasi-product-page bg-white min-h-screen text-slate-800 font-sans antialiased selection:bg-[#E3000F] selection:text-white">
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

    <!-- 2. Intro Section: Heading, Description, and Standing Sample -->
    <RoofingIntroSection
      :badge="isEn ? 'GREEN-EARTH SOLUTION' : 'SOLUSI GREEN-EARTH'"
      :heading="productInfo.title"
      :description="productInfo.heroDescription"
      :side-image="productInfo.sideImage"
    />

    <!-- 2b. Section: Mengapa Memilih Bubble Insulation? (Material Resmi dari Katalog) -->
    <section id="Keunggulan" class="w-full bg-[#F8F9FA] border-y border-slate-200/70 py-10 sm:py-14 scroll-mt-28">
      <div class="max-w-[1240px] w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <!-- Kolom Kiri: Teks & Metrik Unggulan -->
          <div class="lg:col-span-7 space-y-4 text-left">
            <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B] block">
              {{ isEn ? 'OFFICIAL TECHNOLOGY & PERFORMANCE' : 'KEUNGGULAN & TEKNOLOGI RESMI' }}
            </span>
            <h3 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 leading-tight">
              {{ productInfo.whyChooseHeading1 }}
              <span class="text-[#E3000F] block">{{ productInfo.whyChooseHeading2 }}</span>
            </h3>
            <p class="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal">
              {{ productInfo.whyChooseDescription }}
            </p>

            <!-- Metrik dari Teks Katalog -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3">
              <div class="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
                <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  {{ isEn ? 'Thermal R-Value' : 'Nilai Insulasi R-Value' }}
                </span>
                <span class="text-xl sm:text-2xl font-black text-[#E3000F] block leading-tight">
                  Hingga 15.4
                </span>
                <span class="text-[11px] text-slate-500 block mt-1 font-medium">
                  {{ isEn ? 'Blocks heat transfer' : 'Efektif menghalangi perpindahan panas' }}
                </span>
              </div>
              <div class="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
                <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  {{ isEn ? 'Temp Reduction' : 'Penurunan Suhu Ruangan' }}
                </span>
                <span class="text-xl sm:text-2xl font-black text-blue-600 block leading-tight">
                  20°C - 30°C
                </span>
                <span class="text-[11px] text-slate-500 block mt-1 font-medium">
                  {{ isEn ? 'Optimal indoor comfort' : 'Efisiensi pendinginan & kenyamanan ruangan' }}
                </span>
              </div>
            </div>
          </div>

          <!-- Kolom Kanan: Gambar Roll Terbuka -->
          <div class="lg:col-span-5 flex items-center justify-center">
            <div class="relative w-full max-w-[460px] aspect-[16/11] flex items-center justify-center p-6 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all group">
              <img
                :src="productInfo.rollImage"
                alt="Bubble Insulation KENCANA Roll"
                class="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
              <div class="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-white/95 backdrop-blur-xs border border-slate-200/90 shadow-2xs text-[11px] font-bold text-slate-800 flex items-center gap-1.5">
                <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>Standar Resmi KENCANA®</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. Technical Quote Banner (Banner + Tombol Gambar Teknis) -->
    <RoofingTechnicalBanner
      :banner-bg="productInfo.technicalBannerBg"
      :banner-text="productInfo.technicalBannerText"
      @open-technical-drawing="openTechnicalDrawing"
    />

    <!-- 4. Sticky Red Navigation Pill Bar -->
    <ProductStickyNav
      :sections="navSections"
      v-model:active-section="activeSection"
    />

    <!-- 5. Main Product Content Sections Container -->
    <main class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12 py-6 space-y-12 sm:space-y-16">
      <!-- Unified Specifications Box with radial-gradient matching standard pages -->
      <div
        id="Spesifikasi"
        class="w-full rounded-3xl sm:rounded-[32px] border border-slate-200/70 p-6 sm:p-10 lg:p-14 shadow-xs transition-all scroll-mt-28"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        <!-- Standard RoofingSpecifications Component (Interactive Tabs & Clean Typography) -->
        <RoofingSpecifications
          :metrics="keyMetrics"
          :spec-details="defaultSpecDetails"
          :model3d-url="productInfo.rollImage"
          :models3d="models3d"
          v-model:active-model-index="activeModelIndex"
          :swatches="[]"
          :clean-typography="true"
        />

        <!-- Tabel Komparasi 3 Tipe Brosur Resmi (Side-by-Side Comparison Matrix) -->
        <div class="mt-12 pt-10 border-t border-slate-200/80">
          <div class="text-center max-w-xl mx-auto mb-8 space-y-1">
            <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
              {{ isEn ? 'OFFICIAL SPECIFICATION MATRIX' : 'TABEL SPESIFIKASI 3 TIPE' }}
            </span>
            <h3 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {{ isEn ? 'KENCANA Bubble Insulation Specification Matrix' : 'Matriks Spesifikasi 3 Tipe Bubble Insulation' }}
            </h3>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
            <div
              v-for="(v, idx) in variants"
              :key="v.id"
              @click="activeModelIndex = idx"
              class="rounded-2xl sm:rounded-3xl p-6 border transition-all duration-300 flex flex-col justify-between cursor-pointer group text-left relative"
              :class="activeModelIndex === idx
                ? 'bg-white border-[#E3000F] ring-2 ring-[#E3000F]/20 shadow-md scale-[1.01]'
                : (idx === 1 ? 'bg-[#DFE1E5]/70 border-slate-300/80 hover:bg-white shadow-2xs' : 'bg-[#F9FAFB] border-slate-200/90 hover:bg-white shadow-2xs')"
            >
              <div>
                <div class="mb-4 pb-3 border-b border-slate-200/70">
                  <div class="flex items-center justify-between mb-1">
                    <span
                      class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md"
                      :class="activeModelIndex === idx ? 'bg-red-50 text-[#E3000F]' : 'bg-slate-200/70 text-slate-600'"
                    >
                      Tipe {{ idx + 1 }}
                    </span>
                    <span v-if="activeModelIndex === idx" class="text-[11px] font-bold text-[#E3000F]">
                      Aktif
                    </span>
                  </div>
                  <h4 class="text-xl font-black text-[#E3000F] tracking-tight mb-1">
                    {{ v.code }}
                  </h4>
                  <div class="text-xs text-slate-700 leading-snug space-y-0.5 min-h-[34px]">
                    <p v-for="line in v.subTypeLines" :key="line">{{ line }}</p>
                  </div>
                </div>

                <div class="space-y-3.5 text-xs sm:text-sm">
                  <!-- Spec -->
                  <div class="pb-2.5 border-b border-slate-100">
                    <span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block mb-0.5">Spec</span>
                    <p class="font-bold text-slate-900 leading-snug">{{ v.spec }}</p>
                    <p v-if="v.specSub" class="text-[11px] text-slate-500 font-mono mt-0.5">{{ v.specSub }}</p>
                  </div>

                  <!-- Size (PxL) -->
                  <div class="pb-2.5 border-b border-slate-100">
                    <span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block mb-0.5">{{ isEn ? 'Size (LxW)' : 'Size (PxL)' }}</span>
                    <p class="font-bold text-slate-900">{{ v.size }}</p>
                    <p class="font-bold text-[#E3000F] text-xs">{{ v.area }}</p>
                  </div>

                  <!-- Diameter -->
                  <div class="pb-2.5 border-b border-slate-100">
                    <span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block mb-0.5">Diameter</span>
                    <p class="font-bold text-slate-900">{{ v.diameter }}</p>
                  </div>

                  <!-- Thck | Wgt -->
                  <div>
                    <span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block mb-0.5">Thck | Wgt</span>
                    <p class="font-bold text-slate-900">{{ v.thicknessWeight }}</p>
                  </div>
                </div>
              </div>

              <!-- Button Switcher -->
              <div class="pt-4 mt-4 border-t border-slate-100">
                <div
                  class="w-full py-2 px-3 rounded-xl text-xs font-bold transition-all text-center"
                  :class="activeModelIndex === idx ? 'bg-[#E3000F] text-white shadow-2xs' : 'bg-slate-100 text-slate-700 group-hover:bg-slate-200'"
                >
                  {{ activeModelIndex === idx ? 'Inspeksi Aktif' : 'Pilih Varian Ini' }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 6. Aplikasi Lapangan & Scan QR Code Brosur (Standard Site Section) -->
      <section id="Aplikasi" class="w-full scroll-mt-28 pt-6">
        <div class="text-center max-w-xl mx-auto mb-10 space-y-1">
          <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
            {{ isEn ? 'APPLICATION & INFORMATION' : 'APLIKASI & INFORMASI LENGKAP' }}
          </span>
          <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {{ isEn ? 'Installation Application & Official Information' : 'Aplikasi Pemasangan & Informasi Brosur' }}
          </h2>
          <p class="text-center text-xs sm:text-sm text-slate-500 leading-relaxed">
            {{ isEn ? 'Field application of KENCANA Bubble Insulation on roofing structures and instant QR access.' : 'Aplikasi riil Bubble Insulation KENCANA pada konstruksi atap serta akses cepat brosur digital via QR code.' }}
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          <!-- Left: QR Code Card (5 cols) -->
          <div class="md:col-span-5 bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs flex flex-col justify-between">
            <div>
              <span class="text-[10px] font-bold uppercase tracking-wider text-[#E3000F] px-2.5 py-1 rounded-md bg-red-50 border border-red-100 inline-block mb-4">
                QR Brosur Digital
              </span>
              <h3 class="text-lg sm:text-xl font-bold text-slate-900 mb-2">
                Informasi Lebih Lengkap
              </h3>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
                {{ productInfo.qrText }}
              </p>
              <div class="flex items-center justify-center p-4 bg-slate-50 rounded-2xl border border-slate-200/80 mb-6">
                <img
                  :src="productInfo.qrImage"
                  alt="QR Code Bubble Insulation KENCANA"
                  class="w-36 h-36 object-contain"
                  loading="lazy"
                />
              </div>
            </div>

            <a
              href="https://wa.me/6281131158000"
              target="_blank"
              rel="noopener noreferrer"
              class="w-full py-3 px-4 rounded-xl bg-[#E3000F] hover:bg-[#C90000] text-white text-xs font-bold transition-all text-center shadow-2xs block"
            >
              Hubungi Tim Sales KENCANA
            </a>
          </div>

          <!-- Right: Building Roof Canopy Photo Card (7 cols) -->
          <div class="md:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs flex flex-col justify-between group">
            <div>
              <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-700 px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-100 inline-block mb-4">
                Dokumentasi Proyek
              </span>
              <h3 class="text-lg sm:text-xl font-bold text-slate-900 mb-2">
                Aplikasi Pemasangan pada Atap Bangunan
              </h3>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                Pemasangan Bubble Insulation KENCANA di bawah gording dan penutup atap seng gelombang untuk meredam suhu panas ekstrem dan suara benturan hujan.
              </p>
              <div class="w-full h-[240px] sm:h-[280px] lg:h-[300px] rounded-2xl overflow-hidden border border-slate-200/80 bg-slate-100">
                <img
                  :src="productInfo.roofImage"
                  alt="Aplikasi Bubble Insulation KENCANA pada Atap Bangunan"
                  class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
              </div>
            </div>

            <div class="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span class="font-medium">Konstruksi Atap KENCANA®</span>
              <span class="font-bold text-emerald-600">Teruji Efektif & Tahan Lama</span>
            </div>
          </div>
        </div>
      </section>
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

    <!-- 7. Lightbox Modal: Gambar Teknis Spek Blueprint -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productInfo.diagramImage"
      title="Gambar Teknis Struktur Bubble Insulation — KENCANA"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
