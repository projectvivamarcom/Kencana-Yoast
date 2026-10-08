<script setup lang="ts">
import ProductTechnicalBanner from '~/components/product/ProductTechnicalBanner.vue'

defineProps<{
  bannerBg: string
  bannerText: string
  eyebrow?: string
}>()

defineEmits<{
  (e: 'open-technical-drawing'): void
}>()
</script>

<template>
  <ProductTechnicalBanner
    :banner-bg="bannerBg"
    :banner-text="bannerText"
    :eyebrow="eyebrow"
    @open-technical-drawing="$emit('open-technical-drawing')"
  />
</template>


