<script setup lang="ts">
import DekoratifCategoryGrid from '~/components/produk-dekoratif/DekoratifCategoryGrid.vue'
import DekoratifProjectBanner from '~/components/produk-dekoratif/DekoratifProjectBanner.vue'
import DekoratifExpandingCards from '~/components/produk-dekoratif/DekoratifExpandingCards.vue'
import { useDekoratifProducts } from '~/composables/useDekoratifProducts'

definePageMeta({
  alias: ['/produk-dekoratif']
})

const { seoData } = useDekoratifProducts()

useHead({
  title: seoData.title,
  link: [
    { rel: 'canonical', href: seoData.canonical }
  ]
})

useSeoMeta({
  title: seoData.title,
  description: seoData.description,
  ogTitle: 'Produk Dekoratif',
  ogDescription: seoData.description,
  ogUrl: seoData.canonical,
  ogImage: seoData.ogImage,
  ogType: 'article',
  ogSiteName: 'Kencana Ahlinya Baja Ringan',
  ogLocale: 'id_ID',
  twitterCard: 'summary_large_image'
})
</script>

<template>
  <div class="produk-dekoratif-page bg-white min-h-screen">
    <!-- Section 1: Breadcrumbs & 4 Category Cards -->
    <DekoratifCategoryGrid />

    <!-- Section 2: Referensi Proyek Banner -->
    <DekoratifProjectBanner />

    <!-- Section 3: Interactive Expanding Content Cards Accordion -->
    <DekoratifExpandingCards />
  </div>
</template>
