<script setup lang="ts">
import SubStrukturalPage from '~/components/sub-struktural/SubStrukturalPage.vue'
import { useSubStrukturalProducts } from '~/composables/useSubStrukturalProducts'

definePageMeta({
  alias: [
    '/produk-sub-struktural-rangka-plafon/'
  ]
})

const { getCategoryById } = useSubStrukturalProducts()
const cat = getCategoryById('rangka-plafon')!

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
  ogImage: '/assets/struktural/prod-sub-plafon-hollow.webp',
  ogType: 'article',
  ogSiteName: 'Kencana Ahlinya Baja Ringan',
  ogLocale: 'id_ID',
  twitterCard: 'summary_large_image'
})
</script>

<template>
  <SubStrukturalPage category-id="rangka-plafon" />
</template>

