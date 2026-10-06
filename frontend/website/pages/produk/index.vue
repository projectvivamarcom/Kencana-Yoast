<script setup lang="ts">
import { computed } from 'vue'
import { useProductCatalog } from '~/composables/useProductCatalog'
import ProductCatalogHero from '~/components/product-catalog/ProductCatalogHero.vue'
import ProductCategoryCarousel from '~/components/product-catalog/ProductCategoryCarousel.vue'
import ProductApplicationCarousel from '~/components/product-catalog/ProductApplicationCarousel.vue'
import { useI18n } from '~/composables/useI18n'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')
const { heroData, categories, applicationReferences } = useProductCatalog()

useHead({
  title: () => (isEn.value ? 'Products - Kencana Lightweight Steel Expert' : 'Produk - Kencana Ahlinya Baja Ringan'),
  meta: [
    {
      name: 'description',
      content: () => (isEn.value
        ? 'KENCANA Product Application References. Lightweight steel construction, metal roof tiles, ceiling hollow, roofing & spandek, and SNI standard decorative products in Indonesia.'
        : 'Referensi Pengaplikasian Produk KENCANA. Solusi konstruksi baja ringan, genteng metal, hollow plafon, atap & spandek, dan produk dekoratif berstandar SNI di Indonesia.')
    },
    {
      property: 'og:title',
      content: () => (isEn.value ? 'Products - Kencana Lightweight Steel Expert' : 'Produk - Kencana Ahlinya Baja Ringan')
    },
    {
      property: 'og:description',
      content: () => (isEn.value
        ? 'KENCANA Product Application References - Trusted SNI Standard Lightweight Steel Manufacturer in Indonesia.'
        : 'Referensi Pengaplikasian Produk KENCANA - Produsen Baja Ringan Berstandar SNI Terpercaya di Indonesia.')
    },
    { property: 'og:image', content: '/assets/img/produk/hero-banner.webp' },
    { property: 'og:type', content: 'website' }
  ],
})
</script>

<template>
  <div class="min-h-screen bg-white text-slate-800 font-sans antialiased selection:bg-red-600 selection:text-white">
    <!-- 1. Hero Section (Representative & Customer Door Banner) -->
    <ProductCatalogHero
      :image="heroData.image"
      :alt="heroData.alt"
    />

    <!-- 2. Product Categories Slider (4 Cards per view, Editable Text Typography) -->
    <ProductCategoryCarousel
      :categories="categories"
    />

    <!-- 3. Application References (Referensi Pengaplikasian Produk KENCANA) -->
    <ProductApplicationCarousel
      :references="applicationReferences"
    />
  </div>
</template>
