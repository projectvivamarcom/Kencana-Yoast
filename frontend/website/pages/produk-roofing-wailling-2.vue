<script setup lang="ts">
import RoofingCategoryGrid from '~/components/roofing-walling/RoofingCategoryGrid.vue'
import RoofingProjectBanner from '~/components/roofing-walling/RoofingProjectBanner.vue'
import RoofingExpandingCards from '~/components/roofing-walling/RoofingExpandingCards.vue'
import { useRoofingWallingProducts } from '~/composables/useRoofingWallingProducts'

definePageMeta({
  alias: [
    '/produk-roofing-wailling-2/',
    '/produk-roofing-walling',
    '/produk-roofing-walling/'
  ]
})

const { seoData } = useRoofingWallingProducts()

useHead({
  title: seoData.title,
  link: [
    { rel: 'canonical', href: seoData.canonical }
  ]
})

useSeoMeta({
  title: seoData.title,
  description: seoData.description,
  ogTitle: 'Produk Roofing & Walling - Kencana Ahlinya Baja Ringan',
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
  <div class="produk-roofing-walling-page bg-white min-h-screen text-slate-800 font-sans antialiased selection:bg-[#E31E24] selection:text-white">
    <!-- Section 1: Breadcrumbs & 3 Subcategory Cards (Atap, Genteng, Aksesoris) -->
    <RoofingCategoryGrid />

    <!-- Section 2: Referensi Proyek Banner -->
    <RoofingProjectBanner />

    <!-- Section 3: Interactive Expanding Solution Cards Accordion -->
    <RoofingExpandingCards />

    <!-- Section 4: Pre-Footer Banner Matching Live Site -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.png"
        alt="Membangun Negeri Bersama KENCANA"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>
  </div>
</template>
