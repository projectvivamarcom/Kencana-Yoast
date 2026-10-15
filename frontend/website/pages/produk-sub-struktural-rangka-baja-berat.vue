<script setup lang="ts">
import { computed } from 'vue'
import SubStrukturalPage from '~/components/sub-struktural/SubStrukturalPage.vue'
import { useSubStrukturalProducts } from '~/composables/useSubStrukturalProducts'
import { useI18n } from '~/composables/useI18n'

definePageMeta({
  alias: [
    '/produk-sub-struktural-rangka-baja-berat/'
  ]
})

const { locale } = useI18n()
const { getCategoryById } = useSubStrukturalProducts()
const cat = computed(() => getCategoryById('rangka-baja-berat')!)
const siteTitle = computed(() => locale.value === 'en' ? 'Kencana Lightweight Steel Expert' : 'Kencana Ahlinya Baja Ringan')

useHead({
  title: () => `${cat.value?.title || 'Rangka Baja Berat'} - ${siteTitle.value}`,
})

useSeoMeta({
  title: () => `${cat.value?.title || 'Rangka Baja Berat'} - ${siteTitle.value}`,
  description: () => cat.value?.description || '',
  ogTitle: () => `${cat.value?.title || 'Rangka Baja Berat'} - ${siteTitle.value}`,
  ogDescription: () => cat.value?.description || '',
  ogImage: '/assets/struktural/prod-sub-kanalum.webp',
  ogType: 'article',
  ogSiteName: () => siteTitle.value,
  ogLocale: () => locale.value === 'en' ? 'en_US' : 'id_ID',
  twitterCard: 'summary_large_image'
})
</script>

<template>
  <SubStrukturalPage category-id="rangka-baja-berat" />
</template>
