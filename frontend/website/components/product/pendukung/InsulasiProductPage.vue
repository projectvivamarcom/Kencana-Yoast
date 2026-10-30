<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import { useInsulasiProduct } from '~/composables/useInsulasiProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import RoofingIntroSection from '~/components/product/roofing/RoofingIntroSection.vue'
import RoofingTechnicalBanner from '~/components/product/roofing/RoofingTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const formatMetricValue = (val?: string) => {
  if (!val) return ''
  const trimmed = val.trim()
  if (/sesuai\s+pesanan.*ros/i.test(trimmed)) {
    return 'Custom'
  }
  return trimmed
}

const {
  productInfo,
  keyMetrics,
  variants,
  navSections,
  seoData
} = useInsulasiProduct()

const activeSection = ref('Spesifikasi')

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
      :badge="isEn ? 'Green-Earth Solution' : 'Solusi Green-Earth'"
      :heading="productInfo.title"
      :description="productInfo.heroDescription"
      :side-image="productInfo.sideImage"
    />


    <!-- 3. Technical Quote Banner (Banner tanpa Tombol Gambar Teknis) -->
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
    <main class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-12 sm:space-y-16">
      <!-- Unified Specifications Box with radial-gradient matching standard pages -->
      <div
        id="Spesifikasi"
        class="w-full rounded-3xl sm:rounded-[32px] border border-slate-200/70 p-6 sm:p-10 lg:p-14 shadow-xs transition-all scroll-mt-28"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        <!-- Section Header -->
        <div data-reveal="fade-up" class="text-center max-w-xl mx-auto mb-8 sm:mb-10 space-y-1">
          <span class="text-[10px] sm:text-xs font-bold tracking-[0.15em] text-[#B3000B]">
            {{ isEn ? 'Official Technical Specifications' : 'Standar Teknis Resmi' }}
          </span>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {{ isEn ? 'Bubble Insulation Specifications' : 'Spesifikasi Bubble Insulation' }}
          </h2>
        </div>

        <!-- Key Metrics 4-Column Bar: Figma Design (Clean, Borderless, Vertical Dividers, Straight Aligned) -->
        <div data-reveal-group="fade-up" data-reveal-stagger="70" class="mb-10 sm:mb-12 w-full">
          <div class="grid grid-cols-2 md:grid-cols-4 gap-y-6 md:gap-y-0 items-stretch">
            <div
              v-for="(metric, idx) in keyMetrics"
              :key="metric.label"
              class="relative flex flex-col items-center justify-start px-2 sm:px-4 text-center h-full"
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

              <span class="text-xs sm:text-sm font-normal sm:font-medium text-slate-700 mb-1.5 min-h-[18px] sm:min-h-[20px] flex items-center justify-center text-center">
                {{ metric.label }}
              </span>
              <span class="text-base sm:text-lg lg:text-xl xl:text-2xl font-bold text-[#b91c1c] tracking-tight leading-tight">
                {{ formatMetricValue(metric.value) }}
              </span>
            </div>
          </div>
        </div>

        <!-- Tabel Spesifikasi 3 Tipe Brosur Resmi (Side-by-Side 3-Column Matrix) -->
        <div class="pt-6 border-t border-slate-200/80">
          <div data-reveal="fade-up" class="text-center max-w-xl mx-auto mb-8 space-y-1">
            <span class="text-[10px] sm:text-xs font-bold tracking-[0.15em] text-[#B3000B]">
              {{ isEn ? 'Official Specification Matrix' : 'Tabel Spesifikasi 3 Tipe' }}
            </span>
            <h3 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {{ isEn ? 'KENCANA Bubble Insulation Specification Matrix' : 'Matriks Spesifikasi 3 Tipe Bubble Insulation' }}
            </h3>
          </div>

          <div data-reveal-group="fade-up" data-reveal-stagger="90" class="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
            <div
              v-for="(v, idx) in variants"
              :key="v.id"
              class="rounded-2xl sm:rounded-3xl p-6 sm:p-7 border transition-all duration-300 flex flex-col justify-between text-left relative"
              :class="idx === 1
                ? 'bg-[#DFE1E5]/75 border-slate-300/80 shadow-xs'
                : 'bg-white border-slate-200/90 shadow-xs'"
            >
              <div>
                <div class="mb-4 pb-3 border-b border-slate-200/70">
                  <span
                    class="text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-md inline-block mb-1.5"
                    :class="idx === 1 ? 'bg-slate-300/70 text-slate-800' : 'bg-red-50 text-[#E3000F]'"
                  >
                    {{ isEn ? 'Type' : 'Tipe' }} {{ idx + 1 }}
                  </span>
                  <h4 class="text-xl sm:text-2xl font-normal text-[#E3000F] tracking-tight mb-1">
                    {{ v.code }}
                  </h4>
                  <div class="text-xs text-slate-700 leading-snug space-y-0.5 min-h-[34px]">
                    <p v-for="line in v.subTypeLines" :key="line">{{ line }}</p>
                  </div>
                </div>

                <div class="space-y-4 text-xs sm:text-sm">
                  <!-- Spec -->
                  <div class="pb-2.5 border-b border-slate-200/50">
                    <span class="text-[11px] font-extrabold tracking-wider text-slate-400 block mb-0.5">Spec</span>
                    <p class="font-normal text-slate-900 leading-snug">{{ v.spec }}</p>
                    <p v-if="v.specSub" class="text-[11px] text-slate-500 font-mono mt-0.5">{{ v.specSub }}</p>
                  </div>

                  <!-- Size (PxL) -->
                  <div class="pb-2.5 border-b border-slate-200/50">
                    <span class="text-[11px] font-extrabold tracking-wider text-slate-400 block mb-0.5">{{ isEn ? 'Size (LxW)' : 'Size (PxL)' }}</span>
                    <p class="font-normal text-slate-900">{{ v.size }}</p>
                    <p class="font-bold text-[#E3000F] text-xs">{{ v.area }}</p>
                  </div>

                  <!-- Diameter -->
                  <div class="pb-2.5 border-b border-slate-200/50">
                    <span class="text-[11px] font-extrabold tracking-wider text-slate-400 block mb-0.5">Diameter</span>
                    <p class="font-normal text-slate-900">{{ v.diameter }}</p>
                  </div>

                  <!-- Thck | Wgt -->
                  <div>
                    <span class="text-[11px] font-extrabold tracking-wider text-slate-400 block mb-0.5">Thck | Wgt</span>
                    <p class="font-normal text-slate-900">{{ v.thicknessWeight }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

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
