<script setup lang="ts">
import AksesorisHeroSection from '~/components/roofing-aksesoris/AksesorisHeroSection.vue'
import AksesorisProductGrid from '~/components/roofing-aksesoris/AksesorisProductGrid.vue'
import AksesorisExpandingCards from '~/components/roofing-aksesoris/AksesorisExpandingCards.vue'
import AksesorisProjectBanner from '~/components/roofing-aksesoris/AksesorisProjectBanner.vue'
import { useRoofingAksesorisProducts } from '~/composables/useRoofingAksesorisProducts'
import { useI18n } from '~/composables/useI18n'

definePageMeta({
  alias: [
    '/sub-produk-roofing-wailling-aksesoris/',
    '/sub-produk-roofing-walling-aksesoris',
    '/sub-produk-roofing-walling-aksesoris/'
  ]
})

const { locale } = useI18n()
const { seoData } = useRoofingAksesorisProducts()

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
    <AksesorisHeroSection />

    <!-- Interactive Product Grid with Category Filter & Search -->
    <AksesorisProductGrid />

    <!-- Referensi Proyek Expanding Content Cards -->
    <AksesorisExpandingCards />

    <!-- Project Portfolio Banner & Official Pre-Footer -->
    <AksesorisProjectBanner />
  </main>
</template>
