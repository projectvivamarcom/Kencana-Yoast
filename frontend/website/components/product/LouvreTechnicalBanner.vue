<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from '~/composables/useI18n'
import ProductTechnicalBanner from '~/components/product/ProductTechnicalBanner.vue'

const { locale } = useI18n()
const isEn = computed(() => locale.value === 'en')

const props = withDefaults(
  defineProps<{
    bannerBg: string
    bannerText?: string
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

const fallbackText = computed(() => isEn.value
  ? 'Used for simple filtration in buildings while enhancing aesthetic value.'
  : 'Digunakan untuk penyaringan sederhana pada bangunan serta menambah nilai estetika.'
)
</script>

<template>
  <ProductTechnicalBanner
    :banner-bg="bannerBg"
    :banner-text="bannerText || fallbackText"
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

