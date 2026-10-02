<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useEcoclipProduct } from '~/composables/useEcoclipProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import EcoclipIntroSection from '~/components/product/ecoclip/EcoclipIntroSection.vue'
import EcoclipTechnicalBanner from '~/components/product/ecoclip/EcoclipTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import EcoclipSpecifications from '~/components/product/ecoclip/EcoclipSpecifications.vue'
import EcoclipFeatures from '~/components/product/ecoclip/EcoclipFeatures.vue'
import EcoclipTypes from '~/components/product/ecoclip/EcoclipTypes.vue'
import EcoclipAccessories from '~/components/product/ecoclip/EcoclipAccessories.vue'
import EcoclipInstallation from '~/components/product/ecoclip/EcoclipInstallation.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

definePageMeta({
  layout: false
})

// Load official Ecoclip frontend defaults
const {
  productData: defData,
  colorSwatches: defSwatches,
  keyMetrics: defMetrics,
  specDetails: defSpecs,
  showcaseItems: defShowcase,
  features: defFeatures,
  typesList: defTypes,
  accessories: defAccessories,
  installationSteps: defSteps
} = useEcoclipProduct()

// Incoming product data from Admin ProductEditor via postMessage
const product = ref<any>(null)

const p = computed(() => product.value || {})
const f = computed(() => p.value.fields || {})
const category = computed(() => p.value.category || {})

// Detect if current preview product is Ecoclip
const isEcoclip = computed(() => {
  const name = (p.value.name || '').toLowerCase()
  const slug = (p.value.slug || '').toLowerCase()
  return name.includes('ecoclip') || slug.includes('ecoclip')
})

// Data bindings with robust fallbacks to actual frontend values
const title = computed(() => p.value.name || (isEcoclip.value ? defData.title : 'Nama Produk'))
const categoryName = computed(() => category.value?.name ? category.value.name.toUpperCase() : (isEcoclip.value ? defData.category : 'PRODUK'))
const parentCategory = computed(() => category.value?.name || (isEcoclip.value ? defData.parentCategory : 'Produk'))
const heroBgImage = computed(() => p.value.hero_image || (isEcoclip.value ? defData.heroBgImage : '/assets/img/ceil.png'))

const introBadge = computed(() => {
  if (f.value.intro_badge) return f.value.intro_badge
  if (f.value.category_tag) return f.value.category_tag
  if (category.value?.name) return `KENCANA ${category.value.name.toUpperCase()} SERIES`
  return isEcoclip.value ? defData.introBadge : 'KENCANA SERIES'
})
const introHeading = computed(() => f.value.intro_heading || p.value.tagline || (isEcoclip.value ? defData.introHeading : ''))
const introDescription = computed(() => p.value.description || (isEcoclip.value ? defData.introDescription : ''))
const sideImage = computed(() => p.value.thumbnail || f.value.spec_image || f.value.side_image || (isEcoclip.value ? defData.sideImage : ''))

const showcaseItems = computed(() => {
  if (Array.isArray(f.value.showcase_items) && f.value.showcase_items.length > 0) {
    return f.value.showcase_items
  }
  return isEcoclip.value ? defShowcase : []
})

const technicalBannerText = computed(() => f.value.technical_banner_text || f.value.banner_text || (isEcoclip.value ? defData.technicalBannerText : ''))
const technicalBannerBg = computed(() => f.value.banner_bg_image || heroBgImage.value)
const technicalDrawingImage = computed(() => f.value.technical_image || f.value.technical_drawing || (isEcoclip.value ? defData.technicalDrawingImage : ''))
const model3dUrl = computed(() => f.value.model3d_url || (isEcoclip.value ? defData.model3dUrl : ''))

const keyMetrics = computed(() => {
  if (Array.isArray(f.value.metrics) && f.value.metrics.length > 0) {
    return f.value.metrics
  }
  return isEcoclip.value ? defMetrics : []
})

const specDetails = computed(() => {
  if (Array.isArray(f.value.specs) && f.value.specs.length > 0) {
    return f.value.specs
  }
  return isEcoclip.value ? defSpecs : []
})

const colorSwatches = computed(() => {
  if (Array.isArray(f.value.swatches) && f.value.swatches.length > 0) {
    return f.value.swatches
  }
  return isEcoclip.value ? defSwatches : []
})

const features = computed(() => {
  if (Array.isArray(f.value.features) && f.value.features.length > 0) {
    return f.value.features
  }
  if (Array.isArray(f.value.advantages) && f.value.advantages.length > 0) {
    return f.value.advantages.map((adv: string, idx: number) => ({
      id: `adv-${idx}`,
      title: adv,
      description: '',
      icon: 'ShieldCheck'
    }))
  }
  return isEcoclip.value ? defFeatures : []
})

const typesList = computed(() => {
  if (Array.isArray(f.value.variants) && f.value.variants.length > 0) {
    return f.value.variants
  }
  return isEcoclip.value ? defTypes : []
})

const accessories = computed(() => {
  if (Array.isArray(f.value.accessories) && f.value.accessories.length > 0) {
    return f.value.accessories
  }
  return isEcoclip.value ? defAccessories : []
})

const installationVideoUrl = computed(() => {
  if (f.value.video_url) return f.value.video_url
  return isEcoclip.value ? defData.installationVideoUrl : ''
})
const installationSteps = computed(() => {
  if (Array.isArray(f.value.installation_steps) && f.value.installation_steps.length > 0) {
    return f.value.installation_steps
  }
  return isEcoclip.value ? defSteps : []
})

// Presence flags for conditional section rendering
const hasSpecs = computed(() => keyMetrics.value.length > 0 || specDetails.value.length > 0 || !!model3dUrl.value || !!sideImage.value)
const hasFeatures = computed(() => features.value.length > 0)
const hasTypes = computed(() => typesList.value.length > 0)
const hasAccessories = computed(() => accessories.value.length > 0)
const hasInstallation = computed(() => !!installationVideoUrl.value || installationSteps.value.length > 0)
const hasTechnicalBanner = computed(() => !!technicalBannerText.value || !!technicalDrawingImage.value)

// Dynamic navigation tabs based on available sections
const activeNavSection = ref('Spesifikasi')
const navSections = computed(() => {
  const sections = []
  if (hasSpecs.value) sections.push({ id: 'Spesifikasi', label: 'Spesifikasi' })
  if (hasFeatures.value) sections.push({ id: 'Fitur&Keunggulan', label: 'Fitur & Keunggulan' })
  if (hasTypes.value) sections.push({ id: 'Tipe', label: 'Tipe' })
  if (hasAccessories.value) sections.push({ id: 'Aksesoris&Penunjang', label: 'Aksesori & Penunjang' })
  if (hasInstallation.value) sections.push({ id: 'Instalasi', label: 'Instalasi' })
  return sections
})

// Lightbox modal state
const isTechnicalDrawingOpen = ref(false)
function openTechnicalDrawing() {
  isTechnicalDrawingOpen.value = true
}
function closeTechnicalDrawing() {
  isTechnicalDrawingOpen.value = false
}

// Head configuration with model-viewer loader
useHead({
  title: computed(() => `Preview: ${title.value} — KENCANA`),
  script: [
    {
      type: 'module',
      src: 'https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js'
    }
  ]
})

// Listen to postMessage from Admin ProductEditor
function handleMessage(event: MessageEvent) {
  let data = event.data
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data)
    } catch {
      return
    }
  }
  if (data?.type === 'product-preview-update' && data.product) {
    product.value = data.product
  }
}

onMounted(() => {
  window.addEventListener('message', handleMessage)
  // Let parent editor know the preview frame is mounted and ready
  window.parent?.postMessage({ type: 'preview-ready' }, '*')
})

onUnmounted(() => {
  window.removeEventListener('message', handleMessage)
})
</script>

<template>
  <div class="min-h-screen w-full overflow-x-hidden bg-white text-slate-800 font-sans antialiased selection:bg-red-600 selection:text-white">
    <!-- 1. Hero Banner with Category Breadcrumbs -->
    <ProductHeroBanner
      :title="title"
      :category="categoryName"
      :parent-category="parentCategory"
      :parent-category-url="`/produk?kategori=${category?.slug || ''}`"
      :bg-image="heroBgImage"
    />

    <!-- 2. Intro Section: Heading, Description, Standing Sample & Clean HTML Feature Showcase -->
    <EcoclipIntroSection
      :badge="introBadge"
      :heading="introHeading"
      :description="introDescription"
      :side-image="sideImage"
      :showcase-items="showcaseItems"
    />

    <!-- 3. Technical Banner: Tagline & Gambar Teknis Modal Button -->
    <EcoclipTechnicalBanner
      v-if="hasTechnicalBanner"
      :banner-bg="technicalBannerBg"
      :banner-text="technicalBannerText"
      @open-technical-drawing="openTechnicalDrawing"
    />

    <!-- 4. Sticky Red Navigation Pill Bar -->
    <ProductStickyNav
      v-if="navSections.length > 0"
      :sections="navSections"
      v-model:active-section="activeNavSection"
    />

    <!-- 5. Main Product Content Sections Container -->
    <main class="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-12 sm:space-y-16">
      <!-- Unified Specifications & Features Card Box matching live site (radial-gradient) -->
      <div
        v-if="hasSpecs || hasFeatures"
        class="w-full rounded-3xl sm:rounded-[32px] border border-slate-200/70 p-6 sm:p-10 lg:p-14 shadow-xs transition-all"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        <EcoclipSpecifications
          v-if="hasSpecs"
          :metrics="keyMetrics"
          :spec-details="specDetails"
          :model3d-url="model3dUrl"
          :product-image="sideImage"
          :swatches="colorSwatches"
        />

        <!-- Fitur & Keunggulan: Pure HTML Cards with Lucide Icons -->
        <EcoclipFeatures
          v-if="hasFeatures"
          :features="features"
        />
      </div>

      <!-- Tipe: Ecoclip 690 & Ecoclip 1000 in Pure HTML Cards -->
      <EcoclipTypes
        v-if="hasTypes"
        :types="typesList"
      />

      <!-- Aksesoris & Penunjang: Pure HTML Cards with Clean Photos -->
      <EcoclipAccessories
        v-if="hasAccessories"
        :accessories="accessories"
      />

      <!-- Video Panduan Instalasi -->
      <EcoclipInstallation
        v-if="hasInstallation"
        :video-url="installationVideoUrl"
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
            <span>📄 Download Brosur {{ title }} (PDF)</span>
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

    <!-- 6. Prefooter Banner: Membangun Negeri Bersama KENCANA (Full-Width Edge-to-Edge) -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.png"
        alt="Membangun Negeri Bersama KENCANA"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>

    <!-- 7. Lightbox Modal: Gambar Teknis Spek Ecoclip Blueprint -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="technicalDrawingImage"
      :title="`Gambar Teknis Spek ${title} — KENCANA`"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>

