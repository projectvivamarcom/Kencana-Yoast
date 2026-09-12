<script setup lang="ts">
import AtapHeroSection from '~/components/roofing-atap/AtapHeroSection.vue'
import AtapProductGrid from '~/components/roofing-atap/AtapProductGrid.vue'
import AtapExpandingCards from '~/components/roofing-atap/AtapExpandingCards.vue'
import AtapProjectBanner from '~/components/roofing-atap/AtapProjectBanner.vue'

definePageMeta({
  alias: [
    '/produk-roofing-wailling-atap/',
    '/produk-roofing-walling-atap',
    '/produk-roofing-walling-atap/'
  ]
})

const pageTitle = 'Sub Produk Roofing & Walling / Atap - Kencana Ahlinya Baja Ringan'
const pageDescription =
  'Koleksi profil atap baja ringan berstandar SNI (Zinium®) dari KENCANA®. Pilihan sistem klip tanpa baut (Ecoclip, Ecosnap, Trimlock), profil gelombang (KR3, KR5, KR9, KR10, KR12, Ecospan, Ecotrim, Econine, Gelombang Bulat), atap lengkung, serta inovasi uPVC & Airclad.'

useHead({
  title: pageTitle,
  link: [
    { rel: 'canonical', href: 'https://kencanaindonesia.co.id/produk-roofing-wailling-atap/' }
  ]
})

useSeoMeta({
  title: pageTitle,
  description: pageDescription,
  ogTitle: pageTitle,
  ogDescription: pageDescription,
  ogUrl: 'https://kencanaindonesia.co.id/produk-roofing-wailling-atap/',
  ogImage: '/assets/roofing-walling/atap/ecoclip.png',
  ogType: 'article',
  twitterCard: 'summary_large_image',
  twitterTitle: pageTitle,
  twitterDescription: pageDescription,
  twitterImage: '/assets/roofing-walling/atap/ecoclip.png'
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

