<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue'
import {
  Sun,
  VolumeX,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Ruler,
  Maximize2,
  RotateCcw,
  ShieldAlert
} from 'lucide-vue-next'
import { useInsulasiProduct } from '~/composables/useInsulasiProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import RoofingTechnicalBanner from '~/components/product/roofing/RoofingTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import RoofingSpecifications from '~/components/product/roofing/RoofingSpecifications.vue'
import RoofingFeatures from '~/components/product/roofing/RoofingFeatures.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

const {
  productInfo,
  keyMetrics,
  variants,
  coreSpecs,
  colorSwatches,
  features,
  accessories,
  installationTips,
  navSections,
  seoData
} = useInsulasiProduct()

const roofingFormattedFeatures = computed(() =>
  features.map((f, i) => ({
    id: `insulasi-feat-${i}`,
    title: f.title,
    description: f.description,
    iconName: f.icon
  }))
)

const activeSection = ref('Spesifikasi')
const isTechnicalDrawingOpen = ref(false)
const modelViewerRef = ref<any>(null)
const isModelLoaded = ref(false)
const activeSwatch = ref(colorSwatches[0])

const colorConfig: Record<string, { factor: [number, number, number, number]; roughness: number; metallic: number }> = {
  'silver-reflective': { factor: [0.92, 0.94, 0.96, 1.0], roughness: 0.18, metallic: 0.92 },
  'metalizing-glossy': { factor: [0.65, 0.7, 0.75, 1.0], roughness: 0.3, metallic: 0.8 }
}

const applyColorToModel = (swatch: typeof colorSwatches[0]) => {
  activeSwatch.value = swatch
  const mv = modelViewerRef.value
  if (!mv || !mv.model) return

  const cfg = colorConfig[swatch.id] || { factor: [0.92, 0.94, 0.96, 1.0], roughness: 0.18, metallic: 0.92 }

  try {
    const materials = mv.model.materials || []
    for (const m of materials) {
      if (m.name === 'Aluminium_Foil' && m.pbrMetallicRoughness) {
        if (typeof m.pbrMetallicRoughness.setBaseColorFactor === 'function') {
          m.pbrMetallicRoughness.setBaseColorFactor(cfg.factor)
        }
        if (typeof m.pbrMetallicRoughness.setRoughnessFactor === 'function') {
          m.pbrMetallicRoughness.setRoughnessFactor(cfg.roughness)
        }
        if (typeof m.pbrMetallicRoughness.setMetallicFactor === 'function') {
          m.pbrMetallicRoughness.setMetallicFactor(cfg.metallic)
        }
      }
    }
  } catch (e) {
    console.error('Error applying 3D model color to Insulasi:', e)
  }
}

const selectSwatch = (swatch: typeof colorSwatches[0]) => {
  applyColorToModel(swatch)
}

onMounted(() => {
  nextTick(() => {
    const mv = modelViewerRef.value
    if (mv) {
      mv.addEventListener('load', () => {
        isModelLoaded.value = true
        if (activeSwatch.value) {
          applyColorToModel(activeSwatch.value)
        }
      })
    }
  })
})

const toggleFullscreen = () => {
  const mv = modelViewerRef.value
  if (!mv) return

  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {})
  } else if (mv.requestFullscreen) {
    mv.requestFullscreen().catch(() => {})
  }
}

const resetCamera = () => {
  const mv = modelViewerRef.value
  if (mv) {
    mv.cameraOrbit = '40deg 60deg auto'
    mv.jumpCameraToGoal?.()
  }
}

const openTechnicalDrawing = () => {
  isTechnicalDrawingOpen.value = true
}

const closeTechnicalDrawing = () => {
  isTechnicalDrawingOpen.value = false
}

const iconMap: Record<string, any> = {
  Sun,
  VolumeX,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Ruler
}

useHead({
  title: seoData.title,
  meta: [
    { name: 'description', content: seoData.description },
    { property: 'og:title', content: seoData.title },
    { property: 'og:description', content: seoData.description },
    { property: 'og:image', content: seoData.ogImage },
    { property: 'og:type', content: 'product' },
    { property: 'og:site_name', content: 'Kencana Ahlinya Baja Ringan' }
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

    <!-- 2. Intro Section: Product Visual + Description + 3 Variant Cards -->
    <section class="w-full bg-white pt-10 sm:pt-14 pb-12 sm:pb-16 overflow-hidden">
      <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8 sm:space-y-10">
        <!-- Render of Bubble Insulation Roll -->
        <div class="w-full flex justify-center items-center py-2">
          <img
            :src="productInfo.horizontalProductImage"
            alt="Bubble Insulation KENCANA"
            class="w-full max-w-xl sm:max-w-2xl h-auto object-contain drop-shadow-xl transition-transform duration-500 hover:scale-[1.02]"
            loading="eager"
          />
        </div>

        <!-- Centered Badge, Title & Description -->
        <div class="max-w-3xl mx-auto space-y-3 px-2">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-red-600 bg-red-50 border border-red-100">
            <span class="w-1.5 h-1.5 rounded-full bg-red-600"></span>
            KENCANA PENDUKUNG
          </div>

          <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            {{ productInfo.title }}
          </h2>

          <p class="text-sm sm:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto">
            {{ productInfo.description }}
          </p>
        </div>

        <!-- 3 Variant Cards Grid in Pure Code & Typography (No fake detail links, HD images) -->
        <div class="pt-4">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            <div
              v-for="v in variants"
              :key="v.id"
              class="group bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs hover:shadow-md hover:border-red-200 transition-all duration-300 flex flex-col justify-between text-left"
            >


              <!-- Product Visual (Clean HD photo, prominent sizing, no raster text) -->
              <div class="w-full h-52 sm:h-60 bg-slate-50/70 rounded-2xl mb-4 p-4 flex items-center justify-center overflow-hidden border border-slate-100">
                <img
                  :src="v.image || productInfo.productImage"
                  :alt="v.name"
                  class="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105 drop-shadow-sm"
                  loading="lazy"
                />
              </div>

              <!-- Content Info in Pure HTML Code -->
              <div class="space-y-2 mb-2 flex-1">
                <h3 class="text-base sm:text-lg font-bold text-slate-900 group-hover:text-red-600 transition-colors leading-snug">
                  {{ v.name }}
                </h3>
                <p class="text-xs text-slate-500 leading-relaxed">
                  {{ v.subType }}
                </p>
                <div class="pt-2 text-xs text-slate-600 border-t border-slate-100 flex flex-col gap-1">
                  <span><strong>Struktur:</strong> {{ v.spec }}</span>
                  <span><strong>Luas Area:</strong> {{ v.area }}</span>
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
    <main class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-12 sm:space-y-16">
      <!-- Spesifikasi Box with radial-gradient matching standard pages -->
      <div
        id="Spesifikasi"
        class="w-full rounded-3xl sm:rounded-[32px] border border-slate-200/70 p-6 sm:p-10 lg:p-14 shadow-xs transition-all scroll-mt-28"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        <RoofingSpecifications
          :metrics="keyMetrics"
          :spec-details="coreSpecs"
          :model3d-url="productInfo.model3dUrl"
          :swatches="colorSwatches"
          material-name="Bubble Insulation KENCANA"
          material-sub="Peredam Panas &amp; Suara Aluminium Foil Bubble Mutu Tinggi"
          sni="Standar Uji Pantul Termal KENCANA"
        />

        <!-- Fitur & Keunggulan: Clean HTML Typography with Modern Lucide Icons -->
        <RoofingFeatures
          :features="roofingFormattedFeatures"
          title="Fitur &amp; Keunggulan Bubble Insulation"
          subtitle="Perlindungan ganda pemantul panas matahari dan peredam suara hujan yang ramah lingkungan serta aman bagi kesehatan keluarga."
        />
      </div>

      <!-- 7. Pilihan Tipe Bubble Insulation Section -->
      <section id="Tipe" class="w-full scroll-mt-28 pt-6 border-t border-slate-200/80">
        <div class="text-center max-w-xl mx-auto mb-10 space-y-1">
          <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
            TABEL KOMPARASI TIPE
          </span>
          <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Pilihan Tipe Bubble Insulation KENCANA
          </h2>
          <p class="text-xs sm:text-sm text-slate-500 leading-relaxed">
            Perbandingan spesifikasi struktur laminasi, ukuran roll, dan aplikasi kebutuhan proyek Anda.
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
              <h3 class="text-lg font-bold text-slate-900 mb-1">
                {{ v.name }}
              </h3>
              <p class="text-xs text-slate-500 mb-4 leading-relaxed font-normal">
                {{ v.subType }}
              </p>

              <!-- Detailed Spec Table/List -->
              <div class="space-y-2.5 text-xs bg-slate-50/60 p-4 rounded-xl border border-slate-100">
                <div class="flex justify-between py-1 border-b border-slate-200/60">
                  <span class="text-slate-500 font-medium">Struktur:</span>
                  <span class="font-bold text-slate-800 text-right max-w-[60%]">{{ v.spec }}</span>
                </div>
                <div class="flex justify-between py-1 border-b border-slate-200/60">
                  <span class="text-slate-500 font-medium">Luas Area:</span>
                  <span class="font-bold text-slate-800">{{ v.area }}</span>
                </div>
                <div class="flex justify-between py-1 border-b border-slate-200/60">
                  <span class="text-slate-500 font-medium">Diameter Roll:</span>
                  <span class="font-bold text-slate-800">{{ v.diameter }}</span>
                </div>
                <div class="flex justify-between py-1 border-b border-slate-200/60">
                  <span class="text-slate-500 font-medium">Tebal &amp; Berat:</span>
                  <span class="font-bold text-slate-800">{{ v.thicknessWeight }}</span>
                </div>
                <div class="pt-1">
                  <span class="text-slate-500 font-medium block mb-1">Rekomendasi Aplikasi:</span>
                  <p class="text-slate-700 font-medium leading-relaxed">{{ v.application }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 8. Aksesori & Penunjang Section -->
      <section id="Aksesori&Penunjang" class="w-full scroll-mt-28 pt-6 border-t border-slate-200/80">
        <div class="text-center max-w-xl mx-auto mb-10 space-y-1">
          <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
            KOMPONEN PENUNJANG
          </span>
          <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Aksesori &amp; Penunjang Insulasi
          </h2>
          <p class="text-xs sm:text-sm text-slate-500 leading-relaxed">
            Perlengkapan penunjang instalasi untuk kerapatan sambungan dan bentangan yang kokoh tanpa melendut.
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          <div
            v-for="item in accessories"
            :key="item.name"
            class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md hover:border-red-200 transition-all flex flex-col justify-between group"
          >
            <div class="w-full h-48 bg-slate-50/70 flex items-center justify-center p-4 border-b border-slate-100 overflow-hidden">
              <img
                :src="item.image"
                :alt="item.name"
                class="max-h-[90%] max-w-[90%] object-contain group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>
            <div class="p-5 flex-1 flex flex-col justify-between space-y-2">
              <div>
                <span class="text-[10px] font-bold uppercase tracking-wider text-red-600 block mb-1">
                  {{ item.subtitle }}
                </span>
                <h3 class="text-base font-bold text-slate-900 tracking-tight">
                  {{ item.name }}
                </h3>
                <p class="text-xs text-slate-600 leading-relaxed mt-2">
                  {{ item.desc }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 9. Panduan Instalasi Section -->
      <section id="Instalasi" class="w-full scroll-mt-28 pt-6 border-t border-slate-200/80">
        <div class="text-center max-w-xl mx-auto mb-10 space-y-1">
          <span class="text-[10px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#B3000B]">
            PETUNJUK APLIKATOR
          </span>
          <h2 class="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Panduan &amp; Tahapan Instalasi
          </h2>
          <p class="text-xs sm:text-sm text-slate-500 leading-relaxed">
            Tahapan penggelaran dan penyambungan Bubble Insulation berstandar teknis KENCANA untuk efisiensi pendinginan maksimal.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div
            v-for="tip in installationTips"
            :key="tip.step"
            class="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between"
          >
            <div>
              <span class="text-3xl font-black text-[#E3000F]/30 block mb-3 font-mono">
                {{ tip.step }}
              </span>
              <h3 class="text-sm sm:text-base font-bold text-slate-900 mb-2">
                {{ tip.title }}
              </h3>
              <p class="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {{ tip.description }}
              </p>
            </div>
          </div>
        </div>

        <!-- Safety Callout in Pure HTML Code -->
        <div class="mt-8 p-4 rounded-xl bg-amber-50 border border-amber-200/80 flex items-start gap-3 max-w-3xl mx-auto">
          <ShieldAlert class="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <p class="text-xs text-amber-800 leading-relaxed">
            <strong>Peringatan Teknis:</strong> Selalu berikan overlapping minimal 5–10 cm pada setiap sambungan lembaran dan rekatkan erat dengan Aluminium Foil Tape KENCANA untuk mencegah kebocoran uap udara panas.
          </p>
        </div>
      </section>
    </main>

    <!-- 10. Konsultasi CTA Section -->
    <section class="py-14 sm:py-20 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white relative overflow-hidden mt-16">
      <div class="absolute inset-0 opacity-10 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px]"></div>
      <div class="max-w-[1246px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-red-400 bg-red-950/60 border border-red-800/60">
          KONSULTASI TEKNIS &amp; PEMESANAN
        </span>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight max-w-2xl mx-auto">
          Butuh Bubble Insulation untuk Proyek Anda?
        </h2>
        <p class="text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
          Tim spesialis teknis KENCANA siap membantu perhitungan luas roll insulasi, rekomendasi tipe heavy duty / FR, serta penawaran distributor resmi terbaik.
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

    <!-- 11. Technical Drawing Modal Lightbox -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="productInfo.diagramImage"
      title="Gambar Teknis Struktur Bubble Insulation KENCANA"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
