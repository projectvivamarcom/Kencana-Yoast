<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import ProductIntroSection from '~/components/product/ProductIntroSection.vue'
import ProductTechnicalBanner from '~/components/product/ProductTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import ProductSpecifications from '~/components/product/ProductSpecifications.vue'
import ProductFeatures from '~/components/product/ProductFeatures.vue'
import ProductAccessories from '~/components/product/ProductAccessories.vue'
import ProductInstallationVideo from '~/components/product/ProductInstallationVideo.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

definePageMeta({
  layout: false
})

const product = ref<any>(null)
const isLoaded = ref(false)

// Active nav tab & scroll navigation
const activeNavSection = ref('Spesifikasi')

const p = computed(() => product.value || {})
const f = computed(() => p.value.fields || {})
const category = computed(() => p.value.category || {})

// Dimensions & Specifications
const keyMetrics = computed(() => {
  return f.value.metrics || f.value.key_metrics || []
})

const specDetails = computed(() => {
  return f.value.specs || f.value.spec_details || []
})

const swatches = computed(() => {
  return f.value.swatches || f.value.colors || []
})

// Features with icons
const features = computed(() => {
  if (f.value.features && Array.isArray(f.value.features) && f.value.features.length > 0) {
    return f.value.features
  }
  if (f.value.advantages && Array.isArray(f.value.advantages) && f.value.advantages.length > 0) {
    return f.value.advantages.map((adv: string, idx: number) => ({
      id: `adv-${idx}`,
      title: adv,
      description: '',
      icon: '/assets/img/icon-termite.png'
    }))
  }
  return []
})

// Accessories
const accessories = computed(() => {
  return f.value.accessories || []
})

// Installation Video
const videoUrl = computed(() => {
  return f.value.video_url || f.value.installation_video_url || ''
})

const installationSteps = computed(() => {
  return f.value.installation_steps || f.value.steps || []
})

// Conditional section check
const hasSpecs = computed(() => keyMetrics.value.length > 0 || specDetails.value.length > 0)
const hasFeatures = computed(() => features.value.length > 0)
const hasAccessories = computed(() => accessories.value.length > 0)
const hasVideo = computed(() => !!videoUrl.value)

// Dynamic navigation tabs based on available content blocks
const navSections = computed(() => {
  const sections = []
  if (hasSpecs.value) sections.push({ id: 'Spesifikasi', label: 'Spesifikasi' })
  if (hasFeatures.value) sections.push({ id: 'Fitur&Keunggulan', label: 'Fitur & Keunggulan' })
  if (hasAccessories.value) sections.push({ id: 'Aksesoris&Penunjang', label: 'Aksesori & Penunjang' })
  if (hasVideo.value) sections.push({ id: 'Instalasi', label: 'Instalasi' })
  return sections
})

// Technical Drawing Lightbox
const isTechnicalDrawingOpen = ref(false)
const technicalDrawingImage = computed(() => {
  return f.value.technical_image || f.value.technical_drawing || '/assets/img/spekceiling.png'
})

function openTechnicalDrawing() {
  isTechnicalDrawingOpen.value = true
}

function closeTechnicalDrawing() {
  isTechnicalDrawingOpen.value = false
}

// WhatsApp CTA Link
const waLink = computed(() => {
  const num = p.value.whatsapp_number || '6281234567890'
  const msg = encodeURIComponent(p.value.whatsapp_message || `Halo Kencana, saya ingin konsultasi mengenai ${p.value.name || 'produk'}`)
  return `https://wa.me/${num}?text=${msg}`
})

// Simplified SEO Head for preview
useHead({
  title: computed(() => p.value.name ? `Preview: ${p.value.name}` : 'Product Preview'),
  script: [
    {
      type: 'module',
      src: 'https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js'
    }
  ]
})

const messageHandler = (event: MessageEvent) => {
  if (event.data?.type === 'product-preview-update') {
    product.value = event.data.product
    isLoaded.value = true
  }
}

onMounted(() => {
  window.addEventListener('message', messageHandler)
  // Let parent know we are ready to receive data
  window.parent?.postMessage({ type: 'preview-ready' }, '*')
})

onUnmounted(() => {
  window.removeEventListener('message', messageHandler)
})
</script>

<template>
  <div v-if="!isLoaded" class="min-h-screen flex items-center justify-center bg-slate-50">
    <div class="text-center">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
      <p class="mt-4 text-slate-500 font-medium">Memuat pratinjau produk...</p>
    </div>
  </div>

  <div v-else class="min-h-screen bg-white text-slate-800 font-sans antialiased selection:bg-red-600 selection:text-white">
    <!-- 1. Hero Banner with Category Breadcrumbs -->
    <ProductHeroBanner
      :title="p.name"
      :category="category?.name || 'PRODUK'"
      :parent-category="category?.name || 'Produk'"
      :parent-category-url="`/produk?kategori=${category?.slug || ''}`"
      :bg-image="p.hero_image || '/assets/img/ceil.png'"
    />

    <!-- 2. Intro Section: Hook, Standing Mockup Visual & Showcase Cards -->
    <ProductIntroSection
      :tagline="p.tagline || ''"
      :description="p.description || ''"
      :category-tag="f.category_tag || (category?.name ? `KENCANA ${category.name.toUpperCase()} SERIES` : '')"
      :product-image="p.thumbnail || f.product_image || '/assets/img/ceiling-standing-trimmed.png'"
      :showcase-heading="f.showcase_heading || `Keunggulan Desain & Struktur ${p.name || ''}`"
      :showcase-items="f.showcase_items || []"
      :hide-showcase="f.hide_showcase === true"
    />

    <!-- 3. Technical Banner / Quote Section -->
    <ProductTechnicalBanner
      v-if="f.banner_text || !f.hide_technical_banner"
      :banner-text="f.banner_text || ''"
      :technical-image="technicalDrawingImage"
      :banner-bg-image="f.banner_bg_image || ''"
      :cta-text="f.cta_text || 'Konsultasi Sekarang'"
      :cta-url="waLink"
      @open-technical-drawing="openTechnicalDrawing"
    />

    <!-- 4. Sticky Section Navigation Bar -->
    <ProductStickyNav
      v-if="navSections.length > 0"
      :sections="navSections"
      v-model:active-section="activeNavSection"
    />

    <!-- 5. Main Product Content Container -->
    <main class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-12 sm:space-y-16">
      <!-- Unified Specifications & Features Card Box matching live site (radial-gradient) -->
      <div
        v-if="hasSpecs || hasFeatures"
        class="w-full rounded-3xl sm:rounded-[32px] border border-slate-200/70 p-6 sm:p-10 lg:p-14 shadow-xs transition-all"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        <!-- Spesifikasi, 4 Metrik & Color Swatches -->
        <ProductSpecifications
          v-if="hasSpecs"
          :metrics="keyMetrics"
          :spec-details="specDetails"
          :swatches="swatches"
        />

        <!-- Fitur & Keunggulan dengan Autentik Icons -->
        <ProductFeatures
          v-if="hasFeatures"
          :features="features"
        />
      </div>

      <!-- Aksesoris & Penunjang -->
      <ProductAccessories
        v-if="hasAccessories"
        :accessories="accessories"
      />

      <!-- Video Panduan Instalasi & Langkah Pemasangan -->
      <ProductInstallationVideo
        v-if="hasVideo"
        :video-url="videoUrl"
        :steps="installationSteps"
      />

      <!-- Download Dokumen & Brosur (Jika Tersedia) -->
      <section v-if="p.brochure_pdf || p.spec_sheet_pdf" class="border-t border-slate-200 pt-10 text-center">
        <h3 class="text-xl font-bold text-slate-900 mb-4">Unduh Dokumen Teknis</h3>
        <div class="flex flex-wrap justify-center gap-4">
          <a
            v-if="p.brochure_pdf"
            :href="p.brochure_pdf"
            target="_blank"
            class="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold text-white bg-red-600 hover:bg-red-700 shadow-md transition-all"
          >
            <span>📄 Download Brosur {{ p.name }} (PDF)</span>
          </a>
          <a
            v-if="p.spec_sheet_pdf"
            :href="p.spec_sheet_pdf"
            target="_blank"
            class="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 transition-all"
          >
            <span>📋 Download Lembar Spesifikasi Teknis</span>
          </a>
        </div>
      </section>
    </main>

    <!-- ========== PRE-FOOTER BANNER: MEMBANGUN NEGERI BERSAMA KENCANA ========== -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block mt-16">
      <img
        src="/assets/img/prefoot.png"
        alt="Membangun Negeri Bersama KENCANA"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>

    <!-- 7. Lightbox Modal: Gambar Teknis Spek -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="technicalDrawingImage"
      :title="`Gambar Teknis Spesifikasi ${p.name || ''} — KENCANA`"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
