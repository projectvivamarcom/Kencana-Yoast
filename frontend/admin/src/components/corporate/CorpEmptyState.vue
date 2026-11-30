<script setup lang="ts">
defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <div class="py-12 px-6 text-center">
    <i class="pi pi-inbox text-3xl text-slate-300 dark:text-slate-600 mb-3 block" />
    <h3 class="text-sm font-semibold text-slate-800 dark:text-slate-200 m-0">{{ title }}</h3>
    <p v-if="description" class="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
      {{ description }}
    </p>
    <div v-if="$slots.action" class="mt-4">
      <slot name="action" />
    </div>
  </div>
</template>
