<script setup lang="ts">
import { computed } from 'vue'
import SubStrukturalPage from '~/components/sub-struktural/SubStrukturalPage.vue'
import { useSubStrukturalProducts } from '~/composables/useSubStrukturalProducts'
import { useI18n } from '~/composables/useI18n'

definePageMeta({
  alias: [
    '/produk-sub-struktural-rangka-plafon/'
  ]
})

const { locale } = useI18n()
const { getCategoryById } = useSubStrukturalProducts()
const cat = computed(() => getCategoryById('rangka-plafon')!)

useHead({
  title: () => `${cat.value?.title || 'Rangka Plafon'} - Kencana Ahlinya Baja Ringan`,
})

useSeoMeta({
  title: () => `${cat.value?.title || 'Rangka Plafon'} - Kencana Ahlinya Baja Ringan`,
  description: () => cat.value?.description || '',
  ogTitle: () => `${cat.value?.title || 'Rangka Plafon'} - Kencana Ahlinya Baja Ringan`,
  ogDescription: () => cat.value?.description || '',
  ogImage: '/assets/struktural/card-clean-hollow.png',
  ogType: 'article',
  ogSiteName: 'Kencana Ahlinya Baja Ringan',
  ogLocale: () => locale.value === 'en' ? 'en_US' : 'id_ID',
  twitterCard: 'summary_large_image'
})
</script>

<template>
  <SubStrukturalPage category-id="rangka-plafon" />
</template>
