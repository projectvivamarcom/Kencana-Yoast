<script setup lang="ts">
import { computed } from 'vue'
import Tag from 'primevue/tag'

const props = defineProps<{
  label: string
  variant?: 'success' | 'warning' | 'danger' | 'neutral' | 'navy'
}>()

const severity = computed<'success' | 'warn' | 'danger' | 'secondary' | 'contrast'>(() => {
  switch (props.variant) {
    case 'success': return 'success'
    case 'warning': return 'warn'
    case 'danger': return 'danger'
    case 'navy': return 'contrast'
    default: return 'secondary'
  }
})
</script>

<template>
  <Tag :value="label" :severity="severity" class="!text-[11px] whitespace-nowrap" />
</template>
