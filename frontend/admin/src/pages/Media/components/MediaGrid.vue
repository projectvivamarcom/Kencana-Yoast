<script setup lang="ts">
import { Trash2 } from 'lucide-vue-next'
import type { MediaItem } from '../types/media.types'

defineProps<{
  mediaItems: MediaItem[]
}>()

const emit = defineEmits<{
  (e: 'remove', id: number): void
}>()
</script>

<template>
  <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
    <div 
      v-for="item in mediaItems" 
      :key="item.id"
      class="bg-white border border-wp-border rounded shadow-xs overflow-hidden group hover:border-wp-blue transition-all"
    >
      <div class="aspect-square bg-gray-100 overflow-hidden relative">
        <img 
          :src="item.url" 
          :alt="item.title" 
          class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
        />
        <button 
          @click="emit('remove', item.id)"
          class="absolute top-1.5 right-1.5 bg-black/60 hover:bg-rose-600 text-white p-1 rounded opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
          title="Delete media"
        >
          <Trash2 class="w-3.5 h-3.5" />
        </button>
      </div>
      <div class="p-2 text-xs">
        <p class="font-medium text-gray-800 truncate" :title="item.title">{{ item.title }}</p>
        <div class="flex justify-between text-[10px] text-gray-400 mt-1">
          <span>{{ item.date }}</span>
          <span>{{ item.size }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
