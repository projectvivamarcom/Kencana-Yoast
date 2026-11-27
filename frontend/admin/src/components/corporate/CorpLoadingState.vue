<script setup lang="ts">
import { RefreshCw } from 'lucide-vue-next'

defineProps<{
  message?: string
}>()
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-[#E0E5EB] dark:border-slate-800 rounded-lg py-14 px-6 text-center">
    <RefreshCw class="w-6 h-6 animate-spin mx-auto mb-2.5 text-[#203B5B] dark:text-slate-300" />
    <p class="text-xs font-medium text-[#64748B] dark:text-slate-400">
      {{ message || 'Memuat data...' }}
    </p>
  </div>
</template>
