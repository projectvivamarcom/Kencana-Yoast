<script setup lang="ts">
import ProductTechnicalBanner from '~/components/product/ProductTechnicalBanner.vue'

defineProps<{
  bannerBg?: string
  bannerText: string
  align?: 'left' | 'right' | 'center'
  eyebrow?: string
}>()

defineEmits<{
  (e: 'open-technical-drawing'): void
}>()
</script>

<template>
  <ProductTechnicalBanner
    :banner-bg="bannerBg || '/assets/img/produk/hero-banner.webp'"
    :banner-text="bannerText"
    :align="align"
    :eyebrow="eyebrow"
    @open-technical-drawing="$emit('open-technical-drawing')"
  />
</template>

