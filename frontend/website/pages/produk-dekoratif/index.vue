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
  <div class="produk-dekoratif-page bg-white min-h-screen text-slate-800 font-sans antialiased selection:bg-[#E31E24] selection:text-white">
    <!-- Section 1: Breadcrumbs & 4 Category Cards -->
    <DekoratifCategoryGrid />

    <!-- Section 2: Referensi Proyek Banner -->
    <DekoratifProjectBanner />

    <!-- Section 3: Interactive Expanding Content Cards Accordion -->
    <DekoratifExpandingCards />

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
