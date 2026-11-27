<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  label: string
  variant?: 'success' | 'warning' | 'danger' | 'neutral' | 'navy'
}>()

const cls = computed(() => {
  switch (props.variant) {
    case 'success':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
    case 'warning':
      return 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800'
    case 'danger':
      return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800'
    case 'navy':
      return 'bg-[#203B5B]/10 text-[#203B5B] border-[#203B5B]/20 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
    default:
      return 'bg-[#F3F5F7] text-[#64748B] border-[#E0E5EB] dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
  }
})
</script>

<template>
  <span
    class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold border whitespace-nowrap"
    :class="cls"
  >
    {{ label }}
  </span>
</template>
