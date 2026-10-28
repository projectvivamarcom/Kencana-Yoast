<script setup lang="ts">
import { computed } from 'vue'
import springBgDefault from '~/assets/img/SPRING.jpg'
import { useI18n } from '~/composables/useI18n'
import ProductTechnicalBanner from '~/components/product/ProductTechnicalBanner.vue'

const { locale } = useI18n()

const props = withDefaults(
  defineProps<{
    bannerBg?: string
    bannerText?: string
    highlightText?: string
    bgPosition?: string
    align?: 'left' | 'right' | 'center'
    verticalPosition?: 'center' | 'bottom'
    eyebrow?: string
    technicalImage?: string
    textMaxWidthClass?: string
  }>(),
  {
    bannerBg: undefined,
    bannerText: undefined,
    highlightText: undefined,
    bgPosition: 'center',
    align: 'left',
    verticalPosition: 'center',
    eyebrow: undefined,
    technicalImage: undefined
  }
)

defineEmits<{
  (e: 'open-technical-drawing'): void
}>()

const bgSrc = computed(() => props.bannerBg || springBgDefault)

const fallbackText = computed(() => locale.value === 'en'
  ? 'With spring clips, you can install UV plastic neatly and firmly, with precision clamping methods.'
  : 'Dengan spring clip, Anda bisa memasang plastik UV dengan rapi dan kuat, dengan metode penjepitan presisi.'
)
</script>

<template>
  <ProductTechnicalBanner
    :banner-bg="bgSrc"
    :banner-text="bannerText || fallbackText"
    :highlight-text="highlightText"
    :bg-position="bgPosition"
    :align="align"
    :vertical-position="verticalPosition"
    :eyebrow="eyebrow"
    :technical-image="technicalImage"
    :text-max-width-class="textMaxWidthClass"
    @open-technical-drawing="$emit('open-technical-drawing')"
  />
</template>