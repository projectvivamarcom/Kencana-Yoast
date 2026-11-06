<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { Edit3, Layers, Box, Check, ArrowRight, ExternalLink } from 'lucide-vue-next'
import { useEcoclipProduct } from '~/composables/useEcoclipProduct'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import EcoclipIntroSection from '~/components/product/ecoclip/EcoclipIntroSection.vue'
import EcoclipShowcaseSection from '~/components/product/ecoclip/EcoclipShowcaseSection.vue'
import EcoclipTechnicalBanner from '~/components/product/ecoclip/EcoclipTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import EcoclipSpecifications from '~/components/product/ecoclip/EcoclipSpecifications.vue'
import EcoclipFeatures from '~/components/product/ecoclip/EcoclipFeatures.vue'
import EcoclipTypes from '~/components/product/ecoclip/EcoclipTypes.vue'
import EcoclipAccessories from '~/components/product/ecoclip/EcoclipAccessories.vue'
import EcoclipInstallation from '~/components/product/ecoclip/EcoclipInstallation.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'
import { useI18n } from '~/composables/useI18n'

definePageMeta({
  layout: false
})

const { locale } = useI18n()

// Load official Ecoclip and Template Presets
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

const { getPreset } = useProductTemplatePresets()

// Incoming product data from Admin ProductEditor via postMessage
const product = ref<any>(null)

const p = computed(() => product.value || {})
const f = computed(() => p.value.fields || {})
const category = computed(() => p.value.category || {})

// Active template type
const activeTemplate = computed<string>(() => {
  return f.value.template_type || category.value?.template_type || 'roofing-visual'
})

// Current template preset based on active template
const currentPreset = computed(() => getPreset(activeTemplate.value))

// Active section for Elementor-like canvas selection
const activeSectionId = ref<string>('hero')

const SECTION_LABELS: Record<string, string> = {
  basic: '1. Identitas & Status',
  hero: '2. Hero Banner',
  intro: '3. Intro & Visual Utama',
  showcase: '4. Showcase Anatomi',
  tech_banner: '5. Technical Banner',
  specs: '6. Spesifikasi & 3D',
  features: '7. Fitur & Keunggulan',
  variants: '8. Pilihan Tipe / Profil',
  accessories: '9. Aksesoris Penunjang',
  video: '10. Video & Panduan Pemasangan',
  cta_seo: '11. Unduh Dokumen & SEO'
}
const activeSectionLabel = computed(() => SECTION_LABELS[activeSectionId.value] || 'Pilih Section')

function selectSection(sectionId: string, targetField?: string, event?: Event) {
  if (event) {
    event.stopPropagation()
  }
  activeSectionId.value = sectionId
  window.parent?.postMessage({
    type: 'canvas-select-section',
    sectionId,
    targetField
  }, '*')
}

// Detect if current preview product is Ecoclip
const isEcoclip = computed(() => {
  const name = (p.value.name || '').toLowerCase()
  const slug = (p.value.slug || '').toLowerCase()
  return name.includes('ecoclip') || slug.includes('ecoclip')
})

// User-toggled hidden sections from admin + template visibility rules
const isSectionHidden = (sec: string): boolean => {
  const hiddenList = f.value.hidden_sections || []
  if (Array.isArray(hiddenList) && hiddenList.includes(sec)) {
    return true
  }
  // Template-specific section exclusions
  if (activeTemplate.value === 'structural-spec') {
    if (!['basic', 'hero', 'intro', 'showcase', 'tech_banner', 'specs', 'features', 'variants', 'accessories', 'video', 'cta_seo'].includes(sec)) return true
  } else if (activeTemplate.value === 'insulation-tech') {
    if (!['basic', 'hero', 'intro', 'showcase', 'tech_banner', 'specs', 'features', 'variants', 'accessories', 'video', 'cta_seo'].includes(sec)) return true
  } else if (activeTemplate.value === 'decorative-door') {
    if (!['basic', 'hero', 'intro', 'showcase', 'specs', 'features', 'variants', 'accessories', 'video', 'cta_seo'].includes(sec)) return true
  } else if (activeTemplate.value === 'general-page') {
    if (!['basic', 'hero', 'intro', 'showcase', 'specs', 'features', 'variants', 'accessories', 'video', 'cta_seo'].includes(sec)) return true
  }
  return false
}

const isSectionVisible = (sec: string): boolean => !isSectionHidden(sec)

// Data bindings with robust fallbacks to template presets (so new products have full materials)
const title = computed(() => p.value.name || currentPreset.value.name)
const categoryName = computed(() => category.value?.name ? category.value.name.toUpperCase() : (isEcoclip.value ? defData.category : 'PRODUK'))
const parentCategory = computed(() => category.value?.name || (isEcoclip.value ? defData.parentCategory : 'Produk KENCANA'))
const heroBgImage = computed(() => p.value.hero_image || currentPreset.value.hero_image)

const introBadge = computed(() => {
  if (f.value.intro_badge) return f.value.intro_badge
  if (f.value.category_tag) return f.value.category_tag
  if (category.value?.name) return `KENCANA ${category.value.name.toUpperCase()} SERIES`
  return currentPreset.value.fields.intro_badge
})
const introHeading = computed(() => f.value.intro_heading || p.value.tagline || currentPreset.value.fields.intro_heading)
const introDescription = computed(() => p.value.description || currentPreset.value.description)
const sideImage = computed(() => p.value.thumbnail || f.value.spec_image || f.value.side_image || currentPreset.value.thumbnail)

const showcaseItems = computed(() => {
  if (Array.isArray(f.value.showcase_items) && f.value.showcase_items.length > 0) {
    return f.value.showcase_items
  }
  return isEcoclip.value ? defShowcase : currentPreset.value.fields.showcase_items
})

const technicalBannerText = computed(() => f.value.technical_banner_text || f.value.banner_text || currentPreset.value.fields.technical_banner_text)
const technicalBannerBg = computed(() => f.value.banner_bg_image || heroBgImage.value)
const technicalDrawingImage = computed(() => f.value.technical_image || f.value.technical_drawing || currentPreset.value.fields.technical_image)
const model3dUrl = computed(() => f.value.model3d_url || currentPreset.value.fields.model3d_url || '')

const keyMetrics = computed(() => {
  if (Array.isArray(f.value.metrics) && f.value.metrics.length > 0) {
    return f.value.metrics
  }
  return isEcoclip.value ? defMetrics : currentPreset.value.fields.metrics
})

const specDetails = computed(() => {
  if (Array.isArray(f.value.specs) && f.value.specs.length > 0) {
    return f.value.specs
  }
  return isEcoclip.value ? defSpecs : currentPreset.value.fields.specs
})

const colorSwatches = computed(() => {
  if (Array.isArray(f.value.swatches) && f.value.swatches.length > 0) {
    return f.value.swatches
  }
  if (Array.isArray(f.value.colors) && f.value.colors.length > 0) {
    return f.value.colors
  }
  return defSwatches.length > 0 ? defSwatches : currentPreset.value.fields.colors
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
  return isEcoclip.value ? defFeatures : currentPreset.value.fields.features
})

const typesList = computed(() => {
  if (Array.isArray(f.value.variants) && f.value.variants.length > 0) {
    return f.value.variants
  }
  return isEcoclip.value ? defTypes : currentPreset.value.fields.variants
})

const accessories = computed(() => {
  if (Array.isArray(f.value.accessories) && f.value.accessories.length > 0) {
    return f.value.accessories
  }
  return isEcoclip.value ? defAccessories : currentPreset.value.fields.accessories
})

const installationVideoUrl = computed(() => {
  if (f.value.video_url) return f.value.video_url
  return currentPreset.value.fields.video_url
})
const installationSteps = computed(() => {
  if (Array.isArray(f.value.installation_steps) && f.value.installation_steps.length > 0) {
    return f.value.installation_steps
  }
  return isEcoclip.value ? defSteps : currentPreset.value.fields.installation_steps
})

const showcaseHeading = computed(() => {
  return f.value.showcase_heading || currentPreset.value.fields.showcase_heading || `Keunggulan Struktur & Desain ${title.value}`
})

const videoCaption = computed(() => {
  return f.value.video_caption || currentPreset.value.fields.video_caption || `Video Tutorial: Petunjuk Pemasangan ${title.value}`
})

// Presence flags for conditional section rendering
const hasHero = computed(() => isSectionVisible('hero'))
const hasIntro = computed(() => isSectionVisible('intro'))
const hasSpecs = computed(() => isSectionVisible('specs') && (keyMetrics.value.length > 0 || specDetails.value.length > 0 || !!model3dUrl.value || !!sideImage.value))
const hasFeatures = computed(() => isSectionVisible('features') && features.value.length > 0)
const hasTypes = computed(() => isSectionVisible('variants') && typesList.value.length > 0)
const hasAccessories = computed(() => isSectionVisible('accessories') && accessories.value.length > 0)
const hasInstallation = computed(() => isSectionVisible('video') && (!!installationVideoUrl.value || installationSteps.value.length > 0))
const hasTechnicalBanner = computed(() => isSectionVisible('tech_banner') && (!!technicalBannerText.value || !!technicalDrawingImage.value))
const hasShowcase = computed(() => isSectionVisible('showcase') && showcaseItems.value.length >= 3)

// Dynamic navigation tabs based on available sections
const activeNavSection = ref('Spesifikasi')
const navSections = computed(() => {
  const sections = []
  const isEn = locale.value === 'en'
  if (hasSpecs.value) sections.push({ id: 'Spesifikasi', label: isEn ? 'Specifications' : 'Spesifikasi' })
  if (hasFeatures.value) sections.push({ id: 'Fitur&Keunggulan', label: isEn ? 'Features & Advantages' : 'Fitur & Keunggulan' })
  if (hasTypes.value) sections.push({ id: 'Tipe', label: isEn ? 'Types' : 'Tipe' })
  if (hasAccessories.value) sections.push({ id: 'Aksesoris&Penunjang', label: isEn ? 'Accessories & Support' : 'Aksesori & Penunjang' })
  if (hasInstallation.value) sections.push({ id: 'Instalasi', label: isEn ? 'Installation' : 'Instalasi' })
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
  if (data?.type === 'set-active-section' && data.sectionId) {
    activeSectionId.value = data.sectionId
  }
  if (data?.type === 'scroll-canvas-section' && data.sectionId) {
    activeSectionId.value = data.sectionId
    const el = document.getElementById(`canvas-section-${data.sectionId}`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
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
  <div class="min-h-screen w-full overflow-x-hidden bg-white text-slate-800 font-sans antialiased selection:bg-red-600 selection:text-white pb-16">
    <!-- Elementor Mode Top Status Bar -->
    <header class="sticky top-0 z-50 bg-slate-900/95 backdrop-blur-md text-white px-4 py-2 flex items-center justify-between text-xs shadow-md border-b border-slate-700/80 select-none">
      <div class="flex items-center gap-2">
        <span class="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
        <span class="font-bold text-slate-100 flex items-center gap-1.5">
          <Layers class="w-3.5 h-3.5 text-blue-400" />
          <span>Elementor Canvas Grid:</span>
        </span>
        <span class="text-slate-300 text-[11px] hidden sm:inline">Klik section atau komponen apapun untuk langsung mengedit di sidebar</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-slate-400 text-[11px] hidden md:inline">Section Aktif:</span>
        <span
          class="px-2.5 py-0.5 rounded-full text-white font-extrabold text-[10px] tracking-wider transition-colors shadow-2xs"
          :class="activeSectionId ? 'bg-blue-600' : 'bg-slate-700'"
        >
          {{ activeSectionLabel }}
        </span>
      </div>
    </header>

    <!-- 1. Hero Banner with Category Breadcrumbs (Section 2) -->
    <div
      v-if="hasHero"
      id="canvas-section-hero"
      class="relative group/section transition-all duration-200 cursor-pointer"
      :class="{
        'outline outline-3 outline-blue-600 outline-offset-[-3px] ring-4 ring-blue-500/25 z-20': activeSectionId === 'hero',
        'hover:outline hover:outline-2 hover:outline-dashed hover:outline-blue-500/90 hover:outline-offset-[-2px] hover:z-10': activeSectionId !== 'hero'
      }"
      @click="selectSection('hero', undefined, $event)"
    >
      <!-- Elementor Floating Handle -->
      <div
        class="absolute top-3 left-4 z-30 transition-all duration-150 flex items-center gap-1.5 px-3 py-1 rounded-md text-white text-[11px] font-bold shadow-md pointer-events-auto"
        :class="activeSectionId === 'hero' ? 'bg-blue-600 ring-2 ring-white opacity-100 scale-105' : 'bg-blue-600/90 opacity-0 group-hover/section:opacity-100 hover:bg-blue-600'"
        @click.stop="selectSection('hero', undefined, $event)"
      >
        <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse" v-if="activeSectionId === 'hero'"></span>
        <Edit3 class="w-3.5 h-3.5" />
        <span>Edit Hero Banner</span>
        <span class="text-[9px] bg-black/25 px-1 py-0.5 rounded font-mono">#2</span>
      </div>

      <ProductHeroBanner
        :title="title"
        :category="categoryName"
        :parent-category="parentCategory"
        :parent-category-url="`/produk?kategori=${category?.slug || ''}`"
        :bg-image="heroBgImage"
      />
    </div>

    <!-- 2. Intro Section: Heading, Description & Visual (Section 3) -->
    <div
      v-if="hasIntro"
      id="canvas-section-intro"
      class="relative group/section transition-all duration-200 cursor-pointer"
      :class="{
        'outline outline-3 outline-blue-600 outline-offset-[-3px] ring-4 ring-blue-500/25 z-20': activeSectionId === 'intro',
        'hover:outline hover:outline-2 hover:outline-dashed hover:outline-blue-500/90 hover:outline-offset-[-2px] hover:z-10': activeSectionId !== 'intro'
      }"
      @click="selectSection('intro', undefined, $event)"
    >
      <!-- Elementor Floating Handle -->
      <div
        class="absolute top-3 left-4 z-30 transition-all duration-150 flex items-center gap-1.5 px-3 py-1 rounded-md text-white text-[11px] font-bold shadow-md pointer-events-auto"
        :class="activeSectionId === 'intro' ? 'bg-blue-600 ring-2 ring-white opacity-100 scale-105' : 'bg-blue-600/90 opacity-0 group-hover/section:opacity-100 hover:bg-blue-600'"
        @click.stop="selectSection('intro', undefined, $event)"
      >
        <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse" v-if="activeSectionId === 'intro'"></span>
        <Edit3 class="w-3.5 h-3.5" />
        <span>Edit Intro &amp; Visual Utama</span>
        <span class="text-[9px] bg-black/25 px-1 py-0.5 rounded font-mono">#3</span>
      </div>

      <EcoclipIntroSection
        :badge="introBadge"
        :heading="introHeading"
        :description="introDescription"
        :side-image="sideImage"
      />
    </div>

    <!-- 2b. Showcase Anatomi 3 Kartu Keunggulan Desain (Section 4) -->
    <div
      v-if="hasShowcase"
      id="canvas-section-showcase"
      class="relative group/section transition-all duration-200 cursor-pointer"
      :class="{
        'outline outline-3 outline-blue-600 outline-offset-[-3px] ring-4 ring-blue-500/25 z-20': activeSectionId === 'showcase',
        'hover:outline hover:outline-2 hover:outline-dashed hover:outline-blue-500/90 hover:outline-offset-[-2px] hover:z-10': activeSectionId !== 'showcase'
      }"
      @click="selectSection('showcase', undefined, $event)"
    >
      <!-- Elementor Floating Handle -->
      <div
        class="absolute top-3 left-4 z-30 transition-all duration-150 flex items-center gap-1.5 px-3 py-1 rounded-md text-white text-[11px] font-bold shadow-md pointer-events-auto"
        :class="activeSectionId === 'showcase' ? 'bg-blue-600 ring-2 ring-white opacity-100 scale-105' : 'bg-blue-600/90 opacity-0 group-hover/section:opacity-100 hover:bg-blue-600'"
        @click.stop="selectSection('showcase', undefined, $event)"
      >
        <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse" v-if="activeSectionId === 'showcase'"></span>
        <Edit3 class="w-3.5 h-3.5" />
        <span>Edit Anatomi &amp; 3 Kartu Keunggulan</span>
        <span class="text-[9px] bg-black/25 px-1 py-0.5 rounded font-mono">#4</span>
      </div>

      <EcoclipShowcaseSection
        :showcase-items="showcaseItems"
        :showcase-heading="showcaseHeading"
        :heading="introHeading"
      />
    </div>

    <!-- 3. Technical Banner: Tagline & Gambar Teknis Modal Button (Section 5) -->
    <div
      v-if="hasTechnicalBanner"
      id="canvas-section-tech_banner"
      class="relative group/section transition-all duration-200 cursor-pointer"
      :class="{
        'outline outline-3 outline-blue-600 outline-offset-[-3px] ring-4 ring-blue-500/25 z-20': activeSectionId === 'tech_banner',
        'hover:outline hover:outline-2 hover:outline-dashed hover:outline-blue-500/90 hover:outline-offset-[-2px] hover:z-10': activeSectionId !== 'tech_banner'
      }"
      @click="selectSection('tech_banner', undefined, $event)"
    >
      <div
        class="absolute top-3 left-4 z-30 transition-all duration-150 flex items-center gap-1.5 px-3 py-1 rounded-md text-white text-[11px] font-bold shadow-md pointer-events-auto"
        :class="activeSectionId === 'tech_banner' ? 'bg-blue-600 ring-2 ring-white opacity-100 scale-105' : 'bg-blue-600/90 opacity-0 group-hover/section:opacity-100 hover:bg-blue-600'"
        @click.stop="selectSection('tech_banner', undefined, $event)"
      >
        <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse" v-if="activeSectionId === 'tech_banner'"></span>
        <Edit3 class="w-3.5 h-3.5" />
        <span>Edit Technical Banner &amp; Gambar Teknis</span>
        <span class="text-[9px] bg-black/25 px-1 py-0.5 rounded font-mono">#5</span>
      </div>

      <EcoclipTechnicalBanner
        :banner-bg="technicalBannerBg"
        :banner-text="technicalBannerText"
        @open-technical-drawing="openTechnicalDrawing"
      />
    </div>

    <!-- 4. Sticky Red Navigation Pill Bar -->
    <ProductStickyNav
      v-if="navSections.length > 0"
      :sections="navSections"
      v-model:active-section="activeNavSection"
    />

    <!-- 5. Main Product Content Sections Container -->
    <main class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10 sm:space-y-12">
      <!-- Unified Specifications & Features Card Box matching live site (radial-gradient) -->
      <div
        v-if="hasSpecs || hasFeatures"
        class="w-full rounded-2xl sm:rounded-3xl border border-slate-200/80 p-5 sm:p-7 lg:p-9 shadow-xs transition-all space-y-8"
        style="background: radial-gradient(ellipse at center, #FFFFFF 40%, #F0F0F0 100%);"
      >
        <!-- Section 6: Spesifikasi, Metrik & 3D / Visual -->
        <div
          v-if="hasSpecs"
          id="canvas-section-specs"
          class="relative group/section transition-all duration-200 cursor-pointer rounded-2xl p-2 sm:p-3"
          :class="{
            'outline outline-3 outline-blue-600 outline-offset-[-2px] ring-4 ring-blue-500/25 z-20': activeSectionId === 'specs',
            'hover:outline hover:outline-2 hover:outline-dashed hover:outline-blue-500/90 hover:outline-offset-[-2px] hover:z-10': activeSectionId !== 'specs'
          }"
          @click="selectSection('specs', undefined, $event)"
        >
          <div
            class="absolute top-2 left-4 z-30 transition-all duration-150 flex items-center gap-1.5 px-3 py-1 rounded-md text-white text-[11px] font-bold shadow-md pointer-events-auto"
            :class="activeSectionId === 'specs' ? 'bg-blue-600 ring-2 ring-white opacity-100 scale-105' : 'bg-blue-600/90 opacity-0 group-hover/section:opacity-100 hover:bg-blue-600'"
            @click.stop="selectSection('specs', undefined, $event)"
          >
            <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse" v-if="activeSectionId === 'specs'"></span>
            <Edit3 class="w-3.5 h-3.5" />
            <span>Edit Spesifikasi, Metrik &amp; Warna</span>
            <span class="text-[9px] bg-black/25 px-1 py-0.5 rounded font-mono">#6</span>
          </div>

          <EcoclipSpecifications
            :metrics="keyMetrics"
            :spec-details="specDetails"
            :model3d-url="model3dUrl"
            :product-image="sideImage"
            :swatches="colorSwatches"
          />
        </div>

        <!-- Section 7: Fitur & Keunggulan: Pure HTML Cards with Lucide Icons -->
        <div
          v-if="hasFeatures"
          id="canvas-section-features"
          class="relative group/section transition-all duration-200 cursor-pointer rounded-2xl p-2 sm:p-3"
          :class="{
            'outline outline-3 outline-blue-600 outline-offset-[-2px] ring-4 ring-blue-500/25 z-20': activeSectionId === 'features',
            'hover:outline hover:outline-2 hover:outline-dashed hover:outline-blue-500/90 hover:outline-offset-[-2px] hover:z-10': activeSectionId !== 'features'
          }"
          @click="selectSection('features', undefined, $event)"
        >
          <div
            class="absolute top-2 left-4 z-30 transition-all duration-150 flex items-center gap-1.5 px-3 py-1 rounded-md text-white text-[11px] font-bold shadow-md pointer-events-auto"
            :class="activeSectionId === 'features' ? 'bg-blue-600 ring-2 ring-white opacity-100 scale-105' : 'bg-blue-600/90 opacity-0 group-hover/section:opacity-100 hover:bg-blue-600'"
            @click.stop="selectSection('features', undefined, $event)"
          >
            <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse" v-if="activeSectionId === 'features'"></span>
            <Edit3 class="w-3.5 h-3.5" />
            <span>Edit Fitur &amp; Keunggulan</span>
            <span class="text-[9px] bg-black/25 px-1 py-0.5 rounded font-mono">#7</span>
          </div>

          <EcoclipFeatures
            :features="features"
          />
        </div>
      </div>

      <!-- Section 8: Tipe: Ecoclip 690 & Ecoclip 1000 in Pure HTML Cards -->
      <div
        v-if="hasTypes"
        id="canvas-section-variants"
        class="relative group/section transition-all duration-200 cursor-pointer rounded-2xl p-2"
        :class="{
          'outline outline-3 outline-blue-600 outline-offset-[-2px] ring-4 ring-blue-500/25 z-20': activeSectionId === 'variants',
          'hover:outline hover:outline-2 hover:outline-dashed hover:outline-blue-500/90 hover:outline-offset-[-2px] hover:z-10': activeSectionId !== 'variants'
        }"
        @click="selectSection('variants', undefined, $event)"
      >
        <div
          class="absolute top-2 left-4 z-30 transition-all duration-150 flex items-center gap-1.5 px-3 py-1 rounded-md text-white text-[11px] font-bold shadow-md pointer-events-auto"
          :class="activeSectionId === 'variants' ? 'bg-blue-600 ring-2 ring-white opacity-100 scale-105' : 'bg-blue-600/90 opacity-0 group-hover/section:opacity-100 hover:bg-blue-600'"
          @click.stop="selectSection('variants', undefined, $event)"
        >
          <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse" v-if="activeSectionId === 'variants'"></span>
          <Edit3 class="w-3.5 h-3.5" />
          <span>Edit Pilihan Tipe / Profil</span>
          <span class="text-[9px] bg-black/25 px-1 py-0.5 rounded font-mono">#8</span>
        </div>

        <EcoclipTypes
          :types="typesList"
          :technical-image="technicalDrawingImage"
        />
      </div>

      <!-- Section 9: Aksesoris & Penunjang: Pure HTML Cards with Clean Photos -->
      <div
        v-if="hasAccessories"
        id="canvas-section-accessories"
        class="relative group/section transition-all duration-200 cursor-pointer rounded-2xl p-2"
        :class="{
          'outline outline-3 outline-blue-600 outline-offset-[-2px] ring-4 ring-blue-500/25 z-20': activeSectionId === 'accessories',
          'hover:outline hover:outline-2 hover:outline-dashed hover:outline-blue-500/90 hover:outline-offset-[-2px] hover:z-10': activeSectionId !== 'accessories'
        }"
        @click="selectSection('accessories', undefined, $event)"
      >
        <div
          class="absolute top-2 left-4 z-30 transition-all duration-150 flex items-center gap-1.5 px-3 py-1 rounded-md text-white text-[11px] font-bold shadow-md pointer-events-auto"
          :class="activeSectionId === 'accessories' ? 'bg-blue-600 ring-2 ring-white opacity-100 scale-105' : 'bg-blue-600/90 opacity-0 group-hover/section:opacity-100 hover:bg-blue-600'"
          @click.stop="selectSection('accessories', undefined, $event)"
        >
          <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse" v-if="activeSectionId === 'accessories'"></span>
          <Edit3 class="w-3.5 h-3.5" />
          <span>Edit Aksesoris Penunjang</span>
          <span class="text-[9px] bg-black/25 px-1 py-0.5 rounded font-mono">#9</span>
        </div>

        <EcoclipAccessories
          :accessories="accessories"
        />
      </div>

      <!-- Section 10: Video Panduan Instalasi -->
      <div
        v-if="hasInstallation"
        id="canvas-section-video"
        class="relative group/section transition-all duration-200 cursor-pointer rounded-2xl p-2"
        :class="{
          'outline outline-3 outline-blue-600 outline-offset-[-2px] ring-4 ring-blue-500/25 z-20': activeSectionId === 'video',
          'hover:outline hover:outline-2 hover:outline-dashed hover:outline-blue-500/90 hover:outline-offset-[-2px] hover:z-10': activeSectionId !== 'video'
        }"
        @click="selectSection('video', undefined, $event)"
      >
        <div
          class="absolute top-2 left-4 z-30 transition-all duration-150 flex items-center gap-1.5 px-3 py-1 rounded-md text-white text-[11px] font-bold shadow-md pointer-events-auto"
          :class="activeSectionId === 'video' ? 'bg-blue-600 ring-2 ring-white opacity-100 scale-105' : 'bg-blue-600/90 opacity-0 group-hover/section:opacity-100 hover:bg-blue-600'"
          @click.stop="selectSection('video', undefined, $event)"
        >
          <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse" v-if="activeSectionId === 'video'"></span>
          <Edit3 class="w-3.5 h-3.5" />
          <span>Edit Video &amp; Panduan Pemasangan</span>
          <span class="text-[9px] bg-black/25 px-1 py-0.5 rounded font-mono">#10</span>
        </div>

        <EcoclipInstallation
          :video-url="installationVideoUrl"
          :steps="installationSteps"
          :product-name="title"
          :video-caption="videoCaption"
        />
      </div>
    </main>

    <!-- 6. Prefooter Banner: Membangun Negeri Bersama KENCANA (Full-Width Edge-to-Edge) -->
    <div
      id="canvas-section-cta_seo"
      class="relative group/section transition-all duration-200 cursor-pointer block mt-12"
      :class="{
        'outline outline-3 outline-blue-600 outline-offset-[-2px] ring-4 ring-blue-500/25 z-20': activeSectionId === 'cta_seo',
        'hover:outline hover:outline-2 hover:outline-dashed hover:outline-blue-500/90 hover:outline-offset-[-2px] hover:z-10': activeSectionId !== 'cta_seo'
      }"
      @click="selectSection('cta_seo', undefined, $event)"
    >
      <div
        class="absolute top-4 left-4 z-30 transition-all duration-150 flex items-center gap-1.5 px-3 py-1 rounded-md text-white text-[11px] font-bold shadow-md pointer-events-auto"
        :class="activeSectionId === 'cta_seo' ? 'bg-blue-600 ring-2 ring-white opacity-100 scale-105' : 'bg-blue-600/90 opacity-0 group-hover/section:opacity-100 hover:bg-blue-600'"
        @click.stop="selectSection('cta_seo', undefined, $event)"
      >
        <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse" v-if="activeSectionId === 'cta_seo'"></span>
        <Edit3 class="w-3.5 h-3.5" />
        <span>Edit Pre-Footer &amp; SEO</span>
        <span class="text-[9px] bg-black/25 px-1 py-0.5 rounded font-mono">#11</span>
      </div>

      <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
        <img
          src="/assets/img/prefoot.webp"
          alt="Membangun Negeri Bersama KENCANA"
          class="w-full h-auto object-cover block"
          loading="lazy"
        />
      </section>
    </div>

    <!-- 7. Lightbox Modal: Gambar Teknis Spek Ecoclip Blueprint -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="technicalDrawingImage"
      :title="`Gambar Teknis Spek ${title} — KENCANA`"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>

