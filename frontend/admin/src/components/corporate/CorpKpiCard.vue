<script setup lang="ts">
defineProps<{
  label: string
  value: string | number
  unit?: string
  context?: string
  accent?: 'default' | 'navy' | 'orange' | 'success' | 'warning' | 'danger'
}>()
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-[#E0E5EB] dark:border-slate-800 rounded-lg px-4 py-3.5 flex flex-col justify-between">
    <div class="flex items-center justify-between gap-2">
      <span class="text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
        {{ label }}
      </span>
      <span
        v-if="accent && accent !== 'default'"
        class="w-2 h-2 rounded-full shrink-0"
        :class="{
          'bg-[#203B5B]': accent === 'navy',
          'bg-[#E05A1E]': accent === 'orange',
          'bg-emerald-600': accent === 'success',
          'bg-amber-500': accent === 'warning',
          'bg-red-600': accent === 'danger',
        }"
      ></span>
    </div>

    <div class="mt-2 flex items-baseline gap-1.5 min-w-0">
      <span class="text-2xl font-bold tracking-tight text-[#263445] dark:text-white tabular-nums truncate">
        {{ value }}
      </span>
      <span v-if="unit" class="text-xs font-medium text-[#64748B] dark:text-slate-400 shrink-0">
        {{ unit }}
      </span>
    </div>

    <p v-if="context" class="text-[11px] text-[#64748B] dark:text-slate-400 mt-1.5 leading-snug">
      {{ context }}
    </p>
  </div>
</template>
