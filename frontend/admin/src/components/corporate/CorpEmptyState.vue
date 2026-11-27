<script setup lang="ts">
import { Inbox } from 'lucide-vue-next'

defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <div class="py-12 px-6 text-center">
    <Inbox class="w-8 h-8 mx-auto mb-2.5 text-[#64748B]/50" />
    <h3 class="text-sm font-semibold text-[#263445] dark:text-slate-200">{{ title }}</h3>
    <p v-if="description" class="text-xs text-[#64748B] dark:text-slate-400 mt-1 max-w-md mx-auto">
      {{ description }}
    </p>
    <div v-if="$slots.action" class="mt-4">
      <slot name="action" />
    </div>
  </div>
</template>
