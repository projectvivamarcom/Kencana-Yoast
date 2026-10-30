<script setup lang="ts">
import { computed } from 'vue'
import RoofingAtapDetailHero from './RoofingAtapDetailHero.vue'
import RoofingAtapStickyNav from './RoofingAtapStickyNav.vue'
import RoofingAtapSpecifications from './RoofingAtapSpecifications.vue'
import RoofingAtapColors from './RoofingAtapColors.vue'
import RoofingAtapFeatures from './RoofingAtapFeatures.vue'
import RoofingAtapTypes from './RoofingAtapTypes.vue'
import RoofingAtapAccessories from './RoofingAtapAccessories.vue'
import RoofingAtapInstallation from './RoofingAtapInstallation.vue'
import RoofingAtapRelatedProducts from './RoofingAtapRelatedProducts.vue'
import { useRoofingAtapDetailProducts } from '~/composables/useRoofingAtapDetailProducts'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()

const props = defineProps<{
  productId: string
}>()

const { getProductById } = useRoofingAtapDetailProducts()

const product = computed(() => getProductById(props.productId))

const pageTitle = computed(() => {
  if (!product.value) return locale.value === 'en' ? 'KENCANA Roof Product Details' : 'Detail Produk Atap KENCANA'
  return locale.value === 'en'
    ? `${product.value.title} KENCANA - SNI Zinium Lightweight Steel Roof`
    : `${product.value.title} KENCANA - Atap Baja Ringan Zinium SNI`
})

const pageDesc = computed(() => {
  return product.value?.description || (locale.value === 'en'
    ? 'High-grade Zinium lightweight steel roof with SNI certified standards from KENCANA'
    : 'Atap baja ringan Zinium berkualitas tinggi dan berstandar SNI dari KENCANA')
})

const canonicalUrl = computed(() => {
  return product.value?.canonicalUrl || `https://kencanaindonesia.co.id/detail-produk-${props.productId}`
})

useHead({
  title: pageTitle,
  script: [
    {
      type: 'module',
      src: 'https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js'
    }
  ]
})

useSeoMeta({
  title: pageTitle,
  description: pageDesc,
  ogTitle: pageTitle,
  ogDescription: pageDesc,
  ogUrl: canonicalUrl,
  ogImage: computed(() => product.value?.heroImage || '/assets/img/logo-kencana.png'),
  ogType: 'article',
  ogSiteName: 'Kencana Ahlinya Baja Ringan',
  ogLocale: computed(() => locale.value === 'en' ? 'en_US' : 'id_ID'),
  twitterCard: 'summary_large_image'
})
</script>

<template>
  <div v-if="product" class="roofing-atap-detail-page bg-white min-h-screen text-slate-800 font-sans antialiased selection:bg-[#E31E24] selection:text-white">
    <!-- Hero Section -->
    <RoofingAtapDetailHero :product="product" />

    <!-- Sticky Sub-Navigation Bar -->
    <RoofingAtapStickyNav />

    <!-- Specifications, 3D Model & Technical Diagrams -->
    <RoofingAtapSpecifications :product="product" />

    <!-- 7 Authentic Color Swatches -->
    <RoofingAtapColors :colors="product.colors" :product-title="product.title" />

    <!-- 4 Core Features & Infographic Anatomy -->
    <RoofingAtapFeatures
      :features="product.features"
      :product-title="product.title"
      :infographic-image="product.infographicImage"
    />

    <!-- Types & Dimension Variants Section -->
    <RoofingAtapTypes
      :types="product.typesList"
      :product-title="product.title"
      :technical-image="product.technicalDrawingImage || product.diagramImage"
      :product-route="`/${product.slug}`"
    />

    <!-- Compatible Accessories (Specific from Live + General) -->
    <RoofingAtapAccessories
      :product-title="product.title"
      :specific-accessories="product.specificAccessories"
    />

    <!-- Professional Installation Guide, Official YouTube & Safeguards -->
    <RoofingAtapInstallation
      :product-title="product.title"
      :tips="product.installationTips"
      :is-boltless="product.categoryBadge.includes('BOLTLESS')"
      :youtube-id="product.youtubeId"
    />

    <!-- Other Roofing Profiles Selector -->
    <RoofingAtapRelatedProducts :current-product-id="product.id" />

    <!-- Pre-Footer Banner Matching Live Site -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.png"
        :alt="locale === 'en' ? 'Building the Nation with KENCANA' : 'Membangun Negeri Bersama KENCANA'"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>
  </div>

  <!-- Fallback if not found -->
  <div v-else class="min-h-[60vh] flex flex-col items-center justify-center text-center p-8">
    <h2 class="text-2xl font-bold text-slate-800 mb-2">{{ locale === 'en' ? 'Product Not Found' : 'Produk Tidak Ditemukan' }}</h2>
    <p class="text-sm text-slate-600 mb-6">{{ locale === 'en' ? 'The roof product you are looking for is not available in the catalog system.' : 'Produk atap yang Anda cari tidak tersedia dalam katalog sistem.' }}</p>
    <NuxtLink
      to="/produk-roofing-wailling-atap"
      class="px-6 py-2.5 rounded-full bg-[#E31E24] text-white text-xs font-bold"
    >
      {{ locale === 'en' ? 'Back to Roof Catalog' : 'Kembali ke Katalog Atap' }}
    </NuxtLink>
  </div>
</template>
