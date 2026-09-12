<script setup lang="ts">
import AksesorisHeroSection from '~/components/roofing-aksesoris/AksesorisHeroSection.vue'
import AksesorisProductGrid from '~/components/roofing-aksesoris/AksesorisProductGrid.vue'
import AksesorisExpandingCards from '~/components/roofing-aksesoris/AksesorisExpandingCards.vue'
import AksesorisProjectBanner from '~/components/roofing-aksesoris/AksesorisProjectBanner.vue'

definePageMeta({
  alias: [
    '/sub-produk-roofing-wailling-aksesoris/',
    '/sub-produk-roofing-walling-aksesoris',
    '/sub-produk-roofing-walling-aksesoris/'
  ]
})

const pageTitle = 'Sub Produk Roofing & Walling / Aksesoris - Kencana Ahlinya Baja Ringan'
const pageDescription =
  'Koleksi aksesoris atap dan dinding baja ringan KENCANA®. Ragam pilihan nok penutup bubungan (Nok Cropping, Nok Genteng, Nok Bulat, Nok Standar Segitiga, Nok Lengkung, Nok SPC) serta Turbin Ventilator ramah lingkungan.'

useHead({
  title: pageTitle,
  link: [
    { rel: 'canonical', href: 'https://kencanaindonesia.co.id/sub-produk-roofing-wailling-aksesoris/' }
  ]
})

useSeoMeta({
  title: pageTitle,
  description: pageDescription,
  ogTitle: pageTitle,
  ogDescription: pageDescription,
  ogUrl: 'https://kencanaindonesia.co.id/sub-produk-roofing-wailling-aksesoris/',
  ogImage: '/assets/roofing-walling/aksesoris/nok-cropping.png',
  ogType: 'article',
  twitterCard: 'summary_large_image',
  twitterTitle: pageTitle,
  twitterDescription: pageDescription,
  twitterImage: '/assets/roofing-walling/aksesoris/nok-cropping.png'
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

