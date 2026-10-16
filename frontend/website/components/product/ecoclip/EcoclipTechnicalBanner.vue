<script setup lang="ts">
import ProductTechnicalBanner from '~/components/product/ProductTechnicalBanner.vue'

withDefaults(
  defineProps<{
    bannerBg?: string
    bannerText?: string
    buttonText?: string
  }>(),
  {
    bannerBg: '/assets/roofing-walling/atap/banner-ecoclip.jpg',
    bannerText:
      'Atap yang dirancang dengan sistem overlapping yang presisi, dimana lembaran atap tidak mengalami pelubangan (Boltless)',
    buttonText: 'Gambar Teknis'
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
    :button-label="buttonText"
    align="center"
    @open-technical-drawing="$emit('open-technical-drawing')"
  />
</template>


