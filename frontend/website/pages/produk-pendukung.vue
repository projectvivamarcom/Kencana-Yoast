<script setup lang="ts">
import { computed } from 'vue'
import PendukungCategoryGrid from '~/components/produk-pendukung/PendukungCategoryGrid.vue'
import PendukungProjectBanner from '~/components/produk-pendukung/PendukungProjectBanner.vue'
import PendukungExpandingCards from '~/components/produk-pendukung/PendukungExpandingCards.vue'
import { usePendukungProducts } from '~/composables/usePendukungProducts'
import { useI18n } from '~/composables/useI18n'

definePageMeta({
  alias: [
    '/produk-pendukung/'
  ]
})

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')
const { seoData } = usePendukungProducts()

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
  <div class="produk-pendukung-page bg-white min-h-screen text-slate-800 font-sans antialiased selection:bg-[#E31E24] selection:text-white">
    <!-- Section 1: Breadcrumbs & 3 Subcategory Cards -->
    <PendukungCategoryGrid />

    <!-- Section 2: Referensi Proyek Banner -->
    <PendukungProjectBanner />

    <!-- Section 3: Interactive Expanding Solution Cards Accordion -->
    <PendukungExpandingCards />

    <!-- Section 4: Pre-Footer Banner Matching Live Site -->
    <section class="w-full bg-[#C90000] overflow-hidden leading-none block">
      <img
        src="/assets/img/prefoot.webp"
        :alt="isEn ? 'Building the Nation with KENCANA' : 'Membangun Negeri Bersama KENCANA'"
        class="w-full h-auto object-cover block"
        loading="lazy"
      />
    </section>
  </div>
</template>
