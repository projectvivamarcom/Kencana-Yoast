<script setup lang="ts">
import { usePintuKMProduct } from '~/composables/usePintuKMProduct'
import PintuDetailHero from '~/components/product/pintu-detail/PintuDetailHero.vue'
import PintuDetailSecondaryBanner from '~/components/product/pintu-detail/PintuDetailSecondaryBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import PintuDetailColorSwatches from '~/components/product/pintu-detail/PintuDetailColorSwatches.vue'
import PintuDetailTypesGrid from '~/components/product/pintu-detail/PintuDetailTypesGrid.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'
import { ShieldCheck, Maximize2, CheckCircle2 } from 'lucide-vue-next'

definePageMeta({
  alias: ['/produk-sub-page-dekoratif-pintu-km/']
})

const {
  productData,
  doorModels,
  colorSwatches,
  features,
  accessoriesList,
  isTechnicalDrawingOpen,
  activeNavSection,
  selectedModelId,
  openTechnicalDrawing,
  closeTechnicalDrawing
} = usePintuKMProduct()

useHead({
  title: 'Detail Produk Dekoratif / Pintu Kamar Mandi - Kencana Ahlinya Baja Ringan',
  meta: [
    {
      name: 'description',
      content:
        'Pintu Kamar Mandi KENCANA hadir sebagai solusi inovatif berbahan baja ringan yang kuat, tahan lama, dan cocok untuk area lembap. Memiliki daya tahan luar biasa terhadap kelembaban, karat, serta bebas dari rayap dan pelapukan.'
    },
    {
      property: 'og:title',
      content: 'Detail Produk Dekoratif / Pintu Kamar Mandi - Kencana Ahlinya Baja Ringan'
    },
    {
      property: 'og:description',
      content:
        'Pintu Kamar Mandi KENCANA hadir sebagai solusi inovatif berbahan baja ringan yang kuat, tahan lama, dan cocok untuk area lembap.'
    },
    {
      property: 'og:image',
      content: productData.heroBgImage
    },
    {
      property: 'og:url',
      content: 'https://kencanaindonesia.co.id/produk-sub-page-dekoratif-pintu-km/'
    },
    {
      property: 'og:type',
      content: 'product'
    }
  ],
  link: [
    {
      rel: 'canonical',
      href: 'https://kencanaindonesia.co.id/produk-sub-page-dekoratif-pintu-km/'
    }
  ]
})
</script>

<template>
  <div class="min-h-screen bg-white text-slate-800 font-sans antialiased selection:bg-[#E31E24] selection:text-white">
    <!-- 1. Hero Section with Breadcrumb and Door Models Showcase -->
    <PintuDetailHero
      :title="productData.title"
      :parent-category="productData.parentCategory"
      :category="productData.category"
      :tagline="productData.tagline"
      :hero-bg-image="productData.heroBgImage"
      :models="doorModels"
      v-model="selectedModelId"
    />

    <!-- 2. Secondary Tagline Banner with Technical Drawing Button -->
    <PintuDetailSecondaryBanner
      :banner-bg-image="productData.technicalBannerBg"
      :tagline="productData.secondaryTagline"
      button-text="Lihat Gambar Teknis"
      @open-technical-drawing="openTechnicalDrawing"
    />

    <!-- 3. Red Sticky Sub-Navigation Bar -->
    <ProductStickyNav
      :sections="productData.navSections"
      v-model:active-section="activeNavSection"
    />

    <!-- 4. Main Product Content Sections -->
    <main class="w-full">
      <!-- SECTION 1: SPESIFIKASI (#Spesifikasi) -->
      <section id="Spesifikasi" class="w-full py-12 md:py-16 scroll-mt-24">
        <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12">
          <!-- Section Title -->
          <div class="flex items-center gap-3 mb-8">
            <span class="w-2.5 h-8 rounded-full bg-[#E31E24]" />
            <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Spesifikasi
            </h2>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <!-- Technical Drawing / Brochure Graphic -->
            <div class="lg:col-span-7">
              <div
                @click="openTechnicalDrawing"
                class="group relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 shadow-xs hover:shadow-xl transition-all duration-300 cursor-pointer"
              >
                <img
                  :src="productData.technicalDrawingImage"
                  alt="Spesifikasi Pintu Kamar Mandi Kencana"
                  class="w-full h-auto object-contain block transition-transform duration-300 group-hover:scale-[1.01]"
                  loading="lazy"
                />
                <!-- Hover Overlay Badge -->
                <div class="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                  <span class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/90 text-slate-900 font-bold text-xs shadow-md">
                    <Maximize2 class="w-4 h-4 text-[#E31E24]" />
                    Klik untuk Memperbesar Gambar Teknis
                  </span>
                </div>
              </div>
            </div>

            <!-- Product Illustration Image -->
            <div class="lg:col-span-5 flex justify-center">
              <div class="relative max-w-[340px] rounded-2xl overflow-hidden p-4 bg-slate-50/50 border border-slate-100 shadow-xs">
                <img
                  :src="productData.illustrationImage"
                  alt="Ilustrasi Detail Pintu Kamar Mandi Kencana"
                  class="w-full h-auto object-contain block drop-shadow-md"
                  loading="lazy"
                />
              </div>
            </div>
          </div>

          <!-- Color Subsection: Warna & Swatches -->
          <PintuDetailColorSwatches
            :swatches="colorSwatches"
            note="*Warna sesuai pemesanan"
          />
        </div>
      </section>

      <!-- SECTION 2: FITUR & KEUNGGULAN (#Fitur&Keunggulan) -->
      <section id="Fitur&Keunggulan" class="w-full py-12 md:py-16 bg-slate-50/70 scroll-mt-24 border-t border-slate-100">
        <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12">
          <div class="flex items-center gap-3 mb-8">
            <span class="w-2.5 h-8 rounded-full bg-[#E31E24]" />
            <div>
              <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Fitur &amp; Keunggulan
              </h2>
              <p class="text-sm text-slate-500 mt-0.5">
                Keunggulan utama pintu kamar mandi baja ringan KENCANA® anti air dan tahan lembap.
              </p>
            </div>
          </div>

          <!-- Official Elementor Feature Banner (100% Matching Live Site) -->
          <div class="w-full rounded-2xl overflow-hidden shadow-sm border border-slate-200 bg-white mb-8 transition-shadow hover:shadow-md">
            <img
              :src="productData.featuresBanner"
              alt="Fitur dan Keunggulan Pintu Kamar Mandi Kencana"
              class="w-full h-auto object-cover block"
              loading="lazy"
            />
          </div>

          <!-- Feature Cards Grid -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div
              v-for="(feat, idx) in features"
              :key="idx"
              class="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs hover:shadow-md transition-all duration-300"
            >
              <div class="w-10 h-10 rounded-xl bg-red-50 text-[#E31E24] flex items-center justify-center mb-4">
                <ShieldCheck class="w-5 h-5" />
              </div>
              <h3 class="text-base font-bold text-slate-900 mb-2">{{ feat.title }}</h3>
              <p class="text-xs text-slate-600 leading-relaxed">{{ feat.desc }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- SECTION 3: TIPE (#Tipe) -->
      <PintuDetailTypesGrid
        :types-banner="productData.typesBanner"
        :models="doorModels"
        category-name="Pintu Kamar Mandi"
      />

      <!-- SECTION 4: AKSESORI & PENUNJANG (#Aksesoris&Penunjang) -->
      <section id="Aksesoris&Penunjang" class="w-full py-12 md:py-16 bg-slate-50/50 scroll-mt-24 border-t border-slate-100">
        <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12">
          <div class="flex items-center gap-3 mb-8">
            <span class="w-2.5 h-8 rounded-full bg-[#E31E24]" />
            <div>
              <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Aksesori &amp; Penunjang
              </h2>
              <p class="text-sm text-slate-500 mt-0.5">
                Perangkat keras tahan karat dan aksesoris khusus untuk area basah kamar mandi.
              </p>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <!-- Accessories Graphic (Group-48096474.png) -->
            <div class="lg:col-span-6">
              <div class="rounded-2xl overflow-hidden border border-slate-200 bg-white p-4 shadow-sm flex items-center justify-center">
                <img
                  :src="productData.accessoriesImage"
                  alt="Aksesori dan Penunjang Pintu Kamar Mandi Kencana"
                  class="max-w-full h-auto object-contain block"
                  loading="lazy"
                />
              </div>
            </div>

            <!-- Accessories Information List -->
            <div class="lg:col-span-6 flex flex-col gap-4">
              <div
                v-for="(acc, idx) in accessoriesList"
                :key="idx"
                class="flex items-start gap-4 p-4 rounded-xl bg-white border border-slate-200 shadow-xs hover:border-[#E31E24] transition-colors"
              >
                <div class="shrink-0 mt-0.5 text-[#E31E24]">
                  <CheckCircle2 class="w-5 h-5" />
                </div>
                <div>
                  <h4 class="text-sm font-bold text-slate-900">{{ acc.name }}</h4>
                  <p class="text-xs text-slate-600 mt-1 leading-relaxed">{{ acc.desc }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- SECTION 5: INSTALASI (#Instalasi) -->
      <section id="Instalasi" class="w-full py-12 md:py-16 scroll-mt-24 border-t border-slate-100">
        <div class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-12">
          <div class="flex items-center gap-3 mb-8">
            <span class="w-2.5 h-8 rounded-full bg-[#E31E24]" />
            <div>
              <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Instalasi
              </h2>
              <p class="text-sm text-slate-500 mt-0.5">
                Panduan praktis pemasangan pintu kamar mandi baja ringan KENCANA®.
              </p>
            </div>
          </div>

          <!-- Responsive YouTube Video Container -->
          <div class="max-w-4xl mx-auto rounded-2xl overflow-hidden shadow-lg border border-slate-200 bg-black aspect-video relative">
            <iframe
              :src="`https://www.youtube-nocookie.com/embed/${productData.installationVideoId}?rel=0&modestbranding=1`"
              title="Panduan Instalasi Pintu Kamar Mandi KENCANA"
              class="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen
            />
          </div>
        </div>
      </section>
    </main>

    <!-- 5. Pre-Footer Banner Matching Live Site -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.png"
        alt="Membangun Negeri Bersama KENCANA"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>

    <!-- 6. Lightbox Modal: Gambar Teknis Spek Pintu Kamar Mandi -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productData.technicalDrawingImage"
      title="Gambar Teknis Spek Pintu Kamar Mandi — KENCANA®"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
