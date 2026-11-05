<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    score: number | null | undefined
    type?: 'seo' | 'readability' | 'auto'
    label?: string
    size?: 'sm' | 'md' | 'lg'
    showLabel?: boolean
    showNumber?: boolean
  }>(),
  {
    type: 'auto',
    label: '',
    size: 'sm',
    showLabel: false,
    showNumber: true
  }
)

const category = computed(() => {
  // If null or undefined
  if (props.score === null || props.score === undefined) {
    return 'na'
  }

  // If score is 0
  if (props.score === 0) {
    if (props.type === 'readability') return 'na'
    return 'poor'
  }

  // Yoast score ranges: 76-100 Good, 50-75 Needs Improvement / OK, <50 Poor
  if (props.score >= 76) return 'good'
  if (props.score >= 50) return 'improvement'
  return 'poor'
})

const badgeConfig = computed(() => {
  switch (category.value) {
    case 'good':
      return {
        bg: 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
        dot: 'bg-emerald-500 dark:bg-emerald-400',
        text: 'Good',
        ring: 'ring-emerald-500/20'
      }
    case 'improvement':
      return {
        bg: 'bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
        dot: 'bg-amber-500 dark:bg-amber-400',
        text: 'Needs Improvement',
        ring: 'ring-amber-500/20'
      }
    case 'na':
      return {
        bg: 'bg-gray-50 text-gray-500 border-gray-200 dark:bg-slate-800/80 dark:text-slate-400 dark:border-slate-700',
        dot: 'bg-gray-400 dark:bg-slate-500',
        text: 'Not Available',
        ring: 'ring-gray-400/20'
      }
    case 'poor':
    default:
      return {
        bg: 'bg-rose-50 text-rose-700 border-rose-300 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60',
        dot: 'bg-rose-500 dark:bg-rose-400',
        text: 'Needs Improvement',
        ring: 'ring-rose-500/20'
      }
  }
})

const displayValue = computed(() => {
  if (props.score === null || props.score === undefined) {
    return '—'
  }
  if (props.score === 0 && props.type === 'readability') {
    return '—'
  }
  return props.score
})
</script>

<template>
  <div 
    class="inline-flex items-center space-x-1.5 font-medium border rounded-full transition-all select-none"
    :class="[
      badgeConfig.bg,
      size === 'sm' ? 'px-2 py-0.5 text-[11px]' : size === 'md' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm'
    ]"
    :title="`${label ? label + ': ' : ''}${props.score !== null && props.score !== undefined && !(props.score === 0 && props.type === 'readability') ? props.score + '/100 ' : ''}(${badgeConfig.text})`"
  >
    <span class="w-2 h-2 rounded-full shrink-0 shadow-xs" :class="badgeConfig.dot"></span>
    <span v-if="showNumber" class="font-semibold tabular-nums">{{ displayValue }}</span>
    <span v-if="showLabel" class="font-medium" :class="{ 'ml-0.5 opacity-90': showNumber }">{{ showNumber ? `(${badgeConfig.text})` : badgeConfig.text }}</span>
  </div>
</template>
