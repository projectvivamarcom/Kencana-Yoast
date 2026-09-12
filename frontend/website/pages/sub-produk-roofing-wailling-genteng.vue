<script setup lang="ts">
import GentengHeroSection from '~/components/roofing-genteng/GentengHeroSection.vue'
import GentengProductGrid from '~/components/roofing-genteng/GentengProductGrid.vue'
import GentengExpandingCards from '~/components/roofing-genteng/GentengExpandingCards.vue'
import GentengProjectBanner from '~/components/roofing-genteng/GentengProjectBanner.vue'

definePageMeta({
  alias: [
    '/sub-produk-roofing-wailling-genteng/',
    '/sub-produk-roofing-walling-genteng',
    '/sub-produk-roofing-walling-genteng/'
  ]
})

const pageTitle = 'Sub Produk Roofing & Walling / Genteng - Kencana Ahlinya Baja Ringan'
const pageDescription =
  'Koleksi genteng metal berstandar SNI (Zinium®) dari KENCANA®. Pilihan genteng metal berpasir alami peredam bising (Genteng Cakra, Genteng Rocky, Genteng Tora-Tora) dan genteng metal klasik (Genteng Klasik).'

useHead({
  title: pageTitle,
  link: [
    { rel: 'canonical', href: 'https://kencanaindonesia.co.id/sub-produk-roofing-wailling-genteng/' }
  ]
})

useSeoMeta({
  title: pageTitle,
  description: pageDescription,
  ogTitle: pageTitle,
  ogDescription: pageDescription,
  ogUrl: 'https://kencanaindonesia.co.id/sub-produk-roofing-wailling-genteng/',
  ogImage: '/assets/roofing-walling/genteng/genteng-cakra.png',
  ogType: 'article',
  twitterCard: 'summary_large_image',
  twitterTitle: pageTitle,
  twitterDescription: pageDescription,
  twitterImage: '/assets/roofing-walling/genteng/genteng-cakra.png'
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

