<script setup lang="ts">
import ProductTechnicalBanner from '~/components/product/ProductTechnicalBanner.vue'

defineProps<{
  bannerBg?: string
  bannerText: string
  align?: 'left' | 'right' | 'center'
  eyebrow?: string
  bgPosition?: string
  bgSize?: string
  minHeightClass?: string
  overlayClass?: string
  buttonClass?: string
  technicalImage?: string
  showButton?: boolean
}>()

defineEmits<{
  (e: 'open-technical-drawing'): void
}>()
</script>

<template>
  <ProductTechnicalBanner
    :banner-bg="bannerBg || '/assets/roofing-walling/atap/econine-banner.webp'"
    :banner-text="bannerText"
    :technical-image="technicalImage"
    :align="align"
    :eyebrow="eyebrow"
    :bg-position="bgPosition"
    :bg-size="bgSize"
    :min-height-class="minHeightClass"
    :overlay-class="overlayClass"
    :button-class="buttonClass"
    :show-button="showButton"
    @open-technical-drawing="$emit('open-technical-drawing')"
  />
</template>

