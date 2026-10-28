<script setup lang="ts">
import { ref, computed } from 'vue'
import { usePublicProducts } from '~/composables/usePublicProducts'
import { useI18n } from '~/composables/useI18n'
import { translateProductText } from '~/utils/productTranslations'
import ProductHeroBanner from '~/components/product/ProductHeroBanner.vue'
import ProductIntroSection from '~/components/product/ProductIntroSection.vue'
import ProductTechnicalBanner from '~/components/product/ProductTechnicalBanner.vue'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'
import ProductSpecifications from '~/components/product/ProductSpecifications.vue'
import ProductFeatures from '~/components/product/ProductFeatures.vue'
import ProductAccessories from '~/components/product/ProductAccessories.vue'
import ProductInstallationVideo from '~/components/product/ProductInstallationVideo.vue'
import TechnicalDrawingModal from '~/components/product/TechnicalDrawingModal.vue'

const route = useRoute()
const slug = route.params.slug as string

const { getProductBySlug } = usePublicProducts()

// SSR data fetch
const { data: product, error } = await useAsyncData(`product-${slug}`, () => getProductBySlug(slug))

if (!product.value || error.value) {
  throw createError({ statusCode: 404, statusMessage: 'Halaman produk tidak ditemukan' })
}

const p = computed(() => product.value!)
const f = computed(() => p.value.fields || {})
const category = computed(() => p.value.category)

// Active nav tab & scroll navigation
const activeNavSection = ref('Spesifikasi')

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

// Check if a section has been hidden by admin
const isSectionHidden = (sec: string): boolean => {
  const hiddenList = f.value.hidden_sections || []
  return Array.isArray(hiddenList) && hiddenList.includes(sec)
}

// Conditional section check
const hasHero = computed(() => !isSectionHidden('hero'))
const hasIntro = computed(() => !isSectionHidden('intro'))
const hasTechnicalBanner = computed(() => !isSectionHidden('tech_banner') && (f.value.banner_text || !f.value.hide_technical_banner))
const hasSpecs = computed(() => !isSectionHidden('specs') && (keyMetrics.value.length > 0 || specDetails.value.length > 0))
const hasFeatures = computed(() => !isSectionHidden('features') && features.value.length > 0)
const hasAccessories = computed(() => !isSectionHidden('accessories') && accessories.value.length > 0)
const hasVideo = computed(() => !isSectionHidden('video') && !!videoUrl.value)

const { t, locale } = useI18n()

// Dynamic navigation tabs based on available content blocks
const navSections = computed(() => {
  const sections = []
  if (hasSpecs.value) sections.push({ id: 'Spesifikasi', label: locale.value === 'en' ? 'Specifications' : 'Spesifikasi' })
  if (hasFeatures.value) sections.push({ id: 'Fitur&Keunggulan', label: locale.value === 'en' ? 'Features & Advantages' : 'Fitur & Keunggulan' })
  if (hasAccessories.value) sections.push({ id: 'Aksesoris&Penunjang', label: locale.value === 'en' ? 'Accessories & Support' : 'Aksesori & Penunjang' })
  if (hasVideo.value) sections.push({ id: 'Instalasi', label: locale.value === 'en' ? 'Installation' : 'Instalasi' })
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
  const msg = encodeURIComponent(p.value.whatsapp_message || `Halo Kencana, saya ingin konsultasi mengenai ${p.value.name}`)
  return `https://wa.me/${num}?text=${msg}`
})

// SEO Head
useHead({
  title: computed(() => p.value.seo_title || `${p.value.name} - ${locale.value === 'en' ? 'Kencana Lightweight Steel Expert' : 'Kencana Ahlinya Baja Ringan'}`),
  meta: [
    {
      name: 'description',
      content: computed(() => p.value.meta_description || p.value.tagline || p.value.description || '')
    },
    { property: 'og:title', content: computed(() => p.value.seo_title || p.value.name) },
    {
      property: 'og:description',
      content: computed(() => p.value.meta_description || p.value.tagline || '')
    },
    { property: 'og:image', content: computed(() => p.value.og_image || p.value.hero_image || '/assets/img/homepage/heroceiling.jpeg') },
    { property: 'og:type', content: 'product' }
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
  <div class="min-h-screen bg-white text-slate-800 font-sans antialiased selection:bg-red-600 selection:text-white">
    <!-- 1. Hero Banner with Category Breadcrumbs -->
    <ProductHeroBanner
      v-if="hasHero"
      :title="p.name"
      :category="category?.name || 'PRODUK'"
      :parent-category="category?.name || 'Produk'"
      :parent-category-url="`/produk?kategori=${category?.slug || ''}`"
      :bg-image="p.hero_image || '/assets/img/homepage/heroceiling.jpeg'"
    />

    <!-- 2. Intro Section: Hook, Standing Mockup Visual & Showcase Cards -->
    <ProductIntroSection
      v-if="hasIntro"
      :tagline="p.tagline || ''"
      :description="p.description || ''"
      :product-image="p.thumbnail || f.product_image || '/assets/img/ceiling-standing-trimmed.png'"
      :showcase-heading="f.showcase_heading || `Keunggulan Desain & Struktur ${p.name}`"
      :showcase-items="f.showcase_items || []"
      :hide-showcase="f.hide_showcase === true"
    />

    <!-- 3. Technical Banner / Quote Section -->
    <ProductTechnicalBanner
      v-if="hasTechnicalBanner"
      :banner-text="f.banner_text || ''"
      :technical-image="technicalDrawingImage"
      :banner-bg-image="f.banner_bg_image || ''"
      :cta-text="f.cta_text || (locale === 'en' ? 'Consult Now' : 'Konsultasi Sekarang')"
      :cta-url="waLink"
      @open-technical-drawing="openTechnicalDrawing"
    />

    <!-- 4. Sticky Section Navigation Bar & Unified Specifications Container -->
    <div class="relative">
      <ProductStickyNav
        v-if="navSections.length > 0"
        :sections="navSections"
        v-model:active-section="activeNavSection"
      />

      <div v-if="hasSpecs || hasFeatures" class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <!-- Unified Specifications & Features Card Box matching live site (radial-gradient) -->
        <div
          class="w-full rounded-2xl sm:rounded-3xl border border-slate-200/80 p-5 sm:p-7 lg:p-9 shadow-xs transition-all"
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
      </div>
    </div>

    <!-- 5. Main Product Content Container -->
    <main class="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10 sm:space-y-12">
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
        :product-name="locale === 'en' ? (translateProductText(p.name, locale) || p.name) : p.name"
        :title="locale === 'en' ? `${translateProductText(p.name, locale) || p.name} Installation Guide` : `Petunjuk Pemasangan ${p.name}`"
        :video-title="locale === 'en' ? `How to Install KENCANA ${translateProductText(p.name, locale) || p.name}` : `Petunjuk Pemasangan ${p.name} KENCANA`"
      />
    </main>

    <!-- ========== PRE-FOOTER BANNER: MEMBANGUN NEGERI BERSAMA KENCANA ========== -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block mt-16">
      <img
        src="/assets/img/prefoot.png"
        :alt="locale === 'en' ? 'Building the Nation Together with KENCANA' : 'Membangun Negeri Bersama KENCANA'"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>

    <!-- 7. Lightbox Modal: Gambar Teknis Spek -->
    <TechnicalDrawingModal
      :is-open="isTechnicalDrawingOpen"
      :image-url="technicalDrawingImage"
      :title="`Gambar Teknis Spesifikasi ${p.name} — KENCANA`"
      @close="closeTechnicalDrawing"
    />
  </div>
</template>
