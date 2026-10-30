<script setup lang="ts">
import ProductTechnicalBanner from '~/components/product/ProductTechnicalBanner.vue'

withDefaults(
  defineProps<{
    bannerBg?: string
    bannerText?: string
    highlightText?: string
    buttonText?: string
    align?: 'left' | 'right' | 'center'
    verticalPosition?: 'center' | 'bottom'
    textMaxWidthClass?: string
    bgPosition?: string
    bgSize?: string
    overlayClass?: string
    minHeightClass?: string
  }>(),
  {
    bannerBg: '/assets/roofing-walling/atap/banner-ecoclip.jpg',
    bannerText:
      'Atap yang dirancang dengan sistem overlapping yang presisi, dimana lembaran atap tidak mengalami pelubangan (Boltless)',
    buttonText: 'Gambar Teknis',
    align: 'left',
    verticalPosition: 'center',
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
    :button-label="buttonText"
    :align="align"
    :vertical-position="verticalPosition"
    :text-max-width-class="textMaxWidthClass"
    :bg-position="bgPosition"
    :bg-size="bgSize"
    :overlay-class="overlayClass"
    :min-height-class="minHeightClass"
    @open-technical-drawing="$emit('open-technical-drawing')"
  />
</template>


