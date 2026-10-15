<script setup lang="ts">
import DekoratifCategoryGrid from '~/components/produk-dekoratif/DekoratifCategoryGrid.vue'
import DekoratifProjectBanner from '~/components/produk-dekoratif/DekoratifProjectBanner.vue'
import DekoratifExpandingCards from '~/components/produk-dekoratif/DekoratifExpandingCards.vue'
import { useDekoratifProducts } from '~/composables/useDekoratifProducts'
import { useI18n } from '~/composables/useI18n'

definePageMeta({
  alias: ['/produk-dekoratif']
})

const { locale } = useI18n()
const { seoData } = useDekoratifProducts()

useHead({
  title: () => seoData.value.title,
})

useSeoMeta({
  title: () => seoData.value.title,
  description: () => seoData.value.description,
  ogTitle: () => seoData.value.title,
  ogDescription: () => seoData.value.description,
  ogImage: () => seoData.value.ogImage,
  ogType: 'article',
  ogSiteName: 'Kencana Ahlinya Baja Ringan',
  ogLocale: () => locale.value === 'en' ? 'en_US' : 'id_ID',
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
