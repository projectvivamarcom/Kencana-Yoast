<script setup lang="ts">
import { Search } from 'lucide-vue-next'

defineProps<{
  departments: string[]
  selectedDepartment: string
  search: string
}>()

const emit = defineEmits<{
  (e: 'update:selectedDepartment', val: string): void
  (e: 'update:search', val: string): void
}>()
</script>

<template>
  <div class="bg-white dark:bg-slate-900 p-3 border border-wp-border dark:border-slate-800 rounded shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
    <div class="flex items-center space-x-2">
      <select 
        :value="selectedDepartment" 
        @change="emit('update:selectedDepartment', ($event.target as HTMLSelectElement).value)"
        class="wp-select text-xs text-slate-800 dark:text-slate-100"
      >
        <option v-for="dept in departments" :key="dept" :value="dept">
          {{ dept === 'All' ? 'All Departments' : dept }}
        </option>
      </select>
    </div>

    <div class="relative w-full sm:w-64">
      <input 
        type="text" 
        :value="search"
        @input="emit('update:search', ($event.target as HTMLInputElement).value)"
        placeholder="Search job title or location..." 
        class="wp-input pl-8 text-xs py-1.5 text-slate-800 dark:text-slate-100"
      />
      <Search class="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5 pointer-events-none" />
    </div>
  </div>
</template>
