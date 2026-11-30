<script setup lang="ts">
import Card from 'primevue/card'

defineProps<{
  label: string
  value: string | number
  unit?: string
  context?: string
  accent?: 'default' | 'navy' | 'orange' | 'success' | 'warning' | 'danger'
}>()
</script>

<template>
  <Card class="h-full">
    <template #content>
      <div class="flex flex-col justify-between h-full gap-2">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-medium text-slate-500 dark:text-slate-400">
            {{ label }}
          </span>
          <span
            v-if="accent && accent !== 'default'"
            class="w-2 h-2 rounded-full shrink-0"
            :class="{
              'bg-slate-700 dark:bg-slate-300': accent === 'navy',
              'bg-[#E30613]': accent === 'orange',
              'bg-emerald-600': accent === 'success',
              'bg-amber-500': accent === 'warning',
              'bg-red-600': accent === 'danger',
            }"
          ></span>
        </div>

        <div class="flex items-baseline gap-1.5 min-w-0">
          <span class="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white tabular-nums truncate">
            {{ value }}
          </span>
          <span v-if="unit" class="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
            {{ unit }}
          </span>
        </div>

        <div v-if="context" class="text-[11px] text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800 leading-snug">
          {{ context }}
        </div>
      </div>
    </template>
  </Card>
</template>
