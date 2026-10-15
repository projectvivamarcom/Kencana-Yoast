<script setup lang="ts">
import { computed } from 'vue'
import SubStrukturalPage from '~/components/sub-struktural/SubStrukturalPage.vue'
import { useSubStrukturalProducts } from '~/composables/useSubStrukturalProducts'
import { useI18n } from '~/composables/useI18n'

definePageMeta({
  alias: [
    '/produk-struktural-rangkaatap/',
    '/produk-sub-struktural-rangka-atap',
    '/produk-sub-struktural-rangka-atap/'
  ]
})

const { locale } = useI18n()
const { getCategoryById } = useSubStrukturalProducts()
const cat = computed(() => getCategoryById('rangka-baja-ringan')!)
const siteTitle = computed(() => locale.value === 'en' ? 'Kencana Lightweight Steel Expert' : 'Kencana Ahlinya Baja Ringan')

useHead({
  title: () => `${cat.value?.title || 'Rangka Baja Ringan'} - ${siteTitle.value}`,
})

useSeoMeta({
  title: () => `${cat.value?.title || 'Rangka Baja Ringan'} - ${siteTitle.value}`,
  description: () => cat.value?.description || '',
  ogTitle: () => `${cat.value?.title || 'Rangka Baja Ringan'} - ${siteTitle.value}`,
  ogDescription: () => cat.value?.description || '',
  ogImage: '/assets/struktural/prod-sub-kanal-c.webp',
  ogType: 'article',
  ogSiteName: () => siteTitle.value,
  ogLocale: () => locale.value === 'en' ? 'en_US' : 'id_ID',
  twitterCard: 'summary_large_image'
})
</script>

<template>
  <SubStrukturalPage category-id="rangka-baja-ringan" />
</template>
