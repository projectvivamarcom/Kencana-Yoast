<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import ProductTechnicalBanner from '~/components/product/ProductTechnicalBanner.vue'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const props = defineProps<{
  bannerBg: string
  bannerText?: string
  eyebrow?: string
}>()

defineEmits<{
  (e: 'open-technical-drawing'): void
}>()

const fallbackText = computed(() => isEn.value
  ? 'Used for simple filtration in buildings while enhancing aesthetic value.'
  : 'Digunakan untuk penyaringan sederhana pada bangunan serta menambah nilai estetika.'
)
</script>

<template>
  <ProductTechnicalBanner
    :banner-bg="bannerBg"
    :banner-text="bannerText || fallbackText"
    :eyebrow="eyebrow"
    @open-technical-drawing="$emit('open-technical-drawing')"
  />
</template>

