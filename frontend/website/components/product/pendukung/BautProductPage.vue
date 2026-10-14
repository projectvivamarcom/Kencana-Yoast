<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  CheckCircle2,
  ArrowRight
} from 'lucide-vue-next'
import { useI18n } from '~/composables/useI18n'
import { useBautProduct } from '~/composables/useBautProduct'
import type { RoofingAccessoryItem } from '~/components/product/roofing/RoofingAccessories.vue'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import RoofingTechnicalBanner from '~/components/product/roofing/RoofingTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import RoofingFeatures from '~/components/product/roofing/RoofingFeatures.vue'
import RoofingAccessories from '~/components/product/roofing/RoofingAccessories.vue'
import RoofingInstallation from '~/components/product/roofing/RoofingInstallation.vue'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const {
  productInfo,
  keyMetrics,
  variants,
  showcaseItems,
  colorSwatches,
  features,
  accessories,
  installationTips,
  navSections,
  seoData
} = useBautProduct()

const roofingFormattedFeatures = computed(() =>
  features.value.map((f, i) => ({
    id: `baut-feat-${i}`,
    title: f.title,
    description: f.description,
    iconName: f.icon
  }))
)

const activeSection = ref('Spesifikasi')
const selectedVariantIndex = ref(0)
const selectedVariant = computed(() => variants.value[selectedVariantIndex.value] || variants.value[0])
const activeSwatch = ref(colorSwatches.value[0])

const selectSwatch = (swatch: typeof colorSwatches.value[0]) => {
  activeSwatch.value = swatch
}

const selectVariantFromCard = (idx: number) => {
  selectedVariantIndex.value = idx
  const el = document.getElementById('Spesifikasi')
  if (el) {
    const yOffset = -140
    const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset
    window.scrollTo({ top: y, behavior: 'smooth' })
  }
}

const formattedAccessories = computed<RoofingAccessoryItem[]>(() =>
  accessories.value.map(acc => ({
    name: acc.name,
    subtitle: acc.subtitle,
    image: acc.image,
    description: acc.desc,
    specs: [
      { label: isEn.value ? 'Category' : 'Kategori', value: acc.subtitle || 'Aksesori' },
      { label: isEn.value ? 'Compatibility' : 'Kompatibilitas', value: 'KENCANA Fasteners' }
    ]
  }))
)

const installationSteps = computed(() =>
  installationTips.value.map(t => `${t.title}: ${t.description}`)
)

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
  <div class="baut-product-page bg-white min-h-screen text-slate-800 font-sans antialiased selection:bg-[#E3000F] selection:text-white">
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
        <!-- Render of Baut Lineup (Proportional Sizing) -->
        <div class="w-full flex justify-center items-center mb-6 sm:mb-8">
          <div class="w-full max-w-2xl h-[180px] sm:h-[220px] md:h-[250px] lg:h-[280px] flex items-center justify-center">
            <img
              :src="productInfo.horizontalProductImage"
              alt="Baut SDS &amp; Waferhead KENCANA"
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

          <p class="text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
            {{ productInfo.description }}
          </p>
        </div>
      </div>

      <!-- 2b. Interactive Feature Showcase Section: 2-Column Grid matching Ceiling & Louvre -->
      <div
        v-if="showcaseItems && showcaseItems.length >= 3"
        class="w-full bg-[#F8F9FA] border-y border-slate-200/70 py-10 sm:py-12 lg:py-14"
      >
        <div class="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-12">
          <!-- 2-Column Grid: Featured Large Card (Left: 7 cols) + 2 Stacked Cards (Right: 5 cols) -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            <!-- Featured Card: Left 7 cols -->
            <div class="lg:col-span-7 bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group">
              <div class="relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[300px] flex items-center justify-center overflow-hidden mb-5 bg-transparent rounded-xl p-2">
                <img
                  :src="showcaseItems[0].image"
                  :alt="showcaseItems[0].imageAlt || showcaseItems[0].title"
                  class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  loading="lazy"
                />
              </div>
              <div class="pt-2">
                <h4 class="text-base sm:text-lg lg:text-xl font-extrabold text-slate-900 leading-snug">
                  {{ showcaseItems[0].title }}
                </h4>
              </div>
            </div>

            <!-- Stacked Cards: Right 5 cols -->
            <div class="lg:col-span-5 flex flex-col gap-5 lg:gap-6 justify-between">
              <!-- Card 2 -->
              <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group flex-1">
                <div class="relative w-full h-[120px] sm:h-[135px] flex items-center justify-center overflow-hidden mb-3 bg-transparent rounded-xl p-2">
                  <img
                    :src="showcaseItems[1].image"
                    :alt="showcaseItems[1].imageAlt || showcaseItems[1].title"
                    class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </div>
                <div class="pt-1">
                  <h4 class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                    {{ showcaseItems[1].title }}
                  </h4>
                </div>
              </div>

              <!-- Card 3 -->
              <div class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group flex-1">
                <div class="relative w-full h-[120px] sm:h-[135px] flex items-center justify-center overflow-hidden mb-3 bg-transparent rounded-xl p-2">
                  <img
                    :src="showcaseItems[2].image"
                    :alt="showcaseItems[2].imageAlt || showcaseItems[2].title"
                    class="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </div>
                <div class="pt-1">
                  <h4 class="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                    {{ showcaseItems[2].title }}
                  </h4>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. Technical Quote Banner (Tanpa Tombol Gambar Teknis) -->
    <RoofingTechnicalBanner
      :banner-bg="productInfo.technicalBannerBg"
      :banner-text="productInfo.technicalBannerText"
      :show-button="false"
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
            {{ isEn ? 'Fasteners & Screws Specifications' : 'Spesifikasi Baut & Fasteners' }}
          </h2>
        </div>

        <!-- Key Metrics 4-Column Bar in Pure HTML Code -->
        <div class="bg-white/90 rounded-2xl border border-slate-200/80 p-4 sm:p-6 mb-8 shadow-xs">
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-0 divide-y md:divide-y-0 md:divide-x divide-slate-200/80">
            <div
              v-for="(metric, idx) in keyMetrics"
              :key="metric.label"
              class="flex flex-col justify-center text-center px-4"
              :class="idx > 0 ? 'pt-3 md:pt-0' : ''"
            >
              <span class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                {{ metric.label }}
              </span>
              <span class="text-base sm:text-lg lg:text-xl font-extrabold text-[#E3000F] font-geist tracking-tight">
                {{ metric.value }}
              </span>
            </div>
          </div>
        </div>

        <!-- Interactive Fastener Type Selector Pills -->
        <div class="flex items-center justify-center gap-2 sm:gap-3 mb-8 flex-wrap">
          <button
            v-for="(v, idx) in variants"
            :key="v.id"
            type="button"
            @click="selectedVariantIndex = idx"
            class="px-4 py-2 sm:px-5 sm:py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 flex items-center gap-2 cursor-pointer border shadow-2xs"
            :class="selectedVariantIndex === idx
              ? 'bg-[#E3000F] text-white border-[#E3000F] shadow-sm scale-[1.02]'
              : 'bg-white text-slate-700 hover:text-slate-900 hover:bg-slate-50 border-slate-200/90'"
          >
            <span>{{ v.name }}</span>
            <span
              class="text-[10px] font-semibold px-2 py-0.5 rounded-full"
              :class="selectedVariantIndex === idx ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'"
            >
              {{ v.badge }}
            </span>
          </button>
        </div>

        <!-- 2-Column: Left (HD Visual Showcase & Thumbnail Selector) + Right (Structured Specs) -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch mb-10">

          <!-- LEFT: 6 Cols - High Resolution Product Visual Showcase -->
          <div class="lg:col-span-6 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs flex flex-col justify-between group">
            <!-- Top Card Header: Status & Category Badge -->
            <div class="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
              <div class="flex items-center gap-2">
                <span class="w-2.5 h-2.5 rounded-full bg-[#E3000F] animate-pulse"></span>
                <span class="text-xs font-bold text-slate-800 tracking-tight uppercase">
                  {{ isEn ? 'Product Visual Showcase' : 'Visual Produk KENCANA' }}
                </span>
              </div>
              <span class="text-[11px] font-semibold text-slate-400">
                {{ selectedVariantIndex + 1 }} / {{ variants.length }}
              </span>
            </div>

            <!-- Visual Display Area -->
            <div class="relative w-full h-[270px] sm:h-[310px] lg:h-[330px] flex items-center justify-center p-4 bg-gradient-to-b from-slate-50/70 to-white rounded-xl overflow-hidden border border-slate-100">
              <img
                :src="selectedVariant.image || productInfo.productImage"
                :alt="selectedVariant.name"
                class="max-w-[88%] max-h-[85%] object-contain drop-shadow-md transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />

              <!-- Floating Badges over Product Photo -->
              <div class="absolute top-2.5 left-2.5 flex flex-col gap-1.5">
                <span class="px-2.5 py-1 rounded-md bg-white/95 backdrop-blur-xs border border-slate-200/90 shadow-2xs text-[10.5px] font-bold text-slate-800 flex items-center gap-1.5">
                  <span class="w-2 h-2 rounded-full bg-[#E3000F]"></span>
                  <span>{{ selectedVariant.badge || 'KENCANA® Fastener' }}</span>
                </span>
                <span v-if="selectedVariant.headType" class="px-2.5 py-1 rounded-md bg-white/95 backdrop-blur-xs border border-slate-200/90 shadow-2xs text-[10.5px] font-bold text-slate-800 flex items-center gap-1.5">
                  <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <span>{{ selectedVariant.headType }}</span>
                </span>
              </div>

              <div class="absolute bottom-2.5 right-2.5">
                <span class="px-2.5 py-1 rounded-md bg-slate-900/80 text-white text-[10px] font-semibold tracking-wide">
                  {{ selectedVariant.driveType || 'Hex Drive' }}
                </span>
              </div>
            </div>

            <!-- Thumbnail Switcher Strip: Click to switch fastener variant -->
            <div class="pt-4 mt-3 border-t border-slate-100">
              <div class="flex items-center justify-between mb-2">
                <span class="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  {{ isEn ? 'Select Fastener Type:' : 'Pilih Varian Baut:' }}
                </span>
                <span class="text-[11px] text-[#E3000F] font-semibold">
                  {{ selectedVariant.name }}
                </span>
              </div>
              <div class="grid grid-cols-4 gap-2">
                <button
                  v-for="(v, idx) in variants"
                  :key="v.id"
                  type="button"
                  @click="selectedVariantIndex = idx"
                  class="p-1.5 rounded-xl border transition-all duration-200 flex flex-col items-center justify-center gap-1 cursor-pointer bg-slate-50/60 hover:bg-white"
                  :class="selectedVariantIndex === idx
                    ? 'border-[#E3000F] ring-2 ring-red-100 bg-white shadow-2xs'
                    : 'border-slate-200/80 hover:border-slate-300 opacity-70 hover:opacity-100'"
                >
                  <div class="w-full h-10 flex items-center justify-center overflow-hidden">
                    <img :src="v.image" :alt="v.name" class="max-h-full max-w-full object-contain" />
                  </div>
                  <span class="text-[9.5px] font-bold leading-tight text-center line-clamp-1" :class="selectedVariantIndex === idx ? 'text-[#E3000F]' : 'text-slate-600'">
                    {{ v.badge }}
                  </span>
                </button>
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
                    {{ selectedVariant.type }}
                  </span>
                </div>
                <h3 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
                  {{ selectedVariant.name }}
                </h3>
                <p class="text-xs text-slate-500 font-normal mt-0.5 leading-relaxed">
                  {{ selectedVariant.description }}
                </p>
              </div>

              <!-- Structured Spec Rows in Clean Box -->
              <div class="space-y-2 text-xs sm:text-sm">
                <!-- Head Type -->
                <div class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50/70 border border-slate-100">
                  <span class="text-slate-500 font-medium">{{ isEn ? 'Head Profile:' : 'Bentuk Kepala:' }}</span>
                  <span class="font-bold text-slate-900 text-right">{{ selectedVariant.headType }}</span>
                </div>

                <!-- Drive Type -->
                <div class="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-100">
                  <span class="text-slate-500 font-medium">{{ isEn ? 'Drive Tool:' : 'Alat Pasang / Mata Bor:' }}</span>
                  <span class="font-bold text-slate-900 text-right">{{ selectedVariant.driveType }}</span>
                </div>

                <!-- Sizes Pill Tags -->
                <div class="p-2.5 rounded-xl bg-slate-50/70 border border-slate-100">
                  <div class="flex items-center justify-between mb-1.5">
                    <span class="text-slate-500 font-medium">{{ isEn ? 'Available Sizes:' : 'Pilihan Ukuran Tersedia:' }}</span>
                    <span class="text-[11px] font-semibold text-[#E3000F]">{{ selectedVariant.sizes.length }} {{ isEn ? 'sizes' : 'ukuran' }}</span>
                  </div>
                  <div class="flex flex-wrap gap-1.5 pt-0.5">
                    <span
                      v-for="s in selectedVariant.sizes"
                      :key="s"
                      class="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-xs font-bold text-slate-800 shadow-2xs"
                    >
                      {{ s }}
                    </span>
                  </div>
                </div>

                <!-- Coating -->
                <div class="flex items-center justify-between p-2.5 rounded-xl bg-white border border-slate-100">
                  <span class="text-slate-500 font-medium">{{ isEn ? 'Protective Coating:' : 'Lapisan Pelindung:' }}</span>
                  <span class="font-bold text-slate-900 text-right text-xs">{{ selectedVariant.coating }}</span>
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

              <!-- Color / Finish Swatches -->
              <div class="pt-3 mt-2">
                <div class="flex items-center gap-3">
                  <span class="text-xs font-bold text-slate-700">{{ isEn ? 'Color / Finish:' : 'Warna / Tampilan:' }}</span>
                  <div class="inline-flex items-center gap-2 bg-slate-100 border border-slate-200 rounded-full px-3 py-1.5">
                    <button
                      v-for="swatch in colorSwatches"
                      :key="swatch.id"
                      type="button"
                      @click="selectSwatch(swatch)"
                      class="w-6 h-6 rounded-full border shadow-inner cursor-pointer transition-transform hover:scale-110 focus:outline-none"
                      :class="activeSwatch.id === swatch.id ? 'ring-2 ring-red-600 ring-offset-2 scale-110 border-white' : 'border-slate-300'"
                      :style="{ backgroundColor: swatch.color }"
                      :title="swatch.name"
                    ></button>
                  </div>
                  <span class="text-xs text-slate-600 font-medium">{{ activeSwatch.name }}</span>
                </div>
              </div>
            </div>

            <!-- Bottom Actions -->
            <div class="pt-4 mt-3 border-t border-slate-100 flex items-center gap-3">
              <a
                href="#Tipe"
                class="w-full py-2.5 px-4 rounded-xl bg-[#E3000F] hover:bg-[#C90000] text-white text-xs font-bold transition-all text-center cursor-pointer flex items-center justify-center gap-1.5 shadow-2xs"
              >
                <span>{{ isEn ? 'Compare All Fastener Types' : 'Bandingkan Semua Tipe Baut' }}</span>
                <ArrowRight :size="13" />
              </a>
            </div>

          </div>
        </div>

        <!-- 4-Type Side-by-Side Comparison Mini Table (Ringkasan Komparasi Cepat) -->
        <div class="bg-white rounded-2xl p-4 sm:p-6 border border-slate-200/90 shadow-2xs mb-10 overflow-hidden">
          <div class="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
            <h4 class="text-xs sm:text-sm font-bold text-slate-900 tracking-tight">
              {{ isEn ? 'Quick Comparison: 4 KENCANA® Fastener Types' : 'Ringkasan Komparasi: 4 Pilihan Baut & Fastener KENCANA®' }}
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
                  <th
                    v-for="(v, idx) in variants"
                    :key="v.id"
                    class="py-2.5 px-3 font-bold text-slate-900 text-center cursor-pointer transition-colors"
                    :class="selectedVariantIndex === idx ? 'bg-red-50 text-[#E3000F]' : 'hover:text-red-600'"
                    @click="selectedVariantIndex = idx"
                  >
                    {{ v.badge }}
                  </th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 text-slate-700">
                <tr class="hover:bg-slate-50/50">
                  <td class="py-2 px-3 font-medium text-slate-500">{{ isEn ? 'Head & Drive' : 'Kepala & Mata Bor' }}</td>
                  <td
                    v-for="(v, idx) in variants"
                    :key="v.id"
                    class="py-2 px-3 text-center"
                    :class="selectedVariantIndex === idx ? 'bg-red-50/40 font-bold' : ''"
                  >
                    {{ v.headType }} ({{ v.driveType }})
                  </td>
                </tr>
                <tr class="hover:bg-slate-50/50">
                  <td class="py-2 px-3 font-medium text-slate-500">{{ isEn ? 'Available Sizes' : 'Rentang Ukuran' }}</td>
                  <td
                    v-for="(v, idx) in variants"
                    :key="v.id"
                    class="py-2 px-3 text-center"
                    :class="selectedVariantIndex === idx ? 'bg-red-50/40 font-bold' : ''"
                  >
                    {{ v.sizes.join(', ') }}
                  </td>
                </tr>
                <tr class="hover:bg-slate-50/50">
                  <td class="py-2 px-3 font-medium text-slate-500">{{ isEn ? 'Key Advantage' : 'Keunggulan Utama' }}</td>
                  <td
                    v-for="(v, idx) in variants"
                    :key="v.id"
                    class="py-2 px-3 text-center"
                    :class="selectedVariantIndex === idx ? 'bg-red-50/40 font-bold text-[#E3000F]' : ''"
                  >
                    {{ idx === 0 ? 'Torsi pengencangan maksimal' : idx === 1 ? 'Rata bidang, mudah plamir' : idx === 2 ? 'Ring EPDM segel kedap bocor' : 'Kekuatan tarik beton ekstrem' }}
                  </td>
                </tr>
                <tr class="hover:bg-slate-50/50">
                  <td class="py-2 px-3 font-medium text-slate-500">{{ isEn ? 'Primary Application' : 'Aplikasi Utama' }}</td>
                  <td
                    v-for="(v, idx) in variants"
                    :key="v.id"
                    class="py-2 px-3 text-center text-xs"
                    :class="selectedVariantIndex === idx ? 'bg-red-50/40 font-bold' : ''"
                  >
                    {{ idx === 0 ? 'Rangka Kuda-Kuda (Truss)' : idx === 1 ? 'Partisi Gypsum & Plafon' : idx === 2 ? 'Atap Spandek & Genteng Metal' : 'Penjangkaran Tiang ke Beton' }}
                  </td>
                </tr>
                <tr class="hover:bg-slate-50/50">
                  <td class="py-2 px-3 font-medium text-slate-500">{{ isEn ? 'Corrosion Protection' : 'Perlindungan Korosi' }}</td>
                  <td
                    v-for="(v, idx) in variants"
                    :key="v.id"
                    class="py-2 px-3 text-center font-medium"
                    :class="selectedVariantIndex === idx ? 'bg-red-50/40 font-bold text-emerald-700' : ''"
                  >
                    {{ v.coating }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Fitur & Keunggulan: Clean HTML Typography with Modern Icons -->
        <RoofingFeatures
          :features="roofingFormattedFeatures"
          :title="isEn ? 'KENCANA Fastener Features & Advantages' : 'Fitur & Keunggulan Baut KENCANA'"
          :subtitle="isEn ? 'Strong gripping power and precision with extra corrosion protection for the safety of lightweight steel structures.' : 'Daya cengkeram kuat dan presisi dengan perlindungan anti korosi ekstra untuk menjamin keamanan konstruksi baja ringan.'"
        />
      </div>

      <!-- 6. Pilihan Tipe Baut Section -->
      <section id="Tipe" class="w-full scroll-mt-28 pt-6 border-t border-slate-200/80">
        <div class="text-center max-w-xl mx-auto mb-10 space-y-1">
          <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
            {{ isEn ? 'TYPE COMPARISON & SELECTION' : 'PILIHAN TIPE & APLIKASI' }}
          </span>
          <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {{ isEn ? 'KENCANA Fastener & Screws Type Selection' : 'Pilihan Tipe Baut & Fastener KENCANA' }}
          </h2>
          <p class="text-xs sm:text-sm text-slate-500 leading-relaxed">
            {{ isEn ? 'Precision engineered for diverse lightweight steel framing, ceiling partitions, roofing, and concrete anchoring.' : 'Dirancang dengan presisi tinggi untuk berbagai kebutuhan rangka baja ringan, partisi plafon, penutup atap, dan penjangkaran beton.' }}
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div
            v-for="(v, idx) in variants"
            :key="v.id"
            class="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-red-200 transition-all duration-300 flex flex-col justify-between group"
          >
            <div>
              <!-- Visual Image -->
              <div class="w-full h-44 bg-slate-50/70 rounded-2xl mb-4 p-4 flex items-center justify-center overflow-hidden border border-slate-100">
                <img
                  :src="v.image || productInfo.productImage"
                  :alt="v.name"
                  class="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300 drop-shadow-sm"
                  loading="lazy"
                />
              </div>

              <!-- Badge & Title -->
              <div class="flex items-center gap-2 mb-2">
                <span class="px-2.5 py-0.5 rounded-full bg-red-50 text-[#E3000F] text-[10px] font-extrabold uppercase border border-red-100">
                  {{ v.badge }}
                </span>
              </div>
              <h3 class="text-base font-bold text-slate-900 mb-1 group-hover:text-[#E3000F] transition-colors leading-snug">
                {{ v.name }}
              </h3>
              <p class="text-xs text-slate-500 mb-4 leading-relaxed font-normal">
                {{ v.description }}
              </p>

              <!-- Detailed Spec Table/List -->
              <div class="space-y-2 text-xs bg-slate-50/60 p-3.5 rounded-xl border border-slate-100">
                <div class="flex justify-between py-1 border-b border-slate-200/60">
                  <span class="text-slate-500 font-medium">{{ isEn ? 'Head:' : 'Kepala:' }}</span>
                  <span class="font-bold text-slate-800 text-right text-[11px] max-w-[65%]">{{ v.headType }}</span>
                </div>
                <div class="flex justify-between py-1 border-b border-slate-200/60">
                  <span class="text-slate-500 font-medium">{{ isEn ? 'Drive:' : 'Alat Pasang:' }}</span>
                  <span class="font-bold text-slate-800 text-right text-[11px] max-w-[65%]">{{ v.driveType }}</span>
                </div>
                <div class="py-1">
                  <span class="text-slate-500 font-medium block mb-1">{{ isEn ? 'Sizes:' : 'Pilihan Ukuran:' }}</span>
                  <div class="flex flex-wrap gap-1">
                    <span
                      v-for="s in v.sizes"
                      :key="s"
                      class="px-2 py-0.5 rounded bg-white border border-slate-200 text-[11px] font-semibold text-slate-800"
                    >
                      {{ s }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Card Bottom Action: Select in Spec View -->
            <div class="pt-4 mt-3 border-t border-slate-100">
              <button
                type="button"
                @click="selectVariantFromCard(idx)"
                class="w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-[#E3000F] text-slate-700 hover:text-white text-xs font-bold transition-all text-center cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>{{ isEn ? 'View Specification' : 'Lihat Spesifikasi' }}</span>
                <ArrowRight :size="13" />
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- 7. Aksesori & Penunjang Section -->
      <RoofingAccessories
        :accessories="formattedAccessories"
        :title="isEn ? 'Fasteners Supporting Accessories' : 'Aksesori & Penunjang Pemasangan Baut'"
        :subtitle="isEn
          ? 'Recommended installation bits and sockets engineered for slip-free driving and maximum torque delivery.'
          : 'Mata sok magnetik, mata obeng presisi tinggi, dan spare washer untuk menjamin pemasangan baut presisi dan bebas gores.'"
      />

      <!-- 8. Panduan Instalasi Section -->
      <RoofingInstallation
        :title="isEn ? 'Fastener Installation Guide' : 'Panduan Langkah Pemasangan Baut & Fastener'"
        :subtitle="isEn
          ? 'Best practice procedures for fastening lightweight steel frames and metal roofs securely.'
          : 'Tahapan standar operasional pemasangan baut SDS dan waferhead KENCANA untuk menjamin kekuatan struktural maksimal.'"
        :steps="installationSteps"
        :safety-warning="isEn
          ? 'Maintain a perpendicular 90° drill angle and avoid overtightening to prevent stripping threads and preserve protective coatings.'
          : 'Posisikan mesin bor tegak lurus 90° terhadap permukaan pelat dan hindari torsi berlebih yang dapat membuat ulir aus atau merusak lapisan anti karat baja.'"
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
  </div>
</template>
