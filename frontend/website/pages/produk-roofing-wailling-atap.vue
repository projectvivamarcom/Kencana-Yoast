<script setup lang="ts">
import AtapHeroSection from '~/components/roofing-atap/AtapHeroSection.vue'
import AtapProductGrid from '~/components/roofing-atap/AtapProductGrid.vue'
import AtapExpandingCards from '~/components/roofing-atap/AtapExpandingCards.vue'
import AtapProjectBanner from '~/components/roofing-atap/AtapProjectBanner.vue'
import { useRoofingAtapProducts } from '~/composables/useRoofingAtapProducts'
import { useI18n } from '~/composables/useI18n'

definePageMeta({
  alias: [
    '/produk-roofing-wailling-atap/',
    '/produk-roofing-walling-atap',
    '/produk-roofing-walling-atap/'
  ]
})

const { locale } = useI18n()
const { seoData } = useRoofingAtapProducts()

useHead({
  title: () => seoData.value.title,
})

useSeoMeta({
  title: () => seoData.value.title,
  description: () => seoData.value.description,
  ogTitle: () => seoData.value.title,
  ogDescription: () => seoData.value.description,
  ogUrl: 'https://kencanaindonesia.co.id/produk-roofing-wailling-atap',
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
    <AtapHeroSection />

    <!-- Interactive Product Grid with Category Filter & Search -->
    <AtapProductGrid />

    <!-- Referensi Proyek Expanding Content Cards (from live site) -->
    <AtapExpandingCards />

    <!-- Project Portfolio Banner & Official Pre-Footer -->
    <AtapProjectBanner />
  </main>
</template>
