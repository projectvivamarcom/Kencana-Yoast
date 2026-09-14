<script setup lang="ts">
import SubStrukturalPage from '~/components/sub-struktural/SubStrukturalPage.vue'
import { useSubStrukturalProducts } from '~/composables/useSubStrukturalProducts'

definePageMeta({
  alias: [
    '/produk-sub-struktural-struktural-decking/'
  ]
})

const { getCategoryById } = useSubStrukturalProducts()
const cat = getCategoryById('struktural-decking')!

useHead({
  title: `${cat.title} - Kencana Ahlinya Baja Ringan`,
  link: [{ rel: 'canonical', href: cat.canonicalUrl }]
})

useSeoMeta({
  title: `${cat.title} - Kencana Ahlinya Baja Ringan`,
  description: cat.description,
  ogTitle: `${cat.title} - Kencana Ahlinya Baja Ringan`,
  ogDescription: cat.description,
  ogUrl: cat.canonicalUrl,
  ogImage: '/assets/struktural/prod-sub-decking-ecodeck.webp',
  ogType: 'article',
  ogSiteName: 'Kencana Ahlinya Baja Ringan',
  ogLocale: 'id_ID',
  twitterCard: 'summary_large_image'
})
</script>

<template>
  <SubStrukturalPage category-id="struktural-decking" />
</template>

