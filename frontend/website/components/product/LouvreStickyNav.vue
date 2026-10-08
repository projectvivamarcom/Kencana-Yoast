<script setup lang="ts">
import type { LouvreNavSection } from '~/composables/useLouvreProduct'
import ProductStickyNav from '~/components/product/ProductStickyNav.vue'

defineProps<{
  sections: LouvreNavSection[]
  activeSection: string
}>()

defineEmits<{
  (e: 'update:activeSection', id: string): void
}>()
</script>

<template>
  <ProductStickyNav
    :sections="sections"
    :active-section="activeSection"
    @update:active-section="$emit('update:activeSection', $event)"
  />
</template>
