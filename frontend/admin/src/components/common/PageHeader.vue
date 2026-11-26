<script setup lang="ts">
defineProps<{
  title: string
  subtitle?: string
  totalCount?: number
  totalLabel?: string
}>()
</script>

<template>
  <div class="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-gray-200 dark:border-slate-800 gap-4">
    <div class="min-w-0">
      <div class="flex items-center space-x-3">
        <h1 class="text-2xl font-normal text-wp-text dark:text-slate-100 whitespace-nowrap">{{ title }}</h1>
        <slot name="actions" />
      </div>
      <p v-if="subtitle" class="text-xs text-gray-500 dark:text-slate-400 mt-1">{{ subtitle }}</p>
    </div>

    <div class="flex items-center space-x-2 shrink-0">
      <div v-if="totalCount !== undefined" class="text-xs text-gray-500 dark:text-slate-400 font-mono whitespace-nowrap">
        Total: {{ totalCount }} {{ totalLabel || 'Data' }}
      </div>
      <slot name="right" />
    </div>
  </div>
</template>
