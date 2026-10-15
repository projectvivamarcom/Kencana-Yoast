<script setup lang="ts">
import { Sun, Moon } from 'lucide-vue-next'
import { useTheme } from '@/composables/useTheme'

const { isDark, setTheme } = useTheme()
</script>

<template>
  <div class="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700/80 select-none shadow-2xs">
    <!-- Light Mode Button (Icon Only) -->
    <button
      type="button"
      @click="setTheme('light')"
      class="p-1.5 rounded-lg transition-all duration-150 cursor-pointer flex items-center justify-center"
      :class="!isDark 
        ? 'bg-white text-amber-500 shadow-xs border border-slate-200/80' 
        : 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 border border-transparent'"
      title="Mode Terang (Light Mode)"
      aria-label="Mode Terang"
    >
      <Sun class="w-4 h-4 shrink-0" />
    </button>

    <!-- Dark Mode Button (Icon Only) -->
    <button
      type="button"
      @click="setTheme('dark')"
      class="p-1.5 rounded-lg transition-all duration-150 cursor-pointer flex items-center justify-center"
      :class="isDark 
        ? 'bg-slate-900 text-indigo-400 shadow-xs border border-slate-700' 
        : 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 border border-transparent'"
      title="Mode Gelap (Dark Mode)"
      aria-label="Mode Gelap"
    >
      <Moon class="w-4 h-4 shrink-0" />
    </button>
  </div>
</template>
