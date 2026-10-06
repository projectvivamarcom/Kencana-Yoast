<script setup lang="ts">
import GentengHeroSection from '~/components/roofing-genteng/GentengHeroSection.vue'
import GentengProductGrid from '~/components/roofing-genteng/GentengProductGrid.vue'
import GentengExpandingCards from '~/components/roofing-genteng/GentengExpandingCards.vue'
import GentengProjectBanner from '~/components/roofing-genteng/GentengProjectBanner.vue'
import { useRoofingGentengProducts } from '~/composables/useRoofingGentengProducts'
import { useI18n } from '~/composables/useI18n'

definePageMeta({
  alias: [
    '/sub-produk-roofing-wailling-genteng/',
    '/sub-produk-roofing-walling-genteng',
    '/sub-produk-roofing-walling-genteng/'
  ]
})

const { locale } = useI18n()
const { seoData } = useRoofingGentengProducts()

useHead({
  title: () => seoData.value.title,
})

useSeoMeta({
  title: () => seoData.value.title,
  description: () => seoData.value.description,
  ogTitle: () => seoData.value.title,
  ogDescription: () => seoData.value.description,
  ogUrl: '/sub-produk-roofing-wailling-genteng',
  ogImage: () => seoData.value.ogImage,
  ogType: 'article',
  ogLocale: () => locale.value === 'en' ? 'en_US' : 'id_ID',
  twitterCard: 'summary_large_image',
  twitterTitle: () => seoData.value.title,
  twitterDescription: () => seoData.value.description,
  twitterImage: () => seoData.value.ogImage
})
</script>

<template>
  <main class="min-h-screen bg-slate-50">
    <!-- Hero Header with Breadcrumbs & Assurance Badges -->
    <GentengHeroSection />

    <!-- Interactive Product Grid with Category Filter & Search -->
    <GentengProductGrid />

    <!-- Referensi Proyek Expanding Content Cards -->
    <GentengExpandingCards />

    <!-- Project Portfolio Banner & Official Pre-Footer -->
    <GentengProjectBanner />
  </main>
</template>
