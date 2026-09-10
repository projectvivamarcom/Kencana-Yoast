<script setup lang="ts">
import { useProductCatalog } from '~/composables/useProductCatalog'
import ProductCatalogHero from '~/components/product-catalog/ProductCatalogHero.vue'
import ProductCategoryCarousel from '~/components/product-catalog/ProductCategoryCarousel.vue'
import ProductApplicationCarousel from '~/components/product-catalog/ProductApplicationCarousel.vue'

const { heroData, categories, applicationReferences } = useProductCatalog()

useHead({
  title: 'Produk - Kencana Ahlinya Baja Ringan',
  meta: [
    {
      name: 'description',
      content: 'Referensi Pengaplikasian Produk KENCANA. Solusi konstruksi baja ringan, genteng metal, hollow plafon, atap & spandek, dan produk dekoratif berstandar SNI di Indonesia.'
    },
    { property: 'og:title', content: 'Produk - Kencana Ahlinya Baja Ringan' },
    {
      property: 'og:description',
      content: 'Referensi Pengaplikasian Produk KENCANA - Produsen Baja Ringan Berstandar SNI Terpercaya di Indonesia.'
    },
    { property: 'og:image', content: '/assets/img/produk/hero-banner.webp' },
    { property: 'og:type', content: 'website' }
  ],
  link: [
    { rel: 'canonical', href: 'https://kencanaindonesia.co.id/produk/' }
  ]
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
