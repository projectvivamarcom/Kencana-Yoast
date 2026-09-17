<template>
  <div>
    <!-- Render the main interactive catalog component -->
    <KatalogPage />
  </div>
</template>

<script setup lang="ts">
import KatalogPage from '~/pages/katalog.vue'

definePageMeta({
  layout: false
})

useHead({
  title: 'Katalog Kencana - Kencana Ahlinya Baja Ringan',
  meta: [
    { name: 'description', content: 'Katalog resmi produk baja ringan dan genteng metal SNI PT Kencana Maju Bersama.' }
  ]
})
</script>
