<template>
  <div>
    <!-- Render the main interactive catalog component -->
    <KatalogPage />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import KatalogPage from '~/pages/katalog.vue'
import { useI18n } from '~/composables/useI18n'

definePageMeta({
  layout: false
})

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

useHead({
  title: () => (isEn.value ? 'Kencana Catalog - Kencana Lightweight Steel Expert' : 'Katalog Kencana - Kencana Ahlinya Baja Ringan'),
  meta: [
    {
      name: 'description',
      content: () => (isEn.value
        ? 'Official catalog of SNI lightweight steel and metal roof tile products PT Kencana Maju Bersama.'
        : 'Katalog resmi produk baja ringan dan genteng metal SNI PT Kencana Maju Bersama.')
    }
  ]
})
</script>
