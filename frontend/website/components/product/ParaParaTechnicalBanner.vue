<script setup lang="ts">
import ProductTechnicalBanner from '~/components/product/ProductTechnicalBanner.vue'

withDefaults(
  defineProps<{
    bannerBg: string
    bannerText: string
    highlightText?: string
    eyebrow?: string
    align?: 'left' | 'right' | 'center'
    verticalPosition?: 'center' | 'bottom'
    textMaxWidthClass?: string
    bgPosition?: string
    bgSize?: string
    overlayClass?: string
    minHeightClass?: string
    buttonLabel?: string
    showButton?: boolean
  }>(),
  {
    align: 'left',
    verticalPosition: 'center',
    bgPosition: '',
    showButton: true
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
    :text-max-width-class="textMaxWidthClass"
    :bg-position="bgPosition"
    :bg-size="bgSize"
    :overlay-class="overlayClass"
    :min-height-class="minHeightClass"
    :button-label="buttonLabel"
    :show-button="showButton"
    @open-technical-drawing="$emit('open-technical-drawing')"
  />
</template>


