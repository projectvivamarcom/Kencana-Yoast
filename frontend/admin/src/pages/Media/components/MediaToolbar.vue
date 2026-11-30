<script setup lang="ts">
import { computed } from 'vue'
import {
  LayoutGrid,
  List,
  Search,
  X,
  Trash2,
  CheckSquare,
  Square
} from 'lucide-vue-next'
import type { MediaItem } from '../types/media.types'

const props = defineProps<{
  viewMode: 'grid' | 'list'
  filterType: string
  filterDate: string
  searchQuery: string
  mediaItems: MediaItem[]
  isBulkMode: boolean
  selectedIds: number[]
}>()

const emit = defineEmits<{
  (e: 'update:viewMode', val: 'grid' | 'list'): void
  (e: 'update:filterType', val: string): void
  (e: 'update:filterDate', val: string): void
  (e: 'update:searchQuery', val: string): void
  (e: 'toggleBulkMode'): void
  (e: 'selectAll'): void
  (e: 'deselectAll'): void
  (e: 'deleteSelected'): void
}>()

// Extract unique month/year from media items for date filter
const availableDates = computed(() => {
  const datesSet = new Set<string>()
  for (const item of props.mediaItems) {
    if (item.date) {
      // e.g. "September 16, 2026" -> "September 2026"
      const parts = item.date.split(' ')
      if (parts.length >= 3) {
        datesSet.add(`${parts[0]} ${parts[2]}`)
      } else {
        datesSet.add(item.date)
      }
    }
  }
  return Array.from(datesSet)
})

const isAllSelected = computed(() => {
  return props.mediaItems.length > 0 && props.selectedIds.length === props.mediaItems.length
})
</script>

<template>
  <div class="bg-white dark:bg-slate-900 border border-wp-border dark:border-slate-800 rounded shadow-xs p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
    <!-- LEFT: View Switch & Filters -->
    <div class="flex flex-wrap items-center gap-2">
      <!-- Grid / List View Toggle -->
      <div class="flex items-center border border-gray-300 dark:border-slate-700 rounded overflow-hidden">
        <button
          type="button"
          @click="emit('update:viewMode', 'grid')"
          :class="[
            'p-1.5 transition-colors',
            viewMode === 'grid' ? 'bg-[#2271b1] text-white' : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-700'
          ]"
          title="Grid view"
        >
          <LayoutGrid class="w-4 h-4" />
        </button>
        <div class="w-px h-4 bg-gray-200 dark:bg-slate-700" />
        <button
          type="button"
          @click="emit('update:viewMode', 'list')"
          :class="[
            'p-1.5 transition-colors',
            viewMode === 'list' ? 'bg-[#2271b1] text-white' : 'bg-white text-gray-600 hover:bg-gray-100'
          ]"
          title="List view"
        >
          <List class="w-4 h-4" />
        </button>
      </div>

      <!-- Filter by Media Type -->
      <select
        :value="filterType"
        @change="emit('update:filterType', ($event.target as HTMLSelectElement).value)"
        class="border border-gray-300 rounded px-2.5 py-1.5 bg-white text-gray-700 outline-none focus:border-[#2271b1] cursor-pointer dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300"
      >
        <option value="all">All media items</option>
        <option value="image">Images</option>
        <option value="document">Documents</option>
        <option value="audio">Audio</option>
        <option value="video">Video</option>
      </select>

      <!-- Filter by Date -->
      <select
        :value="filterDate"
        @change="emit('update:filterDate', ($event.target as HTMLSelectElement).value)"
        class="border border-gray-300 rounded px-2.5 py-1.5 bg-white text-gray-700 outline-none focus:border-[#2271b1] cursor-pointer dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300"
      >
        <option value="all">All dates</option>
        <option v-for="d in availableDates" :key="d" :value="d">
          {{ d }}
        </option>
      </select>

      <!-- Bulk Select Toggle -->
      <button
        type="button"
        @click="emit('toggleBulkMode')"
        :class="[
          'px-2.5 py-1.5 rounded border transition-colors cursor-pointer flex items-center space-x-1',
          isBulkMode
            ? 'bg-blue-50 border-[#2271b1] text-[#2271b1] font-semibold'
            : 'border-gray-300 text-gray-700 hover:bg-gray-100'
        ]"
      >
        <span>{{ isBulkMode ? 'Cancel Selection' : 'Bulk Select' }}</span>
      </button>

      <!-- Bulk Actions Bar when active -->
      <div v-if="isBulkMode" class="flex items-center space-x-2 pl-2 border-l border-gray-200 dark:border-slate-700/80">
        <button
          type="button"
          @click="isAllSelected ? emit('deselectAll') : emit('selectAll')"
          class="flex items-center space-x-1 text-gray-600 hover:text-gray-900 cursor-pointer text-xs dark:text-slate-300 dark:hover:text-white"
        >
          <CheckSquare v-if="isAllSelected" class="w-3.5 h-3.5 text-[#2271b1]" />
          <Square v-else class="w-3.5 h-3.5 text-gray-400" />
          <span>{{ isAllSelected ? 'Deselect All' : 'Select All' }}</span>
        </button>

        <button
          v-if="selectedIds.length > 0"
          type="button"
          @click="emit('deleteSelected')"
          class="px-2.5 py-1 bg-rose-50 border border-rose-300 hover:bg-rose-100 text-rose-700 rounded text-xs flex items-center space-x-1 cursor-pointer font-medium"
        >
          <Trash2 class="w-3.5 h-3.5" />
          <span>Delete Permanently ({{ selectedIds.length }})</span>
        </button>
      </div>
    </div>

    <!-- RIGHT: Search & Counter -->
    <div class="flex items-center space-x-3 w-full sm:w-auto justify-between sm:justify-end">
      <!-- Search input -->
      <div class="relative w-full sm:w-56">
        <input
          :value="searchQuery"
          @input="emit('update:searchQuery', ($event.target as HTMLInputElement).value)"
          type="text"
          placeholder="Search media items..."
          class="w-full pl-8 pr-7 py-1.5 border border-gray-300 rounded text-xs outline-none focus:border-[#2271b1] focus:ring-1 focus:ring-[#2271b1] bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-800 dark:text-slate-100"
        />
        <Search class="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <button
          v-if="searchQuery"
          type="button"
          @click="emit('update:searchQuery', '')"
          class="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5 dark:hover:text-white"
        >
          <X class="w-3 h-3" />
        </button>
      </div>

      <!-- Item Counter -->
      <span class="text-gray-400 text-xs shrink-0 whitespace-nowrap">
        {{ mediaItems.length }} {{ mediaItems.length === 1 ? 'item' : 'items' }}
      </span>
    </div>
  </div>
</template>
