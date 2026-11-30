<script setup lang="ts">
import Card from 'primevue/card'
import ProgressSpinner from 'primevue/progressspinner'

defineProps<{
  message?: string
}>()
</script>

<template>
  <Card>
    <template #content>
      <div class="py-10 px-6 text-center flex flex-col items-center justify-center gap-3">
        <ProgressSpinner style="width: 32px; height: 32px" strokeWidth="4" />
        <span class="text-xs font-medium text-slate-500 dark:text-slate-400">
          {{ message || 'Memuat data...' }}
        </span>
      </div>
    </template>
  </Card>
</template>
