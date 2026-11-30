<script setup lang="ts">
import Tag from 'primevue/tag'

defineProps<{
  title: string
  subtitle?: string
  totalCount?: number
  totalLabel?: string
}>()
</script>

<template>
  <div class="flex flex-col lg:flex-row lg:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-3">
    <div class="min-w-0 space-y-1">
      <div class="flex items-center flex-wrap gap-2.5">
        <h1 class="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white tracking-tight m-0">
          {{ title }}
        </h1>
        <Tag
          v-if="totalCount !== undefined"
          :value="`${totalCount.toLocaleString('id-ID')} ${totalLabel || 'Data'}`"
          severity="secondary"
          class="!text-[11px]"
        />
        <slot name="actions" />
      </div>
      <p v-if="subtitle" class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 m-0">
        {{ subtitle }}
      </p>
    </div>

    <div class="flex items-center flex-wrap gap-2 shrink-0">
      <slot name="right" />
    </div>
  </div>
</template>
