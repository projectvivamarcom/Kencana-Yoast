<script setup lang="ts">
import StrukturalCategoryGrid from '~/components/produk-struktural/StrukturalCategoryGrid.vue'
import StrukturalProjectBanner from '~/components/produk-struktural/StrukturalProjectBanner.vue'
import StrukturalExpandingCards from '~/components/produk-struktural/StrukturalExpandingCards.vue'
import { useStrukturalProducts } from '~/composables/useStrukturalProducts'
import { useI18n } from '~/composables/useI18n'

definePageMeta({
  alias: [
    '/produk-struktural-2/',
    '/produk-struktural',
    '/produk-struktural/'
  ]
})

const { locale } = useI18n()
const { seoData } = useStrukturalProducts()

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
  <div class="produk-struktural-page bg-white min-h-screen text-slate-800 font-sans antialiased selection:bg-[#E31E24] selection:text-white">
    <!-- Section 1: Breadcrumbs & 6 Subcategory Cards (3x2 Grid) -->
    <StrukturalCategoryGrid />

    <!-- Section 2: Referensi Proyek Banner -->
    <StrukturalProjectBanner />

    <!-- Section 3: Interactive Expanding Solution Cards Accordion -->
    <StrukturalExpandingCards />

    <!-- Section 4: Pre-Footer Banner Matching Live Site -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.webp"
        :alt="locale === 'en' ? 'Building the Nation Together with KENCANA' : 'Membangun Negeri Bersama KENCANA'"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>
  </div>
</template>
