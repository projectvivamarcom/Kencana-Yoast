<script setup lang="ts">
import ProductTechnicalBanner from '~/components/product/ProductTechnicalBanner.vue'

withDefaults(
  defineProps<{
    bannerBg: string
    bannerText?: string
    highlightText?: string
    eyebrow?: string
  }>(),
  {
    bannerText: 'Pintu Baja Ringan Kuat, Presisi dan Tahan Rayap untuk',
    highlightText: 'Estetika Bangunan Modern.'
  }
)

defineEmits<{
  (e: 'open-technical-drawing'): void
}>()
</script>

<template>
  <ProductTechnicalBanner
    :banner-bg="bannerBg"
    :banner-text="bannerText"
    :highlight-text="highlightText"
    :eyebrow="eyebrow"
    @open-technical-drawing="$emit('open-technical-drawing')"
  />
</template>


