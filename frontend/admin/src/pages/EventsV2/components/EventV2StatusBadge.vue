<script setup lang="ts">
import { computed } from 'vue'
import type { EventStatusV2 } from '../../../data/eventsV2Mock'
import CorpStatusBadge from '../../../components/corporate/CorpStatusBadge.vue'

const props = defineProps<{
  status: EventStatusV2
}>()

const variant = computed<'success' | 'warning' | 'danger' | 'neutral' | 'navy'>(() => {
  if (props.status === 'Completed' || props.status === 'Closed' || props.status === 'Ready') return 'success'
  if (props.status === 'Review' || props.status === 'Revision Required' || props.status === 'Preparation' || props.status === 'Evaluation') return 'warning'
  if (props.status === 'Rejected' || props.status === 'Cancelled') return 'danger'
  if (props.status === 'Approved' || props.status === 'In Progress') return 'navy'
  return 'neutral'
})
</script>

<template>
  <CorpStatusBadge :label="status" :variant="variant" />
</template>
