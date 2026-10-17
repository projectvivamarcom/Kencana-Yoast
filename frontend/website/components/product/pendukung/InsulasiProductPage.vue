<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  Maximize2,
  CheckCircle2,
  Layers,
  ShieldCheck,
  Zap,
  RotateCcw
} from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { useInsulasiProduct } from '~/composables/useInsulasiProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import RoofingTechnicalBanner from '~/components/product/roofing/RoofingTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import RoofingFeatures from '~/components/product/roofing/RoofingFeatures.vue'
import RoofingAccessories from '~/components/product/roofing/RoofingAccessories.vue'
import RoofingInstallation from '~/components/product/roofing/RoofingInstallation.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const {
  productInfo,
  keyMetrics,
  variants,
  showcaseItems,
  coreSpecs,
  colorSwatches,
  features,
  accessories,
  installationTips,
  navSections,
  seoData
} = useInsulasiProduct()

const roofingFormattedFeatures = computed(() =>
  features.value.map((f, i) => ({
    id: `insulasi-feat-${i}`,
    title: f.title,
    description: f.description,
    iconName: f.icon
  }))
)

const activeSection = ref('Spesifikasi')
const isTechnicalDrawingOpen = ref(false)

// Interactive Variant Selector & Visual State
const selectedVariantIndex = ref(0)
const selectedVariant = computed(() => variants.value[selectedVariantIndex.value] || variants.value[0])
const activeVisualTab = ref<'product' | 'diagram'>('product')

// Accessories formatted for RoofingAccessories component
const formattedAccessories = computed(() =>
  accessories.value.map(a => ({
    name: a.name,
    subtitle: a.subtitle,
    image: a.image,
    description: a.desc,
    specs: [
      { label: isEn.value ? 'Category' : 'Kategori', value: a.subtitle || 'Komponen Penunjang' },
      { label: isEn.value ? 'Function' : 'Fungsi', value: a.desc }
    ]
  }))
)

// Installation steps for RoofingInstallation component
const installationSteps = computed(() =>
  installationTips.value.map(s => `${s.title}: ${s.description}`)
)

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

    <!-- 2. Intro Section: Centered Product Visual & Proportional Typography -->
    <section class="w-full overflow-hidden bg-white">
      <div class="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-8 sm:pb-10 text-center">
        <!-- Render of Bubble Insulation Roll -->
        <div class="w-full flex justify-center items-center mb-6 sm:mb-8">
          <div class="w-full max-w-2xl h-[180px] sm:h-[220px] md:h-[250px] lg:h-[280px] flex items-center justify-center">
            <img
              :src="productInfo.horizontalProductImage"
              alt="Bubble Insulation KENCANA"
              class="max-w-full max-h-full w-auto h-auto object-contain transition-transform duration-500 hover:scale-105"
              loading="lazy"
            />
          </div>
        </div>

        <!-- Centered Badge, Title & Description -->
        <div class="max-w-3xl mx-auto space-y-2.5 px-2">
          <h2 class="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
            {{ productInfo.title }}
          </h2>

          <p class="text-center text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
            {{ productInfo.description }}
          </p>
        </div>
      </div>

      <!-- 2b. Mengapa Memilih Bubble Insulation? (Matching Official Catalog Layout) -->
      <div class="w-full bg-[#F8F9FA] border-y border-slate-200/70 py-10 sm:py-14">
        <div class="max-w-[1240px] w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <!-- Left Text Content (7 cols) -->
            <div class="lg:col-span-7 space-y-4 text-left">
              <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B] block">
                {{ isEn ? 'OFFICIAL SPECIFICATIONS & ADVANTAGES' : 'KEUNGGULAN & SPESIFIKASI RESMI' }}
              </span>
              <h3 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 leading-tight">
                {{ isEn ? 'Why Choose' : 'Mengapa Memilih' }}
                <span class="text-[#E3000F] block">{{ isEn ? 'Bubble Insulation?' : 'Bubble Insulation?' }}</span>
              </h3>
              <p class="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal">
                {{ productInfo.whyChooseDescription }}
              </p>

              <!-- Highlight metrics from catalog text -->
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3">
                <div class="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
                  <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">{{ isEn ? 'Thermal R-Value' : 'R-Value Termal' }}</span>
                  <span class="text-lg sm:text-xl font-black text-[#E3000F] block leading-tight">{{ isEn ? 'Up to 15.4' : 'Hingga 15.4' }}</span>
                  <span class="text-[11px] text-slate-500 block mt-1 font-medium">{{ isEn ? 'Blocks heat transfer' : 'Blokir perpindahan panas' }}</span>
                </div>
                <div class="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
                  <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">{{ isEn ? 'Temp Reduction' : 'Penurunan Suhu' }}</span>
                  <span class="text-lg sm:text-xl font-black text-blue-600 block leading-tight">20°C - 30°C</span>
                  <span class="text-[11px] text-slate-500 block mt-1 font-medium">{{ isEn ? 'Cooler indoor space' : 'Ruangan tetap sejuk' }}</span>
                </div>
                <div class="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-2xs">
                  <span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-1">{{ isEn ? 'Eco Standard' : 'Standar Ramah Lingkungan' }}</span>
                  <span class="text-lg sm:text-xl font-black text-emerald-600 block leading-tight">Green-Earth</span>
                  <span class="text-[11px] text-slate-500 block mt-1 font-medium">{{ isEn ? 'Glass Wool Free' : 'Bebas Glass Wool' }}</span>
                </div>
              </div>
            </div>

            <!-- Right Image: Roll of Bubble Insulation (5 cols) -->
            <div class="lg:col-span-5 flex items-center justify-center">
              <div class="relative w-full max-w-[440px] aspect-[16/11] flex items-center justify-center p-6 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all group">
                <img
                  :src="productInfo.whyChooseImage"
                  alt="KENCANA Bubble Insulation Roll"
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
      <!-- Spesifikasi Box with radial-gradient matching standard pages -->
      <div
        id="Spesifikasi"
        class="w-full rounded-3xl sm:rounded-[32px] border border-slate-200/70 p-6 sm:p-10 lg:p-14 shadow-xs transition-all scroll-mt-28"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        <!-- Section Header -->
        <div class="text-center max-w-xl mx-auto mb-8">
          <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B] block mb-1">
            {{ isEn ? 'TECHNICAL STANDARDS' : 'STANDAR TEKNIS' }}
          </span>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {{ isEn ? 'Bubble Insulation Specifications' : 'Spesifikasi Bubble Insulation' }}
          </h2>
        </div>

        <!-- Key Metrics 4-Column Bar: Figma Design (Clean, Borderless, Vertical Dividers) -->
        <div class="mb-10 sm:mb-14 w-full">
          <div class="grid grid-cols-2 md:grid-cols-4 gap-y-6 md:gap-y-0 items-center">
            <div
              v-for="(metric, idx) in keyMetrics"
              :key="metric.label"
              class="relative flex flex-col items-center justify-center px-3 sm:px-6 text-center"
            >
              <!-- Desktop vertical divider (between all 4 items) -->
              <div
                v-if="idx > 0"
                class="hidden md:block absolute left-0 top-1/2 -translate-y-1/2 w-[1px] h-9 sm:h-10 bg-slate-300"
                aria-hidden="true"
              />
              <!-- Mobile vertical divider (between column 1 & 2) -->
              <div
                v-if="idx % 2 === 1"
                class="md:hidden absolute left-0 top-1/2 -translate-y-1/2 w-[1px] h-8 bg-slate-300"
                aria-hidden="true"
              />

              <span class="text-xs sm:text-sm font-normal sm:font-medium text-slate-700 mb-1">
                {{ metric.label }}
              </span>
              <span class="text-xl sm:text-2xl lg:text-[28px] font-bold text-[#b91c1c] tracking-tight leading-tight">
                {{ metric.value }}
              </span>
            </div>
          </div>
        </div>

        <!-- 3-Column Catalog Specifications Card Grid (Identik Brosur/Halaman Katalog 2026) -->
        <div class="mb-10 sm:mb-12">
          <div class="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div>
              <h3 class="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                {{ isEn ? 'Official 3-Type Specification Matrix' : 'Tabel Spesifikasi 3 Tipe Bubble Insulation' }}
              </h3>
              <p class="text-xs text-slate-500">
                {{ isEn ? 'Select any card below to inspect interactive visual details and layer diagram' : 'Klik kartu di bawah untuk inspeksi visual dan diagram struktur detail' }}
              </p>
            </div>
            <span class="text-xs font-semibold px-2.5 py-1 rounded-full bg-red-50 text-[#E3000F] border border-red-100">
              Katalog Resmi KENCANA® 2026
            </span>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
            <div
              v-for="(v, idx) in variants"
              :key="v.id"
              @click="selectedVariantIndex = idx"
              class="rounded-2xl sm:rounded-3xl p-5 sm:p-6 border transition-all duration-300 flex flex-col justify-between cursor-pointer group text-left relative"
              :class="selectedVariantIndex === idx
                ? 'bg-white border-[#E3000F] ring-2 ring-[#E3000F]/20 shadow-md scale-[1.01]'
                : 'bg-[#F9FAFB] border-slate-200/90 hover:bg-white hover:border-slate-300 shadow-2xs hover:shadow-sm'"
            >
              <div>
                <!-- Header: Red Product Code / Name & Subtitles -->
                <div class="mb-4 pb-3 border-b border-slate-200/80">
                  <div class="flex items-center justify-between gap-2 mb-1">
                    <span
                      class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md"
                      :class="selectedVariantIndex === idx ? 'bg-red-50 text-[#E3000F]' : 'bg-slate-200/70 text-slate-600'"
                    >
                      {{ v.badge }}
                    </span>
                    <span v-if="selectedVariantIndex === idx" class="text-[11px] font-bold text-[#E3000F] flex items-center gap-1">
                      <CheckCircle2 :size="12" />
                      {{ isEn ? 'Active' : 'Aktif' }}
                    </span>
                  </div>
                  <h4 class="text-xl sm:text-2xl font-black text-[#E3000F] tracking-tight leading-tight mb-1">
                    {{ v.code }}
                  </h4>
                  <div class="text-xs text-slate-700 font-medium space-y-0.5 leading-snug">
                    <p class="font-bold text-slate-900">{{ v.subType }}</p>
                    <p v-if="v.subTypeDetail" class="text-slate-500">{{ v.subTypeDetail }}</p>
                  </div>
                </div>

                <!-- Spec Fields matching Catalog -->
                <div class="space-y-3.5 text-xs sm:text-sm">
                  <!-- Spec -->
                  <div class="pb-2.5 border-b border-slate-100">
                    <span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">
                      Spec
                    </span>
                    <p class="font-bold text-slate-900 leading-snug">
                      {{ v.spec }}
                    </p>
                    <p v-if="v.specDetail" class="text-[11px] text-slate-500 font-mono mt-0.5">
                      {{ v.specDetail }}
                    </p>
                  </div>

                  <!-- Size (PxL) -->
                  <div class="pb-2.5 border-b border-slate-100">
                    <span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">
                      Size (PxL)
                    </span>
                    <p class="font-bold text-slate-900">
                      {{ v.size }}
                    </p>
                    <p class="font-extrabold text-[#E3000F] text-xs">
                      {{ v.area }}
                    </p>
                  </div>

                  <!-- Diameter -->
                  <div class="pb-2.5 border-b border-slate-100">
                    <span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">
                      Diameter
                    </span>
                    <p class="font-bold text-slate-900">
                      {{ v.diameter }}
                    </p>
                  </div>

                  <!-- Thck | Wgt -->
                  <div>
                    <span class="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">
                      Thck | Wgt
                    </span>
                    <p class="font-bold text-slate-900">
                      {{ v.thicknessWeight }}
                    </p>
                  </div>
                </div>
              </div>

              <!-- Card Action Button -->
              <div class="pt-4 mt-4 border-t border-slate-100">
                <div
                  class="w-full py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                  :class="selectedVariantIndex === idx
                    ? 'bg-[#E3000F] text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-700 group-hover:bg-slate-200'"
                >
                  <span>{{ selectedVariantIndex === idx ? (isEn ? 'Viewing Specification' : 'Spesifikasi Aktif') : (isEn ? 'Inspect Variant' : 'Pilih Varian Ini') }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Interactive Visual Inspector Subheading -->
        <div class="text-center max-w-xl mx-auto mb-6">
          <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B] block mb-1">
            {{ isEn ? 'INTERACTIVE VISUAL & STRUCTURE' : 'INSPEKSI VISUAL & DIAGRAM STRUKTUR' }}
          </span>
          <h3 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {{ selectedVariant.name }}
          </h3>
        </div>

        <!-- 2-Column: Left (Visual Showcase & Diagram) + Right (Structured Specs) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch mb-10">
          
          <!-- LEFT: 6 Cols - High Resolution Visual & Diagram View -->
          <div class="lg:col-span-6 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs flex flex-col justify-between group">
            <!-- Top Card Action Header: Switch between Real Product Photo & Structural Diagram -->
            <div class="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
              <div class="inline-flex items-center p-1 bg-slate-100 rounded-xl border border-slate-200/70 text-xs">
                <button
                  type="button"
                  @click="activeVisualTab = 'product'"
                  class="px-3 py-1.5 rounded-lg transition-all cursor-pointer font-semibold"
                  :class="activeVisualTab === 'product' ? 'bg-white text-slate-900 font-bold shadow-2xs' : 'text-slate-600 hover:text-slate-900'"
                >
                  {{ isEn ? 'Product Visual' : 'Foto Produk HD' }}
                </button>
                <button
                  type="button"
                  @click="activeVisualTab = 'diagram'"
                  class="px-3 py-1.5 rounded-lg transition-all cursor-pointer font-semibold"
                  :class="activeVisualTab === 'diagram' ? 'bg-white text-[#B3000B] font-bold shadow-2xs' : 'text-slate-600 hover:text-slate-900'"
                >
                  {{ isEn ? 'Structure Diagram' : 'Diagram Struktur' }}
                </button>
              </div>

              <!-- Zoom / Modal Button -->
              <button
                type="button"
                @click="openTechnicalDrawing"
                class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-red-50 text-slate-700 hover:text-red-600 border border-slate-200 text-xs font-semibold transition-all cursor-pointer shadow-2xs"
                :title="isEn ? 'View Technical Drawing' : 'Buka Gambar Teknis Lengkap'"
              >
                <Maximize2 :size="13" />
                <span class="text-xs">{{ isEn ? 'Enlarge' : 'Perbesar' }}</span>
              </button>
            </div>

            <!-- Visual Display Area -->
            <div class="relative w-full h-[260px] sm:h-[300px] lg:h-[320px] flex items-center justify-center p-3 bg-gradient-to-b from-slate-50/60 to-white rounded-xl overflow-hidden border border-slate-100">
              <!-- Mode 1: Product Photo -->
              <div v-if="activeVisualTab === 'product'" class="relative w-full h-full flex items-center justify-center">
                <img
                  :src="selectedVariant.image || productInfo.productImage"
                  :alt="selectedVariant.name"
                  class="max-w-[92%] max-h-[88%] object-contain drop-shadow-md transition-transform duration-500 hover:scale-105"
                  loading="lazy"
                />

                <!-- Floating Badges over Product Photo -->
                <div class="absolute top-2 left-2 flex flex-col gap-1.5">
                  <span class="px-2.5 py-1 rounded-md bg-white/95 backdrop-blur-xs border border-slate-200/90 shadow-2xs text-[10.5px] font-bold text-slate-800 flex items-center gap-1.5">
                    <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span>{{ isEn ? '97% Heat Reflective' : '97% Pantul Panas' }}</span>
                  </span>
                  <span class="px-2.5 py-1 rounded-md bg-white/95 backdrop-blur-xs border border-slate-200/90 shadow-2xs text-[10.5px] font-bold text-slate-800 flex items-center gap-1.5">
                    <span class="w-2 h-2 rounded-full bg-blue-500"></span>
                    <span>{{ isEn ? 'Acoustic Buffer' : 'Peredam Hujan' }}</span>
                  </span>
                </div>
              </div>

              <!-- Mode 2: Structural Diagram -->
              <div v-else class="relative w-full h-full flex items-center justify-center cursor-zoom-in" @click="openTechnicalDrawing">
                <img
                  :src="productInfo.diagramImage"
                  :alt="isEn ? 'Bubble Insulation Structure Diagram' : 'Diagram Struktur Penampang Bubble Insulation'"
                  class="max-w-full max-h-full object-contain rounded-lg drop-shadow-sm transition-transform duration-300 hover:scale-[1.02]"
                  loading="lazy"
                />
                <div class="absolute bottom-2 right-2 px-2.5 py-1 rounded-md bg-slate-900/80 text-white text-[10px] font-semibold flex items-center gap-1">
                  <Maximize2 :size="11" />
                  <span>{{ isEn ? 'Click to Enlarge' : 'Klik untuk Memperbesar' }}</span>
                </div>
              </div>
            </div>

            <!-- Bottom Information Bar: Material layer description -->
            <div class="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
              <div class="flex items-center gap-2">
                <span class="font-bold text-slate-800">{{ isEn ? 'Core Structure:' : 'Struktur:' }}</span>
                <span class="px-2.5 py-0.5 rounded-full bg-slate-100 font-semibold text-slate-700 text-[11px]">
                  {{ selectedVariant.spec }}
                </span>
              </div>
              <div class="flex items-center gap-1.5 text-emerald-600 font-bold text-[11px]">
                <CheckCircle2 :size="13" />
                <span>{{ isEn ? 'Fiberglass-Free' : 'Bebas Serat Kaca' }}</span>
              </div>
            </div>
          </div>

          <!-- RIGHT: 6 Cols - Clean Structured Technical Specification -->
          <div class="lg:col-span-6 bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs flex flex-col justify-between">
            <div>
              <!-- Header info of selected variant -->
              <div class="mb-4 pb-3 border-b border-slate-100">
                <div class="flex items-center gap-2 mb-1">
                  <span class="text-[10px] font-bold uppercase tracking-wider text-[#E3000F] px-2 py-0.5 rounded-md bg-red-50 border border-red-100">
                    {{ selectedVariant.badge || (isEn ? 'Selected Variant' : 'Varian Terpilih') }}
                  </span>
                  <span class="text-xs text-slate-400 font-medium">
                    {{ selectedVariant.code }}
                  </span>
                </div>
                <h3 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  {{ selectedVariant.name }}
                </h3>
                <p class="text-xs text-slate-500 font-normal mt-0.5">
                  {{ selectedVariant.subType }}
                </p>
              </div>

              <!-- Structured Spec Rows in Clean Box -->
              <div class="space-y-2 text-xs sm:text-sm">
                <div class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/70 border border-slate-100">
                  <span class="text-slate-500 font-medium">{{ isEn ? 'Layer Structure:' : 'Struktur Lapisan:' }}</span>
                  <span class="font-bold text-slate-900 text-right">{{ selectedVariant.spec }}</span>
                </div>

                <div class="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-100">
                  <span class="text-slate-500 font-medium">{{ isEn ? 'Roll Dimensions (LxW):' : 'Ukuran Roll (PxL):' }}</span>
                  <span class="font-bold text-slate-900">{{ selectedVariant.size }}</span>
                </div>

                <div class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/70 border border-slate-100">
                  <span class="text-slate-500 font-medium">{{ isEn ? 'Coverage Area:' : 'Luas Area per Roll:' }}</span>
                  <span class="font-bold text-[#E3000F]">{{ selectedVariant.area }}</span>
                </div>

                <div class="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-100">
                  <span class="text-slate-500 font-medium">{{ isEn ? 'Roll Diameter:' : 'Diameter Roll:' }}</span>
                  <span class="font-bold text-slate-900">{{ selectedVariant.diameter }}</span>
                </div>

                <div class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/70 border border-slate-100">
                  <span class="text-slate-500 font-medium">{{ isEn ? 'Thickness & Weight:' : 'Tebal & Berat:' }}</span>
                  <span class="font-bold text-slate-900">{{ selectedVariant.thicknessWeight }}</span>
                </div>

                <!-- Recommended Application Box -->
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs">
                  <span class="font-bold text-slate-800 block mb-0.5">
                    {{ isEn ? 'Recommended Application:' : 'Rekomendasi Aplikasi:' }}
                  </span>
                  <p class="text-slate-600 leading-relaxed font-normal">
                    {{ selectedVariant.application }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Bottom Actions -->
            <div class="pt-4 mt-3 border-t border-slate-100 flex items-center justify-between gap-3">
              <button
                type="button"
                @click="openTechnicalDrawing"
                class="flex-1 py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all text-center cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Maximize2 :size="13" />
                <span>{{ isEn ? 'View Layer Diagram' : 'Lihat Gambar Teknis' }}</span>
              </button>

              <a
                href="#Tipe"
                class="flex-1 py-2.5 px-4 rounded-xl bg-[#E3000F] hover:bg-[#C90000] text-white text-xs font-bold transition-all text-center cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
              >
                <span>{{ isEn ? 'Compare All Types' : 'Bandingkan Semua Tipe' }}</span>
              </a>
            </div>

          </div>
        </div>

        <!-- 3-Type Side-by-Side Comparison Mini Table (Ringkasan Komparasi Cepat) -->
        <div class="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200/90 shadow-2xs mb-10 overflow-hidden">
          <div class="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
            <h4 class="text-xs sm:text-sm font-bold text-slate-900 tracking-tight">
              {{ isEn ? 'Quick Comparison: 3 Bubble Insulation Types' : 'Ringkasan Komparasi: 3 Pilihan Tipe Bubble Insulation' }}
            </h4>
            <span class="text-[11px] text-slate-400 font-medium hidden sm:inline">
              {{ isEn ? 'Official KENCANA® Technical Standards' : 'Standar Teknis Resmi KENCANA®' }}
            </span>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs border-collapse">
              <thead>
                <tr class="border-b border-slate-200 bg-slate-50/70">
                  <th class="py-2.5 px-3 font-bold text-slate-600">{{ isEn ? 'Parameter' : 'Parameter' }}</th>
                  <th class="py-2.5 px-3 font-bold text-slate-900 text-center" :class="selectedVariantIndex === 0 ? 'bg-red-50 text-[#E3000F]' : ''">
                    KI-01 BM
                  </th>
                  <th class="py-2.5 px-3 font-bold text-slate-900 text-center" :class="selectedVariantIndex === 1 ? 'bg-red-50 text-[#E3000F]' : ''">
                    KI-01 BAC (Glossy/Doff)
                  </th>
                  <th class="py-2.5 px-3 font-bold text-slate-900 text-center" :class="selectedVariantIndex === 2 ? 'bg-red-50 text-[#E3000F]' : ''">
                    KIA-1000 (Lite)
                  </th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700">
                <tr class="hover:bg-slate-50/50">
                  <td class="py-2 px-3 font-medium text-slate-500">{{ isEn ? 'Structure' : 'Spec (Struktur Lapisan)' }}</td>
                  <td class="py-2 px-3 text-center" :class="selectedVariantIndex === 0 ? 'bg-red-50/40 font-bold' : ''">MPET + Bubble + MPET</td>
                  <td class="py-2 px-3 text-center" :class="selectedVariantIndex === 1 ? 'bg-red-50/40 font-bold' : ''">Alu Co. + Bubble + Alu Co.</td>
                  <td class="py-2 px-3 text-center font-bold text-emerald-700" :class="selectedVariantIndex === 2 ? 'bg-red-50/40 font-bold text-[#E3000F]' : ''">AL Foil - Bubble - AL Foil (7 mic)</td>
                </tr>
                <tr class="hover:bg-slate-50/50">
                  <td class="py-2 px-3 font-medium text-slate-500">{{ isEn ? 'Thickness' : 'Tebal' }}</td>
                  <td class="py-2 px-3 text-center" :class="selectedVariantIndex === 0 ? 'bg-red-50/40 font-bold' : ''">4 mm</td>
                  <td class="py-2 px-3 text-center" :class="selectedVariantIndex === 1 ? 'bg-red-50/40 font-bold' : ''">4 mm</td>
                  <td class="py-2 px-3 text-center font-bold text-[#E3000F]" :class="selectedVariantIndex === 2 ? 'bg-red-50/40' : ''">10 mm</td>
                </tr>
                <tr class="hover:bg-slate-50/50">
                  <td class="py-2 px-3 font-medium text-slate-500">{{ isEn ? 'Weight' : 'Berat' }}</td>
                  <td class="py-2 px-3 text-center" :class="selectedVariantIndex === 0 ? 'bg-red-50/40 font-bold' : ''">+/- 5 kg (per roll)</td>
                  <td class="py-2 px-3 text-center" :class="selectedVariantIndex === 1 ? 'bg-red-50/40 font-bold' : ''">+/- 9 kg (per roll)</td>
                  <td class="py-2 px-3 text-center font-bold" :class="selectedVariantIndex === 2 ? 'bg-red-50/40 text-[#E3000F]' : ''">+/- 350 gsm</td>
                </tr>
                <tr class="hover:bg-slate-50/50">
                  <td class="py-2 px-3 font-medium text-slate-500">{{ isEn ? 'Roll Size' : 'Dimensi Roll (PxL)' }}</td>
                  <td class="py-2 px-3 text-center" :class="selectedVariantIndex === 0 ? 'bg-red-50/40 font-bold' : ''">+/- (25 m x 1,2 m)</td>
                  <td class="py-2 px-3 text-center" :class="selectedVariantIndex === 1 ? 'bg-red-50/40 font-bold' : ''">+/- (25 m x 1,2 m)</td>
                  <td class="py-2 px-3 text-center font-bold" :class="selectedVariantIndex === 2 ? 'bg-red-50/40 font-bold text-[#E3000F]' : ''">+/- (30 m x 1,2 m)</td>
                </tr>
                <tr class="hover:bg-slate-50/50">
                  <td class="py-2 px-3 font-medium text-slate-500">{{ isEn ? 'Coverage Area' : 'Luas Area' }}</td>
                  <td class="py-2 px-3 text-center" :class="selectedVariantIndex === 0 ? 'bg-red-50/40 font-bold text-[#E3000F]' : ''">+/- 30 m²</td>
                  <td class="py-2 px-3 text-center" :class="selectedVariantIndex === 1 ? 'bg-red-50/40 font-bold text-[#E3000F]' : ''">+/- 30 m²</td>
                  <td class="py-2 px-3 text-center font-bold text-[#E3000F]" :class="selectedVariantIndex === 2 ? 'bg-red-50/40' : ''">+/- 36 m²</td>
                </tr>
                <tr class="hover:bg-slate-50/50">
                  <td class="py-2 px-3 font-medium text-slate-500">{{ isEn ? 'Diameter' : 'Diameter Roll' }}</td>
                  <td class="py-2 px-3 text-center" :class="selectedVariantIndex === 0 ? 'bg-red-50/40 font-bold' : ''">+/- 34 cm</td>
                  <td class="py-2 px-3 text-center" :class="selectedVariantIndex === 1 ? 'bg-red-50/40 font-bold' : ''">+/- 34 cm</td>
                  <td class="py-2 px-3 text-center font-bold" :class="selectedVariantIndex === 2 ? 'bg-red-50/40 font-bold text-[#E3000F]' : ''">+/- 3,5 cm</td>
                </tr>
                <tr class="hover:bg-slate-50/50">
                  <td class="py-2 px-3 font-medium text-slate-500">{{ isEn ? 'Classification' : 'Klasifikasi / Standar' }}</td>
                  <td class="py-2 px-3 text-center text-slate-600" :class="selectedVariantIndex === 0 ? 'bg-red-50/40' : ''">Foil Laminated Air Bubble (FLAB)</td>
                  <td class="py-2 px-3 text-center text-slate-600" :class="selectedVariantIndex === 1 ? 'bg-red-50/40' : ''">Foil Laminated Air Bubble (FLAB)</td>
                  <td class="py-2 px-3 text-center font-bold text-emerald-600" :class="selectedVariantIndex === 2 ? 'bg-red-50/40 text-emerald-700' : ''">Bubble Aluminium Insulation FR (Tahan Api)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Fitur & Keunggulan: Clean HTML Typography with Modern Lucide Icons -->
        <RoofingFeatures
          :features="roofingFormattedFeatures"
          :title="isEn ? 'Bubble Insulation Features & Advantages' : 'Fitur & Keunggulan Bubble Insulation'"
          :subtitle="isEn ? 'Dual protection reflecting solar heat and dampening rain noise, eco-friendly and safe for health.' : 'Perlindungan ganda pemantul panas matahari dan peredam suara hujan yang ramah lingkungan serta aman bagi kesehatan keluarga.'"
        />
      </div>

      <!-- 7. Pilihan Tipe Bubble Insulation Section -->
      <section id="Tipe" class="w-full scroll-mt-28 pt-6 border-t border-slate-200/80">
        <div class="text-center max-w-xl mx-auto mb-10 space-y-1">
          <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
            {{ isEn ? 'TYPE COMPARISON TABLE' : 'TABEL KOMPARASI TIPE' }}
          </span>
          <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {{ isEn ? 'KENCANA Bubble Insulation Type Selection' : 'Pilihan Tipe Bubble Insulation KENCANA' }}
          </h2>
          <p class="text-center text-xs sm:text-sm text-slate-500 leading-relaxed">
            {{ isEn ? 'Comparison of laminated structural specifications, roll sizes, and project applications.' : 'Perbandingan spesifikasi struktur laminasi, ukuran roll, dan aplikasi kebutuhan proyek Anda.' }}
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            v-for="v in variants"
            :key="v.id"
            class="bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-red-200 transition-all duration-300 flex flex-col justify-between"
          >
            <div>
              <!-- Visual Image -->
              <div class="w-full h-48 bg-slate-50/70 rounded-2xl mb-5 p-4 flex items-center justify-center overflow-hidden border border-slate-100">
                <img
                  :src="v.image || productInfo.productImage"
                  :alt="v.name"
                  class="max-h-full max-w-full object-contain hover:scale-105 transition-transform duration-300 drop-shadow-sm"
                  loading="lazy"
                />
              </div>

              <!-- Title & Subtitle -->
              <h3 class="text-xl font-black text-[#E3000F] mb-1">
                {{ v.code }}
              </h3>
              <div class="text-xs text-slate-500 mb-4 leading-relaxed font-normal">
                <p class="font-bold text-slate-800">{{ v.subType }}</p>
                <p v-if="v.subTypeDetail" class="text-slate-500">{{ v.subTypeDetail }}</p>
              </div>

              <!-- Detailed Spec Table/List -->
              <div class="space-y-2.5 text-xs bg-slate-50/60 p-4 rounded-xl border border-slate-100">
                <div class="flex justify-between py-1 border-b border-slate-200/60">
                  <span class="text-slate-500 font-medium">Spec:</span>
                  <div class="text-right max-w-[65%]">
                    <span class="font-bold text-slate-800 block">{{ v.spec }}</span>
                    <span v-if="v.specDetail" class="text-[11px] text-slate-500 font-mono">{{ v.specDetail }}</span>
                  </div>
                </div>
                <div class="flex justify-between py-1 border-b border-slate-200/60">
                  <span class="text-slate-500 font-medium">Size (PxL):</span>
                  <div class="text-right">
                    <span class="font-bold text-slate-800 block">{{ v.size }}</span>
                    <span class="font-extrabold text-[#E3000F] text-[11px]">{{ v.area }}</span>
                  </div>
                </div>
                <div class="flex justify-between py-1 border-b border-slate-200/60">
                  <span class="text-slate-500 font-medium">Diameter:</span>
                  <span class="font-bold text-slate-800">{{ v.diameter }}</span>
                </div>
                <div class="flex justify-between py-1 border-b border-slate-200/60">
                  <span class="text-slate-500 font-medium">Thck | Wgt:</span>
                  <span class="font-bold text-slate-800">{{ v.thicknessWeight }}</span>
                </div>
                <div class="pt-1">
                  <span class="text-slate-500 font-medium block mb-1">{{ isEn ? 'Recommended Application:' : 'Rekomendasi Aplikasi:' }}</span>
                  <p class="text-slate-700 font-medium leading-relaxed">{{ v.application }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 8. Aksesori & Penunjang Section -->
      <RoofingAccessories
        :accessories="formattedAccessories"
        :title="isEn ? 'Insulation Supporting Components' : 'Aksesori & Penunjang Pemasangan Insulasi'"
        :subtitle="isEn
          ? 'Recommended installation accessories engineered to ensure airtight and sagging-free insulation performance.'
          : 'Komponen penunjang resmi KENCANA untuk memastikan pemasangan insulasi kencang, kedap udara, dan tahan lama.'"
      />

      <!-- 9. Panduan Instalasi Section -->
      <RoofingInstallation
        :title="isEn ? 'Insulation Installation Guide' : 'Panduan Langkah Pemasangan Insulasi'"
        :subtitle="isEn
          ? 'Step-by-step standard procedure for mounting Bubble Insulation over roof purlins.'
          : 'Tahapan baku pemasangan Bubble Insulation KENCANA pada konstruksi atap bentang lebar maupun hunian.'"
        :steps="installationSteps"
        :safety-warning="isEn
          ? 'Always seal overlapping seams (minimum 5-10 cm) tightly with KENCANA Aluminium Foil Tape to prevent air gaps and heat leakage.'
          : 'Pastikan overlap antar lembaran minimal 5-10 cm dan sambungan direkatkan rapat menggunakan Aluminium Foil Tape KENCANA untuk mencegah kebocoran termal.'"
      />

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

    <!-- 11. Technical Drawing Modal Lightbox -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productInfo.diagramImage"
      :title="isEn ? 'Technical Drawing: KENCANA Bubble Insulation Structure' : 'Gambar Teknis Struktur Bubble Insulation KENCANA'"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
