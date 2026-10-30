<script setup lang="ts">
import ProductTechnicalBanner from '~/components/product/ProductTechnicalBanner.vue'

withDefaults(
  defineProps<{
    bannerBg: string
    bannerText?: string
    highlightText?: string
    eyebrow?: string
    align?: 'left' | 'right' | 'center'
    verticalPosition?: 'center' | 'bottom'
    showButton?: boolean
    textMaxWidthClass?: string
    bgPosition?: string
    bgSize?: string
    overlayClass?: string
    minHeightClass?: string
  }>(),
  {
    bannerText: 'Pintu Baja Ringan Kuat, Presisi dan Tahan Rayap untuk',
    highlightText: 'Estetika Bangunan Modern.',
    align: 'left',
    verticalPosition: 'center',
    showButton: false,
    bgPosition: ''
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
    :align="align"
    :vertical-position="verticalPosition"
    :show-button="showButton"
    :text-max-width-class="textMaxWidthClass"
    :bg-position="bgPosition"
    :bg-size="bgSize"
    :overlay-class="overlayClass"
    :min-height-class="minHeightClass"
    @open-technical-drawing="$emit('open-technical-drawing')"
  />
</template>


