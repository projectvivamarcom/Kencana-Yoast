<script setup lang="ts">
defineProps<{
  title: string
  subtitle?: string
  totalCount?: number
  totalLabel?: string
}>()
</script>

<template>
  <div class="flex items-center justify-between pb-1 border-b border-gray-200">
    <div class="flex items-center space-x-3">
      <div>
        <h1 class="text-2xl font-normal text-wp-text">{{ title }}</h1>
        <p v-if="subtitle" class="text-xs text-gray-500 mt-0.5">{{ subtitle }}</p>
      </div>
      <slot name="actions" />
    </div>

    <div class="flex items-center space-x-2">
      <div v-if="totalCount !== undefined" class="text-xs text-gray-500 font-mono">
        Total: {{ totalCount }} {{ totalLabel || 'Data' }}
      </div>
      <slot name="right" />
    </div>
  </div>
</template>

