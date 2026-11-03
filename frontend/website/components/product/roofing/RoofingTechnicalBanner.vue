<script setup lang="ts">
import ProductTechnicalBanner from '~/components/product/ProductTechnicalBanner.vue'

withDefaults(
  defineProps<{
    bannerBg?: string
    bannerText: string
    highlightText?: string
    align?: 'left' | 'right' | 'center'
    verticalPosition?: 'center' | 'bottom'
    eyebrow?: string
    bgPosition?: string
    bgSize?: string
    minHeightClass?: string
    overlayClass?: string
    buttonClass?: string
    buttonLabel?: string
    technicalImage?: string
    showButton?: boolean
    textMaxWidthClass?: string
    containerClass?: string
  }>(),
  {
    align: 'left',
    verticalPosition: 'center',
    showButton: true
  }
)

defineEmits<{
  (e: 'open-technical-drawing'): void
}>()
</script>

<template>
  <ProductTechnicalBanner
    :banner-bg="bannerBg || '/assets/roofing-walling/atap/econine-banner.webp'"
    :banner-text="bannerText"
    :highlight-text="highlightText"
    :technical-image="technicalImage"
    :align="align"
    :vertical-position="verticalPosition"
    :eyebrow="eyebrow"
    :bg-position="bgPosition"
    :bg-size="bgSize"
    :min-height-class="minHeightClass"
    :overlay-class="overlayClass"
    :button-class="buttonClass"
    :button-label="buttonLabel"
    :show-button="showButton"
    :text-max-width-class="textMaxWidthClass"
    :container-class="containerClass"
    @open-technical-drawing="$emit('open-technical-drawing')"
  />
</template>

